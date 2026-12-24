package sb_2x;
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
  @Autowired InvitationService service; @Autowired MemberRepository members; @Autowired Mailer mailer;
  @Test void invites() { service.invite("mia@example.com"); assertThat(members.saved).hasSize(1); assertThat(mailer.sent).containsExactly("mia@example.com"); }
}
