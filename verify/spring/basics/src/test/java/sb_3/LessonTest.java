package sb_3;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
@SpringBootTest(classes = App.class, properties = "spring.mvc.problemdetails.enabled=true") @AutoConfigureMockMvc
class LessonTest {
  @Autowired MockMvcTester mvc;
  @Test void input() throws Exception {
    assertThat(mvc.post().uri("/items").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Milk\",\"quantity\":2}")).hasStatusOk();
    var wrong = mvc.post().uri("/items").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\",\"quantity\":0}").exchange();
    System.out.println("LESSON sb-3 " + wrong.getResponse().getContentType() + " " + wrong.getResponse().getContentAsString());
    assertThat(wrong).hasStatus(HttpStatus.BAD_REQUEST).hasContentTypeCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON);
    assertThat(wrong).bodyJson().extractingPath("$.fields").asArray().containsExactlyInAnyOrder("name", "quantity");
    var broken = mvc.post().uri("/items").contentType(MediaType.APPLICATION_JSON).content("{\"name\":").exchange();
    System.out.println("LESSON sb-3 broken JSON: " + broken.getResponse().getStatus() + " " + broken.getResponse().getContentAsString());
    var get = mvc.get().uri("/items").exchange();
    System.out.println("LESSON sb-3 wrong method: " + get.getResponse().getStatus() + " " + get.getResponse().getContentAsString());
  }
}
