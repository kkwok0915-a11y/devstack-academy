package sb_i2;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.boot.SpringApplication;
class LessonTest {
  static final String LOCATION = "--spring.config.location=classpath:/sb_i2/";
  static org.springframework.context.ConfigurableApplicationContext run(String... args) {
    return SpringApplication.run(ShopApplication.class, Stream.concat(Stream.of(LOCATION, "--server.port=0", "--DATABASE_URL=jdbc:postgresql://localhost:5432/shop_i2", "--DATABASE_USER=postgres"), Stream.of(args)).toArray(String[]::new));
  }
  @Test void startsAndMigrates() {
    try (var context = run("--DATABASE_PASSWORD=postgres")) {
      assertThat(context.getBean(ShopSettings.class).maxItemsPerList()).isEqualTo(500);
      var db = context.getBean(org.springframework.jdbc.core.simple.JdbcClient.class);
      System.out.println("LESSON sb-i2 migrations: " + db.sql("SELECT version, description, success FROM flyway_schema_history").query().listOfRows());
      assertThat(db.sql("SELECT count(*) FROM items").query(Long.class).single()).isZero();
      assertThat(context.getEnvironment().getProperty("logging.level.root")).isNull();
      assertThat(context.getEnvironment().getProperty("spring.datasource.url")).endsWith("shop_i2");
    }
    try (var context = run("--DATABASE_PASSWORD=postgres", "--spring.profiles.active=prod")) {
      assertThat(context.getEnvironment().getProperty("logging.level.root")).isEqualTo("warn");
    }
  }
  static String rootMessage(Throwable e) { while (e.getCause() != null) e = e.getCause(); return e.getClass().getSimpleName() + ": " + e.getMessage(); }
  @Test void refusesWrongSettings() {
    assertThatThrownBy(() -> run()).satisfies(e -> System.out.println("LESSON sb-i2 without password: " + rootMessage(e)));
    assertThatThrownBy(() -> run("--DATABASE_PASSWORD=postgres", "--shop.max-items-per-list=0")).satisfies(e -> System.out.println("LESSON sb-i2 max 0: " + rootMessage(e)));
  }
}
