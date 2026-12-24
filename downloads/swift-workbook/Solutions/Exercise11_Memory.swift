public final class KitchenTimer {
  public var onRing: (() -> Void)?

  public init() {}

  public func ring() {
    onRing?()
  }
}

public final class Kitchen {
  public let timer = KitchenTimer()
  public private(set) var mealsReady = 0

  public init() {
    timer.onRing = { [weak self] in
      self?.mealsReady += 1
    }
  }
}
