package mb_3;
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
import java.time.temporal.ChronoUnit;

record ItemDto(
    UUID id,
    String name,
    boolean done,
    String note,
    String category,
    Instant updatedAt) {

  static ItemDto from(Item item) {
    return new ItemDto(
        item.getId(),
        item.getName(),
        item.isDone(),
        item.getNote(),
        item.getCategory().name().toLowerCase(Locale.ROOT),
        item.getUpdatedAt().truncatedTo(ChronoUnit.SECONDS));
  }
}
