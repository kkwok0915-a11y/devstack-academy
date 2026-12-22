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
import sb_a2.PriceClient.Price;
@Service
class PriceService {

  private final PriceClient client;

  PriceService(PriceClient client) {
    this.client = client;
  }

  // One attempt and at most two more, after about 200 and 400 milliseconds
  @Retryable(
      includes = {ResourceAccessException.class, HttpServerErrorException.class},
      maxRetries = 2, delay = 200, multiplier = 2, jitter = 50)
  public Price priceOf(String product) {
    return client.priceOf(product);
  }
}

@Service
class OfferService {

  private static final Logger log = LoggerFactory.getLogger(OfferService.class);
  private final PriceService prices;

  OfferService(PriceService prices) {
    this.prices = prices;
  }

  // No price is better than no answer
  Optional<Price> offerFor(String product) {
    try {
      return Optional.of(prices.priceOf(product));
    } catch (RestClientException e) {
      log.warn("No price for {}", product, e);
      return Optional.empty();
    }
  }
}
