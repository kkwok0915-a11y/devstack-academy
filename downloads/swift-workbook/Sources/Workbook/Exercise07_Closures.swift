// Lesson: Closures
//
// Finish `keep` without using filter. It returns the items for which the test is true.

public func keep<Item>(_ items: [Item], where test: (Item) -> Bool) -> [Item] {
  []  // your code here
}

public struct Order: Sendable {
  public let customer: String
  public let cents: Int
  public let isPaid: Bool

  public init(customer: String, cents: Int, isPaid: Bool) {
    self.customer = customer
    self.cents = cents
    self.isPaid = isPaid
  }
}

// Finish `reminders` with filter, sorted and map. It returns one line for each order that
// is not paid, the largest first: "Mia owes 1200 cents".

public func reminders(for orders: [Order]) -> [String] {
  []  // your code here
}
