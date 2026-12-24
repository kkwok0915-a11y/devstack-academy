package e01;

record Product(String name, int cents) {

  Product {
    if (cents < 0) {
      throw new IllegalArgumentException("A price cannot be below 0");
    }
  }

  Product withDiscount(int percent) {
    return new Product(name, cents * (100 - percent) / 100);
  }

  String priceLabel() {
    return cents == 0 ? "Free" : "$%d.%02d".formatted(cents / 100, cents % 100);
  }
}
