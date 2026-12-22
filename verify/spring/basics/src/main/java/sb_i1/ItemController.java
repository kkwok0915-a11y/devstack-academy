package sb_i1;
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
@RequestMapping("/items")
class ItemController {

  record NewItem(String name, int quantity) {}
  record ItemChanges(Boolean done, Integer quantity) {}

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @PostMapping
  ResponseEntity<Item> add(@RequestBody NewItem input) {
    Item item = service.add(input.name(), input.quantity());
    return ResponseEntity.created(URI.create("/items/" + item.id())).body(item);
  }

  @PatchMapping("/{id}")
  Item change(@PathVariable long id, @RequestBody ItemChanges changes) {
    return service.change(id, changes.done(), changes.quantity());
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long id) {
    service.delete(id);
  }
}

@ResponseStatus(HttpStatus.NOT_FOUND)
class ItemNotFound extends RuntimeException {}
