package e12;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ShopController {

  @GetMapping("/opening-hours")
  String openingHours() {
    return "9 to 5";
  }

  @PostMapping("/orders")
  String order() {
    return "Thank you";
  }

  @GetMapping("/reports")
  String reports() {
    return "All numbers";
  }
}
