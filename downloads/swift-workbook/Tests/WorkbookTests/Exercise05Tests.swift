import Testing

@testable import Workbook

@Suite struct Exercise05 {
  @Test func readsAnAge() {
    #expect(age(from: "42") == 42)
    #expect(age(from: "0") == 0)
  }

  @Test(arguments: ["forty", "", "-1", "131", nil])
  func refusesEverythingElse(text: String?) {
    #expect(age(from: text) == nil)
  }

  @Test func usesTheNickname() {
    #expect(greeting(for: Contact(name: "Mia", nickname: "Mimi")) == "Hi Mimi")
    #expect(greeting(for: Contact(name: "Mia")) == "Hi Mia")
    #expect(greeting(for: Contact(name: "Mia", nickname: "")) == "Hi Mia")
  }
}
