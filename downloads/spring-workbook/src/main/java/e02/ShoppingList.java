package e02;

import java.util.List;
import java.util.Map;
import java.util.Optional;

// Lesson: Java basics: lists, streams and missing values
//
// Finish the four methods with streams. None of them changes the list.

record ShoppingList(List<Item> items) {

  // The names of all items that are not done, in alphabetical order
  List<String> openNames() {
    return List.of(); // your code here
  }

  // What all open items cost together
  int openTotal() {
    return 0; // your code here
  }

  // The names of all items, sorted into aisles: {Dairy=[Milk, Cheese], Fruit=[Apples]}
  Map<String, List<String>> namesByAisle() {
    return Map.of(); // your code here
  }

  // The most expensive item, or nothing if the list is empty
  Optional<Item> mostExpensive() {
    return Optional.empty(); // your code here
  }
}
