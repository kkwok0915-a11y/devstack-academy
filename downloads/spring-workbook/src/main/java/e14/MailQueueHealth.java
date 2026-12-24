package e14;

import java.util.function.IntSupplier;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;

// Lesson: Health, metrics and graceful shutdown
//
// Your shop puts mails into a queue. If more than 1000 are waiting, something is wrong.
// `waiting` tells you how many there are at the moment.
//
//   0 to 1000         up
//   more than 1000    down
//   waiting fails     down, with the error, because then nobody knows
//
// In the first two cases, add the number as the detail "waiting".

public class MailQueueHealth implements HealthIndicator {

  private final IntSupplier waiting;

  public MailQueueHealth(IntSupplier waiting) {
    this.waiting = waiting;
  }

  @Override
  public Health health() {
    return Health.unknown().build(); // your code here
  }
}
