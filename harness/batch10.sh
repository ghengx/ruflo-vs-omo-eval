#!/usr/bin/env bash
set -uo pipefail
E=/opt/eval
arms=(base rufloswarm omo omoulw)
for n in 1 2; do
  k=$(( n - 1 )); order=("${arms[@]:k}" "${arms[@]:0:k}")
  for a in "${order[@]}"; do
    id="$a-T10-$n"
    if grep -q "^$id," "$E/results.csv" 2>/dev/null; then echo "skip $id"; continue; fi
    "$E/run10.sh" "$a" "$n"
  done
done
echo "BATCH10_DONE $(date -u +%FT%TZ)"
