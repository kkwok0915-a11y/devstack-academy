package e07;

import org.springframework.stereotype.Service;

// Lesson: Spring Data JPA and transactions
//
// `book` takes a seat and saves a booking.
//
// 1. If no seat is free, throw SoldOut.
// 2. If the booking fails, for example because the name is empty, the seat must be free
//    again. Call takeSeat() first, then create the booking, and let a transaction undo it.
// 3. Ten people click at the same moment, and three seats are left. Exactly three of them
//    get one. Lock the row of the concert while you count.

@Service
public class BookingService {

  private final ConcertRepository concerts;
  private final BookingRepository bookings;

  BookingService(ConcertRepository concerts, BookingRepository bookings) {
    this.concerts = concerts;
    this.bookings = bookings;
  }

  public void book(long concertId, String name) {
    // your code here
  }
}
