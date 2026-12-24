import Testing

@testable import Workbook

@Suite struct Exercise07 {
  @Test func keepsWhatFits() {
    #expect(keep([1, 2, 3, 4]) { $0 > 2 } == [3, 4])
    #expect(keep(["a", "bb"]) { $0.count == 5 } == [])
  }

  @Test func remindsTheRightPeople() {
    let orders = [
      Order(customer: "Mia", cents: 500, isPaid: false),
      Order(customer: "Tom", cents: 900, isPaid: true),
      Order(customer: "Ana", cents: 1200, isPaid: false),
    ]
    #expect(reminders(for: orders) == ["Ana owes 1200 cents", "Mia owes 500 cents"])
  }
}
