#!/bin/bash
# Everything, with the compiler and the libraries of Apple
cd "$(dirname "$0")" || exit
timeout() { perl -e 'alarm shift; exec @ARGV' "$@"; } # not part of macOS
sw_vers; ls /Applications | grep -i "^xcode"
XCODE=$(ls -d /Applications/Xcode_2[67]*.app 2>/dev/null | grep -vi beta | sort -V | tail -1); [ -n "$XCODE" ] && export DEVELOPER_DIR=$XCODE/Contents/Developer
xcodebuild -version; swift --version 2>&1 | head -2; node --version
node extract.mjs
SDK=$(xcrun --sdk iphonesimulator --show-sdk-path); echo "$SDK"
ARCH=arm64
echo "##### type checks for iOS"
for mode in "main actor by default:-default-isolation MainActor -enable-upcoming-feature NonisolatedNonsendingByDefault -enable-upcoming-feature InferIsolatedConformances -enable-upcoming-feature MemberImportVisibility" "no default, but approachable concurrency:-enable-upcoming-feature NonisolatedNonsendingByDefault -enable-upcoming-feature InferIsolatedConformances" "no default, plain Swift 6:"; do
  echo "=== ${mode%%:*}"
  for d in work/mb-*; do
    parse=""; grep -q "@main" $d/*.swift && parse="-parse-as-library"
    out=$(xcrun swiftc -emit-sil -wmo -o /dev/null -swift-version 6 -module-name Lesson $parse ${mode#*:} -D DEBUG -sdk "$SDK" -target $ARCH-apple-ios26.0-simulator $d/*.swift 2>&1)
    if [ $? = 0 ]; then echo "OK    $(basename $d) $(echo "$out" | grep -c "warning:") warnings"; else echo "ERROR $(basename $d)"; fi
    echo "$out" | grep -E "error:|warning:|note:" | sed "s#$PWD/work/##" | cut -c1-330 | head -14
  done
done
echo "##### tests"
(cd work/Shopping && timeout 500 swift test 2>&1 | grep -vE "^\[[0-9]+/[0-9]+\]|Building|Planning|Compiling|Emitting" | cut -c1-400 | tail -120)
echo "##### tests with Apple's libraries"
node sse.mjs & SSE=$!
(cd work/Apple && timeout 500 swift test 2>&1 | grep -vE "^\[[0-9]+/[0-9]+\]|Building|Planning|Compiling|Emitting" | cut -c1-600 | tail -120)
kill $SSE
echo "##### probe"; swift probe.swift 2>&1 | cut -c1-300
exit 0
