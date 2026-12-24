package e13;

import org.springframework.stereotype.Service;

// Lesson: Who may do what
//
// Add one @PreAuthorize to each method:
//
//   read      only the owner of the note. Use the bean "notes" from NoteAccess.
//   delete    the owner, and people with the role ADMIN

@Service
public class NoteService {

  private final NoteStore store;

  NoteService(NoteStore store) {
    this.store = store;
  }

  public Note read(long noteId) {
    return store.find(noteId).orElseThrow();
  }

  public void delete(long noteId) {
    store.delete(noteId);
  }
}
