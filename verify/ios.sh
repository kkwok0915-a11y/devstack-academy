# Runs the iPhone app of the shopping list: unit tests, and the UI test with a real Node.js server
cd downloads/shopping-list
xcodebuild -version; xcrun simctl list devices available | grep -E "^--|iPhone" | head -20
PHONE=$(xcrun simctl list devices available -j | node -pe 'const d=JSON.parse(require("fs").readFileSync(0)).devices; Object.entries(d).filter(([k])=>k.includes("iOS")).flatMap(([,v])=>v).filter(x=>x.name.startsWith("iPhone")).at(-1).udid')
echo "PHONE $PHONE"
xcrun simctl boot $PHONE &
( brew list postgresql@17 >/dev/null 2>&1 || brew install -q postgresql@17 ) > /tmp/brew.txt 2>&1; tail -1 /tmp/brew.txt
export PATH="$(brew --prefix postgresql@17)/bin:$PATH" LC_ALL=en_US.UTF-8
initdb -D /tmp/pg -U shop --auth=trust > /dev/null && pg_ctl -D /tmp/pg -l /tmp/pg.log -w start && createdb -h localhost -U shop shop
for f in database/*.sql; do psql -q -h localhost -U shop shop -f $f; done
(cd server-node && npm ci --silent && npm run dev > /tmp/node.log 2>&1) &
for i in $(seq 40); do curl -fs localhost:3000/health && break; sleep 1; done; echo
cd ios
xcodebuild build-for-testing -project Shopping.xcodeproj -scheme Shopping -destination "id=$PHONE" -derivedDataPath /tmp/dd > /tmp/build.txt 2>&1
echo "build: $?"; grep -E "error:|warning:" /tmp/build.txt | sort -u | head -60
[ -d /tmp/dd/Build/Products ] || exit 0
for only in ShoppingTests ShoppingUITests; do
  echo "== $only"
  xcodebuild test-without-building -project Shopping.xcodeproj -scheme Shopping -destination "id=$PHONE" -derivedDataPath /tmp/dd -only-testing:$only -resultBundlePath /tmp/$only.xcresult > /tmp/$only.txt 2>&1
  echo "result: $?"; grep -E "✔|✘|error:|Test Case|recorded an issue|TEST (SUCC|FAIL|EXEC)|Fatal|crash" /tmp/$only.txt | sort -u | head -60
done
tail -5 /tmp/node.log
