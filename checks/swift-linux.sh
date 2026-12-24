#!/bin/bash
# The Swift examples of the mobile lessons that need no screen. Runs in the image swift:latest,
# which has no Node.js. So "node checks/swift/extract.mjs" has to run before.
cd "$(dirname "$0")/swift/work/Shopping" || exit 1
swift --version && swift test
