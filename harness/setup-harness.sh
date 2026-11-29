#!/usr/bin/env bash
# Run on the VM as the ubuntu user after extracting the harness to ~/harness.
set -euo pipefail
H="$HOME/harness"
E=/opt/eval

sudo mkdir -p "$E"
sudo chown -R "$USER":"$USER" "$E"
chmod 755 "$E"
rm -rf "$E/template" "$E/hidden" "$E/prompts"
mkdir -p "$E/logs" "$E/hidden" "$E/prompts"
cp -r "$H"/hidden/. "$E/hidden/"
cp "$H"/prompts/*.txt "$E/prompts/"
cp "$H"/scripts/*.sh "$E/"
rm -f "$E/setup-harness.sh"
chmod +x "$E"/*.sh

mkdir "$E/template"
cp -r "$H"/repo/. "$E/template/"
cd "$E/template"
git init -q -b main
git config user.email "eval@example.invalid"
git config user.name "Eval Harness"
printf 'node_modules/\n' > .gitignore
git add -A && git commit -qm "Clean app"
git tag baseline-T2
git tag baseline-T3
sed -i 's|return sum - (sum \* discountPct) / 100;|return sum - discountPct;|' src/cart.js
grep -q 'return sum - discountPct;' src/cart.js
git commit -qam "T1: seed bug"
git tag baseline-T1

HEADER="run_id,tool,task,attempt,outcome,tests_pass,hidden_pass,extra_ok,wall_s,init_s,turns,api_ms,tokens_in,tokens_out,files_changed,exit_code,is_error,finished_utc"
[ -f "$E/results.csv" ] || echo "$HEADER" > "$E/results.csv"

# Keep agents (other users) out of the answers, logs and results.
chmod 700 "$E"
echo "Harness ready: tags $(git tag | tr '\n' ' ')"
