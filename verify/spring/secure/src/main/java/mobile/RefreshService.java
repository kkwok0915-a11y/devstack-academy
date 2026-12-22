package mobile;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.jdbc.core.simple.JdbcClient;

@Service
class RefreshService {

  record SavedToken(String userId, UUID sessionId) {}

  private final JdbcClient db;
  private final TokenFactory factory;

  RefreshService(JdbcClient db, TokenFactory factory) {
    this.db = db;
    this.factory = factory;
  }

  Optional<Tokens> refresh(String refreshToken) {
    String hash = Hashes.sha256(refreshToken);

    Optional<SavedToken> saved = db.sql("""
            UPDATE refresh_tokens SET used_at = now()
            WHERE hash = :hash AND used_at IS NULL AND expires_at > now()
            RETURNING user_id, session_id
            """)
        .param("hash", hash)
        .query(SavedToken.class)
        .optional();

    if (saved.isEmpty()) {
      db.sql("""
              DELETE FROM refresh_tokens
              WHERE session_id = (SELECT session_id FROM refresh_tokens WHERE hash = :hash)
              """)
          .param("hash", hash)
          .update();
    }
    return saved.map(factory::createFor);
  }
}
