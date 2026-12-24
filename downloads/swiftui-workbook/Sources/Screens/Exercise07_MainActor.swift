import Foundation
import Observation
import SwiftUI

// Lesson: Swift 6 concurrency and @MainActor
//
// 1. `PriceCache` keeps prices for a while. `price(of:)` returns a stored price if it is
//    younger than `lifetime`, and nil otherwise. Turn the class into an actor, and finish it.
// 2. `PriceModel` belongs to a view, so it lives on the main actor. `load` takes the price
//    from the cache, or loads it and stores it. If loading fails, the old price stays.

final class PriceCache: @unchecked Sendable {  // an actor needs no @unchecked
  private let lifetime: TimeInterval
  private let now: @Sendable () -> Date

  init(lifetime: TimeInterval, now: @escaping @Sendable () -> Date = { Date() }) {
    self.lifetime = lifetime
    self.now = now
  }

  func price(of product: String) async -> Int? {
    nil  // your code here
  }

  func store(_ cents: Int, for product: String) async {
    // your code here
  }
}

@MainActor
@Observable
final class PriceModel {
  private(set) var cents: Int?
  private let cache: PriceCache
  private let fetch: @Sendable (String) async throws -> Int

  init(cache: PriceCache, fetch: @escaping @Sendable (String) async throws -> Int) {
    self.cache = cache
    self.fetch = fetch
  }

  func load(_ product: String) async {
    // your code here
  }
}
