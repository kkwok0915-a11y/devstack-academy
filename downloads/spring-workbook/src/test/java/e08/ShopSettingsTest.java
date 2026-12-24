package e08;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;

class ShopSettingsTest {

  @EnableConfigurationProperties(ShopSettings.class)
  static class App {}

  private final ApplicationContextRunner app =
      new ApplicationContextRunner().withUserConfiguration(App.class);

  @Test
  void readsTheSettings() {
    app.withPropertyValues("shop.currency=AUD", "shop.max-items=20", "shop.delivery-time=36h")
        .run(spring -> assertThat(spring.getBean(ShopSettings.class))
            .isEqualTo(new ShopSettings("AUD", 20, Duration.ofHours(36))));
  }

  @Test
  void usesTheDefaults() {
    app.withPropertyValues("shop.currency=AUD")
        .run(spring -> assertThat(spring.getBean(ShopSettings.class))
            .isEqualTo(new ShopSettings("AUD", 500, Duration.ofDays(3))));
  }

  @Test
  void doesNotStartWithWrongValues() {
    app.withPropertyValues("shop.currency=AUD").run(spring -> assertThat(spring).hasNotFailed());
    app.run(spring -> assertThat(spring).hasFailed());
    app.withPropertyValues("shop.currency=AUD", "shop.max-items=0")
        .run(spring -> assertThat(spring).hasFailed());
    app.withPropertyValues("shop.currency=AUD", "shop.max-items=1001")
        .run(spring -> assertThat(spring).hasFailed());
  }
}
