package e05;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

class TodoControllerTest {

  private final TodoStore store = new TodoStore();
  private final MockMvcTester http = MockMvcTester.of(new TodoController(store));

  @Test
  void addsATodo() {
    var answer = http.post().uri("/todos").contentType(MediaType.APPLICATION_JSON)
        .content("{\"text\": \"Buy milk\"}").exchange();
    assertThat(answer).hasStatus(201).hasHeader("Location", "/todos/1");
    assertThat(answer).bodyJson().extractingPath("$.text").isEqualTo("Buy milk");
    assertThat(store.find(1)).isPresent();
  }

  @Test
  void showsATodo() {
    store.add("Buy milk");
    assertThat(http.get().uri("/todos/1")).hasStatusOk()
        .bodyJson().extractingPath("$.done").isEqualTo(false);
  }

  @Test
  void changesOnlyWhatWasSent() {
    store.add("Buy milk");
    assertThat(patch(1, "{\"done\": true}")).hasStatusOk();
    assertThat(store.find(1)).contains(new Todo(1, "Buy milk", true));
    assertThat(patch(1, "{\"text\": \"Buy tea\"}")).hasStatusOk();
    assertThat(store.find(1)).contains(new Todo(1, "Buy tea", true));
  }

  @Test
  void deletesATodo() {
    store.add("Buy milk");
    assertThat(http.delete().uri("/todos/1")).hasStatus(204);
    assertThat(store.find(1)).isEmpty();
    assertThat(http.delete().uri("/todos/1")).hasStatus(404);
  }

  @Test
  void whatDoesNotExistCannotBeChanged() {
    store.add("Buy milk");
    assertThat(patch(1, "{\"done\": true}")).hasStatusOk();
    assertThat(patch(99, "{\"done\": true}")).hasStatus(404);
    assertThat(http.get().uri("/todos/99")).hasStatus(404);
  }

  private org.springframework.test.web.servlet.assertj.MvcTestResult patch(long id, String json) {
    return http.patch().uri("/todos/" + id).contentType(MediaType.APPLICATION_JSON).content(json).exchange();
  }
}
