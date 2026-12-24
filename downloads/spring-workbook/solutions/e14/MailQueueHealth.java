package e14;

import java.util.function.IntSupplier;
import org.springframework.boot.health.contributor.Health;
import org.springframework.boot.health.contributor.HealthIndicator;

public class MailQueueHealth implements HealthIndicator {

  private static final int LIMIT = 1000;

  private final IntSupplier waiting;

  public MailQueueHealth(IntSupplier waiting) {
    this.waiting = waiting;
  }

  @Override
  public Health health() {
    try {
      int count = waiting.getAsInt();
      var health = count > LIMIT ? Health.down() : Health.up();
      return health.withDetail("waiting", count).build();
    } catch (RuntimeException error) {
      return Health.down(error).build();
    }
  }
}
