package sb_5x;
import java.util.*;
import jakarta.persistence.*;
@Entity @Table(name = "orders") class Order {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  long customerId;
  @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL) List<Line> lines = new ArrayList<>();
  protected Order() {}
  Order(long customerId, String... products) { this.customerId = customerId; for (var p : products) lines.add(new Line(this, p)); }
}
@Entity class Line {
  @Id @GeneratedValue(strategy = GenerationType.IDENTITY) Long id;
  @ManyToOne(fetch = FetchType.LAZY) Order parent; String product;
  protected Line() {}
  Line(Order parent, String product) { this.parent = parent; this.product = product; }
}
