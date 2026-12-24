import Foundation
import SwiftData
import Testing

@testable import Shopping

// One after the other, because all of them share the FakeServer
@MainActor
@Suite(.serialized)
final class ShoppingStoreTests {
  let container: ModelContainer
  var context: ModelContext { container.mainContext }
  var signedOut = false

  init() throws {
    FakeServer.reset()
    container = try ModelContainer(
      for: LocalList.self, LocalItem.self, PendingChange.self, SyncMarker.self,
      configurations: ModelConfiguration(isStoredInMemoryOnly: true))
  }

  private func makeStore(token: String = "new", canRefresh: Bool = true) -> ShoppingStore {
    let session = Session(tokens: Tokens(userId: "mia", access: token, refresh: "r1")) { _ in
      guard canRefresh else { throw Problem(status: 401, code: "signed_out") }
      return Tokens(userId: "mia", access: "new", refresh: "r2")
    }
    let api = APIClient(baseURL: URL(string: "https://test.example.com")!, session: session, network: FakeServer.network)
    return ShoppingStore(api: api, context: context) { self.signedOut = true }
  }

  private func names() throws -> [String] {
    try context.fetch(FetchDescriptor<LocalItem>(sortBy: [SortDescriptor(\.name)])).map(\.name)
  }
  private func item(_ name: String) throws -> LocalItem {
    try #require(try context.fetch(FetchDescriptor<LocalItem>()).first { $0.name == name })
  }
  private var log: [String] { FakeServer.state.withLock { $0.log } }
  private func onServer(_ name: String) -> Item? {
    FakeServer.state.withLock { state in state.items.values.first { $0.name == name } }
  }
  private func put(_ name: String, done: Bool = false) -> Item {
    let item = Item(id: UUID(), listId: 7, name: name, done: done, createdAt: .now)
    FakeServer.state.withLock { $0.items[item.id] = item }
    return item
  }

  @Test func showsWhatTheServerHas() async throws {
    _ = put("Milk")
    let store = makeStore()
    await store.sync()
    #expect(store.status == .upToDate)
    #expect(try names() == ["Milk"])
    #expect(try context.fetch(FetchDescriptor<LocalList>()).map(\.name) == ["Groceries"])
  }

  @Test func offlineChangesAreShownAtOnceAndSentLater() async throws {
    let store = makeStore()
    FakeServer.state.withLock { $0.isOnline = false }
    store.add("  Milk ", to: 7)
    store.setDone(try item("Milk"), true)
    store.add("Bread", to: 7)
    await store.sync()
    #expect(store.status == .offline)
    #expect(store.waiting == 3)
    #expect(try names() == ["Bread", "Milk"])

    FakeServer.state.withLock { $0.isOnline = true }
    await store.sync()
    #expect(store.status == .upToDate)
    #expect(store.waiting == 0)
    #expect(onServer("Milk")?.done == true)
    #expect(onServer("Bread")?.done == false)
    #expect(log.prefix(3).map { $0.prefix(5) } == ["POST ", "PATCH", "POST "]) // in the same order
  }

  @Test func theOutboxSurvivesARestart() async throws {
    FakeServer.state.withLock { $0.isOnline = false }
    let first = makeStore()
    first.add("Milk", to: 7)
    await first.sync()
    first.close()

    FakeServer.state.withLock { $0.isOnline = true }
    let second = makeStore()
    #expect(second.waiting == 1)
    await second.sync()
    #expect(onServer("Milk") != nil)
  }

  @Test func deletedItemsDisappearEverywhere() async throws {
    let (milk, bread) = (put("Milk"), put("Bread"))
    let store = makeStore()
    await store.sync()
    store.delete(try item("Milk"))
    FakeServer.state.withLock { $0.items[bread.id] = nil; $0.deleted.append(bread.id) }
    await store.sync()
    while store.waiting > 0 { await store.sync() }
    #expect(try names() == [])
    #expect(FakeServer.state.withLock { $0.items[milk.id] } == nil)
  }

  // Without this rule, one impossible change would block all others for ever.
  @Test func aRefusedChangeDoesNotBlockTheOutbox() async throws {
    FakeServer.state.withLock { $0.refuses = ["Milk"]; $0.isOnline = false }
    let store = makeStore()
    store.add("Milk", to: 7)
    store.add("Bread", to: 7)
    await store.sync()
    FakeServer.state.withLock { $0.isOnline = true }
    await store.sync()
    #expect(store.refused == "Milk")
    #expect(store.waiting == 0)
    #expect(try names() == ["Bread"])
  }

  @Test func aTapDuringTheSyncIsNotLost() async throws {
    let milk = put("Milk")
    let store = makeStore()
    await store.sync()

    // The answer of the server still says "open", while Mia ticks the item off.
    FakeServer.state.withLock { state in
      state.duringChanges = {
        DispatchQueue.main.sync {
          MainActor.assumeIsolated { store.setDone(try! self.item("Milk"), true) }
        }
      }
    }
    await store.sync()
    #expect(try item("Milk").done)
    while store.waiting > 0 { await store.sync() }
    #expect(try item("Milk").done)
    #expect(FakeServer.state.withLock { $0.items[milk.id]?.done } == true)
  }

  @Test func aListThatIsGoneDisappears() async throws {
    let store = makeStore()
    await store.sync()
    FakeServer.state.withLock { $0.lists = [] }
    await store.sync()
    #expect(try context.fetchCount(FetchDescriptor<LocalList>()) == 0)
  }

  @Test func anOldTokenIsRenewedInTheBackground() async throws {
    _ = put("Milk")
    let store = makeStore(token: "old")
    await store.sync()
    #expect(try names() == ["Milk"])
    #expect(!signedOut)
  }

  @Test func withoutANewTokenYouAreSignedOut() async throws {
    let store = makeStore(token: "old", canRefresh: false)
    await store.sync()
    #expect(signedOut)
  }

  @Test func nothingIsSavedAfterSigningOut() async throws {
    _ = put("Milk")
    let store = makeStore()
    FakeServer.state.withLock { state in
      state.duringChanges = { DispatchQueue.main.sync { MainActor.assumeIsolated { store.close() } } }
    }
    await store.sync()
    #expect(try names() == [])
    #expect(!signedOut)
  }
}
