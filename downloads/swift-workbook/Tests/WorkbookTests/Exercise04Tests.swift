import Testing

@testable import Workbook

@Suite struct Exercise04 {
  @Test func countsWords() {
    #expect(wordCounts(in: "Tea or tea") == ["tea": 2, "or": 1])
    #expect(wordCounts(in: "").isEmpty)
  }

  @Test func findsWhatIsMissing() {
    #expect(missing(from: ["Milk", "Bread", "Apples", "Milk"], basket: ["Bread"]) == ["Apples", "Milk"])
    #expect(missing(from: ["Milk"], basket: ["Milk", "Tea"]) == [])
  }
}
