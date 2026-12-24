package e07;

import jakarta.persistence.LockModeType;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;

public interface ConcertRepository extends JpaRepository<Concert, Long> {

  @Lock(LockModeType.PESSIMISTIC_WRITE)
  @Query("select c from Concert c where c.id = :id")
  Optional<Concert> findAndLock(long id);
}
