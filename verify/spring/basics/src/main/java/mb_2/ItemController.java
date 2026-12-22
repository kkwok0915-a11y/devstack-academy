package mb_2;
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
class ItemController {

  record ItemDto(UUID id, String name, boolean done) {}
  record ItemsResponse(List<ItemDto> items) {}

  private final ItemService service;

  ItemController(ItemService service) {
    this.service = service;
  }

  @GetMapping("/lists/{listId}/items")
  ItemsResponse items(@PathVariable long listId) {
    return new ItemsResponse(service.itemsOf(listId));
  }
}
