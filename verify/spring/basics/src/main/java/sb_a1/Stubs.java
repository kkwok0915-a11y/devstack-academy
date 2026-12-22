package sb_a1;
import java.util.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
class ListIsFull extends RuntimeException {}
record ItemDto(long id, String name, boolean done) {}
record ItemsResponse(List<ItemDto> items) {}
record NewItem(@NotBlank String name) {}
@Service class ItemService {
  private final ItemRepository items;
  ItemService(ItemRepository items) { this.items = items; }
  ItemDto add(long listId, String name) {
    if (items.countByListId(listId) >= 500) throw new ListIsFull();
    var item = items.save(new Item(listId, name, false));
    return new ItemDto(item.getId(), item.getName(), item.isDone());
  }
  List<ItemDto> itemsOf(long listId) { return List.of(); }
}
@RestController class ItemController {
  private final ItemService service;
  ItemController(ItemService service) { this.service = service; }
  @GetMapping("/lists/{listId}/items") ItemsResponse items(@PathVariable long listId) { return new ItemsResponse(service.itemsOf(listId)); }
  @PostMapping("/lists/{listId}/items") ItemDto add(@PathVariable long listId, @Valid @RequestBody NewItem input) { return service.add(listId, input.name()); }
}
