import Foundation
import SwiftData

// The copy on this phone. The screens show only this, so they also work without a connection.

@Model
final class LocalList {
  @Attribute(.unique) var id: Int
  var name: String

  init(_ list: ShoppingList) {
    id = list.id
    name = list.name
  }
}

@Model
final class LocalItem {
  @Attribute(.unique) var id: UUID
  var listId: Int
  var name: String
  var done: Bool
  var createdAt: Date

  init(id: UUID = UUID(), listId: Int, name: String, done: Bool = false, createdAt: Date = .now) {
    self.id = id
    self.listId = listId
    self.name = name
    self.done = done
    self.createdAt = createdAt
  }
}

// The outbox: what the server does not know yet
@Model
final class PendingChange {
  enum Kind: String, Codable {
    case add, setDone, delete
  }

  var kind: Kind
  var itemId: UUID
  var listId: Int
  var name: String
  var done: Bool
  var createdAt: Date

  init(_ kind: Kind, _ item: LocalItem) {
    self.kind = kind
    itemId = item.id
    listId = item.listId
    name = item.name
    done = item.done
    createdAt = .now
  }
}

// How far this phone has read the changes of the server. It is saved together with the
// items, so the two always belong together.
@Model
final class SyncMarker {
  var text: String

  init(text: String) {
    self.text = text
  }
}
