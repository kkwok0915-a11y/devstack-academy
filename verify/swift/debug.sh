#!/bin/bash
cd "$(dirname "$0")/work/Shopping" || exit
swift package clean
swift build -v --target Resilient 2>&1 | grep -oE "\-default-isolation[= ]?[A-Za-z]*|enable-upcoming-feature [A-Za-z]*|module-name [A-Za-z]*" | sort | uniq -c | head
mkdir -p /tmp/a && cat > /tmp/a/Lib.swift <<'X'
public func plain<Answer>(_ work: () async throws -> Answer) async throws -> Answer { try await work() }
public func withDefault<Answer>(tries: Int = 3, _ work: () async throws -> Answer) async throws -> Answer { try await work() }
public func simple() {}
X
cat > /tmp/a/Use.swift <<'X'
import Lib
@MainActor func use() async throws {
  var calls = 0
  let a: Int = try await plain { calls += 1; return calls }
  let b: Int = try await withDefault { calls += 1; return calls }
  simple()
  print(a, b)
}
X
cd /tmp/a
for f in "-default-isolation MainActor" "-default-isolation MainActor -enable-upcoming-feature NonisolatedNonsendingByDefault" "-enable-upcoming-feature NonisolatedNonsendingByDefault" ""; do
  echo "== Lib compiled with: $f"
  swiftc -swift-version 6 $f -emit-module -module-name Lib -parse-as-library Lib.swift -o Lib.swiftmodule 2>&1 | grep error:
  swiftc -swift-version 6 -typecheck -I . -parse-as-library Use.swift 2>&1 | grep "error:" | head -4
done
exit 0
