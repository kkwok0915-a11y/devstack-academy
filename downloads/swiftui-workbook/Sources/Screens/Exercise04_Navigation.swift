import Foundation
import Observation
import SwiftUI

// Lesson: Navigation with NavigationStack
//
// The router decides which screens are open. A NavigationStack shows its `path`.
//
// 1. `show` opens one more screen. The same screen twice in a row makes no sense.
// 2. `goHome` closes all screens.
// 3. `open` understands links such as trails://trail/7 and trails://settings. It closes all
//    screens first, then opens the right one, and returns true. It returns false for a link
//    that it does not understand, and leaves everything as it is.

enum Screen: Hashable {
  case trail(id: Int)
  case settings
}

@MainActor
@Observable
final class Router {
  var path: [Screen] = []

  func show(_ screen: Screen) {
    // your code here
  }

  func goHome() {
    // your code here
  }

  func open(_ url: URL) -> Bool {
    false  // your code here
  }
}

struct TrailsApp: View {
  @State private var router = Router()

  var body: some View {
    NavigationStack(path: $router.path) {
      List {
        Button("Trail 7") { router.show(.trail(id: 7)) }
        Button("Settings") { router.show(.settings) }
      }
      .navigationTitle("Trails")
      .navigationDestination(for: Screen.self) { screen in
        switch screen {
        case .trail(let id): Text("Trail \(id)")
        case .settings: Text("Settings")
        }
      }
    }
    .onOpenURL { _ = router.open($0) }
  }
}

#Preview {
  TrailsApp()
}
