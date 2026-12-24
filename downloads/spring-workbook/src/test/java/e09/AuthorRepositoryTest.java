package e09;

import static org.assertj.core.api.Assertions.assertThat;

import e09.AuthorRepository.Row;
import jakarta.persistence.EntityManager;
import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

@DataJpaTest
class AuthorRepositoryTest {

  @Autowired private AuthorRepository authors;
  @Autowired private EntityManager entities;
  @Autowired private EntityManagerFactory factory;
  private Statistics statistics;

  @BeforeEach
  void fill() {
    authors.save(new Author("Tom", "Night trains"));
    authors.save(new Author("Ana"));
    authors.save(new Author("Mia", "Salt", "Slow mornings"));
    entities.flush();
    entities.clear();
    statistics = factory.unwrap(SessionFactory.class).getStatistics();
    statistics.clear();
  }

  @Test
  void loadsAuthorsAndBooksWithOneQuery() {
    var titles = authors.findAllByOrderByName().stream()
        .map(author -> author.getName() + ": " + author.getBooks().size()).toList();
    assertThat(titles).containsExactly("Ana: 0", "Mia: 2", "Tom: 1");
    assertThat(statistics.getPrepareStatementCount()).as("number of queries").isEqualTo(1);
  }

  @Test
  void countsInTheDatabase() {
    assertThat(authors.overview()).containsExactly(new Row("Ana", 0), new Row("Mia", 2), new Row("Tom", 1));
    assertThat(statistics.getPrepareStatementCount()).as("number of queries").isEqualTo(1);
    assertThat(statistics.getEntityLoadCount()).as("number of loaded entities").isZero();
  }
}
