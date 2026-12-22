package sb_2x;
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

@Service
public class InvitationService {

  private final MemberRepository members;
  private final Mailer mailer;

  public InvitationService(MemberRepository members, Mailer mailer) {
    this.members = members;
    this.mailer = mailer;
  }

  public void invite(String email) {
    members.save(new Member(email));
    mailer.sendInvitation(email);
  }
}
