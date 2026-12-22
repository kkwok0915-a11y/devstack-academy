#!/bin/bash
mkdir -p /tmp/a && cd /tmp/a || exit
cat > Lib.swift <<'X'
enum APIError: Error { case status(Int) }
func withRetry<Answer>(tries: Int = 3, _ work: () async throws -> Answer) async throws -> Answer { try await work() }
func mayPass(_ error: any Error) -> Bool { true }
X
cat > Use1.swift <<'X'
@testable import Lib
@MainActor func use() async throws {
  var calls = 0
  let answer: String = try await withRetry {
    calls += 1
    if calls < 3 { throw APIError.status(503) }
    return "done"
  }
  print(answer, calls)
}
X
cat > Use2.swift <<'X'
@testable import Lib
func use() async throws {
  var calls = 0
  let answer: String = try await withRetry {
    calls += 1
    if calls < 3 { throw APIError.status(503) }
    return "done"
  }
  print(answer, calls)
}
X
D="-default-isolation MainActor"; N="-enable-upcoming-feature NonisolatedNonsendingByDefault"
check() { echo "== Lib: [$1]  Use: [$2] $3"; swiftc -swift-version 6 $1 -enable-testing -emit-module -module-name Lib -parse-as-library Lib.swift -o Lib.swiftmodule 2>&1 | grep error:; swiftc -swift-version 6 $2 -emit-sil -o /dev/null -I . -parse-as-library $3 2>&1 | grep "error:" | head -4; }
check "$D $N" "" Use1.swift
check "$D $N" "$D $N" Use1.swift
check "$D $N" "$D $N" Use2.swift
check "$D" "$D" Use2.swift
check "" "$D $N" Use2.swift
check "$N" "$D $N" Use2.swift
check "" "" Use1.swift
echo "== the same file: app code that calls withRetry"
cat Lib.swift <(sed 1d Use2.swift) > One.swift
swiftc -swift-version 6 $D $N -emit-sil -o /dev/null -parse-as-library One.swift 2>&1 | grep error:
swiftc -swift-version 6 -emit-sil -o /dev/null -parse-as-library One.swift 2>&1 | grep error:
sed 's/^func use/@MainActor func use/' One.swift > Two.swift
echo "== no default isolation, called from the main actor"; swiftc -swift-version 6 -emit-sil -o /dev/null -parse-as-library Two.swift 2>&1 | grep error:
echo "== the same with the feature"; swiftc -swift-version 6 $N -emit-sil -o /dev/null -parse-as-library Two.swift 2>&1 | grep error:
exit 0
