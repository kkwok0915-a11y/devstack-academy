package e03;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/books")
class BookController {

  record Book(long id, String title, String author) {}

  private static final List<Book> BOOKS = List.of(
      new Book(1, "Slow mornings", "Mia"),
      new Book(2, "Night trains", "Tom"),
      new Book(3, "Salt", "Mia"));

  @GetMapping
  List<Book> list(@RequestParam(required = false) String author) {
    return BOOKS.stream()
        .filter(book -> author == null || book.author().equals(author))
        .toList();
  }

  @GetMapping("/{id}")
  Book one(@PathVariable long id) {
    return BOOKS.stream()
        .filter(book -> book.id() == id)
        .findFirst()
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
  }
}
