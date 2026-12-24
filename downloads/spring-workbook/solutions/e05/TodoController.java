package e05;

import java.net.URI;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/todos")
class TodoController {

  record NewTodo(String text) {}

  // Boolean and not boolean, so that a missing field is null
  record Changes(String text, Boolean done) {}

  private final TodoStore store;

  TodoController(TodoStore store) {
    this.store = store;
  }

  @PostMapping
  ResponseEntity<Todo> add(@RequestBody NewTodo input) {
    var todo = store.add(input.text());
    return ResponseEntity.created(URI.create("/todos/" + todo.id())).body(todo);
  }

  @GetMapping("/{id}")
  Todo one(@PathVariable long id) {
    return store.find(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }

  @PatchMapping("/{id}")
  Todo change(@PathVariable long id, @RequestBody Changes changes) {
    var todo = one(id);
    return store.save(new Todo(
        id,
        changes.text() != null ? changes.text() : todo.text(),
        changes.done() != null ? changes.done() : todo.done()));
  }

  @DeleteMapping("/{id}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@PathVariable long id) {
    if (!store.delete(id)) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
  }
}
