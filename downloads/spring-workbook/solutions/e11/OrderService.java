package e11;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

  private final ApplicationEventPublisher events;

  OrderService(ApplicationEventPublisher events) {
    this.events = events;
  }

  @Transactional
  public void place(String customer, int cents) {
    events.publishEvent(new OrderPlaced(customer, cents));
  }
}
