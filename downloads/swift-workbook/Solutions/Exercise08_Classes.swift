public final class Account {
  public private(set) var balance = 0

  public init() {}

  public func deposit(_ cents: Int) {
    guard cents > 0 else { return }
    balance += cents
  }

  public func withdraw(_ cents: Int) -> Bool {
    guard cents > 0, cents <= balance else { return false }
    balance -= cents
    return true
  }
}
