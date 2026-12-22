package mb_2x;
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

// app.get('/lists/:listId/members', async (req, res) => {
//   const members = await listMembers(req.params.listId);
//   res.json({ members });
// });

@RestController
class MemberController {

  record MemberDto(UUID id, String name) {}
  record MembersResponse(List<MemberDto> members) {}

  private final MemberService service;

  MemberController(MemberService service) { this.service = service; }

  @GetMapping("/lists/{listId}/members")
  MembersResponse members(@PathVariable long listId) {
    return new MembersResponse(service.membersOf(listId));
  }
}
