# Decisions

Section 3 of `PLAN.en.md` holds the stack decisions and their reasons; `P1-06` copies them here.
This file also keeps the measured numbers the decisions depend on.

## P0-08 hosting spike

Code: `spike/` (branch `spike/hosting`, throwaway). Steps and pass rules: `spike/README.md`.

### Local results (2026-12-05, laptop, Node 22.23.5)

Local checks run against an in-memory MongoDB: `npm run check` in `spike/`.

| Item | Result | Detail |
|---|---|---|
| 1 Health | pass | 200, `db: "up"`, 76 ms on the first (cold) call |
| 2 Session cookie | pass | cookie `HttpOnly` + `SameSite=Strict`; count 1, 2, 3 across requests |
| 3 Background task | pass | 202 in 11 ms; job reached `done` after its 10 s run |
| 7 Cron secret | pass | 401 without the secret, 200 with it |
| 404 shape | pass | `{ "error": "Not found", "code": "NOT_FOUND" }` |

Note: `mongodb-memory-server` downloads a 412 MB MongoDB binary on first use. On this connection the download timed out twice before it finished. Phase 2 tests need it too; it is cached after the first success.

OCR benchmark (`scripts/ocr-bench.js`), tesseract.js 7.0.0, `ara` 4.0.0_best_int (1.6 MB gzip, bundled), pages rendered at 200 dpi grayscale; "photo" = rotated 1.5°, blurred, lower contrast, JPEG quality 70.

| Document | Page | Clean: ms / confidence / Arabic CER | Photo: ms / confidence / Arabic CER |
|---|---|---|---|
| `court_07` (Arabic court template) | 1 | 1503 / 79 / 31.0% | 1468 / 74 / 32.6% |
| `court_07` | 2 | 1560 / 88 / 2.3% | 1558 / 87 / 6.9% |
| `court_07` | 3 | 1100 / 85 / 5.1% | 1011 / 81 / 7.1% |
| `hsbc_balance_transfer` (two columns, Arabic + English) | 1 | 9336 / 63 / — | 12558 / 59 / — |
| `hsbc_balance_transfer` | 2 | 14295 / 64 / — | 14692 / 60 / — |
| `hsbc_balance_transfer` | 3 | 7031 / 61 / — | 6918 / 57 / — |

- Worker start: 154–183 ms (data bundled, no download).
- CER reference for `court_07` is the PyMuPDF text layer, so reading-order differences count as errors. Page 1 (side boxes) is mostly an order effect.
- The bilingual HSBC pages score under 70% confidence, so step 2 of the pipeline would send them to Gemini, as planned.
- **3-page documents on this laptop: 4–5 s (simple layout) and 31–34 s (dense two-column layout)** for OCR alone. Vercel numbers still needed.

### Findings that affect later phases

1. **PDF text layers are often unusable for Arabic, even when the manifest says `ok`.**
   - `hsbc_balance_transfer`: the Arabic is not in the text layer at all (only English and a footer), so `dataset/text` has no Arabic body for it.
   - `court_07`: unpdf returns Arabic for page 1 only (75 letters, then 0, 0); PyMuPDF returns 702, 1176, 689. unpdf logs `TT: undefined function`.
   - `hsbc_insurance`: both tools return garbled glyph codes.
   - `bdc_isign`: unpdf returns good Arabic on every page.
   - Effect: step 1 of the pipeline needs a concrete "text layer is sound" test per page (enough Arabic letters, no garbled code points, no lam-alef swap), and OCR otherwise. Phase 3 should re-check `dataset/text` for PDFs the same way.
2. **Model B bundle size is a real risk.** Installed sizes: `onnxruntime-node` 288 MB (Linux x64 binaries alone 45 MB), `onnxruntime-web` 141 MB, `@huggingface/transformers` 15 MB, and it pulls `sharp` (+28 MB `@img`). The 250 MB function limit depends on what Vercel traces; item 8 on Vercel decides. Fallback stays `CLAUSE_MODEL=off`.
3. **Cloudinary expiring URLs cannot carry transformations.** `private_download_url` (the free-plan way to set `expires_at`) signs only `public_id`, `format`, `type`, `attachment`, `expires_at`, so it cannot return "page 2 as a grayscale JPG". A signed delivery URL can carry the transformations but does not expire. `P4-03` as written needs a decision (see the report to the user).

### Vercel results

Deployed 2026-12-05 to `https://iqra-li-spike.vercel.app` (project `iqra-li-spike`, `fra1`, production, Vercel CLI 68.6.0, build 42 s). Measured from Cairo.

| Item | Result | Number |
|---|---|---|
| 1 Express + Atlas, cold start | pass | cold: 200, `db: "up"`, 2.13 s end to end; warm 0.42 s |
| 2 Session cookie across requests | pass | count 1, 2, 3; cookie `HttpOnly; Secure; SameSite=Strict` |
| 3 `waitUntil` 60 s task | pass | 202 in 201 ms; job `done` after 60 s |
| 4 Ably token, publish, receive | pass | ping received in 409 ms; 12 of 12 job progress events arrived live during item 3 |
| 5 Cloudinary upload, PDF page as JPG | pass | direct signed upload of `court_07.pdf` (631 KB, 3 pages) 6.7 s; page 2 as JPG 200 `image/jpeg` 194 KB in 1.1 s (server-side fetch) |
| 6 tesseract.js per page | pass | worker start 243 ms; `court_07` pages 1/2/3: 1.9 / 2.1 / 1.5 s OCR, confidence 81 / 88 / 86, 2.2–2.4 s per request |
| 7 Cron calls the protected route | pass | 401 without the secret; "Run" in Vercel recorded a hit from `vercel-cron/1.0` at 17:35:36 UTC |
| 8 Model B size and first run | pass, size risk | cold load 2.6 s, inference 36 ms; function bundle 269.98 MB (see note) |

Note on item 8: the deployed function is 269.98 MB, above the 250 MB figure the plan assumed, and Vercel still built and ran it. Decision (user, 2026-12-05): keep Model B; if a later build is refused for size, set `CLAUSE_MODEL=off` (`P2-21`).

**Result: go.** All 8 items pass on Vercel.

### Decisions taken from these findings (approved by the user, 2026-12-05)

| Finding | Decision | Plan task |
|---|---|---|
| Expiring Cloudinary URLs cannot carry transformations | Our API checks ownership, fetches the page JPG server-side and sends the bytes with `Cache-Control: private, no-store`; the Cloudinary URL never reaches the browser | `P4-03` |
| PDF text layers often unusable for Arabic | Per-page "sound text layer" rule (≥ 30 Arabic letters after NFKC, < 5% garbled, no lam-alef swap), OCR otherwise; re-check the whole dataset the same way | step 1 of 4.2, `P3-04` |
| Model B packages near the 250 MB limit | The Node build of `@huggingface/transformers` never loads `onnxruntime-web`; include only the Linux x64 `onnxruntime-node` binary and exclude the rest in `vercel.json`. Item 8 on Vercel confirms the size; `CLAUSE_MODEL=off` stays as fallback | `P2-21` |
| New Ably accounts (MAU pricing) reject the `ably` npm package (error 40168) | Use `@ably/pubsub-server` on the server and `@ably/pubsub-device` in the browser, same service and API shape. Local check: 317 ms from server publish to device receive; device publish refused | 3.2, 3.3 |
