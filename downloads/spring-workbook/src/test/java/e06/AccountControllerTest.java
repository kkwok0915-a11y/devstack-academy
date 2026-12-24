package e06;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

class AccountControllerTest {

  private final MockMvcTester http = MockMvcTester.of(List.of(new AccountController()),
      server -> server.setControllerAdvice(new ErrorHandler()).build());

  private MvcTestResult create(String email, String name, int age) {
    return http.post().uri("/accounts").contentType(MediaType.APPLICATION_JSON)
        .content("{\"email\": \"%s\", \"name\": \"%s\", \"age\": %d}".formatted(email, name, age)).exchange();
  }

  @Test
  void createsAnAccount() {
    assertThat(create("mia@example.com", "Mia", 16)).hasStatus(201);
  }

  @Test
  void namesAllWrongFields() {
    var answer = create("mia", "   ", 15);
    assertThat(answer).hasStatus(400);
    assertThat(answer).bodyJson().extractingPath("$.title").isEqualTo("Check your input");
    assertThat(answer).bodyJson().extractingPath("$.fields").asArray().containsExactly("age", "email", "name");
  }

  @Test
  void refusesAVeryLongName() {
    assertThat(create("mia@example.com", "M".repeat(50), 30)).hasStatus(201);
    assertThat(create("tom@example.com", "T".repeat(51), 30)).hasStatus(400);
  }

  @Test
  void saysWhenTheAddressIsTaken() {
    create("mia@example.com", "Mia", 30);
    var answer = create("mia@example.com", "Mia", 30);
    assertThat(answer).hasStatus(409);
    assertThat(answer).bodyJson().extractingPath("$.title").isEqualTo("This email address already has an account");
  }
}
