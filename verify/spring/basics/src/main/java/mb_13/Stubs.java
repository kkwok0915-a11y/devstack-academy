package mb_13;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.stereotype.Component;
record ItemAdded(long listId, String name) {}
@Component class DeviceRepository {
  List<String> tokens = List.of(); final BlockingQueue<String> deleted = new LinkedBlockingQueue<>();
  List<String> tokensOfMembers(long listId) { return tokens; } void delete(String token) { deleted.add(token); }
}
