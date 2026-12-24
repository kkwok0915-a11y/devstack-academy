package e02;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class ShoppingListTest {

  private final ShoppingList list = new ShoppingList(List.of(
      new Item("Milk", "Dairy", 180, false),
      new Item("Cheese", "Dairy", 650, true),
      new Item("Apples", "Fruit", 320, false)));

  @Test
  void findsTheOpenItems() {
    assertThat(list.openNames()).containsExactly("Apples", "Milk");
    assertThat(list.openTotal()).isEqualTo(500);
  }

  @Test
  void sortsIntoAisles() {
    assertThat(list.namesByAisle())
        .isEqualTo(Map.of("Dairy", List.of("Milk", "Cheese"), "Fruit", List.of("Apples")));
  }

  @Test
  void findsTheMostExpensive() {
    assertThat(list.mostExpensive()).map(Item::name).contains("Cheese");
    assertThat(new ShoppingList(List.of()).mostExpensive()).isEmpty();
  }
}
