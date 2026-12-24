package e05;

// Lesson: Create, change and delete
//
//   POST   /todos      {"text": "Buy milk"}   201, the address in the header Location, the todo
//   GET    /todos/1                           200 and the todo
//   PATCH  /todos/1    {"done": true}         200 and the changed todo
//                      {"text": "Buy tea"}    a field that is missing stays as it is
//   DELETE /todos/1                           204
//
// For a todo that does not exist, the last three answer with 404.

class TodoController {

  private final TodoStore store;

  TodoController(TodoStore store) {
    this.store = store;
  }

  // your code here
}
