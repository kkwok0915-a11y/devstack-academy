import Testing

@testable import Workbook

private actor Counter {
  var value = 0
  func add() { value += 1 }
}

private struct Offline: Error {}

@Suite struct Exercise12 {
  @Test func loadsBothAtTheSameTime() async throws {
    let clock = ContinuousClock()
    var page = ""
    let time = try await clock.measure {
      page = try await loadPage(
        title: { try await Task.sleep(for: .milliseconds(400)); return "Swift" },
        comments: { try await Task.sleep(for: .milliseconds(400)); return 3 }
      )
    }
    #expect(page == "Swift (3 comments)")
    #expect(time < .milliseconds(700), "One after the other takes 800 milliseconds")
  }

  @Test func downloadsEachImageOnce() async throws {
    let downloads = Counter()
    let store = ImageStore { name in
      await downloads.add()
      try await Task.sleep(for: .milliseconds(100))
      return Array(name.utf8)
    }
    async let first = store.image("cat")
    async let second = store.image("cat")
    let images = try await [first, second, store.image("cat")]
    #expect(images == Array(repeating: Array("cat".utf8), count: 3))
    #expect(await downloads.value == 1)
  }

  @Test func triesAgainAfterAFailure() async throws {
    let downloads = Counter()
    let store = ImageStore { _ in
      await downloads.add()
      if await downloads.value == 1 { throw Offline() }
      return [1]
    }
    await #expect(throws: Offline.self) { try await store.image("dog") }
    #expect(try await store.image("dog") == [1])
  }
}
