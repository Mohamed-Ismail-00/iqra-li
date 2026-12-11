"""P3-01: fill the blanks of empty templates with fake Egyptian data.

    python -I ml/src/fill_templates.py <dataset_dir>

Templates are the `ok` rows of manifest.csv for employment, rental and bank (in that order).
Each type gets filled copies until it has at least TARGET documents (templates + copies).
Copies go to <dataset>/filled/<type>/<template_id>__f<k>.txt, listed in <dataset>/filled/filled.csv.
All names, numbers and addresses are generated here; none belong to a real person.
Standard library only; the random seed is fixed, so a run gives the same files.
"""
import csv
import random
import re
import sys
from pathlib import Path

TARGET = 100
TYPES = ["employment", "rental", "bank"]
MIN_BLANKS = 3  # a template with fewer blanks would only be a copy of itself

FIRST = ["محمد", "أحمد", "محمود", "مصطفى", "عمرو", "كريم", "يوسف", "حسن", "إبراهيم", "طارق",
         "سارة", "منى", "هبة", "نورهان", "ياسمين", "مريم", "دينا", "رانيا", "شيماء", "آية"]
FAMILY = ["عبد الحميد", "السيد", "منصور", "الشافعي", "عبد الرحمن", "سليمان", "النجار", "فوزي",
          "الدسوقي", "حجازي", "عبد العزيز", "رمضان", "شاهين", "البنا", "زكي", "عثمان"]
CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "المنصورة", "طنطا", "أسيوط", "الزقازيق", "بني سويف"]
STREETS = ["شارع التحرير", "شارع الجمهورية", "شارع النصر", "شارع البحر", "شارع الجلاء", "شارع الثورة"]
DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"]
DURATIONS = ["سنة واحدة", "سنتين", "ثلاث سنوات", "ستة أشهر", "خمس سنوات"]
JOBS = ["محاسب", "مهندس مدني", "سكرتير", "فني صيانة", "مندوب مبيعات", "مدرس"]

# A blank: a date like «../../....», or a run of dots, ellipses, underscores or dashes.
DATE_BLANK = re.compile(r"[.\-_…]{1,8}\s*/\s*[.\-_…]{1,8}\s*/\s*([.\-_…]{2,8}|[0-9٠-٩]{4})")
BLANK = re.compile(r"\.{3,}|…{2,}|_{3,}|-{4,}")


def fake_date(rng):
    return f"{rng.randint(1, 28)}/{rng.randint(1, 12)}/{rng.randint(2023, 2026)}"


def digits(rng, n):
    return "".join(rng.choice("0123456789") for _ in range(n))


# A keyword, then at most WORDS more words, then the blank.
WORDS = r"(\s+\S+){0,2}\s*[:/(]?\s*$"
# (keywords just before the blank, generator). The first match wins.
RULES = [
    (r"بتاريخ|تاريخ|الموافق", fake_date),
    (r"قومي|القومي|بطاقة", lambda r: str(r.choice([2, 3])) + digits(r, 13)),
    (r"تليفون|هاتف|موبايل|محمول|فاكس", lambda r: "01" + r.choice("0125") + digits(r, 8)),
    (r"الإلكتروني|البريد", lambda r: f"user{r.randint(100, 999)}@example.com"),
    (r"حساب", lambda r: digits(r, 12)),
    (r"السيد|السيدة|السادة|اسم|الاسم|ويمثلها|ويمثله|التوقيع", lambda r: f"{r.choice(FIRST)} {r.choice(FIRST)} {r.choice(FAMILY)}"),
    (r"وعنوانه|وعنوانها|عنوان|موقع|مقيم|المقيم|الكائن|بشارع|شارع", lambda r: f"{r.randint(1, 90)} {r.choice(STREETS)}، {r.choice(CITIES)}"),
    (r"محافظة|بمدينة|مدينة|محاكم|محكمة|قسم|مركز|المنطقة|الحي", lambda r: r.choice(CITIES)),
    (r"الجنسية|وجنسيته|جنسية", lambda r: "مصري"),
    (r"الديانة", lambda r: r.choice(["مسلم", "مسيحي"])),
    (r"مبلغ|بمبلغ|وقدره|قدره|قدرها|وقدرها|قيمة|أجر|راتب", lambda r: str(r.randint(2, 90) * 500)),
    (r"يوم|اليوم", lambda r: r.choice(DAYS)),
    (r"لمدة|مدة|مدته", lambda r: r.choice(DURATIONS)),
    (r"بمهنة|مهنة|وظيفة|بوظيفة", lambda r: r.choice(JOBS)),
    (r"مساحة|مساحتها|ومساحته|مساحته", lambda r: f"{r.randint(6, 30) * 10} متر مربع"),
    (r"رقم|برقم|الساعة|العمر", lambda r: str(r.randint(1, 450))),
]
# The greedy «.*» makes the match use the last keyword in the text, not the first.
RULES = [(re.compile(rf".*(^|\s)[وب]?({keys}){WORDS}", re.DOTALL), make) for keys, make in RULES]


def fill_value(before, rng):
    """Uses the keyword closest to the blank; on a tie, the rule listed first."""
    best, best_at = None, -1
    for pattern, make in RULES:
        m = pattern.search(before)
        if m and m.start(2) > best_at:
            best, best_at = make, m.start(2)
    if best:
        return best(rng)
    return f"{rng.choice(FIRST)} {rng.choice(FAMILY)}"  # most unnamed blanks are names or places


def fill_text(text, rng):
    """Returns (filled text, number of blanks replaced). Whole lines of dashes stay (Markdown rules)."""
    count = 0

    def replace_line(line):
        nonlocal count
        if not line.strip() or set(line.strip()) <= set("-_=*"):
            return line
        line, dates = DATE_BLANK.subn(lambda m: fake_date(rng), line)
        count += dates
        parts, last = [], 0
        for m in BLANK.finditer(line):
            parts.append(line[last:m.start()])
            before = "".join(parts)[-30:]
            parts.append(" " + fill_value(before, rng) + " ")
            last = m.end()
            count += 1
        parts.append(line[last:])
        return re.sub(r"  +", " ", "".join(parts))

    return "\n".join(replace_line(line) for line in text.split("\n")), count


def main():
    ds = Path(sys.argv[1]).resolve()
    with open(ds / "manifest.csv", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))
    rng = random.Random(42)
    out_rows = []
    for doc_type in TYPES:
        ok = [r for r in rows if r["type"] == doc_type and r["status"] == "ok" and r["text_file"]]
        templates = []
        for r in ok:
            text = (ds / r["text_file"]).read_text(encoding="utf-8")
            if len(BLANK.findall(text)) + len(DATE_BLANK.findall(text)) >= MIN_BLANKS:
                templates.append((r["id"], text))
        needed = max(0, TARGET - len(ok))
        folder = ds / "filled" / doc_type
        folder.mkdir(parents=True, exist_ok=True)
        for k in range(needed):
            template_id, text = templates[k % len(templates)]
            copy = k // len(templates) + 1
            filled, blanks = fill_text(text, rng)
            name = f"{template_id}__f{copy}"
            (folder / f"{name}.txt").write_text(filled, encoding="utf-8")
            out_rows.append({"id": name, "type": doc_type, "template_id": template_id,
                             "text_file": f"filled/{doc_type}/{name}.txt", "blanks": blanks})
        print(f"{doc_type}: ok {len(ok)}, templates with blanks {len(templates)}, filled {needed}, total {len(ok) + needed}")
    with open(ds / "filled" / "filled.csv", "w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=["id", "type", "template_id", "text_file", "blanks"])
        writer.writeheader()
        writer.writerows(out_rows)
    print(f"filled.csv rows {len(out_rows)}")


if __name__ == "__main__":
    main()
