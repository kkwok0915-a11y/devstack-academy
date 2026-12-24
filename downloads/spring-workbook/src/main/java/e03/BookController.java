package e03;

import java.util.List;

// Lesson: Controllers that return data
//
//   GET /books              all books
//   GET /books?author=Mia   the books of one author
//   GET /books/2            one book, or 404 if there is no such book

class BookController {

  record Book(long id, String title, String author) {}

  private static final List<Book> BOOKS = List.of(
      new Book(1, "Slow mornings", "Mia"),
      new Book(2, "Night trains", "Tom"),
      new Book(3, "Salt", "Mia"));

  // your code here
}
