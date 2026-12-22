package sb_5;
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

interface ShoppingListRepository extends JpaRepository<ShoppingList, Long> {

  // 1 query now, and 1 more for the items of each list later
  List<ShoppingList> findByOwnerId(String ownerId);

  // 1 query for everything
  @EntityGraph(attributePaths = "items")
  List<ShoppingList> findWithItemsByOwnerId(String ownerId);

  // 1 small query, when a name and a number are enough
  @Query("""
      select l.name as name, count(i) as openItems
      from ShoppingList l left join l.items i on i.done = false
      where l.ownerId = :ownerId
      group by l.id, l.name
      """)
  List<Summary> summariesOf(String ownerId);

  interface Summary {
    String getName();
    long getOpenItems();
  }
}
