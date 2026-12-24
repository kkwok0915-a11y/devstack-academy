import Foundation
import Observation
import SwiftData

// Knows whether somebody is signed in, and builds everything that the screens need.
@MainActor @Observable
final class AppModel {
  // nil means: nobody is signed in
  private(set) var store: ShoppingStore?
  private(set) var wasSignedOut = false

  private let context: ModelContext
  private var api: APIClient?

  init(context: ModelContext) {
    self.context = context
    if let tokens = Keychain.load() { start(with: tokens) }
  }

  func signIn(as userId: String) async throws {
    let api = APIClient(baseURL: Backend.current.url)
    let tokens: Tokens = try await api.send("auth/sign-in", method: "POST", body: Person(userId: userId))
    Keychain.save(tokens)
    start(with: tokens)
  }

  func signOut() {
    if let session = api?.session, let url = api?.baseURL {
      // The server should know about it, but nobody has to wait for that.
      Task {
        guard let tokens = await session.end() else { return }
        try? await APIClient(baseURL: url)
          .call("auth/sign-out", method: "POST", body: RefreshToken(refreshToken: tokens.refresh))
      }
    }
    forgetEverything()
    wasSignedOut = false
  }

  private func start(with tokens: Tokens) {
    let url = Backend.current.url
    let session = Session(tokens: tokens, save: Keychain.save) { refreshToken in
      try await APIClient(baseURL: url)
        .send("auth/refresh", method: "POST", body: RefreshToken(refreshToken: refreshToken))
    }
    let api = APIClient(baseURL: url, session: session)
    self.api = api
    store = ShoppingStore(api: api, context: context) { [weak self] in
      // The server no longer accepts our tokens.
      self?.forgetEverything()
      self?.wasSignedOut = true
    }
  }

  // The next person on this phone must not see the lists of the last one.
  private func forgetEverything() {
    store?.close()
    store = nil
    api = nil
    Keychain.save(nil)
    try? ShoppingStore.deleteEverything(in: context)
  }
}
