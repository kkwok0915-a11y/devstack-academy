package sb_i1;
import java.util.*;
import org.springframework.stereotype.*;
record Item(long id, String name, int quantity, boolean done) {}
@Service class ItemService {
  final Map<Long, Item> items = new TreeMap<>();
  Item add(String name, int quantity) { var item = new Item(items.size() + 1, name, quantity, false); items.put(item.id(), item); return item; }
  Item change(long id, Boolean done, Integer quantity) {
    var old = Optional.ofNullable(items.get(id)).orElseThrow(ItemNotFound::new);
    var item = new Item(id, old.name(), quantity == null ? old.quantity() : quantity, done == null ? old.done() : done);
    items.put(id, item); return item;
  }
  void delete(long id) { if (items.remove(id) == null) throw new ItemNotFound(); }
}
