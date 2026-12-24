import Observation
import SwiftUI

struct Player: Identifiable, Equatable {
  let id: Int
  var name: String
  var points: Int
}

@MainActor
@Observable
final class Leaderboard {
  private(set) var sorts = 0

  // The best player first. With the same points, the name decides.
  private(set) var ranking: [Player] = []

  var players: [Player] {
    didSet { sort() }
  }

  init(players: [Player] = []) {
    self.players = players
    sort()
  }

  private func sort() {
    sorts += 1
    ranking = players.sorted { ($1.points, $0.name) < ($0.points, $1.name) }
  }
}

struct PlayerRow: View, Equatable {
  let player: Player
  let rank: Int
  let onTap: () -> Void

  nonisolated static func == (a: PlayerRow, b: PlayerRow) -> Bool {
    a.player == b.player && a.rank == b.rank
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
