package e09;

import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface AuthorRepository extends JpaRepository<Author, Long> {

  record Row(String name, long books) {}

  @EntityGraph(attributePaths = "books")
  List<Author> findAllByOrderByName();

  @Query("""
      select new e09.AuthorRepository$Row(a.name, count(b))
      from Author a left join a.books b
      group by a.id, a.name
      order by a.name
      """)
  List<Row> overview();
}
