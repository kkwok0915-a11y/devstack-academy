package sb_4x;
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

@Entity
@Table(name = "members")
class Member {
  @Id
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private Long id;
  private long listId;
  private String userId;

  protected Member() {}
}

interface MemberRepository extends JpaRepository<Member, Long> {
  // Is this person a member of this list?
  boolean existsByListIdAndUserId(long listId, String userId);
}

@Service
class MemberService {
  private final MemberRepository members;
  MemberService(MemberRepository members) { this.members = members; }

  @Transactional(readOnly = true)
  public boolean isMember(long listId, String userId) {
    return members.existsByListIdAndUserId(listId, userId);
  }
}
