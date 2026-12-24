public struct Parcel {
  public enum Status: Equatable {
    case packed
    case onItsWay(city: String)
    case delivered(to: String)
  }

  public private(set) var status = Status.packed

  public init() {}

  public var label: String {
    switch status {
    case .packed: "Packed"
    case .onItsWay(let city): "On its way in \(city)"
    case .delivered(let person): "Delivered to \(person)"
    }
  }

  private var isDelivered: Bool {
    if case .delivered = status { true } else { false }
  }

  public mutating func arrive(in city: String) {
    guard !isDelivered else { return }
    status = .onItsWay(city: city)
  }

  public mutating func deliver(to person: String) {
    guard !isDelivered else { return }
    status = .delivered(to: person)
  }
}
