import Observation
import SwiftUI

// Lesson: Shared data with @Observable
//
// Several screens show the same basket. Finish the store:
//
// 1. Make BasketStore observable, so that views follow its changes.
// 2. `add` puts one more of a product into the basket.
// 3. `remove` takes one away. At 0, the product disappears.
// 4. `count` is the number of all pieces.

@MainActor
final class BasketStore {
  private(set) var pieces: [String: Int] = [:]

  var count: Int {
    0  // your code here
  }

  func add(_ product: String) {
    // your code here
  }

  func remove(_ product: String) {
    // your code here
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
