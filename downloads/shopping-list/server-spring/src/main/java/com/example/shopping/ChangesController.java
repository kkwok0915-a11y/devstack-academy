package com.example.shopping;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ChangesController {

  record Row(UUID id, long listId, String name, boolean done, Instant createdAt, Instant deletedAt) {}
  record Changes(List<ItemDto> changed, List<UUID> deleted, Instant marker) {}

  private final JdbcClient db;

  ChangesController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/changes")
  Changes changes(
      @AuthenticationPrincipal(expression = "subject") String user,
      @RequestParam(defaultValue = "1970-01-01T00:00:00Z") OffsetDateTime since) {

    // Take the marker first. The overlap of 10 seconds catches changes that are being saved
    // right now. Some items arrive twice because of it, and that does no harm.
    var marker = db.sql("SELECT now() - interval '10 seconds'").query(OffsetDateTime.class).single();

    // The second condition is for new members: for them, the old items are new as well.
    List<Row> rows = db.sql("""
            SELECT i.id, i.list_id, i.name, i.done, i.created_at, i.deleted_at
            FROM items i JOIN members m ON m.list_id = i.list_id
            WHERE m.user_id = :user AND (i.updated_at > :since OR m.joined_at > :since)
            """)
        .param("user", user)
        .param("since", since)
        .query(Row.class)
        .list();

    return new Changes(
        rows.stream().filter(row -> row.deletedAt() == null)
            .map(row -> new ItemDto(row.id(), row.listId(), row.name(), row.done(), row.createdAt()))
            .toList(),
        rows.stream().filter(row -> row.deletedAt() != null).map(Row::id).toList(),
        marker.toInstant());
  }
}
