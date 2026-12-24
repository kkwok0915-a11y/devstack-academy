package e04;

import java.util.List;

interface GuestRepository {
  List<String> emailsFor(long partyId);
}
