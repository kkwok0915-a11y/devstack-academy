import Foundation
import Synchronization

@testable import Shopping

// Answers every request itself, so no test needs a network. It behaves like the real server,
// as far as the tests need it.
final class FakeServer: URLProtocol, @unchecked Sendable {
  struct State: Sendable {
    var isOnline = true
    var goodToken = "new"
    var lists = [ShoppingList(id: 7, name: "Groceries")]
    var items: [UUID: Item] = [:]
    var deleted: [UUID] = []
    var refuses: Set<String> = [] // names that get a 404
    var log: [String] = []
    // Runs in the middle of GET /changes
    var duringChanges: (@Sendable () -> Void)?
  }
  static let state = Mutex(State())

  static func reset() { state.withLock { $0 = State() } }

  static var network: URLSession {
    let settings = URLSessionConfiguration.ephemeral
    settings.protocolClasses = [FakeServer.self]
    return URLSession(configuration: settings)
  }

  override class func canInit(with request: URLRequest) -> Bool { true }
  override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
  override func stopLoading() {}

  override func startLoading() {
    let path = request.url!.path()
    let method = request.httpMethod!
    let body = request.httpBody ?? request.httpBodyStream.map(Self.read) ?? Data()
    let token = request.value(forHTTPHeaderField: "Authorization")

    if path == "/changes" {
      let action = Self.state.withLock { state in
        defer { state.duringChanges = nil }
        return state.duringChanges
      }
      action?()
    }
    let answer: (Int, any Encodable & Sendable)? = Self.state.withLock { state in
      guard state.isOnline else { return nil }
      state.log.append("\(method) \(path)")
      guard token == "Bearer \(state.goodToken)" else { return (401, Problem(status: 401, code: "signed_out")) }
      let id = UUID(uuidString: String(path.split(separator: "/").last ?? ""))
      switch (method, path) {
      case ("GET", "/lists"):
        return (200, ListsResponse(lists: state.lists))
      case ("GET", "/changes"):
        return (200, Changes(changed: Array(state.items.values), deleted: state.deleted, marker: "2026-12-24T10:00:00Z"))
      case ("POST", _):
        let new = try! JSONDecoder().decode(NewItem.self, from: body)
        if state.refuses.contains(new.name) { return (404, Problem(status: 404, code: "no_such_list")) }
        let item = Item(id: new.id, listId: 7, name: new.name, done: false, createdAt: Date(timeIntervalSince1970: 1000))
        state.items[new.id] = item
        return (201, item)
      case ("PATCH", _):
        guard let old = state.items[id!] else { return (404, Problem(status: 404, code: "no_such_item")) }
        let done = try! JSONDecoder().decode(DoneChange.self, from: body).done
        state.items[id!] = Item(id: old.id, listId: 7, name: old.name, done: done, createdAt: old.createdAt)
        return (200, state.items[id!]!)
      default:
        state.items[id!] = nil
        state.deleted.append(id!)
        return (204, "")
      }
    }

    guard let answer else {
      client?.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet))
      return
    }
    let encoder = JSONEncoder()
    encoder.dateEncodingStrategy = .iso8601
    let response = HTTPURLResponse(url: request.url!, statusCode: answer.0, httpVersion: nil, headerFields: nil)!
    client?.urlProtocol(self, didReceive: response, cacheStoragePolicy: .notAllowed)
    client?.urlProtocol(self, didLoad: try! encoder.encode(answer.1))
    client?.urlProtocolDidFinishLoading(self)
  }

  // URLSession turns the body into a stream before it arrives here.
  private static func read(_ stream: InputStream) -> Data {
    stream.open()
    defer { stream.close() }
    var data = Data()
    var buffer = [UInt8](repeating: 0, count: 1024)
    while case let count = stream.read(&buffer, maxLength: buffer.count), count > 0 {
      data.append(contentsOf: buffer[..<count])
    }
    return data
  }
}
