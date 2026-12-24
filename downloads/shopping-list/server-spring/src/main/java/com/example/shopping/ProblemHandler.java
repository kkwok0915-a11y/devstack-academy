package com.example.shopping;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

@RestControllerAdvice
@Order(Ordered.HIGHEST_PRECEDENCE)
class ProblemHandler {

  private static final Logger log = LoggerFactory.getLogger(ProblemHandler.class);

  @ExceptionHandler
  ProblemDetail known(Problem problem) {
    return answer(problem.status, problem.code, problem.getMessage());
  }

  @ExceptionHandler
  ProblemDetail wrongFields(MethodArgumentNotValidException error) {
    var answer = wrongInput("Please check your input");
    answer.setProperty("fields",
        error.getFieldErrors().stream().map(FieldError::getField).distinct().toList());
    return answer;
  }

  // For example /lists/seven/items, where the contract asks for a number
  @ExceptionHandler
  ProblemDetail wrongAddress(MethodArgumentTypeMismatchException error) {
    var answer = wrongInput("Please check your input");
    answer.setProperty("fields", List.of(error.getName()));
    return answer;
  }

  @ExceptionHandler
  ProblemDetail notReadable(HttpMessageNotReadableException error) {
    return wrongInput("This is not valid JSON");
  }

  @ExceptionHandler
  ProblemDetail unknownAddress(NoResourceFoundException error) {
    return known(Problem.nothingHere());
  }

  // Everything else is our mistake. The details belong in the log, and not in the answer.
  @ExceptionHandler
  ProblemDetail unexpected(RuntimeException error) {
    log.error("failed", error);
    return answer(HttpStatus.INTERNAL_SERVER_ERROR, "internal", "Something went wrong");
  }

  private ProblemDetail wrongInput(String title) {
    return answer(HttpStatus.BAD_REQUEST, "invalid_input", title);
  }

  private ProblemDetail answer(HttpStatus status, String code, String title) {
    var answer = ProblemDetail.forStatus(status);
    answer.setTitle(title);
    answer.setProperty("code", code);
    return answer;
  }
}
