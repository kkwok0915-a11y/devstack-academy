package com.example.shopping;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
class Members {

  private final JdbcClient db;

  Members(JdbcClient db) {
    this.db = db;
  }

  // Who is not a member gets the same answer as for a list that does not exist. So nobody
  // can find out which lists there are.
  void check(String userId, long listId) {
    boolean isMember = db.sql("SELECT EXISTS (SELECT 1 FROM members WHERE list_id = :list AND user_id = :user)")
        .param("list", listId)
        .param("user", userId)
        .query(Boolean.class)
        .single();
    if (!isMember) throw Problem.noSuchList();
  }

  void checkPerson(String userId) {
    boolean exists = db.sql("SELECT EXISTS (SELECT 1 FROM users WHERE id = :id)")
        .param("id", userId)
        .query(Boolean.class)
        .single();
    if (!exists) throw Problem.noSuchPerson();
  }
}
