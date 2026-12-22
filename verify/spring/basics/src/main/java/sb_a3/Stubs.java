package sb_a3;
import java.util.concurrent.*;
import org.springframework.stereotype.Component;
@Component class PushSender {
  record Sent(long listId, String text, String thread) {}
  final BlockingQueue<Sent> sent = new LinkedBlockingQueue<>();
  void toMembersOf(long listId, String text) { sent.add(new Sent(listId, text, Thread.currentThread().toString())); }
}
