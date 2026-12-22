package sb_6x;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
@SpringBootTest(classes = App.class)
class LessonTest {
  @Autowired PdfService pdfs; @Autowired PdfClient client;
  @Test void limit() {
    try (var pool = Executors.newVirtualThreadPerTaskExecutor()) { for (int i = 0; i < 60; i++) pool.submit(() -> pdfs.create("x")); }
    assertThat(client.most.get()).isEqualTo(5);
  }
}
