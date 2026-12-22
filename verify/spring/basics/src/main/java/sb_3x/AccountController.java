package sb_3x;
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

record NewAccount(
    @Email @NotBlank String email,
    @Size(min = 12, max = 200) String password) {}

@RestController
class AccountController {

  @PostMapping("/accounts")
  void create(@Valid @RequestBody NewAccount input) { if (input.email().startsWith("taken")) throw new EmailTaken(); }
}

@RestControllerAdvice
class ErrorHandler {

  @ExceptionHandler
  ProblemDetail emailTaken(EmailTaken error) {
    var problem = ProblemDetail.forStatus(HttpStatus.CONFLICT);   // 409
    problem.setTitle("There is already an account with this email");
    return problem;
  }
}
