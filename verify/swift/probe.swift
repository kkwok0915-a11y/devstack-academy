import Foundation
struct T: Decodable { let at: Date }
let d = JSONDecoder(); d.dateDecodingStrategy = .iso8601
for s in ["2026-12-22T06:30:00Z", "2026-12-22T06:30:00.000Z", "2026-12-22T06:30:00.123456Z", "2026-12-22T06:30:00.123456789Z", "2026-12-22T17:00:00+10:30"] {
  let r = Result { try d.decode(T.self, from: Data("{\"at\":\"\(s)\"}".utf8)).at }
  switch r { case .success(let x): print("iso8601 OK  ", s, x.timeIntervalSince1970); case .failure(let e): print("iso8601 FAIL", s, "\(e)".prefix(160)) }
}
for s in ["2026-12-22T06:30:00Z", "2026-12-22T06:30:00.000Z", "2026-12-22T06:30:00.123456Z"] {
  print("style plain", s, (try? Date.ISO8601FormatStyle().parse(s)).map { "\($0.timeIntervalSince1970)" } ?? "nil", " fractional", (try? Date.ISO8601FormatStyle(includingFractionalSeconds: true).parse(s)).map { "\($0.timeIntervalSince1970)" } ?? "nil")
}
let e = JSONEncoder(); e.dateEncodingStrategy = .iso8601
print("encode iso8601", String(data: try e.encode(["at": Date(timeIntervalSince1970: 1797921000.123)]), encoding: .utf8)!)
print("base+path", URL(string: "http://localhost:3000")!.appending(path: "lists/7/items").absoluteString, URL(string: "http://localhost:3000/api")!.appending(path: "/lists/7/items").absoluteString)
struct O: Decodable { let note: String?; let n: Int }
print("missing optional", (try? JSONDecoder().decode(O.self, from: Data("{\"n\":1}".utf8))) as Any, "null", (try? JSONDecoder().decode(O.self, from: Data("{\"n\":1,\"note\":null}".utf8))) as Any)
print("missing required", { do { _ = try JSONDecoder().decode(O.self, from: Data("{}".utf8)); return "ok" } catch { return "\(error)" } }())
