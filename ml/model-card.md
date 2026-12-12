---
language:
  - ar
library_name: transformers.js
pipeline_tag: text-classification
base_model: aubmindlab/bert-base-arabertv02
tags:
  - onnx
  - multi-label
  - arabic
  - legal
---

# iqra-li-clause-risk

Model B of «اقرأ لي» (Iqra Li), a student capstone (CSC3101 Web and Network Programming) that explains
Egyptian official documents in plain Arabic and English. It marks risky clauses in rental, employment and bank
contracts. It is a second opinion next to Gemini, never the only judge.

## What it does

Multi-label classification of one contract clause into 12 risks plus `none`:
`penalty_clause`, `auto_renewal`, `annual_increase`, `late_fee`, `variable_interest`, `waiver_of_right`,
`notice_period`, `termination_eviction`, `guarantor`, `jurisdiction`, `non_compete`, `legal_deadline`.

Input: `[<type>] <clause>`, where type is `rental`, `employment`, `bank`, `court`, `ownership`, `government` or
`other`; spaces collapsed, at most 256 tokens. Output: one sigmoid per label; per-label thresholds are in
`thresholds.json`.

## Files

| File | What |
|---|---|
| `onnx/model_quantized.onnx` | int8 ONNX (dynamic, per channel), 136 MB, for Transformers.js |
| `tokenizer.json`, `vocab.txt`, `config.json` | tokenizer and config of the fine-tuned model |
| `thresholds.json` | label order, max length, threshold per label |

## Training

Fine-tuned from `aubmindlab/bert-base-arabertv02`: weighted BCE, lr 5e-5, up to 10 epochs, early stopping on val
macro-F1. About 6900 training clauses from Egyptian contract templates and filled copies with fake data, labeled
by two Gemini models with a written guide; rare risks were topped up with written clauses (training only).
ARBERTv2 was trained the same way and scored lower on val.

## Results (int8 file)

| Set | Macro-F1 (12 risks) |
|---|---|
| test (1280 clauses) | 0.67 |
| gold (568 clauses from 42 original documents, reviewed by hand) | 0.67 |

Two runs with the same settings gave gold 0.66 and 0.71, so read these numbers as about ±0.03.
Weakest risk: `waiver_of_right` (F1 about 0.3). Strongest: `jurisdiction` (about 0.9).

## Limits

- Typed contract text only; phone photos lose about a third of the characters in OCR.
- Labels come from language models plus a hand review, not from lawyers.
- Not legal advice. The app always shows its source clause and asks the user to check it.
