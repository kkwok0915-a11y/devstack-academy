package mb_2x;
import java.util.*;
import org.springframework.stereotype.Service;
@Service class MemberService { List<MemberController.MemberDto> membersOf(long listId) { return List.of(new MemberController.MemberDto(UUID.randomUUID(), "Mia")); } }
