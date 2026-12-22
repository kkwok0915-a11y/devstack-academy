package sb_8;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
@SpringBootApplication @RestController public class App {
  public static void main(String[] args) { SpringApplication.run(App.class, args); }
  @GetMapping("/slow") String slow() throws InterruptedException { Thread.sleep(3000); return "finished"; }
  @GetMapping("/hello") String hello() { return "hello"; }
}
