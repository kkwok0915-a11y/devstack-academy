package sb_p1;
import java.util.*;
import org.springframework.stereotype.*;
record ShoppingList(long id, String name) {}
@Service class ListService { final List<Long> deleted = new ArrayList<>(); ShoppingList find(long id) { return new ShoppingList(id, "Groceries"); } void delete(long id) { deleted.add(id); } }
@Component class MemberRepository { boolean existsByListIdAndUserId(long listId, String userId) { return listId == 7 && userId.equals("mia"); } }
