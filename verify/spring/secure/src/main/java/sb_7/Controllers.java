package sb_7;
import org.springframework.web.bind.annotation.*;
@RestController class Controllers {
  @GetMapping("/hello") String hello() { return "hello"; }
  @GetMapping("/admin/statistics") String admin() { return "numbers"; }
}
