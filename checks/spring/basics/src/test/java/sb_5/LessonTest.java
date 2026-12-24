package sb_5;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.springframework.transaction.support.TransactionTemplate;
@SpringBootTest(classes = App.class, properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class LessonTest {
  @Autowired ShoppingListRepository lists; @Autowired EntityManagerFactory factory; @Autowired TransactionTemplate tx;
  long queries(Runnable work) { var s = factory.unwrap(SessionFactory.class).getStatistics(); s.clear(); tx.executeWithoutResult(x -> work.run()); return s.getPrepareStatementCount(); }
  @Test void counts() {
    for (int i = 0; i < 50; i++) { var list = new ShoppingList("mia", "List " + i); list.add("Milk", false); list.add("Bread", true); lists.save(list); }
    var empty = new ShoppingList("tom", "Empty"); empty.add("Done", true); lists.save(empty);
    long lazy = queries(() -> lists.findByOwnerId("mia").forEach(l -> assertThat(l.items).hasSize(2)));
    long graph = queries(() -> { var all = lists.findWithItemsByOwnerId("mia"); assertThat(all).hasSize(50); all.forEach(l -> assertThat(l.items).hasSize(2)); });
    System.out.println("LESSON sb-5 lazy: " + lazy + " queries, with EntityGraph: " + graph);
    assertThat(lazy).isEqualTo(51);
    assertThat(graph).isEqualTo(1);
    var summaries = new ArrayList<ShoppingListRepository.Summary>();
    assertThat(queries(() -> summaries.addAll(lists.summariesOf("mia")))).isEqualTo(1);
    assertThat(summaries).hasSize(50).allSatisfy(s -> assertThat(s.getOpenItems()).isEqualTo(1));
    assertThat(lists.summariesOf("tom")).singleElement().satisfies(s -> { assertThat(s.getName()).isEqualTo("Empty"); assertThat(s.getOpenItems()).isZero(); });
  }
}
