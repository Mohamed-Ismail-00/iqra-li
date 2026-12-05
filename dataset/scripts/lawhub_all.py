"""Save LawHub (lawhub.info/eg) template posts as clean text: dataset/raw/<type>/lawhub_<postid>.md
Uses the public WordPress REST API (robots.txt allows all). Usage: python -I lawhub_all.py <dataset_dir> <manifest.json>"""
import hashlib, html, json, re, sys, time, urllib.request
from pathlib import Path
sys.stdout.reconfigure(encoding="utf-8")
ds, manifest_path = Path(sys.argv[1]), Path(sys.argv[2])
UA = {"User-Agent": "Mozilla/5.0 (dataset-research)"}
API = "https://lawhub.info/eg/?rest_route=/wp/v2/posts&per_page=100&_fields=id,title,link,content,categories&categories={cat}&page={page}"
# priority order: first matching type wins when a post sits in several categories
CATS = [
    ("employment", [955]),
    ("rental", [946, 1768]),
    ("bank", [956, 958, 950, 964]),
    ("ownership", [947]),
    ("court", [237, 1345, 230, 1563, 1475, 1545, 1780, 1758, 1510, 2347, 235, 231, 232, 229, 1335, 1330, 233, 1457, 236]),
    ("other", [967, 952, 953, 951, 957, 959, 960, 961, 962, 963, 965, 954, 948, 949, 969, 972]),
]
manifest = json.load(open(manifest_path, encoding="utf-8")) if manifest_path.exists() else {}

def get(url):
    for a in range(3):
        try:
            return json.loads(urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read())
        except urllib.error.HTTPError as e:
            if e.code == 400: return []  # past last page
            err = e
        except Exception as e:
            err = e
        time.sleep(3 * (a + 1))
    raise err

def to_text(h):
    h = re.sub(r"(?is)<(script|style)[^>]*>.*?</\1>", "", h)
    h = re.sub(r"(?i)<br\s*/?>", "\n", h)
    h = re.sub(r"(?i)</(p|div|h\d|li|tr)>", "\n", h)
    h = re.sub(r"(?i)</t[dh]>", " | ", h)
    t = html.unescape(re.sub(r"<[^>]+>", "", h))
    t = t.split("📋")[0].split("يمكنك مشاركة المقالة")[0]
    lines = [re.sub(r"[ \t\u00a0]+", " ", l).strip() for l in t.split("\n")]
    return re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip() + "\n"

seen = {k for k, v in manifest.items() if v.get("status") == "ok"}
for typ, cats in CATS:
    for cat in cats:
        page = 1
        while True:
            posts = get(API.format(cat=cat, page=page))
            if not posts: break
            for p in posts:
                pid = str(p["id"])
                if pid in seen: continue
                title = html.unescape(re.sub(r"<[^>]+>", "", p["title"]["rendered"])).strip()
                text = to_text(p["content"]["rendered"])
                rec = {"post": pid, "title": title, "type": typ, "category": cat, "page": p["link"]}
                if len(text) < 300:
                    rec["status"] = "too_short"; manifest[pid] = rec; seen.add(pid); continue
                out = ds / "raw" / typ / f"lawhub_{pid}.md"
                out.parent.mkdir(parents=True, exist_ok=True)
                body = f"<!-- source: {p['link']} | LAW HUB (lawhub.info/eg) | title: {title} -->\n\n# {title}\n\n{text}"
                out.write_text(body, encoding="utf-8")
                rec.update(status="ok", format="md", bytes=len(body.encode()), sha256=hashlib.sha256(text.encode()).hexdigest(),
                           file=f"raw/{typ}/lawhub_{pid}.md")
                manifest[pid] = rec; seen.add(pid)
                print("ok", typ, cat, pid, len(text), title[:60], flush=True)
            page += 1
            json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            time.sleep(1)
json.dump(manifest, open(manifest_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
from collections import Counter
print(Counter(v["status"] for v in manifest.values())); print(Counter(v["type"] for v in manifest.values() if v["status"] == "ok"))
