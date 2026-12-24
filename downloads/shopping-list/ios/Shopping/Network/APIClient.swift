import Foundation
import OSLog

private let log = Logger(subsystem: "com.example.Shopping", category: "network")

// Everything about HTTP is in this file. The rest of the app does not know about it.
struct APIClient: Sendable {
  let baseURL: URL
  var session: Session?
  var network = URLSession.shared

  // For requests that have an answer
  func send<Answer: Decodable & Sendable>(
    _ path: String,
    method: String = "GET",
    query: [URLQueryItem] = [],
    body: (any Encodable & Sendable)? = nil
  ) async throws -> Answer {
    let data = try await load(try request(path, method: method, query: query, body: body))
    let decoder = JSONDecoder()
    decoder.dateDecodingStrategy = .iso8601
    return try decoder.decode(Answer.self, from: data)
  }

  // For requests that only succeed or fail
  func call(_ path: String, method: String, body: (any Encodable & Sendable)? = nil) async throws {
    _ = try await load(try request(path, method: method, body: body))
  }

  // Stays open, and calls `onEvent` whenever the server has news. Ends when the server
  // hangs up, or when the task is cancelled.
  func listen(to path: String, onEvent: @Sendable () async -> Void) async throws {
    let (request, token) = try await signed(try request(path))
    let (bytes, response) = try await network.bytes(for: request)
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    if status == 401, let session, let token {
      _ = try await session.newToken(insteadOf: token)
      return // whoever called us starts again, now with the new token
    }
    guard status == 200 else { throw Problem(status: status) }
    for try await line in bytes.lines where line.hasPrefix("data:") {
      await onEvent()
    }
  }

  private func request(
    _ path: String,
    method: String = "GET",
    query: [URLQueryItem] = [],
    body: (any Encodable & Sendable)? = nil
  ) throws -> URLRequest {
    var url = baseURL.appending(path: path)
    if !query.isEmpty { url.append(queryItems: query) }
    var request = URLRequest(url: url)
    request.httpMethod = method
    if let body {
      request.httpBody = try JSONEncoder().encode(body)
      request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    }
    return request
  }

  private func signed(_ request: URLRequest) async throws -> (URLRequest, token: String?) {
    guard let session else { return (request, nil) }
    let token = try await session.accessToken
    var request = request
    request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
    return (request, token)
  }

  // If the access token is too old, this gets a new one and tries once more. The screens
  // never notice.
  private func load(_ request: URLRequest) async throws -> Data {
    let (first, token) = try await signed(request)
    do {
      return try await perform(first)
    } catch let problem as Problem where problem.status == 401 {
      guard let session, let token else { throw problem }
      _ = try await session.newToken(insteadOf: token)
      return try await perform(try await signed(request).0)
    }
  }

  private func perform(_ request: URLRequest) async throws -> Data {
    var request = request
    let requestId = UUID().uuidString.lowercased()
    request.setValue(requestId, forHTTPHeaderField: "X-Request-ID")

    let (data, response) = try await network.data(for: request)
    let status = (response as? HTTPURLResponse)?.statusCode ?? 0
    log.info("\(request.url?.path() ?? "", privacy: .public) \(status), request \(requestId, privacy: .public)")

    guard (200..<300).contains(status) else {
      var problem = (try? JSONDecoder().decode(Problem.self, from: data)) ?? Problem(status: status)
      problem.requestId = requestId
      throw problem
    }
    return data
  }
}
