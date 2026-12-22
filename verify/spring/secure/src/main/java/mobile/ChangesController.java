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

@RestController
class ChangesController {

  record Row(UUID id, String name, boolean done, Instant deletedAt) {}
  record ItemDto(UUID id, String name, boolean done) {}
  record Changes(List<ItemDto> changed, List<UUID> deleted, Instant marker) {}

  private final JdbcClient db;

  ChangesController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/changes")
  Changes changes(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "1970-01-01T00:00:00Z") Instant since) {

    Instant marker = Instant.now().minusSeconds(10);

    List<Row> rows = db.sql("""
            SELECT i.id, i.name, i.done, i.deleted_at
            FROM items i
            JOIN members m ON m.list_id = i.list_id
            WHERE m.user_id = :user AND i.updated_at > :since
            """)
        .param("user", user.getSubject())
        .param("since", since.atOffset(ZoneOffset.UTC))
        .query(Row.class)
        .list();

    return new Changes(
        rows.stream().filter(r -> r.deletedAt() == null)
            .map(r -> new ItemDto(r.id(), r.name(), r.done())).toList(),
        rows.stream().filter(r -> r.deletedAt() != null).map(Row::id).toList(),
        marker);
  }
}
