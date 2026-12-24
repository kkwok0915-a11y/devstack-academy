public func age(from text: String?) -> Int? {
  guard let text, let number = Int(text), (0...130).contains(number) else {
    return nil
  }
  return number
}

public struct Contact {
  public var name: String
  public var nickname: String?
  public var email: String?

  public init(name: String, nickname: String? = nil, email: String? = nil) {
    self.name = name
    self.nickname = nickname
    self.email = email
  }
}

public func greeting(for contact: Contact) -> String {
  if let nickname = contact.nickname, !nickname.isEmpty {
    return "Hi \(nickname)"
  }
  return "Hi \(contact.name)"
}
