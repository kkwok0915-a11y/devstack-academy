# Runs the iPhone app of the shopping list. Usage: ios.sh prepare|build|unit|ui|pictures
cd downloads/shopping-list
limit() { perl -e 'alarm shift; exec @ARGV' "$@"; }
PHONE=$(cat /tmp/phone 2>/dev/null)
run() { # name of the tests, seconds
  limit $2 xcodebuild test-without-building -project ios/Shopping.xcodeproj -scheme Shopping -destination "id=$PHONE" -derivedDataPath /tmp/dd -parallel-testing-enabled NO -only-testing:$1 > /tmp/$1.txt 2>&1
  echo "$1: $?"; grep -E "✔|✘|error:|Test Case|recorded an issue|TEST (SUCC|FAIL|EXEC)|Fatal|crash" /tmp/$1.txt | sort -u | head -60; echo "-- end of the log"; tail -15 /tmp/$1.txt | cut -c1-300
}
case $1 in
prepare)
  xcodebuild -version; xcrun simctl list devices available | grep -E "^--|iPhone" | head -20
  xcrun simctl list devices available -j | node -pe 'const d=JSON.parse(require("fs").readFileSync(0)).devices; Object.entries(d).filter(([k])=>k.includes("iOS")).flatMap(([,v])=>v).filter(x=>x.name.startsWith("iPhone")).at(-1).udid' > /tmp/phone
  time limit 400 xcrun simctl bootstatus $(cat /tmp/phone) -b | tail -2
  ( brew list postgresql@17 >/dev/null 2>&1 || brew install -q postgresql@17 ) > /tmp/brew.txt 2>&1; tail -1 /tmp/brew.txt
  export PATH="$(brew --prefix postgresql@17)/bin:$PATH" LC_ALL=en_US.UTF-8
  initdb -D /tmp/pg -U shop --auth=trust > /dev/null && pg_ctl -D /tmp/pg -l /tmp/pg.log -w start && createdb -h localhost -U shop shop
  for f in database/*.sql; do psql -q -h localhost -U shop shop -f $f; done
  (cd server-node && npm ci --silent && nohup npm run dev > /tmp/node.log 2>&1 &) 
  for i in $(seq 40); do curl -fs localhost:3000/health && break; sleep 1; done; echo ;;
build)
  time limit 900 xcodebuild build-for-testing -project ios/Shopping.xcodeproj -scheme Shopping -destination "id=$PHONE" -derivedDataPath /tmp/dd > /tmp/build.txt 2>&1
  grep -E "error:|warning:|BUILD" /tmp/build.txt | sort -u | head -60 ;;
unit) time run ShoppingTests 420 ;;
ui)
  ( for i in $(seq 200); do limit 20 xcrun simctl io $PHONE screenshot --type=jpeg /tmp/shot-$(printf %03d $i).jpg; sleep 2; done ) >/dev/null 2>&1 & SHOTS=$!
  time run ShoppingUITests 600; kill $SHOTS; tail -5 /tmp/node.log ;;
pictures)
  last=""; n=0
  for f in $(ls -r /tmp/shot-*.jpg); do
    sips -Z 700 -s formatOptions 45 $f --out /tmp/s.jpg >/dev/null 2>&1; sips -Z 40 -s format bmp /tmp/s.jpg --out /tmp/t.bmp >/dev/null 2>&1; sum=$(md5 -q /tmp/t.bmp)
    [ "$sum" = "$last" ] && continue; last=$sum; n=$((n+1)); [ $n -gt 14 ] && break
    echo "PICTURE $(basename $f)"; base64 -b 200 -i /tmp/s.jpg; echo "PICTUREEND"
  done ;;
esac
exit 0
