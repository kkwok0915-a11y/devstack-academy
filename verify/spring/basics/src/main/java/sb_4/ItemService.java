package sb_4;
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

@Service
class ItemService {

  private final ItemRepository items;

  ItemService(ItemRepository items) {
    this.items = items;
  }

  @Transactional(readOnly = true)
  public List<Item> openItems(long listId) {
    return items.findByListIdAndDoneFalseOrderByName(listId);
  }

  @Transactional
  public void finish(long id) {
    Item item = items.findById(id).orElseThrow(ItemNotFound::new);
    item.finish(); // saved when the transaction ends
  }
}
