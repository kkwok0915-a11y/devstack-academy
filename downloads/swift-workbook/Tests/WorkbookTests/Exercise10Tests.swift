import Foundation
import Testing

@testable import Workbook

@Suite struct Exercise10 {
  @Test func readsTheOpenTrails() throws {
    let trails = try openTrails(
      in: """
        [{"name": "Morialta", "length_km": 7.5, "open": true},
         {"name": "Lofty", "length_km": 4, "open": false}]
        """)
    #expect(trails.map(\.name) == ["Morialta"])
    #expect(trails.first?.kilometers == 7.5)
  }

  @Test func saysWhenAllAreClosed() {
    #expect(throws: TrailError.allClosed) {
      try openTrails(in: #"[{"name": "Lofty", "length_km": 4, "open": false}]"#)
    }
  }

  @Test func passesOnABrokenAnswer() {
    #expect(throws: DecodingError.self) { try openTrails(in: "Server error") }
  }
}
