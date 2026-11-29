#!/usr/bin/env bash
# Usage: /opt/eval/batch.sh [tasks...]   (default: T1 T2 T3)
# Runs 3 attempts of each task on each tool, one run at a time, rotating which tool goes first.
# Safe to restart: runs already in results.csv are skipped.
set -uo pipefail
E=/opt/eval
tasks=("$@"); [ ${#tasks[@]} -gt 0 ] || tasks=(T1 T2 T3)
tools=(base ruflo omo)

for task in "${tasks[@]}"; do
  for n in 1 2 3; do
    k=$(( n - 1 ))
    order=("${tools[@]:k}" "${tools[@]:0:k}")
    for tool in "${order[@]}"; do
      id="${tool}-${task}-${n}"
      if grep -q "^$id," "$E/results.csv" 2>/dev/null; then echo "skip $id"; continue; fi
      "$E/run.sh" "$tool" "$task" "$n"
    done
  done
done
echo "BATCH_DONE $(date -u +%FT%TZ)"
