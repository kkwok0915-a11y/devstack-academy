package com.example.shopping;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/lists")
class ListController {

  record ListDto(long id, String name) {}
  record ListsResponse(List<ListDto> lists) {}
  record NewList(@NotBlank @Size(max = 100) String name) {}
  record Person(@NotNull String userId) {}

  private final JdbcClient db;
  private final Members members;

  ListController(JdbcClient db, Members members) {
    this.db = db;
    this.members = members;
  }

  @GetMapping
  ListsResponse lists(@AuthenticationPrincipal(expression = "subject") String user) {
    return new ListsResponse(db.sql("""
            SELECT l.id, l.name FROM lists l JOIN members m ON m.list_id = l.id
            WHERE m.user_id = :user ORDER BY l.name, l.id
            """)
        .param("user", user)
        .query(ListDto.class)
        .list());
  }

  @PostMapping
  @ResponseStatus(HttpStatus.CREATED)
  ListDto create(@AuthenticationPrincipal(expression = "subject") String user, @Valid @RequestBody NewList input) {
    // One statement: there is never a list without a member
    return db.sql("""
            WITH list AS (INSERT INTO lists (name) VALUES (:name) RETURNING id, name),
                 member AS (INSERT INTO members (list_id, user_id) SELECT id, :user FROM list)
            SELECT id, name FROM list
            """)
        .param("name", input.name().strip())
        .param("user", user)
        .query(ListDto.class)
        .single();
  }

  @PostMapping("/{listId}/members")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void share(
      @AuthenticationPrincipal(expression = "subject") String user,
      @PathVariable long listId,
      @Valid @RequestBody Person person) {
    members.check(user, listId);
    members.checkPerson(person.userId());
    db.sql("INSERT INTO members (list_id, user_id) VALUES (:list, :person) ON CONFLICT DO NOTHING")
        .param("list", listId)
        .param("person", person.userId())
        .update();
  }
}
