import Foundation
import Observation
import SwiftData

// Changes the copy on this phone at once, and tells the server as soon as possible.
@MainActor @Observable
final class ShoppingStore {
  enum Status: Equatable {
    case upToDate
    case offline
    case failed(requestId: String?)
  }

  private(set) var status = Status.upToDate
  private(set) var hasSynced = false
  private(set) var waiting = 0
  // A change that the server has refused for good
  var refused: String?

  private let api: APIClient
  private let context: ModelContext
  private let onSignedOut: () -> Void
  private var running: Task<Void, Never>?
  private var syncAgain = false
  private var isClosed = false

  init(api: APIClient, context: ModelContext, onSignedOut: @escaping () -> Void = {}) {
    self.api = api
    self.context = context
    self.onSignedOut = onSignedOut
    waiting = (try? context.fetchCount(FetchDescriptor<PendingChange>())) ?? 0
    hasSynced = (try? marker()) != nil
  }

  // MARK: What people do. All of it works without a connection.

  func add(_ name: String, to listId: Int) {
    let name = String(name.trimmingCharacters(in: .whitespacesAndNewlines).prefix(100))
    guard !name.isEmpty else { return }
    let item = LocalItem(listId: listId, name: name)
    context.insert(item)
    remember(.add, item)
  }

  func setDone(_ item: LocalItem, _ done: Bool) {
    item.done = done
    remember(.setDone, item)
  }

  func delete(_ item: LocalItem) {
    context.delete(item)
    remember(.delete, item)
  }

  private func remember(_ kind: PendingChange.Kind, _ item: LocalItem) {
    context.insert(PendingChange(kind, item))
    save() // the change and its note, or neither
    Task { await sync() }
  }

  // MARK: What needs a connection

  func createList(named name: String) async throws {
    let _: ShoppingList = try await api.send("lists", method: "POST", body: NewList(name: name))
    await sync()
  }

  func share(listId: Int, with userId: String) async throws {
    try await api.call("lists/\(listId)/members", method: "POST", body: Person(userId: userId))
  }

  // Runs until its task is cancelled, which happens when the list leaves the screen.
  func follow(listId: Int) async {
    while !Task.isCancelled, !isClosed {
      // Catch up, then listen. After a break, wait a moment and start again.
      await sync()
      try? await api.listen(to: "lists/\(listId)/events") { await self.sync() }
      try? await Task.sleep(for: .seconds(2))
    }
  }

  // MARK: Send what is waiting, then get what is new

  // Only one sync runs at a time. Whoever comes later makes it run once more, and waits
  // for it.
  func sync() async {
    guard !isClosed else { return }
    syncAgain = true
    if let running { return await running.value }
    let task = Task { await runSync() }
    running = task
    await task.value
  }

  private func runSync() async {
    defer { running = nil }
    do {
      while syncAgain {
        syncAgain = false
        try await sendWaitingChanges()
        try await getNews()
      }
      status = .upToDate
      hasSynced = true
    } catch is CancellationError {
      // Somebody has signed out.
    } catch let problem as Problem where problem.status == 401 {
      if !isClosed { onSignedOut() }
    } catch let problem as Problem {
      status = .failed(requestId: problem.requestId)
    } catch is URLError {
      status = .offline
    } catch {
      status = .failed(requestId: nil)
    }
  }

  private func sendWaitingChanges() async throws {
    let oldest = FetchDescriptor<PendingChange>(sortBy: [SortDescriptor(\.createdAt)])
    while let change = try context.fetch(oldest).first {
      do {
        try await send(change)
        try checkOpen()
      } catch let problem as Problem where [400, 404, 409].contains(problem.status) {
        // It will never work, for example because Tom has deleted the item. If it stayed in
        // the outbox, nothing behind it would ever be sent.
        try checkOpen()
        try giveUp(change)
      }
      context.delete(change)
      save()
    }
  }

  private func send(_ change: PendingChange) async throws {
    switch change.kind {
    case .add:
      let item = NewItem(id: change.itemId, name: change.name)
      let _: Item = try await api.send("lists/\(change.listId)/items", method: "POST", body: item)
    case .setDone:
      let _: Item = try await api.send(
        "items/\(change.itemId.uuidString.lowercased())", method: "PATCH", body: DoneChange(done: change.done))
    case .delete:
      try await api.call("items/\(change.itemId.uuidString.lowercased())", method: "DELETE")
    }
  }

  private func giveUp(_ change: PendingChange) throws {
    guard change.kind == .add else { return } // the news will tell what is true
    refused = change.name
    if let item = try item(change.itemId) { context.delete(item) }
  }

  private func getNews() async throws {
    let since = try marker().map { [URLQueryItem(name: "since", value: $0.text)] } ?? []
    let mine: ListsResponse = try await api.send("lists")
    let news: Changes = try await api.send("changes", query: since)
    try checkOpen()

    for list in mine.lists {
      if let known = try localList(list.id) {
        known.name = list.name
      } else {
        context.insert(LocalList(list))
      }
    }
    let ids = Set(mine.lists.map(\.id))
    for list in try context.fetch(FetchDescriptor<LocalList>()) where !ids.contains(list.id) {
      context.delete(list)
    }

    // What was changed on this phone during the request is newer than the answer.
    let busy = Set(try context.fetch(FetchDescriptor<PendingChange>()).map(\.itemId))
    for item in news.changed where !busy.contains(item.id) {
      if let known = try self.item(item.id) {
        known.name = item.name
        known.done = item.done
        known.createdAt = item.createdAt
      } else {
        context.insert(LocalItem(
          id: item.id, listId: item.listId, name: item.name, done: item.done, createdAt: item.createdAt))
      }
    }
    for id in news.deleted {
      if let known = try item(id) { context.delete(known) }
    }

    if let marker = try marker() {
      marker.text = news.marker
    } else {
      context.insert(SyncMarker(text: news.marker))
    }
    save()
  }

  // MARK: Small helpers

  private func marker() throws -> SyncMarker? {
    try context.fetch(FetchDescriptor<SyncMarker>()).first
  }

  private func item(_ id: UUID) throws -> LocalItem? {
    try context.fetch(FetchDescriptor<LocalItem>(predicate: #Predicate { $0.id == id })).first
  }

  private func localList(_ id: Int) throws -> LocalList? {
    try context.fetch(FetchDescriptor<LocalList>(predicate: #Predicate { $0.id == id })).first
  }

  private func save() {
    do {
      try context.save()
    } catch {
      assertionFailure("Could not save: \(error)")
    }
    waiting = (try? context.fetchCount(FetchDescriptor<PendingChange>())) ?? 0
  }

  // After signing out, an answer that is still on its way must not be saved.
  private func checkOpen() throws {
    if isClosed { throw CancellationError() }
  }

  func close() {
    isClosed = true
  }

  static func deleteEverything(in context: ModelContext) throws {
    try context.delete(model: LocalList.self)
    try context.delete(model: LocalItem.self)
    try context.delete(model: PendingChange.self)
    try context.delete(model: SyncMarker.self)
    try context.save()
  }
}
