package sb_5;
import java.util.*;
import jakarta.persistence.*;
@Entity class ShoppingList {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  String ownerId; String name;
  @OneToMany(mappedBy = "list", cascade = CascadeType.ALL) List<Item> items = new ArrayList<>();
  protected ShoppingList() {}
  ShoppingList(String ownerId, String name) { this.ownerId = ownerId; this.name = name; }
  void add(String item, boolean done) { items.add(new Item(this, item, done)); }
}
@Entity class Item {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  @ManyToOne(fetch = FetchType.LAZY) ShoppingList list;
  String name; boolean done;
  protected Item() {}
  Item(ShoppingList list, String name, boolean done) { this.list = list; this.name = name; this.done = done; }
}
