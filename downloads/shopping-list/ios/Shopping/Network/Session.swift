import Foundation

// Keeps the tokens, and makes sure that only one refresh runs at a time. With two at once,
// the second would use a refresh token that is already used, and the server would end the
// session.
actor Session {
  private var tokens: Tokens?
  private var refreshing: Task<Tokens, any Error>?
  private let save: @Sendable (Tokens?) -> Void
  private let renew: @Sendable (String) async throws -> Tokens

  init(
    tokens: Tokens,
    save: @escaping @Sendable (Tokens?) -> Void = { _ in },
    renew: @escaping @Sendable (String) async throws -> Tokens
  ) {
    self.tokens = tokens
    self.save = save
    self.renew = renew
  }

  var accessToken: String {
    get throws {
      guard let tokens else { throw Problem(status: 401, code: "signed_out") }
      return tokens.access
    }
  }

  // Called after a 401. "old" is the token that was refused.
  func newToken(insteadOf old: String) async throws -> String {
    // Somebody was faster, or a refresh is already running
    if try accessToken != old { return try accessToken }
    if let refreshing { return try await refreshing.value.access }
    guard let refresh = tokens?.refresh else { throw Problem(status: 401, code: "signed_out") }

    let task = Task { [renew] in try await renew(refresh) }
    refreshing = task
    defer { refreshing = nil }

    let new = try await task.value
    // Signed out while we were waiting? Then do not bring the tokens back.
    guard tokens != nil else { throw Problem(status: 401, code: "signed_out") }
    tokens = new
    save(new)
    return new.access
  }

  // Returns the last tokens, so that the server can be told
  func end() -> Tokens? {
    defer { tokens = nil }
    return tokens
  }
}
