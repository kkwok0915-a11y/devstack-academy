#!/bin/bash
# The shopping list app: the tests in the iPhone Simulator. One of them uses the real Node.js
# server, so this starts one, with a PostgreSQL that comes from npm.
source "$(dirname "$0")/prepare.sh"
cd "$repo/downloads/shopping-list" || exit 1
xcodebuild -version

# The last iPhone of the newest iOS
phone=$(xcrun simctl list devices available -j | node -pe '
  const { devices } = JSON.parse(require("fs").readFileSync(0));
  const phones = Object.entries(devices).filter(([system]) => system.includes("iOS")).flatMap(([, list]) => list);
  phones.filter(({ name }) => name.startsWith("iPhone")).at(-1).udid')

# The Macs of GitHub are slow, and sometimes the Simulator hangs. So everything has a time
# limit and gets a second chance.
start_phone() {
  limit 480 xcrun simctl bootstatus "$phone" -b && return
  xcrun simctl shutdown "$phone"; limit 480 xcrun simctl bootstatus "$phone" -b
}
part "The Simulator starts" start_phone

mkdir "$work/database" && cp "$repo/checks/database.mjs" "$work/database"
(cd "$work/database" && npm init -y > /dev/null && npm install --no-fund embedded-postgres pg) || exit 1
node "$work/database/database.mjs" database/*.sql > "$work/database.txt" 2>&1 & database=$!
for _ in $(seq 60); do grep -q "READY" "$work/database.txt" && break; sleep 1; done
cp -R server-node "$work/server" && (cd "$work/server" && npm ci --no-fund) || exit 1
node --env-file=dev.env "$work/server/src/server.js" > "$work/server.txt" 2>&1 & server=$!

build() {
  limit 1200 xcodebuild build-for-testing -project ios/Shopping.xcodeproj -scheme Shopping -destination "id=$phone" -derivedDataPath "$work/build" > "$work/build.txt" 2>&1
  local result=$?; grep -E "error:|warning:" "$work/build.txt" | sort -u | head -40; return $result
}
tests() { # target, seconds
  limit "$2" xcodebuild test-without-building -project ios/Shopping.xcodeproj -scheme Shopping -destination "id=$phone" -derivedDataPath "$work/build" -parallel-testing-enabled NO -only-testing:"$1" > "$work/$1.txt" 2>&1
  local result=$?; grep -E "✔|✘|error:|Test Case|recorded an issue|TEST EXECUTE" "$work/$1.txt" | grep -v CoreData | sort -u | head -60; date +%T; return $result
}
part "The app compiles" build
[ $failed = 0 ] || exit 1
twice() { "$@" || { echo "Once more"; "$@"; }; }
part "Tests of the app" twice tests ShoppingTests 480
curl -fs localhost:3000/health || { cat "$work/server.txt" "$work/database.txt"; }; echo
part "Two people with one list" twice tests ShoppingUITests 480
kill $server $database 2> /dev/null
exit $failed
