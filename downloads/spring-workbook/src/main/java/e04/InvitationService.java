package e04;

// Lesson: Constructor injection
//
// 1. Let Spring find this class, and let it pass in a GuestRepository and a Mailer.
//    Write no field with @Autowired.
// 2. `invite` sends "You are invited" to every guest, but only once to the same address.
//    It returns the number of messages.

public class InvitationService {

  public int invite(long partyId) {
    return 0; // your code here
  }
}
