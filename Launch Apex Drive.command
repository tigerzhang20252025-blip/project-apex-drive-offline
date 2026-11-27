#!/bin/sh
set -eu
root=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
runtime="$root/.offline/node/bin"
if [ ! -x "$runtime/node" ]; then
  printf '%s\n' "The bundled Node runtime is missing. Use the complete offline repository folder." >&2
  exit 1
fi
export PATH="$runtime:/usr/bin:/bin:/usr/sbin:/sbin"
exec "$runtime/node" "$root/scripts/launch-offline.mjs" "$@"
