package sb_1;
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
  @Test void courses() throws Exception {
    assertThat(mvc.get().uri("/api/courses")).hasStatusOk().bodyJson().extractingPath("$[*].title").asArray().containsExactly("Java basics");
    assertThat(mvc.get().uri("/api/courses?level=pro")).bodyJson().extractingPath("$[*].title").asArray().containsExactly("Virtual threads");
    assertThat(mvc.get().uri("/api/courses/2")).bodyJson().extractingPath("$.level").isEqualTo("pro");
    assertThat(mvc.get().uri("/api/courses/9")).hasStatus(HttpStatus.NOT_FOUND);
    assertThat(mvc.get().uri("/api/courses/abc")).hasStatus(HttpStatus.BAD_REQUEST);
  }
}
