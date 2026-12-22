package sb_1x;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

@RestController
@RequestMapping("/books")
class BookController {

  record BookDto(long id, String title) {}

  private final BookService books;

  BookController(BookService books) { this.books = books; }

  @GetMapping
  List<BookDto> byAuthor(@RequestParam String author) {
    return books.by(author);
  }

  @GetMapping("/{id}")
  BookDto one(@PathVariable long id) {
    return books.find(id);
  }
}
