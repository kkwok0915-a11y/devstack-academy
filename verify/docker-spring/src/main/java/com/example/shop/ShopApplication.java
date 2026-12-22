package com.example.shop;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.*;
@SpringBootApplication
public class ShopApplication {

  public static void main(String[] args) {
    SpringApplication.run(ShopApplication.class, args);
  }
}

// In a file of its own: HelloController.java
@RestController
class HelloController {

  @GetMapping("/hello")
  Map<String, String> hello() {
    return Map.of("message", "Hello from Spring Boot", "memory", String.valueOf(Runtime.getRuntime().maxMemory() / 1_000_000), "user", String.valueOf(ProcessHandle.current().info().user()));
  }
}