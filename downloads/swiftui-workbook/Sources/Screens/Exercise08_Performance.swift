import Observation
import SwiftUI

// Lesson: Performance and Instruments
//
// A table with 5,000 players feels slow. Two things are done far too often:
//
// 1. `ranking` sorts all players each time a view reads it. Sort only when `players` has
//    changed, so that reading is free. `sorts` counts how often you sort.
// 2. PlayerRow is drawn again although nothing has changed, because it gets a new closure
//    each time. Two rows are equal if the player and the rank are equal.
//    Then `.equatable()` lets SwiftUI skip the row.

struct Player: Identifiable, Equatable {
  let id: Int
  var name: String
  var points: Int
}

@MainActor
@Observable
final class Leaderboard {
  private(set) var sorts = 0

  var players: [Player] = []

  // The best player first. With the same points, the name decides.
  var ranking: [Player] {
    sorts += 1
    return players  // your code here
  }

  init(players: [Player] = []) {
    self.players = players
  }
}

struct PlayerRow: View, Equatable {
  let player: Player
  let rank: Int
  let onTap: () -> Void

  nonisolated static func == (a: PlayerRow, b: PlayerRow) -> Bool {
    false  // your code here
  }

  var body: some View {
    Button(action: onTap) {
      HStack {
        Text("\(rank).").monospacedDigit()
        Text(player.name)
        Spacer()
        Text("\(player.points)").monospacedDigit()
      }
    }
  }
}

#Preview {
  let board = Leaderboard(players: (1...500).map { Player(id: $0, name: "Player \($0)", points: $0 * 37 % 1000) })
  List(Array(board.ranking.enumerated()), id: \.element.id) { index, player in
    PlayerRow(player: player, rank: index + 1) { print(player.name) }.equatable()
  }
}
