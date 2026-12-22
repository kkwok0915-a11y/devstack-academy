package sb_a2x;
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
import org.springframework.resilience.annotation.*;
import org.springframework.web.client.*;
import org.springframework.web.service.annotation.*;
import org.springframework.web.service.registry.ImportHttpServices;
import org.slf4j.*;

@HttpExchange("/suggestions")
interface SuggestionClient {

  @GetExchange("/{listId}")
  List<String> forList(@PathVariable long listId);
}

@Service
class SuggestionService {

  private final SuggestionClient client;

  SuggestionService(SuggestionClient client) { this.client = client; }

  @Retryable(includes = ResourceAccessException.class, maxRetries = 2, delay = 200)
  public List<String> forList(long listId) {
    return client.forList(listId);
  }
}
