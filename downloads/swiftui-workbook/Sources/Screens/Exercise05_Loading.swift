import Observation
import SwiftUI

// Lesson: Loading data with .task
//
// A search that asks a server. `.task(id:)` calls `search` for each new text, and cancels
// the search before it. Finish `search`:
//
// 1. For an empty text, the state is .empty at once, and nothing is sent.
// 2. Wait 200 milliseconds first. If the search was cancelled in the meantime, stop, and
//    do not send anything.
// 3. Then the state is .loading, and after the answer .results or .failed.
// 4. The answer of a cancelled search never changes the state.

@MainActor
@Observable
final class SearchModel {
  enum State: Equatable {
    case empty
    case loading
    case results([String])
    case failed
  }

  private(set) var state = State.empty
  private let send: @Sendable (String) async throws -> [String]

  init(send: @escaping @Sendable (String) async throws -> [String]) {
    self.send = send
  }

  func search(_ text: String) async {
    // your code here
  }
}

struct SearchScreen: View {
  @State private var text = ""
  @State var model: SearchModel

  var body: some View {
    NavigationStack {
      Group {
        switch model.state {
        case .empty: ContentUnavailableView("Search for a trail", systemImage: "map")
        case .loading: ProgressView()
        case .results(let names): List(names, id: \.self) { Text($0) }
        case .failed: ContentUnavailableView("No connection", systemImage: "wifi.slash")
        }
      }
      .searchable(text: $text)
      .task(id: text) { await model.search(text) }
    }
  }
}

#Preview {
  SearchScreen(model: SearchModel { text in ["\(text) loop", "\(text) falls"] })
}
