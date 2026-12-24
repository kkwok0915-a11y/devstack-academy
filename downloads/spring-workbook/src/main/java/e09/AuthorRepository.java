package e09;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

// Lesson: Fixing the N+1 query problem
//
// With 20 authors, both methods below lead to 21 queries.
//
// 1. Change `findAllByOrderByName`, so that it also loads the books, all in one query.
// 2. The overview only needs a name and a number. Write a query for `overview` that lets
//    the database count. Authors without a book count too, with 0. Sort by name.

public interface AuthorRepository extends JpaRepository<Author, Long> {

  record Row(String name, long books) {}

  List<Author> findAllByOrderByName();

  @Query("select new e09.AuthorRepository$Row(a.name, 0) from Author a") // your query here
  List<Row> overview();
}
