#!/bin/bash
# The parts without a screen, with the Swift compiler for Linux
cd "$(dirname "$0")/work/Shopping" || exit
swift --version 2>&1 | head -2
timeout 600 swift test 2>&1 | grep -vE "^\[[0-9]+/[0-9]+\]|Fetching|Building|Planning" | cut -c1-400 | tail -150
exit 0
