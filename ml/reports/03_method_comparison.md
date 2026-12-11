# 03 — Risk methods compared on the gold set (`P3-15`)

Gold set: 568 clauses from the 42 original documents (`splits.json` gold). Labels: where the two Gemini labelers agreed, their labels; every disagreement and every clause with one labeler was decided by hand with docs/labeling-guide.md (`ml/data/review.jsonl`).

**Bias note:** the Gemini rows are measured partly against their own agreed labels, so they read higher than an independent check would give. The keyword rules were not used to label the gold set.

| Method | Macro-F1 (risks) |
|---|---|
| Keyword rules | 0.512 |
| Gemini alone (`gemini-3.5-flash-lite`, 356 clauses) | 0.767 |
| Gemini alone (`gemini-3.1-flash-lite`, 356 clauses) | 0.860 |
| Model B `bert-base-arabertv02`, 568 clauses | 0.663 |
| Model B `ARBERTv2`, 568 clauses | 0.650 |
| Model B `chosen model, int8 ONNX (server)`, 568 clauses | 0.666 |

Analysis time: keyword rules under 1 ms per clause; Model B int8 in Node (Transformers.js) about 60 ms per clause on the laptop CPU, one model load per function instance; Gemini one call for the whole document (`P4-19`).

## F1 per risk

| Risk | Support | Keyword rules | Gemini alone (`gemini-3.5-flash-lite`, 356 clauses) | Gemini alone (`gemini-3.1-flash-lite`, 356 clauses) | B `bert-base-arabertv02` | B `ARBERTv2` | B `chosen model, int8 ONNX (server)` |
|---|---|---|---|---|---|---|---|
| `penalty_clause` | 16 | 0.40 | 0.80 | 0.80 | 0.63 | 0.63 | 0.62 |
| `auto_renewal` | 8 | 0.40 | 0.82 | 0.93 | 0.67 | 0.67 | 0.67 |
| `annual_increase` | 1 | 0.00 | 0.00 | 0.67 | 0.67 | 0.50 | 1.00 |
| `late_fee` | 10 | 0.78 | 0.83 | 0.86 | 0.82 | 0.80 | 0.82 |
| `variable_interest` | 9 | 0.75 | 0.88 | 0.84 | 0.46 | 0.59 | 0.18 |
| `waiver_of_right` | 52 | 0.06 | 0.72 | 0.88 | 0.36 | 0.33 | 0.32 |
| `notice_period` | 15 | 0.38 | 0.76 | 0.90 | 0.67 | 0.64 | 0.67 |
| `termination_eviction` | 73 | 0.51 | 0.81 | 0.87 | 0.68 | 0.62 | 0.67 |
| `guarantor` | 12 | 0.67 | 0.96 | 0.70 | 0.54 | 0.58 | 0.58 |
| `jurisdiction` | 23 | 0.68 | 0.92 | 1.00 | 0.93 | 0.88 | 0.93 |
| `non_compete` | 3 | 0.80 | 1.00 | 1.00 | 0.80 | 0.80 | 0.80 |
| `legal_deadline` | 10 | 0.71 | 0.71 | 0.87 | 0.73 | 0.76 | 0.73 |
