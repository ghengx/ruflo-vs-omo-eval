#!/usr/bin/env bash
# Usage: /opt/eval/run.sh <base|ruflo|omo> <T1|T2|T3> <attempt>
# Does one evaluation run: reset repo, (init Ruflo), run the tool, check the result, log one CSV row.
set -uo pipefail
tool="${1:?tool}"; task="${2:?task}"; n="${3:?attempt}"
case "$tool" in
  base) user=evalbase ;;
  ruflo) user=evalruflo ;;
  omo) user=evalomo ;;
  *) echo "unknown tool $tool"; exit 2 ;;
esac

E=/opt/eval
id="${tool}-${task}-${n}"
OUT="$E/logs/$id.out"

sudo "$E/reset.sh" "$user" "$task" >/dev/null 2>&1
sudo install -o "$user" -g "$user" -m 600 "$E/prompts/$task.txt" "/home/$user/prompt.txt"

init_s=0
if [ "$tool" = ruflo ]; then
  t0=$(date +%s)
  sudo -u "$user" -H bash -lc 'set -a; . ~/.env.eval; set +a; cd ~/work && timeout 400 npx --yes ruflo@latest init </dev/null' \
    > "$E/logs/$id.init" 2>&1
  init_s=$(( $(date +%s) - t0 ))
fi

case "$tool" in
  base|ruflo)
    cmd='claude -p "$(cat ~/prompt.txt)" --allowedTools "Read,Edit,Write,Glob,Grep,Bash" --permission-mode acceptEdits --output-format json' ;;
  omo)
    cmd='export PATH=$HOME/.local/bin:$PATH; omo --model corex/Qwen3.8-Flash-Next -p "$(cat ~/prompt.txt)"' ;;
esac

t0=$(date +%s)
sudo -u "$user" -H bash -lc "set -a; . ~/.env.eval; set +a; cd ~/work; timeout 900 $cmd" </dev/null > "$OUT" 2>&1
rc=$?
wall_s=$(( $(date +%s) - t0 ))

res=$("$E/check.sh" "$user" "$task")
get() { echo "$res" | grep "^$1=" | cut -d= -f2; }
tests_pass=$(get tests_pass); hidden_pass=$(get hidden_pass); extra_ok=$(get extra_ok); hidden_detail=$(get hidden_detail); files_changed=$(get files_changed)

if [ "$tests_pass" = 1 ] && [ "$hidden_pass" = 1 ] && [ "$extra_ok" = 1 ]; then outcome=pass
elif [ "$tests_pass" = 1 ] || [ "$hidden_pass" = 1 ]; then outcome=partial
else outcome=fail; fi
[ "$rc" = 124 ] && outcome="${outcome}-timeout"

turns=""; api_ms=""; tok_in=""; tok_out=""; is_err=""
if [ "$tool" != omo ]; then
  json=$(grep -E '^\{.*\}$' "$OUT" | head -1)
  if [ -n "$json" ]; then
    turns=$(echo "$json" | jq -r '.num_turns // ""')
    api_ms=$(echo "$json" | jq -r '.duration_api_ms // ""')
    tok_in=$(echo "$json" | jq -r '(.usage.input_tokens // 0) + (.usage.cache_creation_input_tokens // 0) + (.usage.cache_read_input_tokens // 0)')
    tok_out=$(echo "$json" | jq -r '.usage.output_tokens // ""')
    is_err=$(echo "$json" | jq -r '.is_error // ""')
  fi
fi

echo "$id,$tool,$task,$n,$outcome,$tests_pass,$hidden_pass,$extra_ok,$wall_s,$init_s,$turns,$api_ms,$tok_in,$tok_out,$files_changed,$rc,$is_err,$(date -u +%FT%TZ),$hidden_detail" >> "$E/results.csv"
echo "$id: $outcome (wall ${wall_s}s, init ${init_s}s, tests=$tests_pass hidden=$hidden_pass extra=$extra_ok)"
