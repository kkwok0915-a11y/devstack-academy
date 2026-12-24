import Foundation
import Observation
import SwiftUI

actor PriceCache {
  private let lifetime: TimeInterval
  private let now: @Sendable () -> Date
  private var entries: [String: (cents: Int, date: Date)] = [:]

  init(lifetime: TimeInterval, now: @escaping @Sendable () -> Date = { Date() }) {
    self.lifetime = lifetime
    self.now = now
  }

  func price(of product: String) -> Int? {
    guard let entry = entries[product], now().timeIntervalSince(entry.date) < lifetime else {
      return nil
    }
    return entry.cents
  }

  func store(_ cents: Int, for product: String) {
    entries[product] = (cents, now())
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
    if let stored = await cache.price(of: product) {
      cents = stored
      return
    }
    guard let fresh = try? await fetch(product) else { return }
    await cache.store(fresh, for: product)
    cents = fresh
  }
}
