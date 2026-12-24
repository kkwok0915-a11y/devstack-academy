package sb_i1x;
import org.springframework.stereotype.*;
record ShoppingList(long id, String name) {}
@Service class ListService { ShoppingList add(String name) { return new ShoppingList(7, name); } void delete(long id) {} }
