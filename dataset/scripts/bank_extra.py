"""Download extra public bank T&C PDFs into dataset/raw/bank/<id>.pdf with magic-byte check. Data only."""
import hashlib, json, sys, time, urllib.request
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
lst, ds, man = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
out = []
for line in lst.read_text(encoding="utf-8").splitlines():
    if not line.strip(): continue
    bid, title, url = line.split("|", 2)
    rec = {"id": bid, "title": title, "url": url}
    try:
        data = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"}), timeout=60).read()
        if not data.startswith(b"%PDF"):
            rec["status"] = "bad_content"; print("BAD", bid, len(data), data[:40])
        else:
            f = ds / "raw" / "bank" / f"{bid}.pdf"
            f.write_bytes(data)
            rec.update(status="ok", bytes=len(data), sha256=hashlib.sha256(data).hexdigest(), file=str(f.relative_to(ds)).replace("\\", "/"))
            print("ok", bid, len(data))
    except Exception as e:
        rec["status"] = "error"; rec["error"] = str(e)[:120]; print("ERR", bid, e)
    out.append(rec); time.sleep(0.5)
man.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
