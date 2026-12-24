public func keep<Item>(_ items: [Item], where test: (Item) -> Bool) -> [Item] {
  var kept: [Item] = []
  for item in items where test(item) {
    kept.append(item)
  }
  return kept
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

public func reminders(for orders: [Order]) -> [String] {
  orders
    .filter { !$0.isPaid }
    .sorted { $0.cents > $1.cents }
    .map { "\($0.customer) owes \($0.cents) cents" }
}
