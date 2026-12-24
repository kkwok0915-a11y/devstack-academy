import Foundation
import Synchronization
import Testing

@testable import Shopping

struct SessionTests {
  @Test func tenRequestsLeadToOneRefresh() async throws {
    let refreshes = Mutex(0)
    let saved = Mutex<Tokens?>(nil)
    let session = Session(
      tokens: Tokens(userId: "mia", access: "old", refresh: "r1"),
      save: { tokens in saved.withLock { $0 = tokens } }
    ) { refreshToken in
      refreshes.withLock { $0 += 1 }
      try await Task.sleep(for: .milliseconds(50))
      return Tokens(userId: "mia", access: "new", refresh: refreshToken + "+")
    }

    let answers = try await withThrowingTaskGroup(of: String.self) { group in
      for _ in 1...10 { group.addTask { try await session.newToken(insteadOf: "old") } }
      return try await group.reduce(into: Set()) { $0.insert($1) }
    }
    #expect(answers == ["new"])
    #expect(refreshes.withLock { $0 } == 1)
    #expect(saved.withLock { $0?.refresh } == "r1+")
  }

  @Test func withoutAConnectionTheTokensStay() async throws {
    let session = Session(tokens: Tokens(userId: "mia", access: "old", refresh: "r1")) { _ in
      throw URLError(.notConnectedToInternet)
    }
    await #expect(throws: URLError.self) { try await session.newToken(insteadOf: "old") }
    #expect(try await session.accessToken == "old")
  }

  @Test func signingOutWinsOverARefresh() async throws {
    let session = Session(tokens: Tokens(userId: "mia", access: "old", refresh: "r1")) { _ in
      try await Task.sleep(for: .milliseconds(100))
      return Tokens(userId: "mia", access: "new", refresh: "r2")
    }
    let refresh = Task { try await session.newToken(insteadOf: "old") }
    try await Task.sleep(for: .milliseconds(30))
    _ = await session.end()
    await #expect(throws: Problem.self) { try await refresh.value }
    await #expect(throws: Problem.self) { try await session.accessToken }
  }

  // A real answer of the servers
  @Test func readsAnItem() throws {
    let json = """
      {"id":"0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10","listId":7,"name":"Milk","done":false,"createdAt":"2026-12-24T06:30:00Z"}
      """
    let decoder = JSONDecoder()
    decoder.dateDecodingStrategy = .iso8601
    let item = try decoder.decode(Item.self, from: Data(json.utf8))
    #expect(item.name == "Milk")
    #expect(item.createdAt == Date(timeIntervalSince1970: 1_798_093_800))
  }
}
