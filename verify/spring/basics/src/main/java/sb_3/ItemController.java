package sb_3;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

record NewItem(
    @NotBlank @Size(max = 100) String name,
    @Min(1) @Max(99) int quantity) {}

@RestController
class ItemController {

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @PostMapping("/items")
  Item add(@Valid @RequestBody NewItem input) {
    return service.add(input.name(), input.quantity());
  }
}

@RestControllerAdvice
class ErrorHandler {

  @ExceptionHandler
  ProblemDetail wrongInput(MethodArgumentNotValidException error) {
    var problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
    problem.setTitle("Check your input");
    problem.setProperty("fields",
        error.getFieldErrors().stream().map(FieldError::getField).distinct().toList());
    return problem;
  }
}
