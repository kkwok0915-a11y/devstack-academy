import SwiftUI
import Testing

@testable import Screens

@MainActor
private final class Parent {
  var rating = 0
  var view: StarRating {
    StarRating(rating: Binding(get: { self.rating }, set: { self.rating = $0 }))
  }
}

@MainActor
@Suite struct Exercise02 {
  @Test func aTapChangesTheValueOfTheParent() {
    let parent = Parent()
    parent.view.tap(3)
    #expect(parent.rating == 3)
    parent.view.tap(5)
    #expect(parent.rating == 5)
  }

  @Test func theSameStarAgainClearsTheRating() {
    let parent = Parent()
    parent.view.tap(2)
    parent.view.tap(2)
    #expect(parent.rating == 0)
  }

  @Test func fillsTheRightStars() {
    let parent = Parent()
    parent.view.tap(3)
    #expect((1...5).map { parent.view.isFilled($0) } == [true, true, true, false, false])
  }
}
