package e11;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;
import org.springframework.transaction.support.TransactionTemplate;

@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class ConfirmationTest {

  @Autowired private OrderService orders;
  @Autowired private Mailer mailer;
  @Autowired private TransactionTemplate transaction;

  @BeforeEach
  void emptyMailbox() {
    mailer.sent.clear();
  }

  @Test
  void thanksTheCustomer() {
    orders.place("Mia", 1200);
    assertThat(mailer.sent).containsExactly("Mia: Thank you for your order");
  }

  @Test
  void waitsUntilTheOrderIsSaved() {
    transaction.executeWithoutResult(status -> {
      orders.place("Tom", 900);
      assertThat(mailer.sent).as("mails before the end of the transaction").isEmpty();
    });
    assertThat(mailer.sent).hasSize(1);
  }

  @Test
  void sendsNothingWhenTheOrderIsUndone() {
    orders.place("Ana", 100);
    transaction.executeWithoutResult(status -> {
      orders.place("Tom", 900);
      status.setRollbackOnly();
    });
    assertThat(mailer.sent).containsExactly("Ana: Thank you for your order");
  }
}
