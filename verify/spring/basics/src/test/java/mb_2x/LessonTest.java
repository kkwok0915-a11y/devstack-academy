package mb_2x;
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
  @Test void members() throws Exception { assertThat(mvc.get().uri("/lists/7/members")).hasStatusOk().bodyJson().extractingPath("$.members[0].name").isEqualTo("Mia"); }
}
