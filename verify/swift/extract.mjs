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
    .testTarget(name: "ShoppingTests", dependencies: ["Shopping"], ${settings}),
    .target(name: "Resilient", ${settings}),
    .testTarget(name: "ResilientTests", dependencies: ["Resilient"], ${settings}),
    .target(name: "Json", ${settings}),
    .testTarget(name: "JsonTests", dependencies: ["Json"], ${settings}),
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
  let results = try await withThrowingTaskGroup(of: String.self) { group in
    for _ in 0..<10 { group.addTask { try await session.newToken(insteadOf: "a0") } }
    return try await group.reduce(into: []) { $0.append($1) }
  }
  #expect(results.allSatisfy { $0 == "a1" })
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

@Test func repeatsOnlyWhatCanPass() async throws {
  #expect(mayPass(APIError.status(503)))
  #expect(!mayPass(APIError.status(400)))
  #expect(mayPass(URLError(.timedOut)))
  #expect(!mayPass(URLError(.badURL)))
  #expect(!mayPass(Down()))

  var calls = 0
  let start = ContinuousClock.now
  let answer: String = try await withRetry {
    calls += 1
    if calls < 3 { throw APIError.status(503) }
    return "done"
  }
  print("withRetry waited", ContinuousClock.now - start)
  #expect(answer == "done")
  #expect(calls == 3)

  calls = 0
  await #expect(throws: APIError.self) { try await withRetry { calls += 1; throw APIError.status(400) } as String }
  #expect(calls == 1)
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
@Test func readsTheContract() throws {
  #expect(try decodeItem(json()).updatedAt.timeIntervalSince1970 == 1_797_921_000)
  #expect(try decodeItem(json()).note == nil)
  #expect(try decodeItem(json(more: ", \\"note\\": null")).note == nil)
  #expect(try decodeItem(json(more: ", \\"note\\": \\"2 l\\"")).note == "2 l")
  #expect(try decodeItem(json(category: "pets")).category == .other)
  #expect(try decodeItem(json(more: ", \\"newField\\": 1")).name == "Milk")
}
@Test func dateForms() {
  for text in ["2026-12-22T06:30:00Z", "2026-12-22T06:30:00.000Z", "2026-12-22T06:30:00.123456Z", "2026-12-22T17:00:00+10:30"] {
    print("DATE", text, (try? decodeItem(json(date: text)).updatedAt).map { "\\($0.timeIntervalSince1970)" } ?? "is refused")
  }
}`);
console.log('written');
