import Testing

@testable import Workbook

@Suite struct Exercise11 {
  @Test func stillCountsMeals() {
    let kitchen = Kitchen()
    kitchen.timer.ring()
    kitchen.timer.ring()
    #expect(kitchen.mealsReady == 2)
  }

  @Test func isFreedWhenNobodyNeedsIt() {
    weak var watcher: Kitchen?
    do {
      let kitchen = Kitchen()
      watcher = kitchen
      #expect(watcher != nil)
    }
    #expect(watcher == nil, "Something still keeps the kitchen")
  }
}
