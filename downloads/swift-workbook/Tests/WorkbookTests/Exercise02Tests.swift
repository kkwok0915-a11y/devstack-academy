import Testing

@testable import Workbook

@Suite struct Exercise02 {
  @Test(arguments: [(0, "free"), (5, "free"), (6, "child"), (17, "child"), (18, "adult"), (64, "adult"), (65, "senior")])
  func choosesTheTicket(age: Int, expected: String) {
    #expect(ticket(age: age) == expected)
  }

  @Test func countsDown() {
    #expect(countdown(from: 3) == "3, 2, 1, Go!")
    #expect(countdown(from: 0) == "Go!")
  }
}
