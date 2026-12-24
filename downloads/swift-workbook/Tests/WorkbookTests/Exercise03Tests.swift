import Testing

@testable import Workbook

@Suite struct Exercise03 {
  @Test func addsUpTheTickets() {
    #expect(price(adults: 2, children: 1) == 3800)
    #expect(price(adults: 1, children: 0) == 1500)
  }

  @Test func groupsPayLess() {
    #expect(price(adults: 2, children: 3) == 4860)
    #expect(price(adults: 4, children: 0) == 6000)
  }

  // Remove the two slashes when `children` has a default value.
  @Test func childrenCanBeLeftOut() {
    // #expect(price(adults: 5) == 6750)
  }

  @Test func greets() {
    #expect(greet("Mia", in: "Perth") == "Hello Mia, how is Perth?")
  }
}
