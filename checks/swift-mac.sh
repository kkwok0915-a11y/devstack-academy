#!/bin/bash
# The Swift examples of the mobile lessons, with the compiler and the libraries of Apple
source "$(dirname "$0")/prepare.sh"
cd swift || exit 1
xcodebuild -version; swift --version
node extract.mjs || exit 1
sdk=$(xcrun --sdk iphonesimulator --show-sdk-path)
version=$(xcrun --sdk iphonesimulator --show-sdk-version)

# Every lesson has to compile with the settings that Xcode offers.
compile() { # settings...
  local ok=0
  for d in work/mb-*; do
    local parse=""; grep -q "@main" "$d"/*.swift && parse="-parse-as-library"
    local out; out=$(xcrun swiftc -emit-sil -wmo -o /dev/null -swift-version 6 -module-name Lesson $parse "$@" -D DEBUG -sdk "$sdk" -target "arm64-apple-ios${version%%.*}.0-simulator" "$d"/*.swift 2>&1) || ok=1
    echo "$(basename "$d") $(echo "$out" | grep -E "error:|warning:" | sed "s#$PWD/work/##" | head -8)"
  done
  return $ok
}
approachable="-enable-upcoming-feature NonisolatedNonsendingByDefault -enable-upcoming-feature InferIsolatedConformances"
part "iOS lessons, a new project in Xcode" compile -default-isolation MainActor $approachable -enable-upcoming-feature MemberImportVisibility
part "iOS lessons, an older project" compile $approachable
part "iOS lessons, only Swift 6" compile

in_folder() { (cd "$1" && swift test); }
part "Lessons with tests" in_folder work/Shopping
node sse.mjs & events=$!
part "Lessons with Apple's libraries" in_folder work/Apple
kill $events
exit $failed
