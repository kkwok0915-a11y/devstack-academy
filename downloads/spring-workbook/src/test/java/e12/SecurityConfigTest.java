package e12;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

@SpringBootTest
@AutoConfigureMockMvc
class SecurityConfigTest {

  @Autowired private MockMvcTester http;

  @Test
  void everybodySeesTheOpeningHours() {
    assertThat(http.get().uri("/opening-hours")).hasStatusOk();
  }

  @Test
  void onlyWithATokenYouCanOrder() {
    assertThat(http.post().uri("/orders")).hasStatus(401);
    assertThat(http.post().uri("/orders").header("Authorization", "Bearer stolen")).hasStatus(401);
    assertThat(http.post().uri("/orders").header("Authorization", "Bearer mia")).hasStatusOk();
  }

  @Test
  void onlyAdminsSeeTheReports() {
    assertThat(http.get().uri("/reports")).hasStatus(401);
    assertThat(http.get().uri("/reports").header("Authorization", "Bearer mia")).hasStatus(403);
    assertThat(http.get().uri("/reports").header("Authorization", "Bearer boss")).hasStatusOk();
  }

  @Test
  void whatNobodyThoughtOfIsClosed() {
    assertThat(http.get().uri("/something-new")).hasStatus(401);
  }

  @Test
  void keepsNoSession() {
    var answer = http.post().uri("/orders").header("Authorization", "Bearer mia").exchange();
    assertThat(answer).hasStatusOk();
    assertThat(answer.getRequest().getSession(false)).isNull();
  }
}
