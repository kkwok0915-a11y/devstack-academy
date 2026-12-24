package e09;

import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;

@Entity
public class Book {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  @ManyToOne(fetch = FetchType.LAZY)
  private Author author;

  private String title;

  protected Book() {} // for Hibernate

  Book(Author author, String title) {
    this.author = author;
    this.title = title;
  }

  public String getTitle() { return title; }
}
