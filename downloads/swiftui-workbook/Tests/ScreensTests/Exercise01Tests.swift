import SwiftUI
import Testing

@testable import Screens

@MainActor
@Suite struct Exercise01 {
  private func size(details: String, width: CGFloat) -> CGSize {
    let row = MenuRow(name: "Tea", details: details, cents: 450)
    let renderer = ImageRenderer(content: row.frame(width: width))
    return CGSize(width: renderer.cgImage?.width ?? 0, height: renderer.cgImage?.height ?? 0)
  }

  @Test(arguments: [(450, "$4.50"), (1200, "$12.00"), (5, "$0.05")])
  func showsThePrice(cents: Int, expected: String) {
    #expect(MenuRow(name: "Tea", details: "", cents: cents).priceText == expected)
  }

  @Test func theDescriptionStandsBelowTheName() {
    let nameOnly = ImageRenderer(content: Text("Tea").font(.headline)).cgImage?.height ?? 0
    #expect(size(details: "From the hills", width: 320).height > CGFloat(nameOnly) * 1.5)
  }

  @Test func fillsTheWholeWidth() {
    // Without a Spacer, the row would only be as wide as its text.
    let row = MenuRow(name: "Tea", details: "Hills", cents: 450)
    let renderer = ImageRenderer(content: row)
    renderer.proposedSize = ProposedViewSize(width: 320, height: nil)
    #expect((renderer.cgImage?.width ?? 0) >= 310)
  }
}
