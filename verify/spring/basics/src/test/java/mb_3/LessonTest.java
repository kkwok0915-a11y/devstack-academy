package mb_3;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import tools.jackson.databind.json.JsonMapper;
@SpringBootTest(classes = App.class)
class LessonTest {
  @Autowired JsonMapper json;
  @Test void date() {
    String text = json.writeValueAsString(ItemDto.from(new Item()));
    System.out.println("LESSON mb-3 " + text);
    assertThat(text).contains("\"note\":null", "\"category\":\"food\"", "\"updatedAt\":\"2026-12-22T06:30:00Z\"");
    System.out.println("LESSON mb-3 Instant without truncating: " + json.writeValueAsString(Instant.parse("2026-12-22T06:30:00.123456Z")));
  }
}
