import Foundation

// The types of contract/openapi.yaml, in Swift

struct Item: Codable, Equatable, Identifiable, Sendable {
  let id: UUID
  let listId: Int
  let name: String
  let done: Bool
  let createdAt: Date
}

struct ShoppingList: Codable, Equatable, Identifiable, Sendable {
  let id: Int
  let name: String
}

struct ListsResponse: Codable, Sendable {
  let lists: [ShoppingList]
}

struct Changes: Codable, Sendable {
  let changed: [Item]
  let deleted: [UUID]
  let marker: String // the app only sends it back, so it stays text
}

struct NewItem: Codable, Sendable {
  let id: UUID
  let name: String
}

struct NewList: Codable, Sendable {
  let name: String
}

struct DoneChange: Codable, Sendable {
  let done: Bool
}

struct Person: Codable, Sendable {
  let userId: String
}

struct RefreshToken: Codable, Sendable {
  let refreshToken: String
}

struct Tokens: Codable, Equatable, Sendable {
  let userId: String
  let access: String
  let refresh: String
}

// What both servers send when something goes wrong
struct Problem: Codable, Error, Equatable, Sendable {
  var status: Int
  var code: String?
  var requestId: String?
}
