package sb_4;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.transaction.support.TransactionTemplate;
@SpringBootTest(classes = App.class)
class LessonTest {
  @Autowired ItemRepository items; @Autowired ItemService service; @Autowired TransactionTemplate tx;
  @Test void entities() {
    var milk = items.save(new Item(7, "Milk", false)); items.save(new Item(7, "Bread", false)); items.save(new Item(7, "Apples", true)); items.save(new Item(8, "Tea", false));
    assertThat(service.openItems(7)).extracting(Item::getName).containsExactly("Bread", "Milk");
    service.finish(milk.getId()); // without a call of save()
    assertThat(service.openItems(7)).extracting(Item::getName).containsExactly("Bread");
    assertThat(items.countByListId(7)).isEqualTo(3);
    assertThatThrownBy(() -> service.finish(999)).isInstanceOf(ItemNotFound.class);
    assertThatThrownBy(() -> items.deleteFinished(7)).satisfies(e -> System.out.println("LESSON sb-4 delete without a transaction: " + e));
    int deleted = tx.execute(s -> items.deleteFinished(7));
    assertThat(deleted).isEqualTo(2);
  }
}
