package e14;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.springframework.boot.health.contributor.Status;

class MailQueueHealthTest {

  @ParameterizedTest
  @CsvSource({"0, UP", "1000, UP", "1001, DOWN"})
  void looksAtTheNumberOfMails(int waiting, String expected) {
    var health = new MailQueueHealth(() -> waiting).health();
    assertThat(health.getStatus()).isEqualTo(new Status(expected));
    assertThat(health.getDetails()).containsEntry("waiting", waiting);
  }

  @Test
  void isDownWhenNobodyKnows() {
    var health = new MailQueueHealth(() -> {
      throw new IllegalStateException("no connection");
    }).health();
    assertThat(health.getStatus()).isEqualTo(Status.DOWN);
    assertThat(health.getDetails().get("error").toString()).contains("no connection");
  }
}
