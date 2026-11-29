#!/usr/bin/env bash
# Run on the VM as ubuntu after extracting to ~/harness2. Adds tasks T4..T7.
set -euo pipefail
H="$HOME/h2"; E=/opt/eval
cp -r "$H"/hidden/. "$E/hidden/"
cp "$H"/prompts/*.txt "$E/prompts/"
python3 "$H"/scripts/patch.py
cd "$E/template"
git config user.email "eval@example.invalid"; git config user.name "Eval Harness"
git checkout -q main
git tag -f baseline-T4 baseline-T2 >/dev/null
git tag -f baseline-T5 baseline-T2 >/dev/null
git checkout -q baseline-T2
cp -r "$H"/overlay/T6/docs .
git add -A && git commit -qm "T6: docs" && git tag -f baseline-T6
git checkout -q baseline-T2
cp "$H"/overlay/T7/src/server.js src/server.js
mkdir -p data && cp "$H"/overlay/T7/data/coupons.json data/
git add -A && git commit -qm "T7: baseline with /api/total and coupon data" && git tag -f baseline-T7
git checkout -q main
sed -i '1s/$/,hidden_detail/' "$E/results.csv" || true
head -1 "$E/results.csv"
echo "Harness2 ready: $(git tag | tr '\n' ' ')"
