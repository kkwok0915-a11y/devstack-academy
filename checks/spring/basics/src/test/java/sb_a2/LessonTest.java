package sb_a2;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import com.sun.net.httpserver.HttpServer;
import org.springframework.boot.SpringApplication;
class LessonTest {
  @Test void prices() throws Exception {
    var calls = new ArrayList<String>(); var times = new ArrayList<Long>(); var mode = new AtomicReference<>("fine");
    var server = HttpServer.create(new InetSocketAddress(0), 0);
    server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
    server.createContext("/", x -> {
      calls.add(x.getRequestMethod() + " " + x.getRequestURI()); times.add(System.nanoTime() / 1_000_000);
      int status = switch (mode.get()) { case "down" -> 503; case "wrong" -> 404; case "twice" -> calls.size() < 3 ? 500 : 200; default -> 200; };
      if (mode.get().equals("slow")) try { Thread.sleep(3500); } catch (InterruptedException e) {}
      byte[] body = status == 200 ? "{\"product\":\"milk\",\"cents\":180,\"new field\":1}".getBytes() : "{}".getBytes();
      x.getResponseHeaders().add("Content-Type", "application/json"); x.sendResponseHeaders(status, body.length); x.getResponseBody().write(body); x.close();
    });
    server.start();
    try (var context = SpringApplication.run(App.class, "--spring.config.location=classpath:/application.properties,classpath:/sb_a2/", "--server.port=0", "--spring.http.serviceclient.prices.base-url=http://localhost:" + server.getAddress().getPort())) {
      var offers = context.getBean(OfferService.class);
      assertThat(offers.offerFor("milk")).hasValueSatisfying(p -> assertThat(p.cents()).isEqualTo(180));
      assertThat(calls).containsExactly("GET /prices/milk");
      mode.set("twice"); calls.clear(); times.clear();
      assertThat(offers.offerFor("milk")).isPresent();
      System.out.println("LESSON sb-a2 pauses: " + (times.get(1) - times.get(0)) + " and " + (times.get(2) - times.get(1)) + " ms");
      mode.set("down"); calls.clear();
      assertThat(offers.offerFor("milk")).isEmpty(); assertThat(calls).hasSize(3);
      mode.set("wrong"); calls.clear();
      assertThat(offers.offerFor("milk")).isEmpty(); assertThat(calls).hasSize(1);
      mode.set("slow"); calls.clear(); long start = System.nanoTime();
      assertThat(offers.offerFor("milk")).isEmpty();
      System.out.println("LESSON sb-a2 slow server: " + calls.size() + " calls, gave up after " + (System.nanoTime() - start) / 1_000_000 + " ms");
      assertThat(calls).hasSize(3);
    }
    try (var context = SpringApplication.run(App.class, "--spring.config.location=classpath:/application.properties,classpath:/sb_a2/", "--server.port=0", "--spring.http.serviceclient.prices.base-url=http://localhost:1")) {
      assertThat(context.getBean(OfferService.class).offerFor("milk")).isEmpty();
    }
    server.stop(0);
  }
}
