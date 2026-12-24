package e04;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.AnnotationConfigApplicationContext;

class InvitationServiceTest {

  private final List<String> sent = new ArrayList<>();

  // Starts a small Spring application with everything in this package
  private InvitationService service() {
    var spring = new AnnotationConfigApplicationContext();
    spring.registerBean(GuestRepository.class, () -> party -> party == 7
        ? List.of("mia@example.com", "tom@example.com", "mia@example.com") : List.of());
    spring.registerBean(Mailer.class, () -> (email, text) -> sent.add(email + ": " + text));
    spring.scan("e04");
    spring.refresh();
    return spring.getBean(InvitationService.class);
  }

  @Test
  void springCreatesTheService() {
    assertThat(service()).isNotNull();
  }

  @Test
  void invitesEverybodyOnce() {
    assertThat(service().invite(7)).isEqualTo(2);
    assertThat(sent).containsExactlyInAnyOrder(
        "mia@example.com: You are invited", "tom@example.com: You are invited");
  }

  @Test
  void aPartyWithoutGuestsSendsNothing() {
    assertThat(service().invite(8)).isZero();
    assertThat(sent).isEmpty();
  }

  @Test
  void needsNoAutowiredFields() {
    assertThat(InvitationService.class.getDeclaredFields())
        .isNotEmpty()
        .noneMatch(field -> field.isAnnotationPresent(Autowired.class));
  }
}
