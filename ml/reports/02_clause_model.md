# 02 — Model B: clause risk classifier

Train 6889 clauses, val 1208, test 1280, gold 568. Max length 256, lr 5e-05, up to 10 epochs, thresholds by F1.0 on val. Chosen on val: `aubmindlab/bert-base-arabertv02`.

| Model | val macro-F1 | test macro-F1 | gold macro-F1 | gold micro-F1 | minutes |
|---|---|---|---|---|---|
| `aubmindlab/bert-base-arabertv02` | 0.672 | 0.665 | 0.663 | 0.638 | 15.3 |
| `UBC-NLP/ARBERTv2` | 0.652 | 0.656 | 0.65 | 0.606 | 22.4 |

## `aubmindlab/bert-base-arabertv02` on test

| Risk | Precision | Recall | F1 | Support |
|---|---|---|---|---|
| `penalty_clause` | 0.593 | 0.667 | 0.627 | 24 |
| `auto_renewal` | 0.909 | 0.625 | 0.741 | 16 |
| `annual_increase` | 0.5 | 1.0 | 0.667 | 1 |
| `late_fee` | 1.0 | 0.722 | 0.839 | 18 |
| `variable_interest` | 0.75 | 0.333 | 0.462 | 9 |
| `waiver_of_right` | 0.677 | 0.3 | 0.416 | 70 |
| `notice_period` | 0.842 | 0.64 | 0.727 | 25 |
| `termination_eviction` | 0.818 | 0.632 | 0.713 | 114 |
| `guarantor` | 0.59 | 0.767 | 0.667 | 30 |
| `jurisdiction` | 0.964 | 0.898 | 0.93 | 59 |
| `non_compete` | 1.0 | 0.333 | 0.5 | 6 |
| `legal_deadline` | 0.624 | 0.784 | 0.695 | 74 |
| `none` | 0.885 | 0.952 | 0.917 | 911 |

## `aubmindlab/bert-base-arabertv02` on gold

| Risk | Precision | Recall | F1 | Support |
|---|---|---|---|---|
| `penalty_clause` | 0.579 | 0.688 | 0.629 | 16 |
| `auto_renewal` | 1.0 | 0.5 | 0.667 | 8 |
| `annual_increase` | 0.5 | 1.0 | 0.667 | 1 |
| `late_fee` | 1.0 | 0.7 | 0.824 | 10 |
| `variable_interest` | 0.75 | 0.333 | 0.462 | 9 |
| `waiver_of_right` | 0.65 | 0.25 | 0.361 | 52 |
| `notice_period` | 0.889 | 0.533 | 0.667 | 15 |
| `termination_eviction` | 0.872 | 0.562 | 0.683 | 73 |
| `guarantor` | 0.5 | 0.583 | 0.538 | 12 |
| `jurisdiction` | 1.0 | 0.87 | 0.93 | 23 |
| `non_compete` | 1.0 | 0.667 | 0.8 | 3 |
| `legal_deadline` | 0.667 | 0.8 | 0.727 | 10 |
| `none` | 0.828 | 0.963 | 0.89 | 379 |

## int8 ONNX (the file the server runs)

test macro-F1 0.67, gold macro-F1 0.666, gold micro-F1 0.626, 136.4 MB.

Run-to-run spread: an earlier run with the same settings and seed scored val 0.655, test 0.711, gold 0.705 (GPU training is not exactly repeatable). The run kept is the one with the better val score.
