package sb_2x;
import java.util.*;
import org.springframework.stereotype.*;
record Member(String email) {}
@Component class MemberRepository { final List<Member> saved = new ArrayList<>(); void save(Member m) { saved.add(m); } }
@Component class Mailer { final List<String> sent = new ArrayList<>(); void sendInvitation(String email) { sent.add(email); } }
