package e07;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.concurrent.Callable;
import java.util.concurrent.Executors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.SpringBootTest.WebEnvironment;

@SpringBootTest(webEnvironment = WebEnvironment.NONE)
class BookingServiceTest {

  @Autowired private BookingService service;
  @Autowired private ConcertRepository concerts;
  @Autowired private BookingRepository bookings;

  private long concertWith(int seats) {
    return concerts.save(new Concert(seats)).getId();
  }

  private int freeSeats(long id) {
    return concerts.findById(id).orElseThrow().getFreeSeats();
  }

  @Test
  void takesASeat() {
    long id = concertWith(2);
    service.book(id, "Mia");
    assertThat(freeSeats(id)).isEqualTo(1);
    assertThat(bookings.findByConcertId(id)).extracting(Booking::getName).containsExactly("Mia");
  }

  @Test
  void refusesWhenItIsSoldOut() {
    long id = concertWith(0);
    assertThatThrownBy(() -> service.book(id, "Mia")).isInstanceOf(SoldOut.class);
    assertThat(bookings.findByConcertId(id)).isEmpty();
  }

  @Test
  void aFailedBookingGivesTheSeatBack() {
    long id = concertWith(1);
    assertThatThrownBy(() -> service.book(id, "  ")).isInstanceOf(IllegalArgumentException.class);
    assertThat(freeSeats(id)).isEqualTo(1);
  }

  @Test
  void neverSellsMoreSeatsThanThereAre() throws Exception {
    long id = concertWith(3);
    try (var people = Executors.newFixedThreadPool(10)) {
      people.invokeAll(IntStream.range(0, 10)
          .mapToObj(i -> (Callable<Void>) () -> {
            service.book(id, "Person " + i);
            return null;
          }).toList());
    }
    assertThat(bookings.findByConcertId(id)).hasSize(3);
    assertThat(freeSeats(id)).isZero();
  }
}
