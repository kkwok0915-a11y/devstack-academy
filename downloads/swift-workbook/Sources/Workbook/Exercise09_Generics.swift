// Lesson: Protocols, extensions and generics
//
// 1. Finish `Stack`, a pile of any kind of thing. The last one in is the first one out.

public struct Stack<Element> {
  public init() {}

  public var count: Int {
    0  // your code here
  }

  public mutating func push(_ element: Element) {
    // your code here
  }

  public mutating func pop() -> Element? {
    nil  // your code here
  }
}

// 2. Everything that has a length in minutes also gets a `lengthLabel` for free:
//    "45 min", "1 h" or "1 h 30 min". Finish it in the extension.

public protocol Timed {
  var minutes: Int { get }
}

extension Timed {
  public var lengthLabel: String {
    ""  // your code here
  }
}

// 3. Finish `longest`, which works for an array of any type that is Timed.

public func longest<T: Timed>(_ items: [T]) -> T? {
  nil  // your code here
}
