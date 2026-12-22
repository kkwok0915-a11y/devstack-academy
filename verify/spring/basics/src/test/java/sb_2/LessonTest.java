package sb_2;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
@SpringBootTest(classes = App.class)
class LessonTest {
  @Autowired EnrollmentService service;
  @Test void injected() {
    assertThat(service.isOpen(3)).isTrue();
    assertThat(service.isOpen(0)).isFalse();
    assertThat(service.isOpen(9)).isFalse();
  }
  @Test void withoutSpring() { assertThat(new EnrollmentService(id -> Optional.of(new Course(0))).isOpen(1)).isFalse(); }
}
