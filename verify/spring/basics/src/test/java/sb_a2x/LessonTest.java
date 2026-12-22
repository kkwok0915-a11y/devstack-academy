package sb_a2x;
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
  @Test void suggestions() throws Exception {
    var server = HttpServer.create(new InetSocketAddress(0), 0);
    server.createContext("/", x -> { byte[] b = ("[\"Milk\",\"" + x.getRequestURI() + "\"]").getBytes(); x.getResponseHeaders().add("Content-Type", "application/json"); x.sendResponseHeaders(200, b.length); x.getResponseBody().write(b); x.close(); });
    server.start();
    try (var context = SpringApplication.run(App.class, "--server.port=0", "--spring.http.serviceclient.suggestions.base-url=http://localhost:" + server.getAddress().getPort())) {
      assertThat(context.getBean(SuggestionService.class).forList(7)).containsExactly("Milk", "/suggestions/7");
    }
    server.stop(0);
  }
}
