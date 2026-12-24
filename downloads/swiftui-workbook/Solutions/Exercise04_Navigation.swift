import Foundation
import Observation
import SwiftUI

enum Screen: Hashable {
  case trail(id: Int)
  case settings
}

@MainActor
@Observable
final class Router {
  var path: [Screen] = []

  func show(_ screen: Screen) {
    guard path.last != screen else { return }
    path.append(screen)
  }

  func goHome() {
    path = []
  }

  func open(_ url: URL) -> Bool {
    guard url.scheme == "trails", let screen = Self.screen(for: url) else { return false }
    path = [screen]
    return true
  }

  private static func screen(for url: URL) -> Screen? {
    switch url.host() {
    case "settings": .settings
    case "trail": Int(url.lastPathComponent).map(Screen.trail)
    default: nil
    }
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
