import Observation
import SwiftUI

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
    guard !text.isEmpty else {
      state = .empty
      return
    }

    try? await Task.sleep(for: .milliseconds(200))
    guard !Task.isCancelled else { return }

    state = .loading
    do {
      let names = try await send(text)
      guard !Task.isCancelled else { return }
      state = .results(names)
    } catch {
      guard !Task.isCancelled else { return }
      state = .failed
    }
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
