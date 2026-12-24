package e07;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Booking {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private long concertId;
  private String name;

  protected Booking() {} // for Hibernate

  public Booking(long concertId, String name) {
    if (name.isBlank()) throw new IllegalArgumentException("A booking needs a name");
    this.concertId = concertId;
    this.name = name;
  }

  public String getName() { return name; }
}
