package e13;

import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

// Keeps the notes in memory. There is nothing to do here.
@Component
public class NoteStore {
  private final Map<Long, Note> notes = new ConcurrentHashMap<>();

  public void save(Note note) { notes.put(note.id(), note); }
  public Optional<Note> find(long id) { return Optional.ofNullable(notes.get(id)); }
  public void delete(long id) { notes.remove(id); }
}
