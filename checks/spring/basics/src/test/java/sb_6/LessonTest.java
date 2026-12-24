package sb_6;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.boot.test.web.server.LocalServerPort;
@SpringBootTest(classes = App.class, webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT, properties = "spring.threads.virtual.enabled=true")
class LessonTest {
  @Autowired RouteService routes; @Autowired RouteClient client; @LocalServerPort int port;
  @Test void limit() throws Exception {
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 200; i++) pool.submit(() -> routes.find("a", "b")); }
    System.out.println("LESSON sb-6 at most " + client.most.get() + " at the same time");
    assertThat(client.most.get()).isEqualTo(20);
    try (var in = URI.create("http://localhost:" + port + "/thread").toURL().openStream()) { assertThat(new String(in.readAllBytes())).isEqualTo("virtual: true"); }
  }
}
