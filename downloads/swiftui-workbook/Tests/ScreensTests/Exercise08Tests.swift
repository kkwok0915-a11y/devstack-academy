import Testing

@testable import Screens

@MainActor
@Suite struct Exercise08 {
  private func board() -> Leaderboard {
    Leaderboard(players: [
      Player(id: 1, name: "Tom", points: 10),
      Player(id: 2, name: "Mia", points: 30),
      Player(id: 3, name: "Ana", points: 10),
    ])
  }

  @Test func ranksThePlayers() {
    #expect(board().ranking.map(\.name) == ["Mia", "Ana", "Tom"])
  }

  @Test func readingDoesNotSortAgain() {
    let board = board()
    for _ in 1...100 { _ = board.ranking }
    #expect(board.sorts <= 1, "It sorted \(board.sorts) times")
  }

  @Test func aChangeSortsAgain() {
    let board = board()
    board.players[0].points = 99
    #expect(board.ranking.first?.name == "Tom")
  }

  @Test func rowsWithTheSameContentAreEqual() {
    let mia = Player(id: 2, name: "Mia", points: 30)
    let row = PlayerRow(player: mia, rank: 1) { print("a") }
    #expect(row == PlayerRow(player: mia, rank: 1) { print("b") })
    #expect(row != PlayerRow(player: mia, rank: 2) {})
    #expect(row != PlayerRow(player: Player(id: 2, name: "Mia", points: 31), rank: 1) {})
  }
}
