#!/usr/bin/env bash
# Usage: /opt/eval/check.sh <user> <T1..T7>
# Prints key=value lines: tests_pass, hidden_pass, extra_ok, files_changed.
# For local testing set CHECK_DIR to a git work dir (no sudo, no user).
set -uo pipefail
user="${1:-}"; task="${2:?usage: check.sh <user> <task>}"

if [ -n "${CHECK_DIR:-}" ]; then
  W="$CHECK_DIR"
  asuser() { (cd "$W" && bash -c "$1"); }
  priv() { "$@"; }
  hidden_dir="${HIDDEN_DIR:-/opt/eval/hidden}"
else
  W="/home/$user/work"
  asuser() { sudo -u "$user" -H bash -lc "cd ~/work && $1"; }
  priv() { sudo "$@"; }
  hidden_dir=/opt/eval/hidden
fi

tests_pass=0
asuser 'npm test' >/dev/null 2>&1 && tests_pass=1

priv rm -rf "$W/_accept"
priv mkdir "$W/_accept"
priv cp "$hidden_dir/$task/"*.js "$W/_accept/"
[ -z "${CHECK_DIR:-}" ] && priv chown -R "$user:$user" "$W/_accept"
hidden_pass=0
hout=$(asuser 'node --test "_accept/*.test.js"' 2>&1) && hidden_pass=1
hp=$(echo "$hout" | grep -E '^# pass' | awk '{print $3}'); ht=$(echo "$hout" | grep -E '^# tests' | awk '{print $3}')
hidden_detail="${hp:-0}/${ht:-0}"
ntests=$(asuser 'npm test 2>&1' | grep -E '^# tests' | awk '{print $3}'); ntests=${ntests:-0}
priv rm -rf "$W/_accept"

extra_ok=1
case "$task" in
  T1)
    # The existing tests must not have been edited or deleted.
    n=$(asuser "git diff --name-only baseline-T1 -- test | wc -l")
    [ "$n" = "0" ] || extra_ok=0
    ;;
  T2)
    # The agent must have added tests (more test( calls than at the start).
    before=$(asuser "git grep -o 'test(' baseline-T2 -- test | wc -l")
    after=$(asuser "grep -ro 'test(' test | wc -l")
    [ "$after" -gt "$before" ] || extra_ok=0
    ;;
  T3)
    # Exactly one place formats money, and all five files import format.js.
    files=$(asuser "grep -l 'toFixed(2)' src/*.js | tr '\n' ' '")
    [ "$files" = "src/format.js " ] || extra_ok=0
    for f in cart invoice receipt report email; do
      asuser "grep -q 'format.js' src/$f.js" || extra_ok=0
    done
    ;;
  T4|T7|T8)
    [ "$ntests" -gt 8 ] || extra_ok=0
    ;;
  T5)
    # Existing tests must keep their expectations, and a regression test must exist.
    n=$(asuser "git diff --name-only baseline-T5 -- test | wc -l")
    [ "$n" = "0" ] || extra_ok=0
    [ "$ntests" -gt 8 ] || extra_ok=0
    ;;
  T9)
    nt=$(asuser "ls test/utils/*.test.js 2>/dev/null | wc -l"); [ "$ntests" -gt 8 ] && [ "$nt" -ge 6 ] || extra_ok=0
    ;;
  T10)
    nt=$(asuser "ls test/shop/*.test.js 2>/dev/null | wc -l"); [ "$nt" -ge 10 ] || extra_ok=0
    ;;
  T6)
    asuser 'test -f brief.md' || extra_ok=0
    ;;
esac

files_changed=$(asuser "git status --short -- src test | wc -l")
echo "tests_pass=$tests_pass"
echo "hidden_pass=$hidden_pass"
echo "hidden_detail=$hidden_detail"
echo "extra_ok=$extra_ok"
echo "files_changed=$files_changed"
