import Observation
import SwiftUI

@MainActor
@Observable
final class BasketStore {
  private(set) var pieces: [String: Int] = [:]

  var count: Int {
    pieces.values.reduce(0, +)
  }

  func add(_ product: String) {
    pieces[product, default: 0] += 1
  }

  func remove(_ product: String) {
    guard let number = pieces[product] else { return }
    pieces[product] = number > 1 ? number - 1 : nil
  }
}

struct BasketView: View {
  let store: BasketStore

  var body: some View {
    VStack {
      Text("\(store.count) in your basket")
      Button("Add tea") { store.add("Tea") }
      Button("Take one away") { store.remove("Tea") }
    }
  }
}

#Preview {
  BasketView(store: BasketStore())
}
