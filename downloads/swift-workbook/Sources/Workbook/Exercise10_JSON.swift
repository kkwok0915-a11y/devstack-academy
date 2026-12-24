import Foundation

// Lesson: Errors and JSON
//
// A server sends trails as JSON: [{"name": "Morialta", "length_km": 7.5, "open": true}]
//
// 1. Let Trail read this JSON. In Swift, the properties are called name, kilometers and isOpen.
// 2. Finish `openTrails`. It returns only the open ones. If none is open, it throws
//    TrailError.allClosed. If the text is no such JSON, the error of the decoder passes through.

public struct Trail: Equatable {
  public let name: String
  public let kilometers: Double
  public let isOpen: Bool
}

public enum TrailError: Error {
  case allClosed
}

public func openTrails(in json: String) throws -> [Trail] {
  []  // your code here
}
