package sb_i1x;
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

@RestController
@RequestMapping("/lists")   // for example: DELETE /lists/7
class ListController {

  record NewList(String name) {}

  private final ListService service;

  ListController(ListService service) { this.service = service; }

  @PostMapping
  ResponseEntity<ShoppingList> add(@RequestBody NewList input) {
    ShoppingList list = service.add(input.name());
    return ResponseEntity.created(URI.create("/lists/" + list.id())).body(list);
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long id) {
    service.delete(id);
  }
}
