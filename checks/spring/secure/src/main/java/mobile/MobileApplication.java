package mobile;
import java.net.URI;
import java.util.*;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.stereotype.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;
import org.springframework.web.servlet.config.annotation.*;
import jakarta.servlet.http.*;
import software.amazon.awssdk.auth.credentials.*;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@SpringBootApplication
@EnableMethodSecurity
public class MobileApplication {
  public static void main(String[] args) { SpringApplication.run(MobileApplication.class, args); }

  @Bean S3Presigner presigner() {
    var builder = S3Presigner.builder().region(Region.US_EAST_1).credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("minioadmin", "minioadmin")));
    String s3 = System.getenv("S3");
    if (s3 != null) builder.endpointOverride(URI.create(s3)).serviceConfiguration(S3Configuration.builder().pathStyleAccessEnabled(true).build());
    return builder.build();
  }
}

record Tokens(String access, String refresh) {}
@Component class TokenFactory { Tokens createFor(RefreshService.SavedToken saved) { return new Tokens("access for " + saved.userId(), "new"); } }
class Hashes { static String sha256(String text) { try { return HexFormat.of().formatHex(java.security.MessageDigest.getInstance("SHA-256").digest(text.getBytes())); } catch (Exception e) { throw new IllegalStateException(e); } } }
class ListIsFull extends RuntimeException {}
record Owner(String name, String picture) {}
record ShoppingList(long id, String name, Owner owner) {}

@Service class ItemService {
  private final JdbcClient db;
  ItemService(JdbcClient db) { this.db = db; }
  List<ItemController.ItemDto> itemsOf(long listId) { return db.sql("SELECT id, name, done FROM items WHERE list_id = ? AND deleted_at IS NULL ORDER BY created_at").param(listId).query(ItemController.ItemDto.class).list(); }
}
@Service class ListService {
  private final JdbcClient db;
  ListService(JdbcClient db) { this.db = db; }
  ShoppingList find(long id) { return db.sql("SELECT id, name, owner_id FROM lists WHERE id = ?").param(id).query((r, i) -> new ShoppingList(r.getLong(1), r.getString(2), new Owner(r.getString(3), null))).single(); }
  List<ListsController.ListSummary> listsOf(String user) { return db.sql("SELECT l.id, l.name, (SELECT count(*) FROM items i WHERE i.list_id = l.id AND NOT done) AS open_items, l.owner_id, now() AS created_at FROM lists l JOIN members m ON m.list_id = l.id WHERE m.user_id = ? ORDER BY l.id").param(user).query(ListsController.ListSummary.class).list(); }
}
@Component("items") class ItemAccess {
  private final JdbcClient db;
  ItemAccess(JdbcClient db) { this.db = db; }
  public boolean canChange(UUID id, String user) { return db.sql("SELECT count(*) FROM items i JOIN members m ON m.list_id = i.list_id WHERE i.id = ? AND m.user_id = ?").params(id, user).query(Long.class).single() > 0; }
}
@RestController class Extra {
  private final ItemChanges changes; private final RefreshService refresh;
  Extra(ItemChanges changes, RefreshService refresh) { this.changes = changes; this.refresh = refresh; }
  record Refresh(String refreshToken) {}
  @PostMapping("/test/refresh") Object refresh(@RequestBody Refresh body) { return refresh.refresh(body.refreshToken()).map(t -> (Object) t).orElse(Map.of("answer", "sign in again")); }
  @GetMapping("/crash") String crash() { throw new IllegalStateException("a secret detail"); }
  @GetMapping("/full") String full() { throw new ListIsFull(); }
  record Change(boolean done) {}
  @PatchMapping("/items/{id}") ItemDto change(@PathVariable UUID id, @RequestBody Change change) { return changes.setDone(id, change.done()); }
}
// Hides lists from people who are not members, as the contract says
@Configuration class Members implements WebMvcConfigurer {
  private final JdbcClient db;
  Members(JdbcClient db) { this.db = db; }
  @Override public void addInterceptors(InterceptorRegistry registry) {
    registry.addInterceptor(new HandlerInterceptor() {
      @Override public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        String list = request.getRequestURI().split("/")[2];
        if (db.sql("SELECT count(*) FROM members WHERE list_id = ? AND user_id = ?").params(Long.parseLong(list), request.getUserPrincipal().getName()).query(Long.class).single() == 0)
          throw new ResponseStatusException(HttpStatus.NOT_FOUND, "No such list");
        return true;
      }
    }).addPathPatterns("/lists/*", "/lists/*/**");
  }
}
