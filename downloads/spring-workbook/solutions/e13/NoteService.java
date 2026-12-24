package e13;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;

@Service
public class NoteService {

  private final NoteStore store;

  NoteService(NoteStore store) {
    this.store = store;
  }

  @PreAuthorize("@notes.isOwner(#noteId, authentication.name)")
  public Note read(long noteId) {
    return store.find(noteId).orElseThrow();
  }

  @PreAuthorize("@notes.isOwner(#noteId, authentication.name) or hasRole('ADMIN')")
  public void delete(long noteId) {
    store.delete(noteId);
  }
}
