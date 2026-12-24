package e02;

import static java.util.stream.Collectors.groupingBy;
import static java.util.stream.Collectors.mapping;
import static java.util.stream.Collectors.toList;

import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;

record ShoppingList(List<Item> items) {

  List<String> openNames() {
    return items.stream().filter(item -> !item.done()).map(Item::name).sorted().toList();
  }

  int openTotal() {
    return items.stream().filter(item -> !item.done()).mapToInt(Item::cents).sum();
  }

  Map<String, List<String>> namesByAisle() {
    return items.stream().collect(groupingBy(Item::aisle, mapping(Item::name, toList())));
  }

  Optional<Item> mostExpensive() {
    return items.stream().max(Comparator.comparingInt(Item::cents));
  }
}
