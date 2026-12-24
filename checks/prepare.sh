# Used by the other scripts. Works in a copy, because the checks write the code of the
# lessons into files, and install the newest packages.
set -uo pipefail
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
work=$(mktemp -d)
cp -R "$repo/checks" "$repo/src" "$repo/package.json" "$work"
cd "$work/checks" || exit 1

failed=0
part() { # name, command...: runs it, and remembers whether it worked
  local name=$1; shift
  echo "::group::$name"; "$@"; local result=$?; echo "::endgroup::"
  if [ $result = 0 ]; then echo "✔ $name"; else echo "✖ $name"; echo "::error::$name"; failed=1; fi
}
