#!/usr/bin/env bash
set -uo pipefail
E=/opt/eval
arms=(base ruflo rufloswarm omo omoulw omomass)
for n in 1 2 3; do
  k=$(( n - 1 )); order=("${arms[@]:k}" "${arms[@]:0:k}")
  for a in "${order[@]}"; do
    id="$a-T9-$n"
    if grep -q "^$id," "$E/results.csv" 2>/dev/null; then echo "skip $id"; continue; fi
    "$E/run9.sh" "$a" "$n"
  done
done
echo "BATCH9_DONE $(date -u +%FT%TZ)"
