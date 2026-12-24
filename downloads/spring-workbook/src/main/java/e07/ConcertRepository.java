package e07;

import org.springframework.data.jpa.repository.JpaRepository;

// Add a method here that reads one concert and locks its row until the transaction ends.
// Look for @Lock and LockModeType.PESSIMISTIC_WRITE.

public interface ConcertRepository extends JpaRepository<Concert, Long> {}
