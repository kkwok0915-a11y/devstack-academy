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
class HistoryController {

  record Entry(String id, String name, String photo) {}
  record Page(List<Entry> items, String nextCursor) {}

  private final JdbcClient db;

  HistoryController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/history")
  Page history(
      @AuthenticationPrincipal Jwt user,
      @RequestParam(defaultValue = "30") @Min(1) @Max(100) int limit,
      @RequestParam(defaultValue = "" + Long.MAX_VALUE) long after) {

    List<Entry> rows = db.sql("""
            SELECT id, name, photo FROM history
            WHERE user_id = :user AND id < :after
            ORDER BY id DESC
            LIMIT :limit
            """)
        .param("user", user.getSubject())
        .param("after", after)
        .param("limit", limit + 1)
        .query(Entry.class)
        .list();

    boolean hasMore = rows.size() > limit;
    List<Entry> items = hasMore ? rows.subList(0, limit) : rows;
    return new Page(items, hasMore ? items.getLast().id() : null);
  }
}
