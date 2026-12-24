package com.example.shopping;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.validation.annotation.Validated;

@SpringBootApplication
@EnableScheduling
@EnableConfigurationProperties(ShoppingApplication.Settings.class)
public class ShoppingApplication {

  // Without a good secret, the server does not start.
  @Validated
  @ConfigurationProperties("shopping")
  record Settings(@NotNull @Size(min = 32) String tokenSecret, boolean demoSignIn) {}

  public static void main(String[] args) {
    SpringApplication.run(ShoppingApplication.class, args);
  }
}
