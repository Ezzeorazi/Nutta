#!/bin/bash
# ./hacer.sh [ejercicio…] → public/videos/<id>.mp4 y .webp. Sin nombres, todos.
set -e
cd "$(dirname "$0")"
[ $# -gt 0 ] || set -- $(python3 -c "import json; print(*json.load(open('guiones.json')))")
lista=$(IFS=,; echo "$*")
python3 voz.py "$lista"
python3 tiempos.py "$@"
# Un circuito usa las poses de varios movimientos.
poses=$(node -e 'import("./web/guion.js").then(({ CIRCUITO: c }) =>
  console.log(process.argv.slice(1).flatMap((n) => c[n]?.pasos.map((p) => p.n) ?? n).join()))' "$@")
python3 bake.py "$poses"
printf '%s\n' "$@" | xargs -P 3 -I{} node render.mjs {}
python3 audio.py "$@"
for n in "$@"; do ./montar.sh "$n"; done
python3 oir.py "$@"
