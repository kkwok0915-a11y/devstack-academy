import Testing

@testable import Workbook

@Suite struct Exercise01 {
  @Test func countsCoins() {
    #expect(scoreLine(name: "Mia", start: 5, coins: 2) == "Mia has 25 points")
    #expect(scoreLine(name: "Tom", start: 0, coins: 0) == "Tom has 0 points")
  }

  @Test func averageIsExact() {
    #expect(average(1, 2) == 1.5)
    #expect(average(4, 4) == 4)
  }
}
