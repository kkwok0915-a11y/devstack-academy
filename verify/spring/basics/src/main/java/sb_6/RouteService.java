package sb_6;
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

// In application.yaml: spring.threads.virtual.enabled: true

@Service
class RouteService {

  private final RouteClient client;

  RouteService(RouteClient client) {
    this.client = client;
  }

  // The route server is small. At most 20 requests may ask it at the same time.
  @ConcurrencyLimit(20)
  public Route find(String from, String to) {
    return client.find(from, to);
  }
}

@Configuration
@EnableResilientMethods
class ResilienceConfig {}
