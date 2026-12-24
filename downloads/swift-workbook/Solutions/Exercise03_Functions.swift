public func price(adults: Int, children: Int = 0) -> Int {
  let full = adults * 1500 + children * 800
  return adults + children >= 5 ? full * 90 / 100 : full
}

public func greet(_ name: String, in city: String) -> String {
  "Hello \(name), how is \(city)?"
}
