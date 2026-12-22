package sb_7x;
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
  @Autowired MockMvcTester mvc;
  @Test void rules() {
    assertThat(mvc.get().uri("/opening-hours")).hasStatusOk();
    assertThat(mvc.get().uri("/orders")).hasStatus(HttpStatus.UNAUTHORIZED);
    assertThat(mvc.get().uri("/orders").header("Authorization", Issuer.token("mia", ""))).hasStatusOk();
  }
}
