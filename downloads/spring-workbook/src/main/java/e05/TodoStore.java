package e05;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

// Keeps the todos in memory. There is nothing to do here.
public class TodoStore {

  private final Map<Long, Todo> todos = new ConcurrentHashMap<>();
  private final AtomicLong lastId = new AtomicLong();

  public Todo add(String text) {
    var todo = new Todo(lastId.incrementAndGet(), text, false);
    todos.put(todo.id(), todo);
    return todo;
  }

  public Optional<Todo> find(long id) {
    return Optional.ofNullable(todos.get(id));
  }

  public Todo save(Todo todo) {
    todos.put(todo.id(), todo);
    return todo;
  }

  // Returns false if there was no such todo
  public boolean delete(long id) {
    return todos.remove(id) != null;
  }
}
