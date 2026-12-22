package sb_7;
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
  int status(String path, String token) { var r = mvc.get().uri(path); if (token != null) r.header("Authorization", token); return r.exchange().getResponse().getStatus(); }
  @Test void tokens() {
    assertThat(status("/hello", null)).isEqualTo(401);
    assertThat(status("/hello", Issuer.token("mia", "read"))).isEqualTo(200);
    assertThat(status("/hello", Issuer.token("mia", "read", "http://evil.example.com", "shopping-api", 300, false))).isEqualTo(401);
    assertThat(status("/hello", Issuer.token("mia", "read", Issuer.URL, "another-api", 300, false))).isEqualTo(401);
    assertThat(status("/hello", Issuer.token("mia", "read", Issuer.URL, "shopping-api", -120, false))).isEqualTo(401);
    assertThat(status("/hello", Issuer.token("mia", "read", Issuer.URL, "shopping-api", 300, true))).isEqualTo(401);
    assertThat(status("/admin/statistics", Issuer.token("mia", "read"))).isEqualTo(403);
    assertThat(status("/admin/statistics", Issuer.token("zoe", "read admin"))).isEqualTo(200);
    assertThat(status("/unknown", null)).isEqualTo(401);
  }
}
