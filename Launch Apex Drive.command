#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
runtime="$root/.offline/node/bin"
if [ -x "$runtime/node" ]; then
  export PATH="$runtime:$PATH"
fi
if ! command -v node >/dev/null 2>&1; then
  printf '%s\n' "Install Node.js 26 or use the complete offline repository folder." >&2
  exit 1
fi
exec node "$root/scripts/launch-offline.mjs" "$@"
