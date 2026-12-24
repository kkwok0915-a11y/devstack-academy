package mb_2;
import java.util.*;
import org.springframework.stereotype.Service;
@Service class ItemService { List<ItemController.ItemDto> itemsOf(long listId) { return List.of(new ItemController.ItemDto(UUID.fromString("0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10"), "Milk", false)); } }
