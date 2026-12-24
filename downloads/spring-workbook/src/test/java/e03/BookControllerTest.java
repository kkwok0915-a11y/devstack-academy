package e03;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

class BookControllerTest {

  private final MockMvcTester http = MockMvcTester.of(new BookController());

  @Test
  void listsAllBooks() {
    assertThat(http.get().uri("/books")).hasStatusOk()
        .bodyJson().extractingPath("$[*].id").asArray().containsExactly(1, 2, 3);
  }

  @Test
  void listsTheBooksOfOneAuthor() {
    assertThat(http.get().uri("/books?author=Mia")).hasStatusOk()
        .bodyJson().extractingPath("$[*].title").asArray().containsExactly("Slow mornings", "Salt");
  }

  @Test
  void showsOneBook() {
    assertThat(http.get().uri("/books/2")).hasStatusOk()
        .bodyJson().extractingPath("$.title").isEqualTo("Night trains");
  }

  @Test
  void anUnknownBookIsNotFound() {
    assertThat(http.get().uri("/books/2")).hasStatusOk();
    assertThat(http.get().uri("/books/99")).hasStatus(404);
  }
}
