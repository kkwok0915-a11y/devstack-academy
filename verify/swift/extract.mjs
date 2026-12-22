// Writes the Swift code of the mobile lessons into one folder per lesson, with stand-ins for what a lesson only mentions.
import { mkdirSync, writeFileSync } from 'node:fs';
import { code, exercise, swap } from '../lessons.mjs';

const here = new URL('./work/', import.meta.url);
function put(path, text) {
  const file = new URL(path, here);
  mkdirSync(new URL('.', file), { recursive: true });
  writeFileSync(file, `${text}\n`);
}
const app = (id) => code(id, 'iPhone app');
const F = 'import Foundation\n';
const UI = 'import SwiftUI\n';

// Shared by several lessons
const contract = app('mb-2').slice(0, app('mb-2').indexOf('func loadItems')); // Item and ItemsResponse
const client = code('mb-4', 'APIClient.swift');
const store = code('mb-4', 'ShoppingStore.swift');
const view = code('mb-4', 'ShoppingView.swift');
const backend = code('mb-5', 'Backend.swift');

put('mb-2/Lesson.swift', F + app('mb-2'));
put('mb-3/Lesson.swift', F + app('mb-3'));
put('mb-4/Contract.swift', F + contract);
put('mb-4/APIClient.swift', F + client);
put('mb-4/ShoppingStore.swift', `${F}import Observation\n${store}`);
put('mb-4/ShoppingView.swift', UI + view);
put('mb-4/Exercise.swift', `${F}struct Exercise {\n  let baseURL: URL\n${exercise('mb-4')}\n}`);
put('mb-5/Contract.swift', F + contract);
put('mb-5/APIClient.swift', F + client);
put('mb-5/Backend.swift', F + backend);

put('mb-6/Lesson.swift', `${UI}import AuthenticationServices\nimport Security\n${app('mb-6')}`);
put('mb-6/Stubs.swift', `${F}struct LoginTokens { let refresh: String }
struct SignInService { func startPage() -> URL { URL(string: "https://login.example.com")! }; func exchangeCode(in url: URL) async throws -> LoginTokens { LoginTokens(refresh: "x") } }
struct KeychainError: Error { let status: OSStatus }`);

put('mb-7/Lesson.swift', F + app('mb-7'));
put('mb-8/Contract.swift', F + contract);
put('mb-8/APIClient.swift', F + client);
put('mb-8/Lesson.swift', F + app('mb-8'));
put('mb-9/Lesson.swift', F + app('mb-9'));
put('mb-10/APIClient.swift', F + client);
put('mb-10/Lesson.swift', UI + app('mb-10'));
put('mb-11/Contract.swift', F + contract);
put('mb-11/APIClient.swift', F + client);
put('mb-11/Lesson.swift', `${F}import SwiftData\n${app('mb-11')}`);
put('mb-12/Contract.swift', F + contract);
put('mb-12/APIClient.swift', F + client);
put('mb-12/Lesson.swift', `import UIKit\n${app('mb-12')}`);
put('mb-12/Stubs.swift', `${F}enum PhotoError: Error { case unreadable, notUploaded }`);
put('mb-12x/Lesson.swift', `import UIKit
struct UploadTicket { let url: URL }
final class Uploads: NSObject, URLSessionTaskDelegate {}
let delegate = Uploads()
${exercise('mb-12')}`);
put('mb-13/Lesson.swift', `${UI}import UserNotifications\n${app('mb-13')}`);
put('mb-13/APIClient.swift', F + client);
put('mb-13/Stubs.swift', `${UI}let api = APIClient(baseURL: URL(string: "http://localhost:3000")!)\nstruct ContentView: View { var body: some View { Text("Hello") } }`);
for (const [name, text] of Object.entries({ Contract: F + contract, APIClient: F + client, ShoppingStore: `${F}import Observation\n${store}`, ShoppingView: UI + view, Backend: F + backend }))
  put(`mb-14/${name}.swift`, text);
put('mb-14/Lesson.swift', UI + app('mb-14'));
put('mb-16/Lesson.swift', UI + app('mb-16'));
put('mb-17/APIClient.swift', F + client);
put('mb-17/Lesson.swift', UI + app('mb-17'));
put('mb-18/Lesson.swift', F + app('mb-18'));
put('mb-20/APIClient.swift', F + client);
put('mb-20/Lesson.swift', F + app('mb-20'));

// A package with the parts that run without a screen, and real tests
const settings = `swiftSettings: [.defaultIsolation(MainActor.self), .enableUpcomingFeature("NonisolatedNonsendingByDefault"), .enableUpcomingFeature("InferIsolatedConformances")]`;
const FN = '#if canImport(FoundationNetworking)\n@_exported import FoundationNetworking\n#endif\n';
put('Shopping/Package.swift', `// swift-tools-version: 6.2
import PackageDescription
let package = Package(
  name: "Shopping",
  platforms: [.macOS(.v26), .iOS(.v26)],
  targets: [
    .target(name: "Shopping", ${settings}),
    .testTarget(name: "ShoppingTests", dependencies: ["Shopping"]),
    .target(name: "Resilient", ${settings}),
    .testTarget(name: "ResilientTests", dependencies: ["Resilient"]),
    .target(name: "Json", ${settings}),
    .testTarget(name: "JsonTests", dependencies: ["Json"]),
  ]
)`);
put('Shopping/Sources/Shopping/Contract.swift', F + FN + contract);
put('Shopping/Sources/Shopping/APIClient.swift', F + FN + client);
put('Shopping/Sources/Shopping/ShoppingStore.swift', `${F}import Observation\n${store}`);
put('Shopping/Tests/ShoppingTests/ShoppingStoreTests.swift', FN.replace('@_exported ', '') + app('mb-19'));

put('Shopping/Sources/Resilient/APIClient.swift', F + FN + contract + client);
put('Shopping/Sources/Resilient/Lesson7.swift', F + app('mb-7'));
put('Shopping/Sources/Resilient/Lesson8.swift', F + FN + app('mb-8'));
put('Shopping/Tests/ResilientTests/Tests.swift', `import Foundation
import Testing
#if canImport(FoundationNetworking)
import FoundationNetworking
#endif
@testable import Resilient

actor Counter { var count = 0; func up() -> Int { count += 1; return count } }

@Test func renewsOnlyOnceForManyRequests() async throws {
  let counter = Counter()
  let session = Session(tokens: Tokens(access: "a0", refresh: "r0")) { refresh in
    let n = await counter.up()
    try await Task.sleep(for: .milliseconds(50))
    return Tokens(access: "a\\(n)", refresh: "r\\(n) after \\(refresh)")
  }
  let tasks = (0..<10).map { _ in Task { try await session.newToken(insteadOf: "a0") } }
  for task in tasks { #expect(try await task.value == "a1") }
  #expect(await counter.count == 1)
  #expect(try await session.newToken(insteadOf: "a0") == "a1") // late, but the new one is already there
  #expect(await counter.count == 1)
  #expect(try await session.newToken(insteadOf: "a1") == "a2")
  #expect(await session.accessToken == "a2")
}

struct Down: Error {}
@Test func triesAgainAfterAFailedRenewal() async throws {
  let counter = Counter()
  let session = Session(tokens: Tokens(access: "a0", refresh: "r0")) { _ in
    if await counter.up() == 1 { throw Down() }
    return Tokens(access: "new", refresh: "r1")
  }
  await #expect(throws: Down.self) { try await session.newToken(insteadOf: "a0") }
  #expect(try await session.newToken(insteadOf: "a0") == "new")
}

@MainActor @Test func repeatsOnlyWhatCanPass() {
  #expect(mayPass(APIError.status(503)))
  #expect(!mayPass(APIError.status(400)))
  #expect(mayPass(URLError(.timedOut)))
  #expect(!mayPass(URLError(.badURL)))
  #expect(!mayPass(Down()))
}

@Test func triesThreeTimes() async throws {
  let counter = Counter()
  let start = ContinuousClock.now
  let answer: String = try await withRetry {
    if await counter.up() < 3 { throw APIError.status(503) }
    return "done"
  }
  print("RETRY waited", ContinuousClock.now - start)
  #expect(answer == "done")
  #expect(await counter.count == 3)

  let second = Counter()
  await #expect(throws: APIError.self) {
    let _: String = try await withRetry { _ = await second.up(); throw APIError.status(400) }
  }
  #expect(await second.count == 1)
}`);

put('Shopping/Sources/Json/Lesson3.swift', F + app('mb-3'));
put('Shopping/Tests/JsonTests/Tests.swift', `import Foundation
import Testing
@testable import Json

func json(date: String = "2026-12-22T06:30:00Z", category: String = "food", more: String = "") -> Data {
  Data("""
    { "id": "0b6f4c1e-5d0a-4f0e-9a51-3f1f3f7f6a10", "name": "Milk", "done": false, "category": "\\(category)", "updatedAt": "\\(date)"\\(more) }
    """.utf8)
}
@MainActor @Test func readsTheContract() throws {
  #expect(try decodeItem(json()).updatedAt.timeIntervalSince1970 == 1_797_921_000)
  #expect(try decodeItem(json()).note == nil)
  #expect(try decodeItem(json(more: ", \\"note\\": null")).note == nil)
  #expect(try decodeItem(json(more: ", \\"note\\": \\"2 l\\"")).note == "2 l")
  #expect(try decodeItem(json(category: "pets")).category == .other)
  #expect(try decodeItem(json(more: ", \\"newField\\": 1")).name == "Milk")
}
@MainActor @Test func dateForms() {
  for text in ["2026-12-22T06:30:00Z", "2026-12-22T06:30:00.000Z", "2026-12-22T06:30:00.123456Z", "2026-12-22T17:00:00+10:30"] {
    print("DATE", text, (try? decodeItem(json(date: text)).updatedAt).map { "\\($0.timeIntervalSince1970)" } ?? "is refused")
  }
}`);

// ---------------- Only with Apple's libraries ----------------
put('Apple/Package.swift', `// swift-tools-version: 6.2
import PackageDescription
let package = Package(
  name: "Apple",
  platforms: [.macOS(.v26)],
  targets: ["Sync", "Live", "Errors", "Version"].flatMap { name -> [Target] in [
    .target(name: name, ${settings}),
    .testTarget(name: name + "Tests", dependencies: [.byName(name: name)]),
  ] }
)`);
put('Apple/Sources/Sync/Lesson.swift', `${F}import SwiftData\n${contract}\n${client}\n${app('mb-11')}`);
put('Apple/Tests/SyncTests/Tests.swift', `import Foundation
import SwiftData
import Testing
@testable import Sync

nonisolated final class Server: URLProtocol {
  nonisolated(unsafe) static var seen: [String] = []
  nonisolated(unsafe) static var changes = ""
  nonisolated(unsafe) static var isDown = false
  override class func canInit(with request: URLRequest) -> Bool { true }
  override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
  override func stopLoading() {}
  override func startLoading() {
    if Self.isDown { client?.urlProtocol(self, didFailWithError: URLError(.notConnectedToInternet)); return }
    var body = ""
    if let stream = request.httpBodyStream { stream.open(); var bytes = [UInt8](repeating: 0, count: 1000); let n = stream.read(&bytes, maxLength: 1000); body = String(decoding: bytes[0..<max(n, 0)], as: UTF8.self) }
    Self.seen.append("\\(request.httpMethod!) \\(request.url!.path())\\(request.url!.query().map { "?" + $0 } ?? "") \\(body)")
    let answer = request.httpMethod == "PATCH" ? "{ \\"id\\": \\"0B6F4C1E-5D0A-4F0E-9A51-3F1F3F7F6A10\\", \\"name\\": \\"Milk\\", \\"done\\": true }" : Self.changes
    client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: 200, httpVersion: nil, headerFields: nil)!, cacheStoragePolicy: .notAllowed)
    client?.urlProtocol(self, didLoad: Data(answer.utf8)); client?.urlProtocolDidFinishLoading(self)
  }
}

@MainActor @Test func worksWithoutAConnectionAndCatchesUp() async throws {
  UserDefaults.standard.removeObject(forKey: "marker")
  let container = try ModelContainer(for: LocalItem.self, PendingChange.self, configurations: ModelConfiguration(isStoredInMemoryOnly: true))
  let context = container.mainContext
  let settings = URLSessionConfiguration.ephemeral
  settings.protocolClasses = [Server.self]
  let sync = ShoppingSync(context: context, api: APIClient(baseURL: URL(string: "https://test")!, session: URLSession(configuration: settings)))

  let milkId = UUID(uuidString: "0B6F4C1E-5D0A-4F0E-9A51-3F1F3F7F6A10")!
  let milk = LocalItem(id: milkId, name: "Milk", done: false)
  let bread = LocalItem(id: UUID(), name: "Bread", done: false)
  context.insert(milk); context.insert(bread); try context.save()

  Server.isDown = true
  try sync.setDone(milk, true)
  await #expect(throws: URLError.self) { try await sync.sync() }
  #expect(try context.fetchCount(FetchDescriptor<PendingChange>()) == 1, "the change waits")
  #expect(milk.done)

  Server.isDown = false
  let tea = UUID()
  Server.changes = "{ \\"changed\\": [{ \\"id\\": \\"\\(milkId)\\", \\"name\\": \\"Oat milk\\", \\"done\\": true }, { \\"id\\": \\"\\(tea)\\", \\"name\\": \\"Tea\\", \\"done\\": false }], \\"deleted\\": [\\"\\(bread.id)\\"], \\"marker\\": \\"2026-12-22T06:30:00.123Z\\" }"
  try await sync.sync()
  let names = try context.fetch(FetchDescriptor<LocalItem>(sortBy: [SortDescriptor(\\.name)])).map { "\\($0.name) \\($0.done)" }
  print("SYNC", Server.seen, names)
  #expect(names == ["Oat milk true", "Tea false"])
  #expect(try context.fetchCount(FetchDescriptor<PendingChange>()) == 0)
  #expect(Server.seen.first?.hasPrefix("PATCH /items/0B6F4C1E") == true)

  Server.changes = "{ \\"changed\\": [], \\"deleted\\": [], \\"marker\\": \\"later\\" }"
  try await sync.sync()
  print("SYNC second", Server.seen.last ?? "")
  #expect(UserDefaults.standard.string(forKey: "marker") == "later")
}`);
const live = app('mb-14');
put('Apple/Sources/Live/Lesson.swift', `${F}${contract}\nenum Backend { static let url = URL(string: "http://localhost:4055")! }\n${live.slice(0, live.indexOf('struct LiveListView'))}`);
put('Apple/Tests/LiveTests/Tests.swift', `import Foundation
import Testing
@testable import Live

final class Log: @unchecked Sendable { var heard: [(String, Duration)] = [] }

// node sse.mjs sends one item every 700 milliseconds, and then ends the connection
@MainActor @Test func hearsEveryChangeAtOnce() async throws {
  let start = ContinuousClock.now
  let log = Log()
  try await listen(to: 7) { item in log.heard.append((item.name, ContinuousClock.now - start)) }
  let heard = log.heard
  print("LIVE", heard.map { "\\($0.0) after \\($0.1)" })
  #expect(heard.map(\\.0) == ["Milk", "Bread", "Tea"])
  if heard.count == 3 { #expect(heard[0].1 < .milliseconds(1200) && heard[2].1 - heard[0].1 > .milliseconds(1000)) }
}`);
put('Apple/Sources/Errors/Lesson.swift', F + app('mb-9'));
put('Apple/Tests/ErrorsTests/Tests.swift', `import Foundation
import Testing
@testable import Errors

@MainActor @Test func findsTheRightReaction() {
  func answer(_ status: Int, _ body: String) -> Problem {
    problem(in: HTTPURLResponse(url: URL(string: "https://test")!, statusCode: status, httpVersion: nil, headerFields: ["X-Request-ID": "7f3c"])!, body: Data(body.utf8))
  }
  #expect(Trouble(URLError(.notConnectedToInternet)) == .offline)
  #expect(Trouble(answer(401, "")) == .signedOut)
  #expect(Trouble(answer(401, "{ \\"title\\": \\"Please sign in\\", \\"status\\": 401 }")) == .signedOut)
  #expect(Trouble(answer(409, "{ \\"title\\": \\"x\\", \\"status\\": 409, \\"code\\": \\"list_full\\" }")) == .listFull)
  #expect(Trouble(answer(400, "{ \\"status\\": 400, \\"code\\": \\"invalid_input\\", \\"fields\\": [\\"name\\"] }")) == .input(fields: ["name"]))
  #expect(Trouble(answer(400, "{ \\"detail\\": \\"Failed to read request\\", \\"status\\": 400, \\"title\\": \\"Bad Request\\" }")) == .input(fields: []))
  #expect(Trouble(answer(500, "{ \\"error\\": \\"Internal Server Error\\", \\"path\\": \\"/crash\\", \\"status\\": 500 }")) == .server(reference: "7f3c"))
  #expect(Trouble(answer(502, "<html>")) == .server(reference: "7f3c"))
  #expect(Trouble(CocoaError(.fileNoSuchFile)) == .server(reference: nil))
  print("ERRORS", String(localized: Trouble.listFull.message))
}`);
put('Apple/Sources/Version/Lesson.swift', `import SwiftUI\n${client}\n${app('mb-17').replace('private func isOlder', 'func isOlder').replace('let installed = Bundle.main.object(forInfoDictionaryKey: key) as? String ?? "0"', 'let installed = UserDefaults.standard.string(forKey: key) ?? "0"')}`);
put('Apple/Tests/VersionTests/Tests.swift', `import SwiftUI
import Testing
@testable import Version

@MainActor @Test func comparesVersionsLikePeople() {
  let gate = UpdateGate(api: APIClient(baseURL: URL(string: "https://test")!)) { Text("x") }
  for (installed, minimum, older) in [("1.9", "1.10", true), ("1.10", "1.9", false), ("2.3", "2.3", false), ("2.3", "2.3.1", true), ("3", "2.9", false)] {
    UserDefaults.standard.set(installed, forKey: "CFBundleShortVersionString")
    #expect(gate.isOlder(than: minimum) == older, "\\(installed) and \\(minimum)")
  }
  // a missing part
  UserDefaults.standard.set("2.3", forKey: "CFBundleShortVersionString")
  print("VERSION 2.3 is older than 2.3.0:", gate.isOlder(than: "2.3.0"))
}`);
console.log('written');
