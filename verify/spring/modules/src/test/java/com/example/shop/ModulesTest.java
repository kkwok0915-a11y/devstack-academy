package com.example.shop;
import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;
class ModulesTest {

  private final ApplicationModules modules = ApplicationModules.of(ShopApplication.class);

  @Test
  void modulesKeepTheirBorders() {
    modules.verify();
  }

  @Test
  void drawsAMapOfTheModules() {
    new Documenter(modules).writeDocumentation();
  }
}