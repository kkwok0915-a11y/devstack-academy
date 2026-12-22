package sb_a3;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.http.*;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.validation.annotation.Validated;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import jakarta.persistence.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.*;
import org.springframework.transaction.event.*;

record ItemAdded(long listId, String name) {}

@Service
class ItemService {

  private final ItemRepository items;
  private final ApplicationEventPublisher events;

  ItemService(ItemRepository items, ApplicationEventPublisher events) {
    this.items = items;
    this.events = events;
  }

  @Transactional
  public Item add(long listId, String name) {
    Item item = items.save(new Item(listId, name, false));
    events.publishEvent(new ItemAdded(listId, name));
    return item;
  }
}

@Component
class TellMembers {

  private final PushSender push;

  TellMembers(PushSender push) {
    this.push = push;
  }

  @Async
  @TransactionalEventListener
  public void on(ItemAdded event) {
    push.toMembersOf(event.listId(), event.name() + " is on the list");
  }
}

@Configuration
@EnableAsync
class BackgroundConfig {}
