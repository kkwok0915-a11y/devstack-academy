// Lesson: Memory and reference cycles
//
// A timer keeps the closure that you give it, and the kitchen keeps the timer.
// Because the closure also keeps the kitchen, the kitchen is never freed.
// Change one place, so that the memory is freed and the count still works.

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
    timer.onRing = {
      self.mealsReady += 1
    }
  }
}
