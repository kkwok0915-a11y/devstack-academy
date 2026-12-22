package mb_2;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
@SpringBootTest(classes = App.class) @AutoConfigureMockMvc
class LessonTest {
  @Autowired MockMvcTester mvc;
  @Test void sameJsonAsNode() throws Exception {
    var answer = mvc.get().uri("/lists/7/items").exchange().getResponse().getContentAsString();
    assertThat(answer).isEqualTo("{\"items\":[{\"id\":\"0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10\",\"name\":\"Milk\",\"done\":false}]}");
  }
}
