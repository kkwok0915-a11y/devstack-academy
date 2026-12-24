package e11;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

// Lesson: Events and work in the background
//
// `place` publishes the event OrderPlaced, inside a transaction. This class does not know
// who listens. (A real one would also save the order.)

@Service
public class OrderService {

  private final ApplicationEventPublisher events;

  OrderService(ApplicationEventPublisher events) {
    this.events = events;
  }

  public void place(String customer, int cents) {
    // your code here
  }
}
