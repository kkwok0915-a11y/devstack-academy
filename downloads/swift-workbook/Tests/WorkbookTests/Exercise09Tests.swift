import Testing

@testable import Workbook

private struct Film: Timed, Equatable {
  let title: String
  let minutes: Int
}

@Suite struct Exercise09 {
  @Test func theLastOneComesOutFirst() {
    var stack = Stack<String>()
    stack.push("plate")
    stack.push("cup")
    #expect(stack.count == 2)
    #expect(stack.pop() == "cup")
    #expect(stack.pop() == "plate")
    #expect(stack.pop() == nil)
  }

  @Test(arguments: [(45, "45 min"), (60, "1 h"), (90, "1 h 30 min"), (0, "0 min")])
  func labelsTheLength(minutes: Int, expected: String) {
    #expect(Film(title: "A", minutes: minutes).lengthLabel == expected)
  }

  @Test func findsTheLongest() {
    let films = [Film(title: "A", minutes: 80), Film(title: "B", minutes: 140), Film(title: "C", minutes: 95)]
    #expect(longest(films)?.title == "B")
    #expect(longest([Film]()) == nil)
  }
}
