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
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.json.JsonMapper;

@Service
class ItemChanges {

  private final JdbcClient db;
  private final JsonMapper json;

  ItemChanges(JdbcClient db, JsonMapper json) {
    this.db = db;
    this.json = json;
  }

  @Transactional
  public ItemDto setDone(UUID id, boolean done) {
    ItemRow row = db.sql("""
            UPDATE items SET done = :done, updated_at = now() WHERE id = :id
            RETURNING id, list_id, name, done
            """)
        .param("id", id)
        .param("done", done)
        .query(ItemRow.class)
        .single();

    var item = new ItemDto(row.id(), row.name(), row.done());
    String message = json.writeValueAsString(Map.of("listId", row.listId(), "item", item));

    // Sent to all servers, but only if the transaction succeeds
    db.sql("SELECT pg_notify('item_changed', :message)")
        .param("message", message)
        .query()
        .singleRow();
    return item;
  }

  record ItemRow(UUID id, long listId, String name, boolean done) {}
}
