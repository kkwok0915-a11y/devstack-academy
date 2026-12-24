// Lesson: Structs and enums
//
// A parcel is packed, on its way or delivered. While it is on its way, it knows the city,
// and once it is delivered, the name of the person who took it.
//
// 1. Finish `label`: "Packed", "On its way in Sydney", "Delivered to Mia".
// 2. Finish `arrive(in:)` and `deliver(to:)`. They change the status, but a parcel
//    that has been delivered never changes again.

public struct Parcel {
  public enum Status: Equatable {
    case packed
    case onItsWay(city: String)
    case delivered(to: String)
  }

  public private(set) var status = Status.packed

  public init() {}

  public var label: String {
    ""  // your code here
  }

  public mutating func arrive(in city: String) {
    // your code here
  }

  public mutating func deliver(to person: String) {
    // your code here
  }
}
