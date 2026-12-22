package mb_13;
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
import com.eatthepath.pushy.apns.*;
import com.eatthepath.pushy.apns.auth.ApnsSigningKey;
import com.eatthepath.pushy.apns.util.*;
import org.springframework.beans.factory.annotation.Value;

// With the library Pushy, which looks after the connection and the token
@Component
class TellMembers {

  private final ApnsClient apple;
  private final DeviceRepository devices;

  TellMembers(ApnsClient apple, DeviceRepository devices) {
    this.apple = apple;
    this.devices = devices;
  }

  @Async
  @TransactionalEventListener
  public void on(ItemAdded event) {
    String payload = new SimpleApnsPayloadBuilder()
        .setAlertBody(event.name() + " is on the list")
        .setSound("default")
        .addCustomProperty("listId", event.listId())
        .build();

    for (String token : devices.tokensOfMembers(event.listId())) {
      var push = new SimpleApnsPushNotification(token, "com.example.shopping", payload);
      apple.sendNotification(push).thenAccept(answer -> {
        if (answer.getStatusCode() == 410) devices.delete(token);
      });
    }
  }
}

@Configuration
class PushConfig {

  @Bean
  ApnsClient apple(
      @Value("${apns.key-file}") File key,
      @Value("${apns.team-id}") String teamId,
      @Value("${apns.key-id}") String keyId) throws Exception {
    return new ApnsClientBuilder()
        .setApnsServer(ApnsClientBuilder.PRODUCTION_APNS_HOST)
        .setSigningKey(ApnsSigningKey.loadFromPkcs8File(key, teamId, keyId))
        .build();
  }
}
