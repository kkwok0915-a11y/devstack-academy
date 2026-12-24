package sb_6;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.annotation.*;
record Route(String from, String to) {}
@Component class RouteClient {
  final AtomicInteger now = new AtomicInteger(); final AtomicInteger most = new AtomicInteger();
  Route find(String from, String to) {
    most.accumulateAndGet(now.incrementAndGet(), Math::max);
    try { Thread.sleep(50); } catch (InterruptedException e) { throw new IllegalStateException(e); } finally { now.decrementAndGet(); }
    return new Route(from, to);
  }
}
@RestController class ThreadController { @GetMapping("/thread") String thread() { return "virtual: " + Thread.currentThread().isVirtual(); } }
