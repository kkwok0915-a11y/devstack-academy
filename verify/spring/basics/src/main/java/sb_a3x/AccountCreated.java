package sb_a3x;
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

record AccountCreated(String email) {}

@Service
class AccountService {

  private final AccountRepository accounts;
  private final ApplicationEventPublisher events;

  AccountService(AccountRepository accounts, ApplicationEventPublisher events) {
    this.accounts = accounts;
    this.events = events;
  }

  @Transactional
  public void create(String email) {
    accounts.save(new Account(email));
    events.publishEvent(new AccountCreated(email));
  }
}

@Component
class SendWelcome {

  private final Mailer mailer;

  SendWelcome(Mailer mailer) { this.mailer = mailer; }

  @Async                       // in another thread
  @TransactionalEventListener  // after the account is saved
  public void on(AccountCreated event) {
    mailer.welcome(event.email());
  }
}
