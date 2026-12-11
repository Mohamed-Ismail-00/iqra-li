"""P3-06..P3-08: merge the Gemini labels and the manual review into labels.csv and the training files.

Usage (project folder, data-science env):
    python -I ml/src/build_labels.py ml/data

Reads in ml/data/:
    clauses.jsonl            every clause (P3-03)
    unique.jsonl             distinct clauses and their members (server/scripts/prelabel-gemini.js)
    prelabels/<model>.jsonl  labels from each Gemini model
    review.jsonl             manual decisions, they win over the vote (optional)
    synthetic.jsonl          written clauses for rare risks, train only (optional)
    splits.json              document splits (P3-09)
Writes labels.csv, train.jsonl, val.jsonl, test.jsonl, gold.jsonl and label-stats.json.
"""

import csv
import json
import sys
from collections import Counter
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))  # -I leaves the script folder off the path
from risk_rules import keyword_labels

CODES = [
    "penalty_clause", "auto_renewal", "annual_increase", "late_fee", "variable_interest",
    "waiver_of_right", "notice_period", "termination_eviction", "guarantor", "jurisdiction",
    "non_compete", "legal_deadline",
]
# Default severity per code (docs/labeling-guide.md section 5); a clause takes its highest one.
SEVERITY = {
    "penalty_clause": "high", "auto_renewal": "medium", "annual_increase": "medium", "late_fee": "medium",
    "variable_interest": "medium", "waiver_of_right": "high", "notice_period": "medium",
    "termination_eviction": "high", "guarantor": "high", "jurisdiction": "info", "non_compete": "medium",
    "legal_deadline": "high",
}
RANK = {"none": 0, "info": 1, "medium": 2, "high": 3}
# Two independent labelers on every clause, and stronger models where their quota allowed.
LABELERS = ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite", "gemini-3.5-flash", "gemini-3.8-flash"]
LITE = LABELERS[0]


def read_jsonl(path):
    if not path.exists():
        return []
    with path.open(encoding="utf-8") as file:
        return [json.loads(line) for line in file if line.strip()]


def write_jsonl(path, rows):
    with path.open("w", encoding="utf-8") as file:
        for row in rows:
            file.write(json.dumps(row, ensure_ascii=False) + "\n")


def load_votes(data):
    votes = {}
    for model in LABELERS:
        votes[model] = {row["key"]: row for row in read_jsonl(data / "prelabels" / f"{model}.jsonl")}
    return votes


def decide(key, text, votes, review):
    """Final labels for one distinct clause.

    The manual review wins. With three or more labelers a code needs a majority. With two, a code both
    give is kept; a code only one gives is kept when its keyword signal is in the text (the tie-break).
    """
    if key in review:
        return sorted(review[key]["labels"]), "review", review[key].get("note", "")
    given = [votes[m][key] for m in LABELERS if key in votes[m]]
    if not given:
        return None, "", ""
    counts = Counter(code for row in given for code in set(row["labels"]))
    if len(given) >= 3:
        labels = sorted(code for code, n in counts.items() if n * 2 > len(given))
    elif len(given) == 2:
        signals = set(keyword_labels(text))
        labels = sorted(code for code, n in counts.items() if n == 2 or code in signals)
    else:
        labels = sorted(counts)
    agreed = all(sorted(set(row["labels"])) == labels for row in given)
    unsure = any(row["uncertain"] for row in given) or not agreed
    return labels, "vote" if len(given) > 1 else "single", "uncertain" if unsure else ""


def severity(labels):
    return max((SEVERITY[c] for c in labels), key=lambda s: RANK[s], default="none")


def split_of(splits):
    where = {}
    for name in ("train", "val", "test"):
        for doc_id in splits[name]:
            where[doc_id] = name
    return where


def build_rows(data, splits):
    votes, review = load_votes(data), {r["key"]: r for r in read_jsonl(data / "review.jsonl")}
    key_of = {m: u["key"] for u in read_jsonl(data / "unique.jsonl") for m in u["members"]}
    where, gold = split_of(splits), set(splits["gold"])
    rows = []
    for clause in read_jsonl(data / "clauses.jsonl"):
        clause_id = f"{clause['docId']}#{clause['clauseId']}"
        key = key_of[clause_id]
        labels, labeler, note = decide(key, clause["text"], votes, review)
        if labels is None or clause["docId"] not in where:
            continue  # not labeled yet, or an exact duplicate left out of the splits
        first = votes[LITE].get(key, {}).get("labels", [])
        rows.append({
            "clause_id": clause_id, "doc_id": clause["docId"], "key": key, "type": clause["type"],
            "split": where[clause["docId"]], "gold": clause["docId"] in gold, "text": clause["text"],
            "prelabel": "|".join(sorted(first)) or "none", "labels": labels, "labeler": labeler,
            "uncertain": 1 if note == "uncertain" else 0, "notes": note if note != "uncertain" else "",
        })
    return rows


def write_csv(data, rows):
    columns = ["clause_id", "doc_id", "text", "prelabel", "labels", "uncertain", "severity", "labeler", "notes"]
    with (data / "labels.csv").open("w", encoding="utf-8-sig", newline="") as file:
        writer = csv.DictWriter(file, fieldnames=columns)
        writer.writeheader()
        for row in rows:
            writer.writerow({
                "clause_id": row["clause_id"], "doc_id": row["doc_id"], "text": row["text"],
                "prelabel": "" if row["gold"] else row["prelabel"],
                "labels": "|".join(row["labels"]) or "none", "uncertain": row["uncertain"],
                "severity": severity(row["labels"]) if row["gold"] else "",
                "labeler": row["labeler"], "notes": row["notes"],
            })


def training_sets(rows, synthetic):
    """One example per distinct clause per split. A clause seen in test is dropped from val and train,
    and one seen in val is dropped from train, so no test text is ever trained on."""
    def sample(row):
        return {"id": row["clause_id"], "type": row["type"], "text": row["text"], "labels": row["labels"]}

    seen, sets = set(), {}
    for name in ("test", "val", "train"):
        picked = {}
        for row in rows:
            if row["split"] == name and row["key"] not in seen and row["key"] not in picked:
                picked[row["key"]] = sample(row)
        seen |= set(picked)
        sets[name] = list(picked.values())
    sets["train"] += [{"id": f"synthetic#{i}", "type": s.get("type", ""), "text": s["text"],
                       "labels": sorted(s["labels"])} for i, s in enumerate(synthetic)]
    sets["gold"] = [sample(row) for row in rows if row["gold"]]
    return sets


def main():
    data = Path(sys.argv[1] if len(sys.argv) > 1 else "ml/data")
    splits = json.loads((data / "splits.json").read_text(encoding="utf-8"))
    rows = build_rows(data, splits)
    write_csv(data, rows)
    sets = training_sets(rows, read_jsonl(data / "synthetic.jsonl"))
    stats = {}
    for name, items in sets.items():
        write_jsonl(data / f"{name}.jsonl", items)
        counts = Counter(code for item in items for code in item["labels"])
        stats[name] = {"clauses": len(items), "none": sum(1 for i in items if not i["labels"]),
                       **{code: counts.get(code, 0) for code in CODES}}
    (data / "label-stats.json").write_text(json.dumps(stats, indent=1), encoding="utf-8")
    print(f"labeled clauses {len(rows)}, uncertain {sum(r['uncertain'] for r in rows)}")
    print(f"{'code':22}" + "".join(f"{n:>7}" for n in stats))
    for code in ["none"] + CODES:
        print(f"{code:22}" + "".join(f"{stats[n][code]:>7}" for n in stats))
    print(f"{'clauses':22}" + "".join(f"{stats[n]['clauses']:>7}" for n in stats))


if __name__ == "__main__":
    main()
