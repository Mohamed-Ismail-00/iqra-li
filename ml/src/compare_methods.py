"""P3-15: compare the risk methods on the gold set: keyword rules, Gemini alone, and Model B (both bases).

Usage (project folder, data-science env):
    python -I ml/src/compare_methods.py ml/data ml/reports

Reads gold.jsonl and unique.jsonl, the Gemini labels in prelabels/, and ml/reports/02_clause_model.json
(written by the notebook). Writes ml/reports/03_method_comparison.md.
"""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder off the path
from risk_rules import keyword_labels

CODES = [
    "penalty_clause", "auto_renewal", "annual_increase", "late_fee", "variable_interest",
    "waiver_of_right", "notice_period", "termination_eviction", "guarantor", "jurisdiction",
    "non_compete", "legal_deadline",
]


def read_jsonl(path):
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def scores(truth, predicted):
    """Per-code precision, recall and F1, and the macro F1 over codes present in the gold set."""
    table = {}
    for code in CODES:
        tp = sum(1 for t, p in zip(truth, predicted) if code in t and code in p)
        fp = sum(1 for t, p in zip(truth, predicted) if code not in t and code in p)
        fn = sum(1 for t, p in zip(truth, predicted) if code in t and code not in p)
        precision = tp / (tp + fp) if tp + fp else 0.0
        recall = tp / (tp + fn) if tp + fn else 0.0
        f1 = 2 * precision * recall / (precision + recall) if precision + recall else 0.0
        table[code] = {"precision": precision, "recall": recall, "f1": f1, "support": tp + fn}
    present = [c for c in CODES if table[c]["support"]]
    return table, sum(table[c]["f1"] for c in present) / max(len(present), 1)



def main():
    data = Path(sys.argv[1] if len(sys.argv) > 1 else "ml/data")
    reports = Path(sys.argv[2] if len(sys.argv) > 2 else "ml/reports")
    gold = read_jsonl(data / "gold.jsonl")
    key_of = {m: u["key"] for u in read_jsonl(data / "unique.jsonl") for m in u["members"]}
    truth = [set(row["labels"]) for row in gold]
    results = {"Keyword rules": scores(truth, [set(keyword_labels(row["text"])) for row in gold])}
    # The Gemini rows use only the gold clauses both models labeled (the first ran out of quota midway).
    gemini = {m: {r["key"]: set(r["labels"]) for r in read_jsonl(data / "prelabels" / f"{m}.jsonl")}
              for m in ("gemini-3.5-flash-lite", "gemini-3.1-flash-lite")}
    both = [i for i, row in enumerate(gold) if all(key_of[row["id"]] in g for g in gemini.values())]
    for model, labels in gemini.items():
        predicted = [labels[key_of[gold[i]["id"]]] for i in both]
        results[f"Gemini alone (`{model}`, {len(both)} clauses)"] = scores([truth[i] for i in both], predicted)
    model_b = json.loads((reports / "02_clause_model.json").read_text(encoding="utf-8")) \
        if (reports / "02_clause_model.json").exists() else {}

    lines = ["# 03 — Risk methods compared on the gold set (`P3-15`)", "",
             (f"Gold set: {len(gold)} clauses from the 42 original documents (`splits.json` gold). Labels: "
              "where the two Gemini labelers agreed, their labels; every disagreement and every clause with one "
              "labeler was decided by hand with docs/labeling-guide.md (`ml/data/review.jsonl`)."), "",
             ("**Bias note:** the Gemini rows are measured partly against their own agreed labels, so they read "
              "higher than an independent check would give. The keyword rules were not used to label the gold set."),
             "",
             "| Method | Macro-F1 (risks) |", "|---|---|"]
    lines += [f"| {name} | {macro:.3f} |" for name, (_, macro) in results.items()]
    # "int8" is the quantized ONNX file of the chosen model, the one the server runs.
    names = {n: ("chosen model, int8 ONNX (server)" if n == "int8" else n.split("/")[-1]) for n in model_b}
    lines += [f"| Model B `{names[n]}`, 568 clauses | {res['gold']['macro_f1_risks']:.3f} |" for n, res in model_b.items()]
    lines += ["", ("Analysis time: keyword rules under 1 ms per clause; Model B int8 in Node (Transformers.js) "
                   "about 60 ms per clause on the laptop CPU, one model load per function instance; Gemini one call "
                   "for the whole document (`P4-19`).")]
    lines += ["", "## F1 per risk", "", ("| Risk | Support | " + " | ".join(results) + " | "
              + " | ".join(f"B `{names[n]}`" for n in model_b) + " |"),
              "|---|---|" + "---|" * (len(results) + len(model_b))]
    for code in CODES:
        cells = [f"{results[name][0][code]['f1']:.2f}" for name in results]
        cells += [f"{res['gold']['labels'][code]['f1']:.2f}" for res in model_b.values()]
        lines.append(f"| `{code}` | {results['Keyword rules'][0][code]['support']} | " + " | ".join(cells) + " |")
    (reports / "03_method_comparison.md").write_text("\n".join(lines) + "\n", encoding="utf-8")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
