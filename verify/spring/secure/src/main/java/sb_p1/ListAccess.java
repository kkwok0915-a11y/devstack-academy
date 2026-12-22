package sb_p1;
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

  private final MemberRepository members;

  ListAccess(MemberRepository members) {
    this.members = members;
  }

  public boolean isMember(long listId, String userId) {
    return members.existsByListIdAndUserId(listId, userId);
  }
}

@RestController
@RequestMapping("/lists/{listId}")
class ListController {

  private final ListService service;

  ListController(ListService service) {
    this.service = service;
  }

  @GetMapping
  @PreAuthorize("@lists.isMember(#listId, authentication.name)")
  ShoppingList show(@PathVariable long listId) {
    return service.find(listId);
  }

  @DeleteMapping
  @PreAuthorize("hasAuthority('SCOPE_admin')")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long listId) {
    service.delete(listId);
  }
}

@Configuration
@EnableMethodSecurity
class MethodSecurityConfig {}
