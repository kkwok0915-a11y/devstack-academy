import SwiftData
import SwiftUI

struct ItemsView: View {
  let store: ShoppingStore
  let list: LocalList

  @Query private var items: [LocalItem]
  @Environment(\.scenePhase) private var phase
  @State private var newName = ""
  @State private var isSharing = false
  @FocusState private var isTyping: Bool

  init(store: ShoppingStore, list: LocalList) {
    self.store = store
    self.list = list
    let listId = list.id
    _items = Query(
      filter: #Predicate { $0.listId == listId },
      sort: [SortDescriptor(\.createdAt), SortDescriptor(\.name)])
  }

  var body: some View {
    List {
      Section {
        TextField("Add an item", text: $newName)
          .focused($isTyping)
          .submitLabel(.done)
          .onSubmit(add)
      }
      Section { rows(items.filter { !$0.done }) }
      let bought = items.filter(\.done)
      if !bought.isEmpty {
        Section("In the basket") { rows(bought) }
      }
    }
    .overlay {
      if items.isEmpty {
        ContentUnavailableView("Nothing to buy", systemImage: "cart").allowsHitTesting(false)
      }
    }
    .animation(.default, value: items.map(\.done))
    .safeAreaInset(edge: .bottom) { SyncStatus(store: store) }
    .navigationTitle(list.name)
    .navigationBarTitleDisplayMode(.inline)
    .toolbar {
      Button("Share", systemImage: "person.badge.plus") { isSharing = true }
    }
    .sheet(isPresented: $isSharing) { ShareView(store: store, listId: list.id) }
    .task(id: phase) {
      if phase == .active { await store.follow(listId: list.id) }
    }
  }

  private func rows(_ items: [LocalItem]) -> some View {
    ForEach(items) { item in
      ItemRow(item: item) { store.setDone(item, !item.done) }
    }
    .onDelete { places in
      for item in places.map({ items[$0] }) { store.delete(item) }
    }
  }

  private func add() {
    store.add(newName, to: list.id)
    newName = ""
    isTyping = true // people rarely need only one thing
  }
}

private struct ItemRow: View {
  let item: LocalItem
  let toggle: () -> Void

  var body: some View {
    Button(action: toggle) {
      Label {
        Text(item.name)
          .strikethrough(item.done)
          .foregroundStyle(item.done ? Color.secondary : Color.primary)
      } icon: {
        Image(systemName: item.done ? "checkmark.circle.fill" : "circle")
      }
    }
    // VoiceOver reads: "Milk, open, button"
    .accessibilityLabel(item.name)
    .accessibilityValue(item.done ? "in the basket" : "open")
  }
}
