package e07;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Concert {

  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;

  private int freeSeats;

  protected Concert() {} // for Hibernate

  public Concert(int freeSeats) {
    this.freeSeats = freeSeats;
  }

  public void takeSeat() {
    freeSeats -= 1;
  }

  public Long getId() { return id; }
  public int getFreeSeats() { return freeSeats; }
}
