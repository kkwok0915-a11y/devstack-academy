import SwiftUI

// Says nothing as long as everything works.
struct SyncStatus: View {
  @Bindable var store: ShoppingStore

  var body: some View {
    Group {
      if let message {
        Text(message)
          .font(.footnote)
          .padding(.horizontal, 14)
          .padding(.vertical, 8)
          .background(.regularMaterial, in: .capsule)
          .padding(.bottom, 8)
      }
    }
    .alert(
      "“\(store.refused ?? "")” could not be saved",
      isPresented: Binding(get: { store.refused != nil }, set: { if !$0 { store.refused = nil } })
    ) {
    } message: {
      Text("Perhaps you are no longer a member of this list.")
    }
  }

  private var message: LocalizedStringKey? {
    switch store.status {
    case .upToDate: nil
    case .offline where store.waiting > 0: "No connection. Your changes are safe on this phone."
    case .offline: "No connection"
    case .failed: "We have a problem. Your changes are safe, and we will try again."
    }
  }
}
