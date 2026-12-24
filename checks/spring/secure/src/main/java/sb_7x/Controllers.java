package sb_7x;
import org.springframework.web.bind.annotation.*;
@RestController class Controllers {
  @GetMapping("/opening-hours") String hours() { return "9 to 5"; }
  @GetMapping("/orders") String orders() { return "orders"; }
}
