package sb_a3;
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
  @Autowired ItemService service; @Autowired PushSender push; @Autowired TransactionTemplate tx;
  @Test void afterCommitInTheBackground() throws Exception {
    service.add(7, "Milk");
    var sent = push.sent.poll(3, TimeUnit.SECONDS);
    System.out.println("LESSON sb-a3 " + sent + ", test runs in " + Thread.currentThread());
    assertThat(sent.text()).isEqualTo("Milk is on the list");
    assertThat(sent.thread()).isNotEqualTo(Thread.currentThread().toString());
    tx.executeWithoutResult(status -> { service.add(7, "Bread"); status.setRollbackOnly(); });
    assertThat(push.sent.poll(500, TimeUnit.MILLISECONDS)).isNull();
  }
}
