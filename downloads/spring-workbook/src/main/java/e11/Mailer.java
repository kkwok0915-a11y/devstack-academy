package e11;

import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;
import org.springframework.stereotype.Component;

// Instead of sending mails, this one writes them down, so that a test can look at them.
@Component
public class Mailer {
  public final List<String> sent = new CopyOnWriteArrayList<>();

  public void send(String customer, String text) {
    sent.add(customer + ": " + text);
  }
}
