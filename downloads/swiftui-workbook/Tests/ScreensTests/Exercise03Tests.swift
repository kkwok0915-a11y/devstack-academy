import Observation
import Testing

@testable import Screens

@MainActor
@Suite struct Exercise03 {
  @Test func countsAllPieces() {
    let store = BasketStore()
    store.add("Tea")
    store.add("Tea")
    store.add("Milk")
    #expect(store.count == 3)
    #expect(store.pieces == ["Tea": 2, "Milk": 1])
  }

  @Test func aProductDisappearsAtZero() {
    let store = BasketStore()
    store.add("Tea")
    store.remove("Tea")
    store.remove("Tea")
    store.remove("Coffee")
    #expect(store.pieces.isEmpty)
    #expect(store.count == 0)
  }

  @Test func viewsHearAboutChanges() async {
    let store = BasketStore()
    await confirmation("A view that reads count is told to update") { changed in
      withObservationTracking {
        _ = store.count
      } onChange: {
        changed()
      }
      store.add("Tea")
    }
  }
}
