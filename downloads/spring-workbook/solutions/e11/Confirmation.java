package e11;

import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
public class Confirmation {

  private final Mailer mailer;

  Confirmation(Mailer mailer) {
    this.mailer = mailer;
  }

  // Without more details, this runs after the commit.
  @TransactionalEventListener
  void on(OrderPlaced event) {
    mailer.send(event.customer(), "Thank you for your order");
  }
}
