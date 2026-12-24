package e13;

import org.springframework.stereotype.Component;

// The rule "is this note yours?" gets its own class, so that other methods can use it too.

@Component("notes")
public class NoteAccess {

  private final NoteStore store;

  NoteAccess(NoteStore store) {
    this.store = store;
  }

  // False if the note belongs to somebody else, or if there is no such note
  public boolean isOwner(long noteId, String person) {
    return true; // your code here
  }
}
