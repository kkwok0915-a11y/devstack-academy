import SwiftData
import SwiftUI

struct ListsView: View {
  let store: ShoppingStore
  let signOut: () -> Void

  @Query(sort: \LocalList.name) private var lists: [LocalList]
  @Query(filter: #Predicate<LocalItem> { !$0.done }) private var openItems: [LocalItem]
  @Environment(\.scenePhase) private var phase
  @State private var isAdding = false
  @State private var newName = ""
  @State private var addingFailed = false

  var body: some View {
    NavigationStack {
      List(lists) { list in
        NavigationLink(value: list) {
          Text(list.name)
            .badge(openItems.count { $0.listId == list.id })
        }
      }
      .overlay {
        if lists.isEmpty { EmptyLists(store: store) }
      }
      .safeAreaInset(edge: .bottom) { SyncStatus(store: store) }
      .navigationTitle("My lists")
      .navigationDestination(for: LocalList.self) { ItemsView(store: store, list: $0) }
      .refreshable { await store.sync() }
      .toolbar {
        ToolbarItem(placement: .topBarLeading) { Button("Sign out", action: signOut) }
        ToolbarItem(placement: .primaryAction) {
          Button("New list", systemImage: "plus") { isAdding = true }
        }
      }
      .alert("New list", isPresented: $isAdding) {
        TextField("Name", text: $newName)
        Button("Cancel", role: .cancel) { newName = "" }
        Button("Create", action: create)
      }
      .alert("The list could not be created", isPresented: $addingFailed) {
      } message: {
        Text("A new list needs a connection. Please try again later.")
      }
    }
    .task(id: phase) {
      guard phase == .active else { return }
      while !Task.isCancelled {
        await store.sync()
        try? await Task.sleep(for: .seconds(15))
      }
    }
  }

  private func create() {
    let name = newName.trimmingCharacters(in: .whitespaces)
    newName = ""
    guard !name.isEmpty else { return }
    Task {
      do { try await store.createList(named: name) } catch { addingFailed = true }
    }
  }
}

private struct EmptyLists: View {
  let store: ShoppingStore

  var body: some View {
    if store.hasSynced {
      ContentUnavailableView("No lists yet", systemImage: "cart", description: Text("Tap + to start one."))
    } else if store.status == .upToDate {
      ProgressView()
    } else {
      ContentUnavailableView("Your lists could not be loaded", systemImage: "wifi.slash")
    }
  }
}
