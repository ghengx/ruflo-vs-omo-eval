# Results

`results.csv` is the raw per-run file from the test VM (98 runs; columns as in its header; T1 to T3 rows have no `hidden_detail` column; the T6 rows were rescored after a checker fix). Run logs are not included. "Pass" means `npm test`, the hidden tests and the task's extra check all passed.

## T1 to T8 (3 runs per cell)

| Task | Plain Claude Code | Ruflo | OmO | Median wall time, plain / Ruflo / OmO (s) |
| --- | --- | --- | --- | --- |
| T1 | 3/3 | 3/3 | 3/3 | 15 / 26 / 30 |
| T2 | 2/3 (checker artifact) | 3/3 | 3/3 | 34 / 49 / 72 |
| T3 | 3/3 | 2/3 (structure check, cause not inspected) | 3/3 | 22 / 28 / 67 |
| T4 | 3/3 | 3/3 | 3/3 | 35 / 57 / 143 |
| T5 | 3/3 | 3/3 | 3/3 | 88 / 108 / 257 |
| T6 | 1/3 | 2/3 | 2/3 | 20 / 45 / 54 (inconclusive) |
| T7 | 3/3 | 3/3 | 3/3 | 56 / 78 / 156 |
| T8 | 3/3 | 3/3 | 3/3 | 67 / 95 / 146 (OmO was never truly interrupted) |

## T9: six independent modules (3 runs per setup)

| Setup | Passed | Wall time per run (s) |
| --- | --- | --- |
| Plain Claude Code | 3/3 | 59, 62, 242 |
| Ruflo, no swarm request | 3/3 | 99, 93, 98 |
| Ruflo, swarm request | 3/3 | 259, 227, 306 |
| OmO, plain | 3/3 | 182, 408, 379 |
| OmO, `ultrawork:` | 3/3 | 1311, 1055, 725 |
| OmO, `mass ulw:` | 1/3 | 1177, 1075, 1924 |

## T10: 11-module library (2 runs per setup)

| Setup | Passed | Hidden tests | Wall time per run (s) |
| --- | --- | --- | --- |
| Plain Claude Code | 1/2 | 34/34, 33/34 | 163, 161 |
| Ruflo, swarm request | 1/2 | 33/34, 34/34 | 282, 318 |
| OmO, plain | 2/2 | 34/34, 34/34 | 619, 933 |
| OmO, `ultrawork:` | 1/2 | 34/34, 34/34 (second run wrote 1 of 10 test files and exited with an error) | 1253, 650 |

The one hidden test plain Claude Code missed in T10 was `taxRate('toString')` expected to throw `RangeError`.
