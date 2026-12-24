public struct Stack<Element> {
  private var elements: [Element] = []

  public init() {}

  public var count: Int { elements.count }

  public mutating func push(_ element: Element) {
    elements.append(element)
  }

  public mutating func pop() -> Element? {
    elements.popLast()
  }
}

public protocol Timed {
  var minutes: Int { get }
}

extension Timed {
  public var lengthLabel: String {
    let (hours, rest) = (minutes / 60, minutes % 60)
    if hours == 0 { return "\(rest) min" }
    return rest == 0 ? "\(hours) h" : "\(hours) h \(rest) min"
  }
}

public func longest<T: Timed>(_ items: [T]) -> T? {
  items.max { $0.minutes < $1.minutes }
}
