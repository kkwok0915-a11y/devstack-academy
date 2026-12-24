package sb_6x;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.stereotype.Component;
@Component class PdfClient {
  final AtomicInteger now = new AtomicInteger(); final AtomicInteger most = new AtomicInteger();
  byte[] create(String html) {
    most.accumulateAndGet(now.incrementAndGet(), Math::max);
    try { Thread.sleep(20); } catch (InterruptedException e) { throw new IllegalStateException(e); } finally { now.decrementAndGet(); }
    return html.getBytes();
  }
}
