#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
runtime="$root/.offline/node/bin/node"
if [ -x "$runtime" ]; then
  export PATH="${runtime%/*}:$PATH"
elif [ -f "$root/package.json" ] && command -v node >/dev/null 2>&1; then
  runtime=$(command -v node)
else
  printf '%s\n' "Node.js is missing. Extract the complete playable ZIP, or install Node.js 26 for a source checkout." >&2
  exit 1
fi
exec "$runtime" "$root/scripts/launch-offline.mjs" "$@"
