package sb_p1x;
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

@Component("lists")
class ListAccess {
  public boolean isMember(long listId, String userId) { return userId.equals("mia") || userId.equals("ben"); }
  public boolean isOwner(long listId, String userId) { return userId.equals("mia"); }
}

@RestController
class ListController {

  @PostMapping("/lists/{listId}/items")
  @PreAuthorize("@lists.isMember(#listId, authentication.name)")
  ItemDto add(@PathVariable long listId, @RequestBody NewItem input) { return new ItemDto(input.name()); }

  @DeleteMapping("/lists/{listId}")
  @PreAuthorize("@lists.isOwner(#listId, authentication.name)")
  void delete(@PathVariable long listId) { }
}

@Configuration
@EnableMethodSecurity
class MethodSecurityConfig {}
