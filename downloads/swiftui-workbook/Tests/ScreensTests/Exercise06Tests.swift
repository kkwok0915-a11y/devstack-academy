import SwiftUI
import Testing

@testable import Screens

@MainActor
@Suite struct Exercise06 {
  private func lines(_ widths: [CGFloat], in space: CGFloat) -> [[Int]] {
    FlowLayout.lines(widths: widths, space: space, spacing: 8)
  }

  @Test func everythingFitsIntoOneLine() {
    #expect(lines([40, 40, 40], in: 200) == [[0, 1, 2]])
    #expect(lines([], in: 200) == [])
  }

  @Test func startsANewLine() {
    #expect(lines([60, 60, 60], in: 130) == [[0, 1], [2]])
  }

  @Test func countsTheGaps() {
    #expect(lines([60, 60], in: 128) == [[0, 1]])
    #expect(lines([60, 60], in: 127) == [[0], [1]])
  }

  @Test func aWideTagGetsItsOwnLine() {
    #expect(lines([300, 40], in: 100) == [[0], [1]])
    #expect(lines([40, 300, 40], in: 100) == [[0], [1], [2]])
  }

  @Test func theLayoutBecomesHigher() {
    let tags = FlowLayout { ForEach(0..<6, id: \.self) { _ in Color.red.frame(width: 60, height: 20) } }
    let renderer = ImageRenderer(content: tags)
    renderer.proposedSize = ProposedViewSize(width: 130, height: nil)
    #expect(renderer.cgImage?.height == 76)
  }
}
