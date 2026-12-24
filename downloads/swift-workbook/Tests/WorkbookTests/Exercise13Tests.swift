import Testing

@testable import Workbook

@Suite struct Exercise13 {
  @Test func acceptsTheCorrectFunction() {
    #expect(findsNoMistake { $0 == 0 || $0 >= 5000 ? 0 : 700 })
  }

  @Test func noticesTheWrongBorder() {
    #expect(!findsNoMistake { $0 == 0 || $0 > 5000 ? 0 : 700 })
  }

  @Test func noticesTheForgottenEmptyOrder() {
    #expect(!findsNoMistake { $0 >= 5000 ? 0 : 700 })
  }

  @Test func noticesTheWrongPrice() {
    #expect(!findsNoMistake { $0 == 0 || $0 >= 5000 ? 0 : 750 })
  }

  @Test func noticesShippingThatIsAlwaysFree() {
    #expect(!findsNoMistake { _ in 0 })
  }
}
