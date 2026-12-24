import Foundation
import Testing

@testable import Screens

@MainActor
@Suite struct Exercise04 {
  @Test func opensAndClosesScreens() {
    let router = Router()
    router.show(.trail(id: 1))
    router.show(.settings)
    #expect(router.path == [.trail(id: 1), .settings])
    router.goHome()
    #expect(router.path.isEmpty)
  }

  @Test func theSameScreenOpensOnlyOnce() {
    let router = Router()
    router.show(.trail(id: 1))
    router.show(.trail(id: 1))
    router.show(.trail(id: 2))
    #expect(router.path == [.trail(id: 1), .trail(id: 2)])
  }

  @Test func followsLinks() throws {
    let router = Router()
    router.show(.settings)
    #expect(router.open(try #require(URL(string: "trails://trail/7"))))
    #expect(router.path == [.trail(id: 7)])
    #expect(router.open(try #require(URL(string: "trails://settings"))))
    #expect(router.path == [.settings])
  }

  @Test(arguments: ["trails://trail/abc", "trails://trail", "trails://shop", "https://trail/7"])
  func ignoresOtherLinks(link: String) throws {
    let router = Router()
    router.show(.settings)
    #expect(!router.open(try #require(URL(string: link))))
    #expect(router.path == [.settings])
  }
}
