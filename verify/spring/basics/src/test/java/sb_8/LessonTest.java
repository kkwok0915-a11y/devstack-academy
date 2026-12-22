package sb_8;
import module java.base;
import static org.assertj.core.api.Assertions.*;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.*;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
class LessonTest {
  static String[] get(String url) throws Exception {
    var c = (HttpURLConnection) URI.create(url).toURL().openConnection();
    try (var in = c.getResponseCode() < 400 ? c.getInputStream() : c.getErrorStream()) { return new String[] {String.valueOf(c.getResponseCode()), in == null ? "" : new String(in.readAllBytes())}; }
  }
  @Test void probesAndShutdown() throws Exception { check("sb_8"); check("sb_8x"); }
  void check(String folder) throws Exception {
    var process = new ProcessBuilder(ProcessHandle.current().info().command().orElseThrow(), "-cp", System.getProperty("surefire.test.class.path", System.getProperty("java.class.path")), "sb_8.App",
        "--spring.config.location=classpath:/application.properties,classpath:/" + folder + "/", "--logging.level.root=info", "--server.port=8099").redirectErrorStream(true).start();
    var log = new StringBuffer(); Thread.startVirtualThread(() -> { try (var r = process.inputReader()) { r.lines().forEach(l -> log.append(l).append('\n')); } catch (IOException e) {} });
    try {
      for (int i = 0; ; i++) { try { if (get("http://localhost:8099/hello")[0].equals("200")) break; } catch (IOException e) { if (i > 150 || !process.isAlive()) { System.out.println(log); throw e; } Thread.sleep(200); } }
      for (var path : List.of("health/liveness", "health/readiness", "health", "prometheus", "info", "env"))
        try { var a = get("http://localhost:9090/actuator/" + path); System.out.println("LESSON " + folder + " " + path + ": " + a[0] + " " + a[1].substring(0, Math.min(90, a[1].length())).replace("\n", " | ")); } catch (IOException e) { System.out.println(path + " " + e); }
      assertThat(get("http://localhost:8099/actuator/health")[0]).isEqualTo("404");
      var slow = new FutureTask<>(() -> get("http://localhost:8099/slow")); Thread.startVirtualThread(slow); Thread.sleep(500);
      long start = System.nanoTime(); process.destroy(); // SIGTERM
      Thread.sleep(500);
      String during; try { during = String.join(" ", get("http://localhost:8099/hello")); } catch (IOException e) { during = e.toString(); }
      System.out.println("LESSON " + folder + " a new request during the shutdown: " + during);
      assertThat(slow.get(10, TimeUnit.SECONDS)).containsExactly("200", "finished");
      process.waitFor(20, TimeUnit.SECONDS);
      System.out.println("LESSON " + folder + " stopped after " + (System.nanoTime() - start) / 1_000_000 + " ms, exit code " + process.exitValue());
      log.toString().lines().filter(l -> l.contains("raceful")).forEach(System.out::println);
    } finally { process.destroyForcibly(); }
  }
}
