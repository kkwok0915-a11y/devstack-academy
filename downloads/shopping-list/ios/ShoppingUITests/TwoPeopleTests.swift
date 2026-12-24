import XCTest

// Uses the real server, so start it first: docker compose up -d --build
// For Spring Boot, set the variable BACKEND to "spring" in the test plan or the scheme.
@MainActor
final class TwoPeopleTests: XCTestCase {
  private let backend = ProcessInfo.processInfo.environment["BACKEND"] ?? "node"
  private var server: URL { URL(string: "http://localhost:\(backend == "spring" ? 8080 : 3000)")! }

  func testMiaSeesAtOnceWhatTomAdds() async throws {
    continueAfterFailure = false
    let app = XCUIApplication()
    app.launchArguments = ["-reset", "YES", "-backend", backend]
    app.launch()

    app.buttons["Mia"].tap()
    let groceries = app.staticTexts["Groceries"]
    XCTAssert(groceries.waitForExistence(timeout: 20))
    XCTAssertFalse(app.staticTexts["Party"].exists, "The party is a surprise for Mia")
    keepPicture("Lists")
    groceries.tap()

    // Mia adds something, and ticks it off.
    let mias = "Tea \(Int.random(in: 1000...9999))"
    let field = app.textFields["Add an item"]
    XCTAssert(field.waitForExistence(timeout: 10))
    field.tap()
    // On a slow Mac, the first tap can come too early.
    if !app.keyboards.firstMatch.waitForExistence(timeout: 5) { field.tap() }
    field.typeText(mias + "\n")
    let row = app.buttons[mias]
    XCTAssert(row.waitForExistence(timeout: 10))
    XCTAssertEqual(row.value as? String, "open")

    // Tom uses another phone. His item appears without a tap.
    let toms = "Beer \(Int.random(in: 1000...9999))"
    try await addAsTom(toms)
    XCTAssert(app.buttons[toms].waitForExistence(timeout: 20))

    row.tap()
    let isDone = expectation(for: NSPredicate(format: "value == 'in the basket'"), evaluatedWith: row)
    await fulfillment(of: [isDone], timeout: 10)

    // The server knows it too.
    var saved: [String: Any]?
    for _ in 1...20 where saved?["done"] as? Bool != true {
      try await Task.sleep(for: .milliseconds(500))
      saved = try await itemsForTom().first { $0["name"] as? String == mias }
    }
    XCTAssertEqual(saved?["done"] as? Bool, true)
    keepPicture("Groceries")
  }

  // You find the pictures in the test report, below the test.
  private func keepPicture(_ name: String) {
    let picture = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
    picture.name = name
    picture.lifetime = .keepAlways
    add(picture)
  }

  // MARK: Tom, without an app

  private func ask(_ path: String, method: String = "GET", token: String? = nil, body: [String: String]? = nil)
    async throws -> [String: Any]
  {
    var request = URLRequest(url: server.appending(path: path))
    request.httpMethod = method
    request.setValue("application/json", forHTTPHeaderField: "Content-Type")
    if let token { request.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization") }
    if let body { request.httpBody = try JSONEncoder().encode(body) }
    let (data, _) = try await URLSession.shared.data(for: request)
    return try XCTUnwrap(JSONSerialization.jsonObject(with: data) as? [String: Any])
  }

  private func tomsToken() async throws -> String {
    let tokens = try await ask("auth/sign-in", method: "POST", body: ["userId": "tom"])
    return try XCTUnwrap(tokens["access"] as? String)
  }

  private func addAsTom(_ name: String) async throws {
    _ = try await ask(
      "lists/7/items", method: "POST", token: tomsToken(),
      body: ["id": UUID().uuidString.lowercased(), "name": name])
  }

  private func itemsForTom() async throws -> [[String: Any]] {
    let answer = try await ask("lists/7/items", token: tomsToken())
    return try XCTUnwrap(answer["items"] as? [[String: Any]])
  }
}
