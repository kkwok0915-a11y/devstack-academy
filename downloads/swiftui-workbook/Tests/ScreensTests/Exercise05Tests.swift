import Testing

@testable import Screens

private actor Server {
  private(set) var asked: [String] = []
  func ask(_ text: String) { asked.append(text) }
}

private struct Offline: Error {}

@MainActor
@Suite struct Exercise05 {
  @Test func showsResults() async {
    let model = SearchModel { ["\($0) falls"] }
    await model.search("Morialta")
    #expect(model.state == .results(["Morialta falls"]))
  }

  @Test func showsAFailure() async {
    let model = SearchModel { _ in throw Offline() }
    await model.search("Morialta")
    #expect(model.state == .failed)
  }

  @Test func anEmptyTextSendsNothing() async {
    let server = Server()
    let model = SearchModel { text in
      await server.ask(text)
      return [text]
    }
    await model.search("Lofty")
    await model.search("")
    #expect(model.state == .empty)
    #expect(await server.asked == ["Lofty"])
  }

  @Test func fastTypingSendsOneRequest() async {
    let server = Server()
    let model = SearchModel { text in
      await server.ask(text)
      return [text]
    }
    for text in ["M", "Mo", "Mor"] {
      let search = Task { await model.search(text) }
      try? await Task.sleep(for: .milliseconds(30))
      search.cancel()
    }
    await model.search("Mori")
    #expect(await server.asked == ["Mori"])
    #expect(model.state == .results(["Mori"]))
  }

  @Test func aCancelledSearchChangesNothing() async {
    let model = SearchModel { text in
      // A server that answers, even if nobody wants to know any more
      let work = Task.detached { try await Task.sleep(for: .milliseconds(400)) }
      try? await work.value
      return [text]
    }
    let old = Task { await model.search("old") }
    try? await Task.sleep(for: .milliseconds(350))
    #expect(model.state == .loading)
    old.cancel()
    await old.value
    #expect(model.state != .results(["old"]))
  }
}
