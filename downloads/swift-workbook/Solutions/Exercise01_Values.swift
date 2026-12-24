public func scoreLine(name: String, start: Int, coins: Int) -> String {
  let points = start + coins * 10
  return "\(name) has \(points) points"
}

// Turn the numbers into Double first. 3 / 2 is 1 for whole numbers.
public func average(_ a: Int, _ b: Int) -> Double {
  (Double(a) + Double(b)) / 2
}
