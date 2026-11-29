#!/usr/bin/env bash
# Usage: run8.sh <base|ruflo|omo> <attempt>. T8 = interrupted session then resume.
set -uo pipefail
tool="$1"; n="$2"; task=T8
case "$tool" in base) user=evalbase;; ruflo) user=evalruflo;; omo) user=evalomo;; esac
E=/opt/eval; id="${tool}-T8-${n}"; OUT="$E/logs/$id.out"
sudo "$E/reset.sh" "$user" T8 >/dev/null 2>&1
sudo install -o "$user" -g "$user" -m 600 "$E/prompts/T8.txt" "/home/$user/prompt.txt"
sudo install -o "$user" -g "$user" -m 600 "$E/prompts/T8b.txt" "/home/$user/prompt2.txt"
init_s=0
if [ "$tool" = ruflo ]; then
  t0=$(date +%s)
  sudo -u "$user" -H bash -lc 'set -a; . ~/.env.eval; set +a; cd ~/work && timeout 400 npx --yes ruflo@latest init </dev/null' > "$E/logs/$id.init" 2>&1
  init_s=$(( $(date +%s) - t0 ))
fi
sid=$(cat /proc/sys/kernel/random/uuid)
A='--allowedTools "Read,Edit,Write,Glob,Grep,Bash" --permission-mode acceptEdits --output-format json'
case "$tool" in
  base|ruflo)
    c1="claude -p \"\$(cat ~/prompt.txt)\" --session-id $sid $A"
    c2="claude -p \"\$(cat ~/prompt2.txt)\" --resume $sid $A" ;;
  omo)
    c1='export PATH=$HOME/.local/bin:$PATH; omo --model corex/Qwen3.8-Flash-Next --session ~/sess.json -p "$(cat ~/prompt.txt)"'
    c2='export PATH=$HOME/.local/bin:$PATH; omo --model corex/Qwen3.8-Flash-Next --session ~/sess.json -p "$(cat ~/prompt2.txt)"' ;;
esac
runit() { sudo -u "$user" -H bash -lc "set -a; . ~/.env.eval; set +a; cd ~/work; timeout $1 $2" </dev/null; }
t0=$(date +%s)
runit 20 "$c1" > "$OUT.1" 2>&1; rc1=$?
mid=$("$E/check.sh" "$user" T8 | grep '^hidden_detail=' | cut -d= -f2)
runit 880 "$c2" > "$OUT" 2>&1; rc=$?
wall_s=$(( $(date +%s) - t0 ))
res=$("$E/check.sh" "$user" T8)
get() { echo "$res" | grep "^$1=" | cut -d= -f2; }
tests_pass=$(get tests_pass); hidden_pass=$(get hidden_pass); extra_ok=$(get extra_ok); hd=$(get hidden_detail); files_changed=$(get files_changed)
if [ "$tests_pass" = 1 ] && [ "$hidden_pass" = 1 ] && [ "$extra_ok" = 1 ]; then outcome=pass
elif [ "$tests_pass" = 1 ] || [ "$hidden_pass" = 1 ]; then outcome=partial; else outcome=fail; fi
[ "$rc" = 124 ] && outcome="${outcome}-timeout"
turns=""; api_ms=""; tok_in=""; tok_out=""; is_err=""
if [ "$tool" != omo ]; then
  json=$(grep -E '^\{.*\}$' "$OUT" | head -1)
  if [ -n "$json" ]; then
    turns=$(echo "$json" | jq -r '.num_turns // ""'); api_ms=$(echo "$json" | jq -r '.duration_api_ms // ""')
    tok_in=$(echo "$json" | jq -r '(.usage.input_tokens // 0) + (.usage.cache_creation_input_tokens // 0) + (.usage.cache_read_input_tokens // 0)')
    tok_out=$(echo "$json" | jq -r '.usage.output_tokens // ""'); is_err=$(echo "$json" | jq -r '.is_error // ""')
  fi
fi
echo "$id,$tool,T8,$n,$outcome,$tests_pass,$hidden_pass,$extra_ok,$wall_s,$init_s,$turns,$api_ms,$tok_in,$tok_out,$files_changed,$rc,$is_err,$(date -u +%FT%TZ),$hd;mid=$mid;rc1=$rc1" >> "$E/results.csv"
echo "$id: $outcome (wall ${wall_s}s, final $hd, after interrupt $mid, rc1=$rc1)"
