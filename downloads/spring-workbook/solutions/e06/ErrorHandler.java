package e06;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
class ErrorHandler {

  @ExceptionHandler
  ProblemDetail wrongInput(MethodArgumentNotValidException error) {
    var problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    problem.setTitle("Check your input");
    problem.setProperty("fields",
        error.getFieldErrors().stream().map(FieldError::getField).distinct().sorted().toList());
    return problem;
  }

  @ExceptionHandler
  ProblemDetail emailTaken(EmailTaken error) {
    var problem = ProblemDetail.forStatus(HttpStatus.CONFLICT);
    problem.setTitle(error.getMessage());
    return problem;
  }
}
