package e10;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.ArrayDeque;
import java.util.List;
import java.util.Queue;
import java.util.concurrent.atomic.AtomicInteger;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.web.client.RestClient;

class WeatherClientTest {

  // A small server that gives the answers of the test, one after the other
  private final Queue<Integer> answers = new ArrayDeque<>();
  private final AtomicInteger requests = new AtomicInteger();
  private HttpServer server;
  private WeatherClient client;

  @BeforeEach
  void start() throws IOException {
    server = HttpServer.create(new InetSocketAddress("localhost", 0), 0);
    server.createContext("/weather/", exchange -> {
      requests.incrementAndGet();
      int status = answers.isEmpty() ? 200 : answers.remove();
      byte[] body = (status == 200 ? "{\"city\": \"Adelaide\", \"text\": \"Sunny\"}" : "{}").getBytes();
      exchange.getResponseHeaders().add("Content-Type", "application/json");
      exchange.sendResponseHeaders(status, body.length);
      exchange.getResponseBody().write(body);
      exchange.close();
    });
    server.start();
    client = new WeatherClient(RestClient.create("http://localhost:" + server.getAddress().getPort()));
  }

  @AfterEach
  void stop() {
    server.stop(0);
  }

  @Test
  void returnsTheWeather() {
    assertThat(client.weatherIn("Adelaide")).contains("Sunny");
    assertThat(requests).hasValue(1);
  }

  @Test
  void anUnknownCityHasNoWeather() {
    answers.add(404);
    assertThat(client.weatherIn("Atlantis")).isEmpty();
    assertThat(requests).as("requests").hasValue(1);
  }

  @Test
  void triesAgainWhenTheServiceIsBusy() {
    answers.addAll(List.of(503, 503));
    assertThat(client.weatherIn("Adelaide")).contains("Sunny");
    assertThat(requests).hasValue(3);
  }

  @Test
  void givesUpAfterThreeAttempts() {
    answers.addAll(List.of(503, 503, 503, 503));
    assertThat(client.weatherIn("Adelaide")).isEmpty();
    assertThat(requests).hasValue(3);
  }

  @Test
  void survivesWithoutTheService() {
    assertThat(client.weatherIn("Adelaide")).contains("Sunny");
    server.stop(0);
    assertThat(client.weatherIn("Adelaide")).isEmpty();
  }
}
