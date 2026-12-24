package e06;

public class EmailTaken extends RuntimeException {
  public EmailTaken() {
    super("This email address already has an account");
  }
}
