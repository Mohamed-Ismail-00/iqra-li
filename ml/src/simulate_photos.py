"""P3-14 (simulated): turn 50 sound PDF pages into phone-like photos, with ground-truth text.

Usage (project folder, lecture env, PyMuPDF and Pillow):
    python -I ml/src/simulate_photos.py dataset

Picks 50 pages whose text layer passed the P3-04 check (manifests/pdf-text-check.json), at most two per
PDF, renders each at 200 dpi, and writes to dataset/photos-sim/:
    <id>-p<n>-clean.png   the page as a scan
    <id>-p<n>-photo.jpg   the same page as a phone photo (tilt, perspective, uneven light, shadow, blur,
                          noise, JPEG)
    truth.json            [{ page, truth }] with the text layer of each page
These are simulations; real phone photos can be added to the same folder with their text.
"""

import json
import random
import sys
from pathlib import Path

import numpy as np
import pymupdf
from PIL import Image, ImageFilter

PAGES = 50
rng = random.Random(42)


def sound_pages(ds):
    rows = json.loads((ds / "manifests" / "pdf-text-check.json").read_text(encoding="utf-8"))
    picked = []
    for row in rows:
        failed = set(row["failedPages"])
        good = [n for n in range(1, row["totalPages"] + 1) if n not in failed]
        for n in rng.sample(good, min(2, len(good))):
            picked.append((row["type"], row["id"], n))
    rng.shuffle(picked)
    return picked


def perspective_coeffs(src, dst):
    """Coefficients for Image.transform(PERSPECTIVE) mapping dst corners back to src corners."""
    matrix = []
    for (x, y), (u, v) in zip(dst, src):
        matrix.append([x, y, 1, 0, 0, 0, -u * x, -u * y])
        matrix.append([0, 0, 0, x, y, 1, -v * x, -v * y])
    return np.linalg.solve(np.array(matrix, dtype=float), np.array(src, dtype=float).reshape(8)).tolist()


def as_photo(page):
    width, height = page.size
    page = page.rotate(rng.uniform(-4, 4), expand=True, fillcolor=255, resample=Image.Resampling.BICUBIC)
    w, h = page.size
    m = 0.06
    corners = [(0, 0), (w, 0), (w, h), (0, h)]
    moved = [(x + rng.uniform(-m, m) * w, y + rng.uniform(-m, m) * h) for x, y in corners]
    page = page.transform((w, h), Image.Transform.PERSPECTIVE, perspective_coeffs(corners, moved),
                          resample=Image.Resampling.BICUBIC, fillcolor=200)
    pixels = np.asarray(page, dtype=float)
    # Uneven light: a soft gradient from one side, and a darker band like a hand's shadow.
    gx = np.linspace(rng.uniform(0.75, 0.95), 1.0, w)[None, :]
    gy = np.linspace(1.0, rng.uniform(0.8, 1.0), h)[:, None]
    light = gx * gy
    band = rng.randint(0, h)
    light[max(0, band - h // 8): band, :] *= rng.uniform(0.65, 0.85)
    pixels = pixels * light + np.random.default_rng(rng.randint(0, 10**6)).normal(0, 6, pixels.shape)
    photo = Image.fromarray(np.clip(pixels, 0, 255).astype(np.uint8))
    photo = photo.filter(ImageFilter.GaussianBlur(rng.uniform(0.6, 1.4)))
    return photo.resize((int(width * 0.9), int(height * 0.9)), Image.Resampling.BICUBIC)


def main():
    ds = Path(sys.argv[1]).resolve()
    out = ds / "photos-sim"
    out.mkdir(exist_ok=True)
    truth = []
    for doc_type, doc_id, n in sound_pages(ds)[:PAGES]:
        with pymupdf.open(ds / "raw" / doc_type / f"{doc_id}.pdf") as doc:
            page = doc[n - 1]
            text = page.get_text("text", sort=True)
            image = page.get_pixmap(dpi=200, colorspace=pymupdf.csGRAY)
        clean = Image.frombytes("L", (image.width, image.height), image.samples)
        name = f"{doc_id}-p{n}"
        clean.save(out / f"{name}-clean.png")
        as_photo(clean).save(out / f"{name}-photo.jpg", quality=rng.randint(60, 80))
        truth.append({"page": name, "type": doc_type, "truth": text})
    (out / "truth.json").write_text(json.dumps(truth, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"pages {len(truth)} written to {out}")


if __name__ == "__main__":
    main()
