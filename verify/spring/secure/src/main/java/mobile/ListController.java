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

// In application.yaml, below spring.mvc.apiversion:
//   default: "1"
//   use:
//     header: X-API-Version

@RestController
@RequestMapping("/lists/{id}")
class ListController {

  record ListV1(long id, String name, String owner) {}

  private final ListService service;

  ListController(ListService service) {
    this.service = service;
  }

  @GetMapping(version = "1")
  ListV1 showOld(@PathVariable long id) {
    ShoppingList list = service.find(id);
    return new ListV1(list.id(), list.name(), list.owner().name());
  }

  @GetMapping(version = "2+")
  ShoppingList show(@PathVariable long id) {
    return service.find(id);
  }
}
