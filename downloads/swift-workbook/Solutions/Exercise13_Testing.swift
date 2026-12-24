public func findsNoMistake(in shipping: (Int) -> Int) -> Bool {
  // Mistakes hide at the borders, so try the values on both sides of each border.
  let expected = [0: 0, 1: 700, 4999: 700, 5000: 0, 5001: 0]
  return expected.allSatisfy { order, cost in shipping(order) == cost }
}
