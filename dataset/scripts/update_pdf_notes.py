"""P3-04 step 4: record the PDF text check in manifest.csv.

    python -I scripts/update_pdf_notes.py <dataset_dir>

For every PDF row: `pages` = page count, `chars` = length of the current text file, and
`notes` = "pages N; text layer sound" or "pages N; OCR pages 2,3 (tesseract.js, confidence 81-88)".
Reads manifests/pdf-text-check.json and manifests/pdf-ocr.json (server/scripts/*.js).
"""
import csv
import json
import sys
from pathlib import Path

DS = Path(sys.argv[1]).resolve()
checks = {r["id"]: r for r in json.loads((DS / "manifests" / "pdf-text-check.json").read_text(encoding="utf-8"))}
ocr_path = DS / "manifests" / "pdf-ocr.json"
ocr = {r["id"]: r for r in json.loads(ocr_path.read_text(encoding="utf-8"))} if ocr_path.exists() else {}

with open(DS / "manifest.csv", encoding="utf-8-sig", newline="") as f:
    reader = csv.DictReader(f)
    fields = list(reader.fieldnames or [])
    rows = list(reader)

missing = []
for row in rows:
    check = checks.get(row["id"])
    if row["format"] != "pdf" or not check:
        continue
    pages = check["totalPages"]
    note = f"pages {pages}; text layer sound"
    if check["failedPages"]:
        done = ocr.get(row["id"])
        if not done:
            missing.append(row["id"])
            continue
        conf = done["confidences"]
        listed = ",".join(str(n) for n in done["ocrPages"])
        note = f"pages {pages}; OCR pages {listed} (tesseract.js, confidence {min(conf)}-{max(conf)})"
    row["pages"] = str(pages)
    row["notes"] = note
    if row["text_file"]:
        row["chars"] = str(len((DS / row["text_file"]).read_text(encoding="utf-8")))

with open(DS / "manifest.csv", "w", encoding="utf-8-sig", newline="") as f:
    writer = csv.DictWriter(f, fieldnames=fields, lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)

print(f"pdf rows updated {sum(1 for r in rows if r['id'] in checks) - len(missing)}  waiting for OCR {len(missing)}")
