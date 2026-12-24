package mb_3;
import java.time.Instant;
import java.util.UUID;
enum Category { FOOD, HOUSEHOLD, OTHER }
class Item {
  UUID getId() { return UUID.fromString("0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10"); } String getName() { return "Milk"; } boolean isDone() { return false; }
  String getNote() { return null; } Category getCategory() { return Category.FOOD; } Instant getUpdatedAt() { return Instant.parse("2026-12-22T06:30:00.123456Z"); }
}
