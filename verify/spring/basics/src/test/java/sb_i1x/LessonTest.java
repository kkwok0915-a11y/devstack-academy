package sb_i1x;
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
  @Test void lists() throws Exception {
    assertThat(mvc.post().uri("/lists").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Party\"}")).hasStatus(HttpStatus.CREATED).hasHeader("Location", "/lists/7");
    assertThat(mvc.delete().uri("/lists/7")).hasStatus(HttpStatus.NO_CONTENT);
  }
}
