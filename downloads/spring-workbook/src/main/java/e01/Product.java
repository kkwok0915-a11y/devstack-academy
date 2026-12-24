package e01;

// Lesson: Java basics: values, methods and records
//
// 1. A product has a name and a price in cents. A price below 0 makes no sense, so refuse
//    it with an IllegalArgumentException.
// 2. `withDiscount(20)` returns a new product that costs 20 percent less. The old one
//    stays as it is. Cents are cut off, so 99 cents with 50 percent off are 49 cents.
// 3. `priceLabel()` returns "$4.50" for 450 cents, and "Free" for 0.

record Product(String name, int cents) {

  Product withDiscount(int percent) {
    return this; // your code here
  }

  String priceLabel() {
    return ""; // your code here
  }
}
