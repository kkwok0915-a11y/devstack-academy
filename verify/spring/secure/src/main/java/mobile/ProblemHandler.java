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
import org.slf4j.MDC;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
class ProblemHandler {

  @ExceptionHandler
  ProblemDetail listIsFull(ListIsFull error) {
    var problem = ProblemDetail.forStatus(HttpStatus.CONFLICT);
    problem.setTitle("This list is full");
    return withCode(problem, "list_full");
  }

  @ExceptionHandler
  ProblemDetail wrongInput(MethodArgumentNotValidException error) {
    var problem = error.getBody(); // already has the status 400
    problem.setProperty("fields",
        error.getFieldErrors().stream().map(FieldError::getField).distinct().toList());
    return withCode(problem, "invalid_input");
  }

  private ProblemDetail withCode(ProblemDetail problem, String code) {
    problem.setProperty("code", code);
    problem.setProperty("requestId", MDC.get("requestId"));
    return problem;
  }
}

// For all other errors, in application.yaml: spring.mvc.problemdetails.enabled: true
