import Testing

@testable import Workbook

@Suite struct Exercise08 {
  @Test func everybodySeesTheSameAccount() {
    let mia = Account()
    let tom = mia
    mia.deposit(1000)
    #expect(tom.balance == 1000)
    #expect(tom === mia)
  }

  @Test func ignoresStrangeAmounts() {
    let account = Account()
    account.deposit(500)
    account.deposit(-200)
    #expect(account.balance == 500)
    #expect(!account.withdraw(-100))
    #expect(account.balance == 500)
  }

  @Test func refusesTooMuch() {
    let account = Account()
    account.deposit(500)
    #expect(!account.withdraw(501))
    #expect(account.balance == 500)
    #expect(account.withdraw(500))
    #expect(account.balance == 0)
  }
}
