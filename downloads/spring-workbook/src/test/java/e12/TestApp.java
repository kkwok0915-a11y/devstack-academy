package e12;

import java.time.Instant;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;

// The application for the tests of this package. It knows two tokens, "mia" and "boss",
// so that the tests need no sign-in service.
@SpringBootApplication
class TestApp {

  @Bean
  JwtDecoder decoder() {
    return token -> switch (token) {
      case "mia" -> jwt(token, "orders");
      case "boss" -> jwt(token, "orders admin");
      default -> throw new BadJwtException("Unknown token");
    };
  }

  private static Jwt jwt(String name, String scope) {
    var now = Instant.now();
    return new Jwt(name, now, now.plusSeconds(300),
        java.util.Map.of("alg", "none"), java.util.Map.of("sub", name, "scope", scope));
  }
}
