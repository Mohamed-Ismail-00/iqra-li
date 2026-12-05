"""Read-only check of dataset/manifest.csv against the files on disk.

    python -I scripts/verify_manifest.py <dataset_dir>

Checks, per row: the raw file exists, its sha256 and size match, the folder matches the type,
docx/pdf magic bytes and structure (no macros, %%EOF present), the text file exists when listed,
duplicate_of points at a real row, and no raw file is missing from the manifest.
Exit code 1 if any problem is found.
"""
import csv
import hashlib
import sys
import zipfile
from collections import Counter
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
DS = Path(sys.argv[1]).resolve()
TYPES = {"rental", "employment", "ownership", "court", "bank", "other"}
STATUSES = {"ok", "scanned", "duplicate", "near_duplicate", "too_short", "extract_error", "bad_content", "bad_type"}
rows = list(csv.DictReader(open(DS / "manifest.csv", encoding="utf-8-sig")))
ids = {r["id"] for r in rows}
problems = []


def bad(rid, msg):
    problems.append(f"{rid}: {msg}")


for r in rows:
    f = DS / r["file"]
    if not f.is_file():
        bad(r["id"], "raw file missing")
        continue
    data = f.read_bytes()
    if hashlib.sha256(data).hexdigest() != r["sha256"]:
        bad(r["id"], "sha256 mismatch")
    if str(len(data)) != r["bytes"]:
        bad(r["id"], "size mismatch")
    if r["type"] not in TYPES or f.parent.name != r["type"]:
        bad(r["id"], f"type {r['type']} vs folder {f.parent.name}")
    if r["status"] not in STATUSES:
        bad(r["id"], f"unknown status {r['status']}")
    if r["format"] == "docx":
        try:
            names = zipfile.ZipFile(f).namelist()
            if "word/document.xml" not in names:
                bad(r["id"], "docx without word/document.xml")
            if any(n.lower().endswith("vbaproject.bin") for n in names):
                bad(r["id"], "docx contains a macro")
        except zipfile.BadZipFile:
            bad(r["id"], "broken docx")
    elif r["format"] == "pdf":
        if not data.startswith(b"%PDF") or b"%%EOF" not in data[-2048:]:
            bad(r["id"], "pdf header or %%EOF missing")
    if r["text_file"] and not (DS / r["text_file"]).is_file():
        bad(r["id"], "text file missing")
    if r["status"] == "ok" and not r["text_file"]:
        bad(r["id"], "ok row without text")
    if r["duplicate_of"] and r["duplicate_of"] not in ids:
        bad(r["id"], f"duplicate_of {r['duplicate_of']} not in manifest")

listed = {r["file"] for r in rows}
for f in sorted((DS / "raw").glob("*/*")):
    if f.is_file() and f.relative_to(DS).as_posix() not in listed:
        bad(f.name, "raw file not in manifest")

print(f"rows {len(rows)}  problems {len(problems)}")
for p in problems[:50]:
    print("  " + p)
print("status:", dict(Counter(r["status"] for r in rows)))
print("ok by type:", dict(Counter(r["type"] for r in rows if r["status"] == "ok")))
sys.exit(1 if problems else 0)
