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
  @Test void withoutTheDatabase() throws Exception {
    var db = new org.testcontainers.postgresql.PostgreSQLContainer("postgres:18"); db.start();
    var process = new ProcessBuilder(ProcessHandle.current().info().command().orElseThrow(), "-cp", System.getProperty("surefire.test.class.path", System.getProperty("java.class.path")), "sb_8.App",
        "--spring.config.location=classpath:/application.properties,classpath:/sb_8/", "--server.port=8098", "--spring.datasource.url=" + db.getJdbcUrl(), "--spring.datasource.username=" + db.getUsername(), "--spring.datasource.password=" + db.getPassword()).redirectErrorStream(true).start();
    Thread.startVirtualThread(() -> { try (var r = process.inputReader()) { r.lines().forEach(l -> {}); } catch (IOException e) {} });
    try {
      for (int i = 0; i < 150; i++) { try { if (get("http://localhost:8098/readyz")[0].equals("200")) break; } catch (IOException e) {} Thread.sleep(200); }
      db.stop();
      System.out.println("LESSON sb_8 database is gone: /livez " + String.join(" ", get("http://localhost:8098/livez")));
      System.out.println("LESSON sb_8 database is gone: /readyz " + String.join(" ", get("http://localhost:8098/readyz")));
    } finally { process.destroyForcibly(); }
  }
  void check(String folder) throws Exception {
    var process = new ProcessBuilder(ProcessHandle.current().info().command().orElseThrow(), "-cp", System.getProperty("surefire.test.class.path", System.getProperty("java.class.path")), "sb_8.App",
        "--spring.config.location=classpath:/application.properties,classpath:/" + folder + "/", "--logging.level.root=info", "--server.port=8099").redirectErrorStream(true).start();
    var log = new StringBuffer(); Thread.startVirtualThread(() -> { try (var r = process.inputReader()) { r.lines().forEach(l -> log.append(l).append('\n')); } catch (IOException e) {} });
    try {
      for (int i = 0; ; i++) { try { if (get("http://localhost:9090/actuator/health/readiness")[0].equals("200") && get("http://localhost:8099/hello")[0].equals("200")) break; } catch (IOException e) { if (i > 150 || !process.isAlive()) { System.out.println(log); throw e; } Thread.sleep(200); } }
      for (var path : List.of("health/liveness", "health/readiness", "health", "prometheus", "info", "env"))
        try { var a = get("http://localhost:9090/actuator/" + path); System.out.println("LESSON " + folder + " " + path + ": " + a[0] + " " + a[1].substring(0, Math.min(90, a[1].length())).replace("\n", " | ")); } catch (IOException e) { System.out.println(path + " " + e); }
      for (var path : List.of("livez", "readyz")) System.out.println("LESSON " + folder + " /" + path + " on the normal port: " + String.join(" ", get("http://localhost:8099/" + path)));
      assertThat(get("http://localhost:8099/actuator/health")[0]).isEqualTo("404");
      var slow = new FutureTask<>(() -> get("http://localhost:8099/slow")); Thread.startVirtualThread(slow); Thread.sleep(500);
      long start = System.nanoTime(); process.destroy(); // SIGTERM
      Thread.sleep(500);
      String during; try { during = String.join(" ", get("http://localhost:8099/hello")); } catch (IOException e) { during = e.toString(); }
      System.out.println("LESSON " + folder + " a new request during the shutdown: " + during);
      assertThat(slow.get(10, TimeUnit.SECONDS)).containsExactly("200", "finished");
      process.waitFor(20, TimeUnit.SECONDS);
      System.out.println("LESSON " + folder + " stopped after " + (System.nanoTime() - start) / 1_000_000 + " ms, exit code " + process.exitValue());
      log.toString().lines().filter(l -> l.contains("raceful")).forEach(l -> System.out.println("LESSON " + l));
    } finally { process.destroyForcibly(); }
  }
}
