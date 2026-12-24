import SwiftData
import SwiftUI

@main
struct ShoppingApp: App {
  private let container: ModelContainer
  @State private var model: AppModel

  init() {
    do {
      container = try ModelContainer(for: LocalList.self, LocalItem.self, PendingChange.self, SyncMarker.self)
    } catch {
      fatalError("The database on this phone cannot be opened: \(error)")
    }
    #if DEBUG
    // The UI tests start with "-reset YES", so that they always begin at the sign-in.
    if UserDefaults.standard.bool(forKey: "reset") { Keychain.save(nil) }
    #endif
    _model = State(initialValue: AppModel(context: container.mainContext))
  }

  var body: some Scene {
    WindowGroup {
      Group {
        if let store = model.store {
          ListsView(store: store, signOut: model.signOut)
        } else {
          SignInView(model: model)
        }
      }
    }
    .modelContainer(container)
  }
}
