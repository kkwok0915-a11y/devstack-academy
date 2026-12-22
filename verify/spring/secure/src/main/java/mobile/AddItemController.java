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

record NewItem(@NotNull UUID id, @NotBlank @Size(max = 100) String name) {}
record ItemDto(UUID id, String name, boolean done) {}
@RestController class AddItemController {
  private final JdbcClient db;
  AddItemController(JdbcClient db) { this.db = db; }
@PostMapping("/lists/{listId}/items")
ResponseEntity<ItemDto> add(@PathVariable long listId, @Valid @RequestBody NewItem input) {
  int added = db.sql("""
          INSERT INTO items (id, list_id, name) VALUES (:id, :listId, :name)
          ON CONFLICT (id) DO NOTHING
          """)
      .param("id", input.id())
      .param("listId", listId)
      .param("name", input.name())
      .update();

  ItemDto item = db.sql("""
          SELECT id, name, done FROM items WHERE id = :id AND list_id = :listId
          """)
      .param("id", input.id())
      .param("listId", listId)
      .query(ItemDto.class)
      .optional()
      .orElseThrow(() ->
          new ResponseStatusException(HttpStatus.CONFLICT, "This id is taken"));

  return ResponseEntity.status(added == 1 ? HttpStatus.CREATED : HttpStatus.OK).body(item);
}
}
