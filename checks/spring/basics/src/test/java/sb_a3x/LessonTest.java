package sb_a3x;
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
  @Autowired AccountService accounts; @Autowired Mailer mailer;
  @Test void welcome() throws Exception { accounts.create("mia@example.com"); assertThat(mailer.sent.poll(3, TimeUnit.SECONDS)).isEqualTo("mia@example.com"); }
}
