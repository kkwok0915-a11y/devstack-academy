import Foundation
import Security

// The tokens are like a password, so they belong in the Keychain and not in UserDefaults.
enum Keychain {
  private static var place: [String: Any] {
    [
      kSecClass as String: kSecClassGenericPassword,
      kSecAttrService as String: "com.example.Shopping",
      kSecAttrAccount as String: "tokens",
    ]
  }

  static func load() -> Tokens? {
    var query = place
    query[kSecReturnData as String] = true
    var result: CFTypeRef?
    guard SecItemCopyMatching(query as CFDictionary, &result) == errSecSuccess,
      let data = result as? Data
    else { return nil }
    return try? JSONDecoder().decode(Tokens.self, from: data)
  }

  // nil removes the tokens
  @Sendable
  static func save(_ tokens: Tokens?) {
    SecItemDelete(place as CFDictionary)
    guard let tokens, let data = try? JSONEncoder().encode(tokens) else { return }
    var item = place
    item[kSecValueData as String] = data
    item[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
    let status = SecItemAdd(item as CFDictionary, nil)
    assert(status == errSecSuccess, "The Keychain answered \(status)")
  }
}
