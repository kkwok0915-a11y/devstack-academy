package com.example.shopping;

import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.sql.SQLException;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import javax.sql.DataSource;
import org.postgresql.PGConnection;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.ContextClosedEvent;
import org.springframework.context.event.EventListener;
import org.springframework.http.MediaType;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
class Events {

  record Changed(long listId) {}

  private static final Logger log = LoggerFactory.getLogger(Events.class);

  private final Map<Long, Set<SseEmitter>> openLists = new ConcurrentHashMap<>();
  private final DataSource database;
  private final Members members;
  private volatile Thread listener;

  Events(DataSource database, Members members) {
    this.database = database;
    this.members = members;
  }

  @GetMapping(path = "/lists/{listId}/events", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
  SseEmitter events(@AuthenticationPrincipal(expression = "subject") String user, @PathVariable long listId) throws IOException {
    members.check(user, listId);
    var emitter = new SseEmitter(0L); // 0: stays open until the phone hangs up
    var emitters = openLists.computeIfAbsent(listId, id -> ConcurrentHashMap.newKeySet());
    emitters.add(emitter);
    emitter.onCompletion(() -> emitters.remove(emitter));
    emitter.onError(error -> emitters.remove(emitter));
    emitter.send(SseEmitter.event().comment("connected"));
    return emitter;
  }

  // Without a sign of life, a proxy closes a quiet connection.
  @Scheduled(fixedRate = 25_000)
  void heartbeat() {
    openLists.keySet().forEach(listId -> send(listId, SseEmitter.event().comment("still here")));
  }

  private void tell(long listId) {
    send(listId, SseEmitter.event().data(new Changed(listId), MediaType.APPLICATION_JSON));
  }

  private void send(long listId, SseEmitter.SseEventBuilder event) {
    var message = event.build();
    for (var emitter : openLists.getOrDefault(listId, Set.of())) {
      try {
        emitter.send(message);
      } catch (IOException | IllegalStateException hungUp) {
        openLists.get(listId).remove(emitter);
      }
    }
  }

  // One connection that hears about the changes of all servers, also those of Node.js.
  @EventListener(ApplicationReadyEvent.class)
  void start() {
    listener = Thread.ofVirtual().name("list-changes").start(() -> {
      while (!Thread.currentThread().isInterrupted()) {
        try {
          listen();
        } catch (SQLException error) {
          log.warn("Cannot hear about changes: {}", error.getMessage());
          try {
            Thread.sleep(1000);
          } catch (InterruptedException end) {
            return;
          }
        }
      }
    });
  }

  private void listen() throws SQLException {
    try (var connection = database.getConnection(); var statement = connection.createStatement()) {
      statement.execute("LISTEN list_changed");
      // Something may have happened while nobody was listening. So everybody asks once.
      openLists.keySet().forEach(this::tell);

      var postgres = connection.unwrap(PGConnection.class);
      while (!Thread.currentThread().isInterrupted()) {
        var messages = postgres.getNotifications(1000); // waits up to a second
        if (messages == null) continue;
        for (var message : messages) tell(Long.parseLong(message.getParameter()));
      }
    }
  }

  // Hang up first. Otherwise a graceful shutdown would wait for the open streams.
  @EventListener(ContextClosedEvent.class)
  void hangUp() {
    openLists.values().forEach(emitters -> emitters.forEach(SseEmitter::complete));
  }

  @PreDestroy
  void stop() {
    if (listener != null) listener.interrupt();
  }
}
