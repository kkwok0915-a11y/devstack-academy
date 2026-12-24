package e07;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BookingService {

  private final ConcertRepository concerts;
  private final BookingRepository bookings;

  BookingService(ConcertRepository concerts, BookingRepository bookings) {
    this.concerts = concerts;
    this.bookings = bookings;
  }

  @Transactional
  public void book(long concertId, String name) {
    // Everybody else who wants this concert waits here until we are finished.
    var concert = concerts.findAndLock(concertId).orElseThrow();
    if (concert.getFreeSeats() == 0) throw new SoldOut();

    concert.takeSeat();
    bookings.save(new Booking(concertId, name));
  }
}
