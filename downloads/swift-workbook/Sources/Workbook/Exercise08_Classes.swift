// Lesson: Classes and identity
//
// A family shares one account, so Account is a class: everybody has the same one.
//
// 1. `balance` can be read from outside, but changed only in here.
// 2. `deposit` ignores amounts below 1.
// 3. `withdraw` returns false and changes nothing if there is not enough money.

public final class Account {
  public var balance = 0  // change this line, too

  public init() {}

  public func deposit(_ cents: Int) {
    // your code here
  }

  public func withdraw(_ cents: Int) -> Bool {
    false  // your code here
  }
}
