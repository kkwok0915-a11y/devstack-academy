package sb_i1;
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
  @Test void createChangeDelete() throws Exception {
    var added = mvc.post().uri("/items").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Milk\",\"quantity\":2}").exchange();
    assertThat(added).hasStatus(HttpStatus.CREATED).hasHeader("Location", "/items/1");
    System.out.println("LESSON sb-i1 " + added.getResponse().getContentAsString());
    var changed = mvc.patch().uri("/items/1").contentType(MediaType.APPLICATION_JSON).content("{\"done\":true}");
    assertThat(changed).hasStatusOk().bodyJson().isLenientlyEqualTo("{\"done\":true,\"quantity\":2}");
    assertThat(mvc.delete().uri("/items/1")).hasStatus(HttpStatus.NO_CONTENT);
    assertThat(mvc.delete().uri("/items/1")).hasStatus(HttpStatus.NOT_FOUND);
    assertThat(mvc.patch().uri("/items/9").contentType(MediaType.APPLICATION_JSON).content("{}")).hasStatus(HttpStatus.NOT_FOUND);
    // what happens when a client leaves out the number?
    var missing = mvc.post().uri("/items").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Milk\"}").exchange();
    System.out.println("LESSON sb-i1 without quantity: " + missing.getResponse().getStatus() + " " + missing.getResponse().getContentAsString());
  }
}
