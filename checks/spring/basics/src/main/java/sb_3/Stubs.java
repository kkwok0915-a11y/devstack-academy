package sb_3;
import org.springframework.stereotype.*;
record Item(String name, int quantity) {}
@Service class ItemService { Item add(String name, int quantity) { return new Item(name, quantity); } }
