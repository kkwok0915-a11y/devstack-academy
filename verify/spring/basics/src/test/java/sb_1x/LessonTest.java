package sb_1x;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
@SpringBootTest(classes = App.class) @AutoConfigureMockMvc
class LessonTest {
  @Autowired MockMvcTester mvc;
  @Test void books() throws Exception {
    assertThat(mvc.get().uri("/books?author=Mia")).hasStatusOk().bodyJson().extractingPath("$[0].id").isEqualTo(7);
    assertThat(mvc.get().uri("/books/7")).bodyJson().extractingPath("$.title").isEqualTo("Book 7");
  }
}
