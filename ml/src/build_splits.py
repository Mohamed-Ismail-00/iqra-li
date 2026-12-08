"""P3-09: split the documents 70 / 15 / 15 into train, val and test, by source template.

    python -I ml/src/build_splits.py <dataset_dir> <output splits.json>

Rules:
- A group is one source template: a document, its near_duplicate copies (duplicate_of) and its
  filled copies (filled/filled.csv, template_id). A whole group goes to one split, so the
  model is never tested on a copy of a document it was trained on.
- Exact duplicates (status duplicate) and rows without usable text are left out.
- The 43 original documents (sources.csv) are the gold set (P3-08), so their groups always go to test.
- Groups are shuffled per type with a fixed seed; each type fills test, then val, to about 15% each.
Standard library only.
"""
import csv
import json
import random
import sys
from collections import Counter, defaultdict
from pathlib import Path

SEED = 42
SHARE = {"test": 0.15, "val": 0.15}


def read_csv(path):
    with open(path, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


def load_documents(ds):
    """Returns {doc_id: (type, group_id)} and the set of gold group ids."""
    rows = {r["id"]: r for r in read_csv(ds / "manifest.csv")}

    def root(doc_id):
        while rows[doc_id]["duplicate_of"]:
            doc_id = rows[doc_id]["duplicate_of"]
        return doc_id

    docs = {}
    for r in rows.values():
        if r["status"] in ("ok", "near_duplicate") and r["text_file"]:
            docs[r["id"]] = (r["type"], root(r["id"]))
    filled_csv = ds / "filled" / "filled.csv"
    for r in read_csv(filled_csv) if filled_csv.exists() else []:
        docs[r["id"]] = (r["type"], root(r["template_id"]))
    gold = {root(r["id"]) for r in read_csv(ds / "sources.csv") if r["id"] in rows}
    return docs, gold & {group for _, group in docs.values()}  # a scanned original has no text


def assign(docs, gold):
    """Returns {group_id: split}."""
    groups = defaultdict(list)  # (type, group) -> doc ids
    for doc_id, (doc_type, group) in docs.items():
        groups[(doc_type, group)].append(doc_id)
    rng = random.Random(SEED)
    split_of = {}
    for doc_type in sorted({t for t, _ in groups}):
        keys = sorted(k for k in groups if k[0] == doc_type)
        total = sum(len(groups[k]) for k in keys)
        rng.shuffle(keys)
        keys.sort(key=lambda k: k[1] not in gold)  # gold groups first, the rest stay shuffled
        filled = Counter()
        for key in keys:
            size = len(groups[key])
            if key[1] in gold:
                split = "test"
            elif filled["test"] + size <= SHARE["test"] * total:
                split = "test"
            elif filled["val"] + size <= SHARE["val"] * total:
                split = "val"
            else:
                split = "train"
            filled[split] += size
            split_of[key[1]] = split
    return split_of


def main():
    ds = Path(sys.argv[1]).resolve()
    out = Path(sys.argv[2]).resolve()
    docs, gold = load_documents(ds)
    split_of = assign(docs, gold)
    result = {"seed": SEED, "train": [], "val": [], "test": []}
    for doc_id in sorted(docs):
        result[split_of[docs[doc_id][1]]].append(doc_id)
    result["gold"] = sorted(gold)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")

    print(f"documents {len(docs)}  groups {len(set(g for _, g in docs.values()))}  gold groups {len(gold)}")
    for doc_type in sorted({t for t, _ in docs.values()}):
        counts = Counter(split_of[g] for d, (t, g) in docs.items() if t == doc_type)
        total = sum(counts.values())
        shares = "  ".join(f"{s} {counts[s]} ({100 * counts[s] / total:.0f}%)" for s in ("train", "val", "test"))
        print(f"{doc_type:<11} {total:>4}  {shares}")


if __name__ == "__main__":
    main()
