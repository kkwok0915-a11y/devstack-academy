package e04;

import java.util.Set;
import java.util.TreeSet;
import org.springframework.stereotype.Service;

@Service
public class InvitationService {

  private final GuestRepository guests;
  private final Mailer mailer;

  InvitationService(GuestRepository guests, Mailer mailer) {
    this.guests = guests;
    this.mailer = mailer;
  }

  public int invite(long partyId) {
    Set<String> emails = new TreeSet<>(guests.emailsFor(partyId));
    emails.forEach(email -> mailer.send(email, "You are invited"));
    return emails.size();
  }
}
