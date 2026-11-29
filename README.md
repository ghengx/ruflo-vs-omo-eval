# Ruflo vs OmO: evaluation harness

Scripts, task prompts, hidden tests and reference solutions behind the report "Ruflo vs OmO: evaluation report for the client" (November 2026). Three setups were compared on the same single model (Qwen3.8-Flash-Next, through one third-party gateway): plain Claude Code, Claude Code with Ruflo, and OmO.

## What is here

| Path | Contents |
| --- | --- |
| `seed-repo/` | The small Node app (about six files plus tests) every task starts from. |
| `tasks/T1` to `tasks/T10` | Per task: `prompt.txt`, the hidden tests that score a run, and where used a `reference/` solution and an `overlay/` of extra starting files. |
| `harness/` | Shell scripts that reset a work directory, run one tool, score it, and append a row to `results.csv`. |
| `results/SUMMARY.md` | Results by task, and `results.csv` with all 98 raw runs (run logs are not included). |

## Tasks

| Task | What it asks | Scored by |
| --- | --- | --- |
| T1 | Fix a bug without editing existing tests | Hidden tests |
| T2 | Add an endpoint with tests | Hidden tests, tests added |
| T3 | Refactor money formatting into one place | Hidden characterization tests, structure check |
| T4 | Add a UI module | Hidden tests |
| T5 | Fix rounding across files | 46 hidden tests, existing tests unchanged |
| T6 | Read five documents and write a brief | Content checks on `brief.md` |
| T7 | Add coupons (data, server, UI) | Hidden tests |
| T8 | Add loyalty points, session interrupted after 20 s then resumed | Hidden tests |
| T9 | Six independent utility modules (parallelizable) | 8 hidden tests |
| T10 | 11-module order-processing library | 34 hidden tests, 10 test files |

## How a run works

`harness/run.sh <base|ruflo|omo> <task> <attempt>` resets a fresh copy of the seed at the task's tag, runs the tool headless, then `check.sh` runs `npm test` and the hidden tests and checks the extra conditions. Claude Code is run as `claude -p "$(cat ~/prompt.txt)" --allowedTools "Read,Edit,Write,Glob,Grep,Bash" --permission-mode acceptEdits --output-format json`; OmO as `omo --model <provider>/Qwen3.8-Flash-Next -p "..."`. Ruflo runs `npx ruflo@latest init` in the work directory first. `run8.sh`, `run9.sh` and `run10.sh` are the T8 (interrupt and resume), T9 and T10 variants; the multi-agent arms add a prompt prefix: `Use a ruflo swarm to do this:`, `ultrawork:` or `mass ulw:`.

To rerun you need three Linux users (`evalbase`, `evalruflo`, `evalomo`) each with an env file `~/.env.eval` holding your own gateway settings. No credentials are in this repository.

## Caveats

- One non-Claude model for all tools; results with Claude models could differ.
- Small samples: 3 runs per cell for T1 to T9, 2 for T10.
- Edit permissions were pre-approved for Claude Code and Ruflo only; OmO ran with its defaults.
- Multi-model and multi-provider routing was not tested because the gateway serves one model.
- Token counts for Ruflo swarm runs cover the main session only.
