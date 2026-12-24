public func wordCounts(in text: String) -> [String: Int] {
  var counts: [String: Int] = [:]
  for word in text.lowercased().split(separator: " ") {
    counts[String(word), default: 0] += 1
  }
  return counts
}

public func missing(from list: [String], basket: [String]) -> [String] {
  Set(list).subtracting(basket).sorted()
}
