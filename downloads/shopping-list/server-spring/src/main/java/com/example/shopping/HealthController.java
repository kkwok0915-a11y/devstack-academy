package com.example.shopping;

import java.util.Map;
import org.springframework.dao.DataAccessException;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {

  private final JdbcClient db;

  HealthController(JdbcClient db) {
    this.db = db;
  }

  @GetMapping("/health")
  ResponseEntity<Map<String, String>> health() {
    try {
      db.sql("SELECT 1").query(Integer.class).single();
      return ResponseEntity.ok(Map.of("status", "up"));
    } catch (DataAccessException noDatabase) {
      return ResponseEntity.status(503).body(Map.of("status", "down"));
    }
  }
}
