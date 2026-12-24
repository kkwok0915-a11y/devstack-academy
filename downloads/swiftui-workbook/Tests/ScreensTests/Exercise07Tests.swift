import Foundation
import Synchronization
import Testing

@testable import Screens

/// A clock that a test can move
private final class TestClock: Sendable {
  private let time = Mutex(Date(timeIntervalSince1970: 0))
  var now: Date { time.withLock { $0 } }
  func wait(_ seconds: TimeInterval) { time.withLock { $0 += seconds } }
}

private actor Shop {
  private(set) var asked = 0
  var cents = 450
  func price() -> Int { asked += 1; return cents }
  func change(to cents: Int) { self.cents = cents }
}

private struct Offline: Error {}

@MainActor
@Suite struct Exercise07 {
  @Test func remembersAPriceForAWhile() async {
    let clock = TestClock()
    let cache = PriceCache(lifetime: 60) { clock.now }
    #expect(await cache.price(of: "Tea") == nil)
    await cache.store(450, for: "Tea")
    clock.wait(59)
    #expect(await cache.price(of: "Tea") == 450)
    clock.wait(1)
    #expect(await cache.price(of: "Tea") == nil)
  }

  @Test func asksTheShopOnlyWhenItHasTo() async {
    let clock = TestClock()
    let shop = Shop()
    let model = PriceModel(cache: PriceCache(lifetime: 60) { clock.now }) { _ in await shop.price() }
    await model.load("Tea")
    await model.load("Tea")
    #expect(model.cents == 450)
    #expect(await shop.asked == 1)

    await shop.change(to: 500)
    clock.wait(61)
    await model.load("Tea")
    #expect(model.cents == 500)
  }

  @Test func keepsTheOldPriceWithoutAConnection() async {
    let clock = TestClock()
    let cache = PriceCache(lifetime: 60) { clock.now }
    await cache.store(450, for: "Tea")
    let model = PriceModel(cache: cache) { _ in throw Offline() }
    await model.load("Tea")
    clock.wait(100)
    await model.load("Tea")
    #expect(model.cents == 450)
  }

  @Test func theCacheIsAnActor() {
    #expect((PriceCache.self as Any) is any Actor.Type, "Turn the class into an actor")
  }
}
