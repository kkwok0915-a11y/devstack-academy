package com.example.shopping;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
class ItemController {

  record ItemsResponse(List<ItemDto> items) {}
  record NewItem(@NotNull UUID id, @NotBlank @Size(max = 100) String name) {}
  record Change(@NotNull Boolean done) {}

  private final JdbcClient db;
  private final Members members;

  ItemController(JdbcClient db, Members members) {
    this.db = db;
    this.members = members;
  }

  @GetMapping("/lists/{listId}/items")
  ItemsResponse items(@AuthenticationPrincipal(expression = "subject") String user, @PathVariable long listId) {
    members.check(user, listId);
    return new ItemsResponse(db.sql("""
            SELECT id, list_id, name, done, created_at FROM items
            WHERE list_id = :list AND deleted_at IS NULL
            ORDER BY created_at, id
            """)
        .param("list", listId)
        .query(ItemDto.class)
        .list());
  }

  @PostMapping("/lists/{listId}/items")
  ResponseEntity<ItemDto> add(
      @AuthenticationPrincipal(expression = "subject") String user,
      @PathVariable long listId,
      @Valid @RequestBody NewItem input) {
    members.check(user, listId);

    int added = db.sql("""
            INSERT INTO items (id, list_id, name) VALUES (:id, :list, :name)
            ON CONFLICT (id) DO NOTHING
            """)
        .param("id", input.id())
        .param("list", listId)
        .param("name", input.name().strip())
        .update();

    // If the id was already there, this request has come before, and only the answer got lost.
    ItemDto item = db.sql("""
            SELECT id, list_id, name, done, created_at FROM items
            WHERE id = :id AND list_id = :list
            """)
        .param("id", input.id())
        .param("list", listId)
        .query(ItemDto.class)
        .optional()
        .orElseThrow(() -> new Problem(HttpStatus.CONFLICT, "id_taken", "This id is taken"));

    return ResponseEntity.status(added == 1 ? HttpStatus.CREATED : HttpStatus.OK).body(item);
  }

  @PatchMapping("/items/{itemId}")
  ItemDto change(
      @AuthenticationPrincipal(expression = "subject") String user,
      @PathVariable UUID itemId,
      @Valid @RequestBody Change change) {
    // The check of the membership is part of the UPDATE, so nobody can forget it.
    return db.sql("""
            UPDATE items i SET done = :done FROM members m
            WHERE i.id = :id AND i.deleted_at IS NULL
              AND m.list_id = i.list_id AND m.user_id = :user
            RETURNING i.id, i.list_id, i.name, i.done, i.created_at
            """)
        .param("done", change.done())
        .param("id", itemId)
        .param("user", user)
        .query(ItemDto.class)
        .optional()
        .orElseThrow(() -> new Problem(HttpStatus.NOT_FOUND, "no_such_item", "No such item"));
  }

  // Answers with 204 also if nothing was there: the app wanted it gone, and it is gone.
  @DeleteMapping("/items/{itemId}")
  @ResponseStatus(HttpStatus.NO_CONTENT)
  void delete(@AuthenticationPrincipal(expression = "subject") String user, @PathVariable UUID itemId) {
    db.sql("""
            UPDATE items i SET deleted_at = now() FROM members m
            WHERE i.id = :id AND i.deleted_at IS NULL
              AND m.list_id = i.list_id AND m.user_id = :user
            """)
        .param("id", itemId)
        .param("user", user)
        .update();
  }
}
