package sb_5x;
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
@SpringBootTest(classes = App.class, properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class LessonTest {
  @Autowired OrderRepository orders; @Autowired EntityManagerFactory factory;
  @Test void oneQuery() {
    orders.save(new Order(1, "a", "b")); orders.save(new Order(1, "c"));
    var s = factory.unwrap(SessionFactory.class).getStatistics();
    s.clear(); assertThat(orders.findWithLinesByCustomerId(1)).hasSize(2).allSatisfy(o -> assertThat(o.lines).isNotEmpty()); assertThat(s.getPrepareStatementCount()).isEqualTo(1);
    s.clear(); assertThat(orders.loadWithLines(1)).hasSize(2).allSatisfy(o -> assertThat(o.lines).isNotEmpty()); assertThat(s.getPrepareStatementCount()).isEqualTo(1);
  }
}
