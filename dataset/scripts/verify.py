"""Check every sources.csv row against dataset/raw and report; with --write, update the csv."""
import csv, hashlib, sys, zipfile
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ds = Path(sys.argv[1]); write = "--write" in sys.argv
rows = list(csv.DictReader(open(ds / "sources.csv", encoding="utf-8-sig")))
MAGIC = {"pdf": b"%PDF", "docx": b"PK\x03\x04"}
seen, bad = {}, 0
for r in rows:
    files = sorted((ds / "raw" / r["type"]).glob(r["id"] + ".*"))
    if not files:
        r["status"] = "missing"; bad += 1; print("MISSING", r["id"]); continue
    f = files[0]; data = f.read_bytes(); ext = f.suffix[1:]
    sha = hashlib.sha256(data).hexdigest()
    ok = True
    if ext in MAGIC:
        ok = data.startswith(MAGIC[ext])
        if ext == "docx" and ok:
            try:
                names = zipfile.ZipFile(f).namelist()
                ok = "word/document.xml" in names
                if any(n.endswith("vbaProject.bin") for n in names): print("MACRO", r["id"])
            except zipfile.BadZipFile:
                ok = False
        if ext == "pdf" and ok:
            ok = b"%%EOF" in data[-2048:]
    if not ok:
        bad += 1; print("BAD", r["id"], f.name, len(data))
    if ext == "md":
        status = "article_only" if r["id"] == "employment_06" else "text_only"
    else:
        status = "downloaded"
    if sha in seen:
        status = f"duplicate_of_{seen[sha]}"
    seen.setdefault(sha, r["id"])
    r.update(status=status, format=ext, bytes=str(len(data)), file=f"raw/{r['type']}/{f.name}", sha256=sha[:16])
from collections import Counter
print("rows", len(rows), "problems", bad)
print(Counter(r["status"] for r in rows))
print(Counter((r["type"], r["status"]) for r in rows))
if write:
    fields = list(rows[0].keys())
    with open(ds / "sources.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=fields); w.writeheader(); w.writerows(rows)
    print("written", fields)
