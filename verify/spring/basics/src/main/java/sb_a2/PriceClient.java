package sb_a2;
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

// Spring writes the code behind this interface
@HttpExchange("/prices")
interface PriceClient {

  record Price(String product, int cents) {}

  @GetExchange("/{product}")
  Price priceOf(@PathVariable String product);
}

@Configuration
@ImportHttpServices(group = "prices", types = PriceClient.class)
@EnableResilientMethods
class PriceConfig {}
