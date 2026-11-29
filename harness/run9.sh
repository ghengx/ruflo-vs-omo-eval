#!/usr/bin/env bash
# Usage: run9.sh <arm> <attempt>. T9 = six independent modules (parallelizable). Arms: base ruflo rufloswarm omo omoulw omomass
set -uo pipefail
arm="$1"; n="$2"; task=T9
case "$arm" in base) user=evalbase; prefix="";; ruflo) user=evalruflo; prefix="";; rufloswarm) user=evalruflo; prefix="Use a ruflo swarm to do this:
";; omo) user=evalomo; prefix="";; omoulw) user=evalomo; prefix="ultrawork: ";; omomass) user=evalomo; prefix="mass ulw: ";; esac
E=/opt/eval; id="${arm}-T9-${n}"; OUT="$E/logs/$id.out"
sudo "$E/reset.sh" "$user" T9 >/dev/null 2>&1
{ printf '%s' "$prefix"; cat "$E/prompts/T9.txt"; } > /tmp/p9.$$
sudo install -o "$user" -g "$user" -m 600 /tmp/p9.$$ "/home/$user/prompt.txt"; rm -f /tmp/p9.$$
init_s=0
case "$arm" in ruflo|rufloswarm)
  t0=$(date +%s)
  sudo -u "$user" -H bash -lc 'set -a; . ~/.env.eval; set +a; cd ~/work && timeout 400 npx --yes ruflo@latest init </dev/null' > "$E/logs/$id.init" 2>&1
  init_s=$(( $(date +%s) - t0 )) ;;
esac
tools="Read,Edit,Write,Glob,Grep,Bash"; [ "$arm" = rufloswarm ] && tools="$tools,mcp__claude-flow"
case "$arm" in
  base|ruflo|rufloswarm) cmd="claude -p \"\$(cat ~/prompt.txt)\" --allowedTools \"$tools\" --permission-mode acceptEdits --output-format json" ;;
  *) cmd='export PATH=$HOME/.local/bin:$PATH; omo --model corex/Qwen3.8-Flash-Next -p "$(cat ~/prompt.txt)"' ;;
esac
t0=$(date +%s)
sudo -u "$user" -H bash -lc "set -a; . ~/.env.eval; set +a; cd ~/work; timeout 900 $cmd" </dev/null > "$OUT" 2>&1; rc=$?
wall_s=$(( $(date +%s) - t0 ))
res=$("$E/check.sh" "$user" T9)
get() { echo "$res" | grep "^$1=" | cut -d= -f2; }
tests_pass=$(get tests_pass); hidden_pass=$(get hidden_pass); extra_ok=$(get extra_ok); hd=$(get hidden_detail); files_changed=$(get files_changed)
if [ "$tests_pass" = 1 ] && [ "$hidden_pass" = 1 ] && [ "$extra_ok" = 1 ]; then outcome=pass
elif [ "$tests_pass" = 1 ] || [ "$hidden_pass" = 1 ]; then outcome=partial; else outcome=fail; fi
[ "$rc" = 124 ] && outcome="${outcome}-timeout"
turns=""; api_ms=""; tok_in=""; tok_out=""; is_err=""
case "$arm" in base|ruflo|rufloswarm)
  json=$(grep -E '^\{.*\}$' "$OUT" | head -1)
  if [ -n "$json" ]; then
    turns=$(echo "$json" | jq -r '.num_turns // ""'); api_ms=$(echo "$json" | jq -r '.duration_api_ms // ""')
    tok_in=$(echo "$json" | jq -r '(.usage.input_tokens // 0) + (.usage.cache_creation_input_tokens // 0) + (.usage.cache_read_input_tokens // 0)')
    tok_out=$(echo "$json" | jq -r '.usage.output_tokens // ""'); is_err=$(echo "$json" | jq -r '.is_error // ""')
  fi ;;
esac
echo "$id,$arm,T9,$n,$outcome,$tests_pass,$hidden_pass,$extra_ok,$wall_s,$init_s,$turns,$api_ms,$tok_in,$tok_out,$files_changed,$rc,$is_err,$(date -u +%FT%TZ),$hd" >> "$E/results.csv"
echo "$id: $outcome (wall ${wall_s}s, hidden $hd, rc=$rc)"
