"""Build dataset/manifest.csv and dataset/text/<type>/<id>.txt from every file in dataset/raw.

Read-only on raw/. Downloaded files are untrusted data: nothing in them is executed.
Run from any folder with the env that has PyMuPDF (fitz) and python-docx:
    python -I scripts/build_manifest.py <dataset_dir>

Metadata sources (all optional): sources.csv (the first 44 records) and
manifests/{elpai,lawhub,bank}_manifest.json (one record per downloaded item).
"""
import csv
import hashlib
import json
import re
import sys
import unicodedata
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

import docx  # python-docx
import pymupdf as fitz  # PyMuPDF

sys.stdout.reconfigure(encoding="utf-8")
DS = Path(sys.argv[1]).resolve()
RAW, TEXT = DS / "raw", DS / "text"
TYPES = ["rental", "employment", "ownership", "court", "bank", "other"]
MAGIC = {"pdf": b"%PDF", "docx": b"PK\x03\x04"}
MIN_CHARS = 200          # below this the text is too short to be useful
SCANNED_PER_PAGE = 50    # a pdf with fewer chars per page has no real text layer
# Portal "عمل" tab items that are HR forms (leave request, resignation...), not employment contracts.
HR_FORMS = {f"elpai_{i}" for i in range(8050, 8073, 2)}


SOURCE_NAMES = {"elpai": "ELPAI (elpai.idsc.gov.eg)", "lawhub": "LAW HUB (lawhub.info/eg)"}
ORIGINAL_ID = re.compile(r"^(rental|employment|ownership|court|bank)_\d+$")


def load_meta():
    meta = {}
    src = DS / "sources.csv"
    if src.exists():
        for r in csv.DictReader(open(src, encoding="utf-8-sig")):
            meta[r["id"]] = {"title": r["title"], "source": r["source"], "source_kind": r["source_kind"],
                             "url": r["url"] or r["page"], "orig_status": r["status"]}
    mdir = DS / "manifests"
    for name, kind, prefix in [("elpai", "gov", "elpai_"), ("lawhub", "site", "lawhub_"), ("bank", "bank", "")]:
        f = mdir / f"{name}_manifest.json"
        if not f.exists():
            continue
        recs = json.loads(f.read_text(encoding="utf-8"))
        for r in (recs.values() if isinstance(recs, dict) else recs):
            key = r.get("file") and Path(r["file"]).stem
            if not key:
                key = prefix + str(r.get("item") or r.get("post") or r.get("id"))
            meta.setdefault(key, {
                "title": r.get("title", ""),
                "source": SOURCE_NAMES.get(name) or (r["url"].split("/")[2] if r.get("url") else ""),
                "source_kind": kind,
                "url": r.get("page") or r.get("url", ""),
                "category": r.get("category", ""),
            })
    return meta


def text_docx(p):
    with zipfile.ZipFile(p) as z:
        if any(n.lower().endswith("vbaproject.bin") for n in z.namelist()):
            raise ValueError("macro inside docx")
    d = docx.Document(str(p))
    parts = [para.text for para in d.paragraphs]
    try:
        for t in d.tables:
            for row in t.rows:
                cells = []
                for c in row.cells:
                    if c.text not in cells:
                        cells.append(c.text)
                parts.append(" | ".join(cells))
    except Exception:  # noqa: BLE001 - malformed table grid: fall back to every text run in the XML
        with zipfile.ZipFile(p) as z:
            xml = z.read("word/document.xml").decode("utf-8", "replace")
        paras = re.findall(r"<w:p[ >].*?</w:p>", xml, re.S)
        parts = ["".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", x)) for x in paras]
    return "\n".join(parts), None


def text_pdf(p):
    with fitz.open(str(p)) as doc:
        pages = doc.page_count
        txt = "\n".join(page.get_text("text") for page in doc)
    return txt, pages


def text_md(p):
    t = p.read_text(encoding="utf-8")
    m = re.match(r"\s*<!--(.*?)-->\s*", t, re.S)
    header = m.group(1) if m else ""
    return (t[m.end():] if m else t), header


def words(t):
    """Normalized Arabic word list, used for word 3-gram shingles."""
    t = unicodedata.normalize("NFKC", t)
    t = re.sub(r"[ً-ْـ]", "", t)
    t = t.translate(str.maketrans("أإآىة", "ااايه"))
    return re.findall(r"[ء-ي]{2,}", t)


def shingles(t, n=3):
    w = words(t)
    return {" ".join(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}


NEAR_DUP = 0.8  # Jaccard of word 3-grams at or above this marks a near-duplicate


def norm(t):
    """Normalized text for near-duplicate detection: letters only, unified alef/yeh/teh marbuta."""
    t = unicodedata.normalize("NFKC", t)
    t = re.sub(r"[ً-ْـ]", "", t)            # harakat and tatweel
    t = t.translate(str.maketrans("أإآىة", "ااايه"))
    t = re.sub(r"[^ء-ي]+", "", t)               # keep Arabic letters only
    return t


def main():
    meta = load_meta()
    rows, by_sha, by_norm = [], {}, {}
    for f in sorted(RAW.glob("*/*")):
        if not f.is_file():
            continue
        typ, rid, ext = f.parent.name, f.stem, f.suffix.lower().lstrip(".")
        data = f.read_bytes()
        sha = hashlib.sha256(data).hexdigest()
        m = meta.get(rid, {})
        subtype = "hr_form" if rid in HR_FORMS else ("article" if m.get("orig_status") == "article_only" else "")
        row = {"id": rid, "type": typ, "subtype": subtype, "title": m.get("title", ""), "source": m.get("source", ""),
               "source_kind": m.get("source_kind", ""), "format": ext, "file": f.relative_to(DS).as_posix(),
               "bytes": len(data), "sha256": sha, "pages": "", "chars": 0, "text_file": "",
               "status": "ok", "duplicate_of": "", "url": m.get("url", ""), "notes": ""}
        if typ not in TYPES:
            row["status"] = "bad_type"
        elif ext in MAGIC and not data.startswith(MAGIC[ext]):
            row["status"] = "bad_content"
        else:
            try:
                if ext == "docx":
                    txt, _ = text_docx(f)
                elif ext == "pdf":
                    txt, pages = text_pdf(f)
                    row["pages"] = pages
                elif ext == "md":
                    txt, header = text_md(f)
                    if not row["url"]:
                        u = re.search(r"source:\s*(\S+)", header)
                        row["url"] = u.group(1) if u else ""
                    if not row["title"]:
                        t = re.search(r"^#+\s*(.+)$", txt, re.M)
                        row["title"] = t.group(1).strip() if t else ""
                    if not row["source_kind"]:
                        row["source_kind"] = "site"
                else:
                    raise ValueError(f"unknown format {ext}")
            except Exception as e:  # noqa: BLE001 - record and continue
                row["status"], row["notes"] = "extract_error", str(e)[:120]
                txt = ""
            txt = re.sub(r"[ \t]+", " ", txt)
            txt = re.sub(r"\n\s*\n+", "\n\n", txt).strip()
            txt = unicodedata.normalize("NFKC", txt)  # pdf presentation forms (U+FExx) to normal letters
            if ext == "pdf" and re.search(r"األ|اإل|اال", txt):
                # The font maps the lam-alef ligature as alef+lam. Fix the unambiguous article cases only;
                # mid-word cases (e.g. خالل for خلال) stay, so this text is for reference, not for training.
                for bad, good in (("األ", "الأ"), ("اإل", "الإ"), ("اآل", "الآ"), ("اال", "الا")):
                    txt = txt.replace(bad, good)
                row["notes"] = "pdf lam-alef swap partly fixed; mid-word cases remain, prefer OCR or Gemini text for training"
            row["chars"] = len(txt)
            if row["status"] == "ok":
                if ext == "pdf" and row["pages"] and len(txt) / row["pages"] < SCANNED_PER_PAGE:
                    row["status"] = "scanned"      # kept: useful OCR test, text must come from OCR
                elif len(txt) < MIN_CHARS:
                    row["status"] = "too_short"
            if txt:
                out = TEXT / typ / f"{rid}.txt"
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_text(txt + "\n", encoding="utf-8")
                row["text_file"] = out.relative_to(DS).as_posix()
            if row["status"] == "ok":
                n = norm(txt)
                key = hashlib.sha1(n.encode()).hexdigest()
                if sha in by_sha:
                    row["status"], row["duplicate_of"] = "duplicate", by_sha[sha]
                elif key in by_norm:
                    row["status"], row["duplicate_of"] = "near_duplicate", by_norm[key]
                else:
                    by_sha[sha], by_norm[key] = rid, rid
        rows.append(row)

    # Near-duplicates across sources (e.g. the same template on the portal and on LAW HUB), within one type.
    # The first record (by id order) stays "ok"; later ones are marked and must go to the same train/test split.
    groups = defaultdict(list)
    for r in rows:
        if r["status"] == "ok":
            groups[r["type"]].append((r, shingles((DS / r["text_file"]).read_text(encoding="utf-8"))))
    for items in groups.values():
        kept = []
        # The original hand-picked records (ids without a source prefix) win; then the portal, then the rest.
        items.sort(key=lambda x: (not ORIGINAL_ID.match(x[0]["id"]), not x[0]["id"].startswith("elpai_"), x[0]["id"]))
        for r, sh in items:
            for k, ksh in kept:
                inter = len(sh & ksh)
                if inter and inter / len(sh | ksh) >= NEAR_DUP:
                    r["status"], r["duplicate_of"] = "near_duplicate", k["id"]
                    break
            else:
                kept.append((r, sh))

    cols = list(rows[0].keys())
    with open(DS / "manifest.csv", "w", encoding="utf-8-sig", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=cols)
        w.writeheader()
        w.writerows(rows)

    usable = defaultdict(Counter)
    for r in rows:
        usable[r["type"]][r["status"]] += 1
    print(f"records: {len(rows)}")
    print(f"{'type':<11}{'usable':>7}{'scanned':>8}{'dup':>5}{'short':>6}{'error':>6}")
    tot = Counter()
    for t in TYPES:
        c = usable[t]
        vals = [c["ok"], c["scanned"], c["duplicate"] + c["near_duplicate"], c["too_short"],
                c["extract_error"] + c["bad_content"] + c["bad_type"]]
        tot.update(dict(zip("abcde", vals, strict=True)))
        print(f"{t:<11}" + "".join(f"{v:>{w}}" for v, w in zip(vals, [7, 8, 5, 6, 6], strict=True)))
    print(f"{'total':<11}" + "".join(f"{tot[k]:>{w}}" for k, w in zip("abcde", [7, 8, 5, 6, 6], strict=True)))


if __name__ == "__main__":
    main()
