package sb_3x;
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
  @Test void accounts() throws Exception {
    java.util.function.Function<String, MockMvcTester.MockMvcRequestBuilder> post = body -> mvc.post().uri("/accounts").contentType(MediaType.APPLICATION_JSON).content(body);
    assertThat(post.apply("{\"email\":\"mia@example.com\",\"password\":\"long enough password\"}")).hasStatusOk();
    assertThat(post.apply("{\"email\":\"mia\",\"password\":\"long enough password\"}")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(post.apply("{\"email\":\"mia@example.com\",\"password\":\"short\"}")).hasStatus(HttpStatus.BAD_REQUEST);
    assertThat(post.apply("{\"email\":\"taken@example.com\",\"password\":\"long enough password\"}")).hasStatus(HttpStatus.CONFLICT)
        .bodyJson().extractingPath("$.title").isEqualTo("There is already an account with this email");
  }
}
