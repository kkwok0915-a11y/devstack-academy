#!/bin/bash
# Runs the plain Java examples, exactly as the lesson says: java Main.java
cd "$(dirname "$0")/scripts" || exit
for d in sb-j1 sb-j1x sb-j2 sb-j2x; do
  echo "== $d"; (cd $d && java Main.java 2>&1)
  echo "-- expected in the lesson:"; grep -o "// .*" $d/Main.java
done
