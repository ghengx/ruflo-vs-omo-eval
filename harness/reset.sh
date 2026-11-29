#!/usr/bin/env bash
# Usage: sudo /opt/eval/reset.sh <user> [T1|T2|T3]   (default T1)
# Gives <user> a fresh copy of the repo as it should look before that task.
set -euo pipefail
u="${1:?usage: reset.sh <user> [task]}"
task="${2:-T1}"
dest="/home/$u/work"
rm -rf "$dest"
git -c advice.detachedHead=false clone -q --branch "baseline-$task" /opt/eval/template "$dest"
chown -R "$u":"$u" "$dest"
echo "Reset $dest to baseline-$task"
