package sb_5x;
import module java.base;
import org.springframework.boot.*;
import org.springframework.boot.autoconfigure.*;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.*;
import org.springframework.core.Ordered;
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

interface OrderRepository extends JpaRepository<Order, Long> {

  // With an annotation
  @EntityGraph(attributePaths = "lines")
  List<Order> findWithLinesByCustomerId(long customerId);

  // With your own text
  @Query("""
      select o from Order o
      left join fetch o.lines
      where o.customerId = :customerId
      """)
  List<Order> loadWithLines(long customerId);
}
