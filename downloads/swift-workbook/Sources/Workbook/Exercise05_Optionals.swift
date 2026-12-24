// Lesson: Optionals
//
// Finish `age`. It reads an age that somebody has typed.
// It returns nil for a text that is no number, and for ages below 0 or above 130.

public func age(from text: String?) -> Int? {
  nil  // your code here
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

// Finish `greeting`. It uses the nickname if there is one that is not empty,
// and otherwise the name: "Hi Mimi" or "Hi Mia".

public func greeting(for contact: Contact) -> String {
  ""  // your code here
}
