import Foundation

// The app works with both servers. You choose one on the sign-in screen.
enum Backend: String, CaseIterable, Identifiable {
  case node, spring

  var id: Self { self }

  var name: String {
    switch self {
    case .node: "Node.js"
    case .spring: "Spring Boot"
    }
  }

  // On a real iPhone, "localhost" is the phone itself. Write the name of your Mac here,
  // for example "mias-mac.local". You find it in System Settings, under Sharing.
  private static let host = "localhost"

  // Before you publish the app, replace this with one address that starts with https.
  var url: URL {
    switch self {
    case .node: URL(string: "http://\(Self.host):3000")!
    case .spring: URL(string: "http://\(Self.host):8080")!
    }
  }

  static var current: Backend {
    get { Backend(rawValue: UserDefaults.standard.string(forKey: "backend") ?? "") ?? .node }
    set { UserDefaults.standard.set(newValue.rawValue, forKey: "backend") }
  }
}
