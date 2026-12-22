package sb_4x;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.jdbc.core.simple.JdbcClient;
@SpringBootTest(classes = App.class)
class LessonTest {
  @Autowired MemberService members; @Autowired JdbcClient db;
  @Test void member() {
    db.sql("INSERT INTO members (list_id, user_id) VALUES (7, 'mia')").update();
    assertThat(members.isMember(7, "mia")).isTrue();
    assertThat(members.isMember(7, "tom")).isFalse();
  }
}
