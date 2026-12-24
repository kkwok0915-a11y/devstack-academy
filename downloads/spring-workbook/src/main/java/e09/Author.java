package e09;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import java.util.ArrayList;
import java.util.List;

@Entity
public class Author {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private String name;

  @OneToMany(mappedBy = "author", cascade = CascadeType.PERSIST)
  private List<Book> books = new ArrayList<>();

  protected Author() {} // for Hibernate

  public Author(String name, String... titles) {
    this.name = name;
    for (String title : titles) books.add(new Book(this, title));
  }

  public String getName() { return name; }
  public List<Book> getBooks() { return books; }
}
