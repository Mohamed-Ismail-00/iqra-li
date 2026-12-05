"""Download non-HTML candidates from sources.csv into dataset/raw/<type>/<id>.<ext>. Data only; nothing is executed."""
import csv
import hashlib
import sys
import time
import urllib.request
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ds = Path(sys.argv[1])
only = set(sys.argv[2:])  # optional source_kind filter
rows = list(csv.DictReader(open(ds / "sources.csv", encoding="utf-8-sig")))
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
MAGIC = {"pdf": b"%PDF", "docx": b"PK\x03\x04", "doc": b"\xd0\xcf\x11\xe0"}

for r in rows:
    if r["format"] == "html" or (only and r["source_kind"] not in only):
        continue
    out = ds / "raw" / r["type"] / f"{r['id']}.{r['format']}"
    if out.exists() and out.stat().st_size > 1000:
        print("skip", r["id"]); continue
    req = urllib.request.Request(r["url"], headers={"User-Agent": UA, "Accept": "*/*", "Referer": r["page"]})
    try:
        data = urllib.request.urlopen(req, timeout=60).read()
    except Exception as e:
        print("FAIL", r["id"], e); continue
    ok = data.startswith(MAGIC.get(r["format"], b""))
    if not ok:
        print("BAD-CONTENT", r["id"], len(data), data[:60]); continue
    out.write_bytes(data)
    print("ok", r["id"], len(data), hashlib.sha256(data).hexdigest()[:12])
    time.sleep(0.5)
