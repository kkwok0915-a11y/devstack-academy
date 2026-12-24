package e13;

import org.springframework.stereotype.Component;

@Component("notes")
public class NoteAccess {

  private final NoteStore store;

  NoteAccess(NoteStore store) {
    this.store = store;
  }

  public boolean isOwner(long noteId, String person) {
    return store.find(noteId).map(note -> note.owner().equals(person)).orElse(false);
  }
}
