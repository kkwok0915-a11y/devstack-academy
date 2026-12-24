package e11;

import org.springframework.stereotype.Component;

// Send "Thank you for your order" to the customer, but only after the transaction has been
// saved for good. If it is undone, nobody gets a mail.

@Component
public class Confirmation {

  private final Mailer mailer;

  Confirmation(Mailer mailer) {
    this.mailer = mailer;
  }

  // your code here
}
