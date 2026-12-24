package sb_p1;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import check.Issuer;
@SpringBootTest(classes = App.class, properties = {"spring.security.oauth2.resourceserver.jwt.issuer-uri=" + Issuer.URL, "spring.security.oauth2.resourceserver.jwt.audiences=shopping-api"}) @AutoConfigureMockMvc
class LessonTest {
  @Autowired MockMvcTester mvc; @Autowired ListService lists;
  @Test void whoMayDoWhat() {
    assertThat(mvc.get().uri("/lists/7").header("Authorization", Issuer.token("mia", ""))).hasStatusOk().bodyJson().extractingPath("$.name").isEqualTo("Groceries");
    assertThat(mvc.get().uri("/lists/7").header("Authorization", Issuer.token("tom", ""))).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(mvc.get().uri("/lists/8").header("Authorization", Issuer.token("mia", ""))).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(mvc.get().uri("/lists/7")).hasStatus(HttpStatus.UNAUTHORIZED);
    assertThat(mvc.delete().uri("/lists/7").header("Authorization", Issuer.token("mia", ""))).hasStatus(HttpStatus.FORBIDDEN);
    assertThat(lists.deleted).isEmpty();
    assertThat(mvc.delete().uri("/lists/7").header("Authorization", Issuer.token("zoe", "admin"))).hasStatus(HttpStatus.NO_CONTENT);
    assertThat(lists.deleted).containsExactly(7L);
  }
}
