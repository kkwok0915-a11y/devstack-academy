#!/bin/bash
# Checks a workbook that people download: with the starter code it has to compile and every
# exercise has to fail, and with the solutions all tests have to pass.
# Usage: tools/checks/workbook.sh swift|swiftui|spring
set -uo pipefail
cd "$(dirname "$0")/../../downloads/$1-workbook" || exit 1
work=$(mktemp -d) && cp -R . "$work" && cd "$work" || exit 1

case $1 in
  spring) run() { mvn -B -ntp -q test; }; code=src/main/java; solutions=solutions; names=$(ls src/main/java) ;;
  *)      run() { swift test 2>&1; }; code=$(ls -d Sources/*); solutions=Solutions; names=$(ls "$code" | sed 's/_.*//') ;;
esac

echo "== Starter code"
run > starter.txt && { echo "All tests pass before anybody has written a line"; exit 1; }
if grep -qE "COMPILATION ERROR|error: (cannot|type|value|missing|expected|invalid|'|call|emit)" starter.txt; then
  echo "The starter code does not compile:"; grep -E "ERROR|error:" starter.txt | head -20; exit 1
fi
for name in $names; do
  case $1 in
    spring) grep -qE "(ERROR|FAILURE).* $name\.|\[ERROR\] +$name\.|\[ERROR\] +[A-Za-z]+Test.*" starter.txt && grep -q "$name\." starter.txt ;;
    *)      grep -qE "$name.*failed|failed.*$name|${name}Tests.swift.*(Expectation|Issue|Caught)" starter.txt ;;
  esac || { echo "$name: no test fails with the starter code"; missing=1; }
done
[ -z "${missing:-}" ] || { tail -60 starter.txt; exit 1; }
echo "Every exercise has something to do"

echo "== Solutions"
cp -R "$solutions"/. "$code"
# One test of the Swift workbook waits behind two slashes
[ "$1" = swift ] && perl -pi -e 's|// (#expect\(price\(adults: 5\))|$1|' Tests/WorkbookTests/Exercise03Tests.swift
run > solved.txt; result=$?
grep -E "warning:" solved.txt | sort -u | head
if [ $result != 0 ]; then grep -E "error:|ERROR|✘|recorded an issue|failed" solved.txt | head -60; exit 1; fi
grep -E "Test run with|Tests run" solved.txt | tail -1
echo "All solutions pass"
