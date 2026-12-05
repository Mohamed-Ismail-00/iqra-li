"""Download every indexed ELPAI item into dataset/raw/<type>/elpai_<itemid>.<ext>. Data only; nothing executed.
Usage: python -I elpai_all.py <index.json> <dataset_dir> <out_manifest.json>"""
import csv, hashlib, json, re, sys, time, urllib.request
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
idx, ds, manifest_path = json.load(open(sys.argv[1], encoding="utf-8")), Path(sys.argv[2]), Path(sys.argv[3])
BASE = "https://elpai.idsc.gov.eg"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
MAGIC = {"pdf": b"%PDF", "docx": b"PK\x03\x04", "doc": b"\xd0\xcf\x11\xe0"}
TYPE_BY_TAB = {"الايجارات": "rental", "البيوع": "ownership", "عمل": "employment",
               "الرهن الرسمي": "bank", "الكفالة": "bank", "اقرارات": "bank", "حوالة الحق وحوالة الدين": "bank"}
# items already in sources.csv
have = {}
for r in csv.DictReader(open(ds / "sources.csv", encoding="utf-8-sig")):
    m = re.search(r"/Library/Item/(\d+)", r["page"])
    if m: have[m.group(1)] = r["id"]
manifest = json.load(open(manifest_path, encoding="utf-8")) if manifest_path.exists() else {}

def fetch(url, ref=None):
    h = {"User-Agent": UA, "Accept": "*/*"}
    if ref: h["Referer"] = ref
    for attempt in range(3):
        try:
            return urllib.request.urlopen(urllib.request.Request(url, headers=h), timeout=60).read()
        except Exception as e:
            err = e; time.sleep(2 * (attempt + 1))
    raise err

for key, items in idx.items():
    cat, tab = key.split("/")[0], key.split("/")[1]
    typ = "court" if cat == "10" else TYPE_BY_TAB.get(tab, "other")
    for iid, title in items:
        if iid in manifest and manifest[iid].get("status") in ("ok", "existing", "no_file"):
            continue
        rec = {"item": iid, "title": title, "category": key, "type": typ, "page": f"{BASE}/Library/Item/{iid}"}
        if iid in have:
            rec.update(status="existing", existing_id=have[iid]); manifest[iid] = rec; continue
        try:
            page = fetch(rec["page"]).decode("utf-8", "replace")
            urls = re.findall(r"https://idsctashreatblobstorage\.blob\.core\.windows\.net/legal-library-files/[\w-]+\.(?:docx?|pdf)", page)
            if not urls:
                rec["status"] = "no_file"; print("NOFILE", iid, title); manifest[iid] = rec; continue
            url = urls[0]; ext = url.rsplit(".", 1)[1]
            data = fetch(url, rec["page"])
            if not data.startswith(MAGIC[ext]):
                rec.update(status="bad_content", url=url); print("BAD", iid, title); manifest[iid] = rec; continue
            out = ds / "raw" / typ / f"elpai_{iid}.{ext}"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_bytes(data)
            rec.update(status="ok", url=url, format=ext, bytes=len(data), sha256=hashlib.sha256(data).hexdigest(),
                       file=str(out.relative_to(ds)).replace("\\", "/"))
            print("ok", typ, iid, ext, len(data), title, flush=True)
        except Exception as e:
            rec.update(status="error", error=str(e)[:200]); print("ERR", iid, e)
        manifest[iid] = rec
        json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        time.sleep(0.4)
json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
print(Counter(v["status"] for v in manifest.values())); print(Counter(v["type"] for v in manifest.values() if v["status"] == "ok"))
