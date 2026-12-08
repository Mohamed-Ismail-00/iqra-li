"""P3-04 step 2: render the PDF pages that failed the text check as grayscale PNG images.

    python -I scripts/render_pages.py <dataset_dir>

Reads manifests/pdf-text-check.json (from server/scripts/check-pdf-text.js) and writes
pages/<id>-p<n>.png at 200 dpi, the same setting as the P0-08 OCR benchmark.
Needs PyMuPDF (the `lecture` environment). The pages folder is not committed.
"""
import json
import sys
from pathlib import Path

import pymupdf

DS = Path(sys.argv[1]).resolve()
OUT = DS / "pages"
OUT.mkdir(exist_ok=True)

rows = json.loads((DS / "manifests" / "pdf-text-check.json").read_text(encoding="utf-8"))
count = 0
for row in rows:
    if not row["failedPages"]:
        continue
    with pymupdf.open(DS / "raw" / row["type"] / f"{row['id']}.pdf") as doc:
        for n in row["failedPages"]:
            target = OUT / f"{row['id']}-p{n}.png"
            if not target.exists():
                doc[n - 1].get_pixmap(dpi=200, colorspace=pymupdf.csGRAY).save(target)
            count += 1
print(f"pages rendered {count} in {OUT}")
