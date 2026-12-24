import Foundation

public struct Trail: Equatable, Decodable {
  public let name: String
  public let kilometers: Double
  public let isOpen: Bool

  enum CodingKeys: String, CodingKey {
    case name
    case kilometers = "length_km"
    case isOpen = "open"
  }
}

public enum TrailError: Error {
  case allClosed
}

public func openTrails(in json: String) throws -> [Trail] {
  let trails = try JSONDecoder().decode([Trail].self, from: Data(json.utf8))
  let open = trails.filter(\.isOpen)
  guard !open.isEmpty else { throw TrailError.allClosed }
  return open
}
