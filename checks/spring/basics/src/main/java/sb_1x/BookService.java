package sb_1x;
import java.util.*;
import org.springframework.stereotype.Service;
@Service class BookService {
  List<BookController.BookDto> by(String author) { return author.equals("Mia") ? List.of(new BookController.BookDto(7, "First")) : List.of(); }
  BookController.BookDto find(long id) { return new BookController.BookDto(id, "Book " + id); }
}
