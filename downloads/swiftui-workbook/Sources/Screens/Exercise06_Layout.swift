import SwiftUI

// Lesson: Custom layouts
//
// Tags of different widths fill a line, and then continue on the next one. SwiftUI has no
// stack for that, so you write a layout.
//
// Finish `lines`. It gets the widths of all tags, and returns the numbers of the tags in
// each line. For widths of 60, 60 and 60 in a space of 130 with gaps of 8, the result is
// [[0, 1], [2]]. A tag that is wider than the whole space gets a line of its own.
//
// The layout below already uses this function. Look at the preview.

struct FlowLayout: Layout {
  var spacing: CGFloat = 8

  static func lines(widths: [CGFloat], space: CGFloat, spacing: CGFloat) -> [[Int]] {
    [Array(widths.indices)]  // your code here
  }

  func sizeThatFits(proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) -> CGSize {
    let space = proposal.width ?? .infinity
    let rows = rows(of: subviews, space: space)
    let width = rows.map(\.width).max() ?? 0
    let height = rows.map(\.height).reduce(0, +) + spacing * CGFloat(max(rows.count - 1, 0))
    return CGSize(width: min(width, space), height: height)
  }

  func placeSubviews(in bounds: CGRect, proposal: ProposedViewSize, subviews: Subviews, cache: inout ()) {
    var y = bounds.minY
    for row in rows(of: subviews, space: bounds.width) {
      var x = bounds.minX
      for index in row.indices {
        let size = subviews[index].sizeThatFits(.unspecified)
        subviews[index].place(at: CGPoint(x: x, y: y), proposal: .unspecified)
        x += size.width + spacing
      }
      y += row.height + spacing
    }
  }

  private func rows(of subviews: Subviews, space: CGFloat) -> [(indices: [Int], width: CGFloat, height: CGFloat)] {
    let sizes = subviews.map { $0.sizeThatFits(.unspecified) }
    return Self.lines(widths: sizes.map(\.width), space: space, spacing: spacing).map { line in
      let width = line.map { sizes[$0].width }.reduce(0, +) + spacing * CGFloat(max(line.count - 1, 0))
      return (line, width, line.map { sizes[$0].height }.max() ?? 0)
    }
  }
}

#Preview {
  FlowLayout {
    ForEach(["Swift", "Waterfall", "Easy", "Dogs allowed", "Parking", "Views"], id: \.self) { tag in
      Text(tag).padding(.horizontal, 12).padding(.vertical, 6).background(.teal.opacity(0.2), in: .capsule)
    }
  }
  .frame(width: 260)
}
