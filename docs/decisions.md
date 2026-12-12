# Decisions

The stack decisions with their reasons (from `PLAN.en.md` section 3, task `P1-06`), the design decisions made while writing the M1 documents, and the measured numbers the decisions depend on.

## Contents

1. Stack decisions
2. Design decisions in M1
3. Library rule
4. `P0-08` hosting spike (measured)
5. `P4-19` analysis measurement (Preview)
6. Phase 3 labeling and Model B training (changed with the user, 2026-12-10)

---

## 1. Stack decisions

The first idea (`IDEA.md`) used NestJS, PostgreSQL and Docker. Each change below keeps the same product and makes it simpler to host for free and to explain in the defense.

| # | Area | Chosen | Instead of | Reason | Cost we accept |
|---|---|---|---|---|---|
| D-01 | Server | Express 5 | NestJS | Taught in lectures 7–8; every member can explain it | Less built-in structure; we keep folders and naming strict |
| D-02 | Database | MongoDB Atlas + Mongoose | PostgreSQL + Prisma | Lecture 9; Atlas is named in the course specification; free M0 in Frankfurt | No foreign keys; integrity checked in controllers (`P2-10`) |
| D-03 | Language | JavaScript | TypeScript | Matches the lectures; simpler live changes in the defense | No compile-time types; validation and tests carry the load |
| D-04 | Auth | `httpOnly` session cookie, sessions in MongoDB | JWT with refresh rotation | The specification allows secure session cookies; no token refresh logic; logout really ends the session | One database read per request for the session |
| D-05 | Validation | Mongoose schema rules + small validator middleware | zod | Lecture 8 pattern; one less library | Slightly more hand-written code |
| D-06 | Hosting | One Vercel project: React on the CDN + Express as one function | Vercel + Render | Free without a card; same origin, so no CORS and no third-party cookie problems | Function limits (300 s, ~4.5 MB body) shape the design |
| D-07 | Real time | Ably (managed WebSockets) | Socket.IO | A serverless function cannot hold sockets; Ably is free and keeps real WebSockets | An external service; server-only publishing |
| D-08 | Background work | `waitUntil` + Vercel Cron | BullMQ + Redis | No long-running server on Vercel; no extra service | Two daily jobs only; a 240 s time guard |
| D-09 | OCR | `tesseract.js` (Arabic data bundled) | Tesseract binary in Docker | No Docker on Vercel; nothing to install | Slower than native; Gemini fallback under 70% confidence |
| D-10 | Uploads | Direct signed browser upload to Cloudinary | Through our server with multer | Vercel's ~4.5 MB request limit; phone photos are larger | The server must check the uploaded ids and file bytes afterwards |
| D-11 | Page images | Served through our API after an ownership check, `Cache-Control: private, no-store` | Expiring Cloudinary links | Free-plan expiring links cannot carry the page/resize transformations (found in `P0-08`) | Image bytes pass through the function |
| D-12 | Email | Nodemailer over Brevo SMTP | Resend | Resend's free plan needs a domain; Brevo needs only a verified sender | — |
| D-13 | Model A | TF-IDF + logistic regression exported to JSON, run by a short JS function | ONNX runtime | No runtime library; small; explainable line by line | Parity test needed between Python and JS (`P3-11`) |
| D-14 | Model B | Fine-tuned AraBERT, ONNX int8, `@huggingface/transformers`, switch `CLAUSE_MODEL` | Gemini only | Measurable local model for the report; works without sending text | 270 MB function (`P0-08`); `CLAUSE_MODEL=off` fallback |
| D-15 | Real-time packages | `@ably/pubsub-server` and `@ably/pubsub-device` | `ably` | New Ably accounts reject the old package (error 40168, found in `P0-08`) | — |
| D-16 | PDF text | `unpdf` with a per-page "sound text layer" rule, OCR otherwise | Trusting the text layer | Many official PDFs have broken Arabic text layers (found in `P0-08`) | More pages go through OCR |
| D-17 | CI/CD | GitHub Actions: checks → migrate → production deploy → health check; Vercel Git deploys off for `main` only, so Preview deploys of other branches come from Vercel (changed in `P2-22`: no long-lived Vercel token in GitHub; a Preview can deploy before `ci` passes, and it only uses the `staging` database with fake data) | Vercel's automatic Git deploys | The specification requires an automated pipeline gated by tests | Deploy secrets live in GitHub |
| D-18 | Rate limiting | Hand-written middleware with a MongoDB counter (TTL) | In-memory limiter | Serverless instances do not share memory | One database write per limited request |
| D-19 | Scope (2026-12-12, with the user) | Drop phases 7 and 8; add phase R (UI redesign, direction A "stamp paper") before production | Building reminders, email, purge cron, Playwright and the full security review | A university project: the look matters more than scheduled email; most security items were built in phase 2 | No reminders or email; the auto-delete promise is removed from the UI (`R-00`); the `/cron/*` routes in section 5 stay unbuilt; two advanced workflows fewer (four remain: Ably, Cloudinary, Gemini, `waitUntil`) |
| D-20 | Close the build (2026-12-12, with the user) | Ship phase R as it is and go to production; Lighthouse mobile performance 81 is accepted below the 85 target | Lazy-loading every page and Ably before release | The report and defense come first; real load time measured 0.37 s, the simulated LCP of 5.1 s comes from one 571 kB JS file | Target in PLAN 2.4 not met; noted in the report as a known limit |

---

## 2. Design decisions in M1

Made while writing `srs.md`, `erd.md` and `openapi.yaml`. None changes `PLAN.en.md` section 5.

| # | Decision | Reason |
|---|---|---|
| M-01 | Three routes added to the `P1-03` list: `DELETE /auth/me`, `GET /documents/:id/shares`, `GET /review-requests/:id` | Needed by planned screens: delete account (`P6-10`), see and remove shares (`P6-08`), open one review (`P6-11`–`P6-13`) |
| M-02 | `PATCH /auth/me` also accepts `retentionDays` | The retention setting in `P6-10` is a profile default |
| M-03 | Only the `user` role uploads, owns, shares and asks; reviewers read a document only while their request is `claimed`; admins never read documents | Least privilege; the "admin cannot read content" rule |
| M-04 | Someone else's resource answers 404, a wrong role 403 | Do not reveal that a resource exists |
| M-05 | Document types and risk categories: full admin CRUD, `key` fixed after creation, delete refused while referenced (409 `IN_USE`), deactivate instead | Keeps references valid; the 12 seeded risk codes stay those the models know, and a new category can still be used by reviewers |
| M-06 | `Document.highestSeverity` stored and recomputed on save and after reviewer edits | The "highest severity" filter stays one indexed query |
| M-07 | `ReviewRequest.type` copied from the document | The reviewer queue filters by specialty without opening document content |
| M-08 | A clause is "corrected" when a reviewer edited or added it; AI accuracy = corrected ÷ all clauses of reviewed documents | Gives the dashboard metric in `IDEA.md` a precise definition |
| M-09 | Page responses never include Cloudinary ids | The browser never learns a storage address |
| M-10 | Error codes fixed in `srs.md` section 6, including `EMAIL_TAKEN`, `USER_NOT_FOUND`, `LAST_ADMIN` | The client translates every code; one list for server, client and tests |
| M-11 | (Phase 4, approved by the user 2026-12-08) The consent names the OCR fallback: a page under 70% confidence goes to Gemini as a full image | We have no image library to blur numbers on a photo, and dense bilingual bank pages (88 in `P3-04`) need Gemini to be read; the consent must say what is really sent |

---

## 3. Library rule

Only the libraries in `PLAN.en.md` 3.3. Adding one needs a row here with the reason and the user's approval. No additions so far.

---

## 4. P0-08 hosting spike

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

---

## 5. P4-19 analysis measurement (Preview)

Measured 2026-12-08 on the Preview of `feat/phase-4-pipeline` (`fra1`, Atlas `staging`, `CLAUSE_MODEL=off`, `gemini-3.5-flash`), from Cairo, with `server/scripts/measure-analysis.js`. The script polls the document once a second, so stage times are accurate to about 1 s; classify, split and score take under a second and fall inside "Read".

| Document | Upload to Cloudinary | Read (steps 1–6) | Gemini (steps 7–10) | Total from `POST /documents` to `done` | `processingMs` |
|---|---|---|---|---|---|
| Photo, 1 page | 2.8 s | 5.2 s | 10.8 s | 17.2 s | 15.6 s |
| Photo, 3 pages | 6.7 s | 9.4 s | 12.0 s | **25.0 s** | 21.3 s |
| Photo, 5 pages | 16.4 s | 63.1 s | 15.0 s | 82.1 s | 78.0 s |
| PDF, 1 page | 3.3 s | 1.2 s | 7.1 s | 9.8 s | 8.0 s |
| PDF, 3 pages | 6.5 s | 7.1 s | 13.0 s | 22.0 s | 20.2 s |
| PDF, 5 pages | 2.5 s | 27.6 s | 32.8 s | 61.8 s | 60.8 s |

- Cold vs warm: `/api/health` took 2.6 s on the first (cold) call and 0.33 s warm. The first analysis ran on a fresh instance and includes the Tesseract worker start.
- **Target met:** a 3-page photo document took 25 s (target < 90 s). The slowest run (5 photo pages, 82 s) is far inside the 240 s guard and the 300 s limit, so none of the fallbacks in `P4-19` is needed.
- The 5-photo set reads slowly because two of its pages are the dense bilingual HSBC pages (low OCR confidence, so Gemini reads them, step 2). The 5-page bank PDF has the longest Gemini step (many clauses).
- Network note: from this connection about 1 in 3 new HTTPS connections timed out before opening (`UND_ERR_CONNECT_TIMEOUT`); the script retries only those. The browser client (Phase 5) should show the network error screen with a retry button (`P5-10`).
- Live progress events are published by the server; seeing them in a browser is checked in Phase 6 (`P6-01`).

---

## 6. Phase 3 labeling and Model B training (changed with the user, 2026-12-10)

The user works alone, so the team steps of `P3-06`–`P3-08` were replaced, with the user's approval in chat:

| Plan step | What was done instead | Why |
|---|---|---|
| `P3-06` team review of Gemini pre-labels in Google Sheets | Two independent Gemini labelers on every distinct clause (`gemini-3.5-flash-lite` on 7173, `gemini-3.1-flash-lite` on all 8732), with the whole labeling guide (sections 1–4) in the prompt. A code only one labeler gives is kept when its keyword signal (`ml/src/risk_rules.py`) is in the text | No team; the free-tier quota of the stronger models (`3.5-flash`) ran out the same day and `2.5-pro` is closed to new keys |
| Agreement check (200 clauses, two people, kappa ≥ 0.70) | Cohen's kappa between the two labelers on 7073 clauses: 83% exact agreement; kappa ≥ 0.70 for 8 of 12 risks, lowest `waiver_of_right` 0.57 and `notice_period` 0.62 | Same reason |
| `P3-08` gold set labeled by two people, third settles | Where both labelers agreed (263 clauses) their labels stand; the other 285 (174 disagreements, 111 with one labeler) were decided by hand by Claude against the guide (`ml/data/review.jsonl`) | Same reason; the Gemini rows of `P3-15` are marked as biased |
| `P3-07` ≥ 150 clauses per risk from the dataset | The dataset has too few for 7 risks (e.g. `annual_increase` 26, `non_compete` 20 in train). Written clauses (`server/scripts/synth-clauses.js`) fill train only; each is labeled again with the guide and kept only when that label matches; near misses are written too. Never in val or test | Real data cannot reach the target |
| `P3-12` on Colab | Trained on the laptop GPU (RTX 5050, 8 GB) in the `clause` environment; the notebook also runs on Colab unchanged | The user cannot run Colab |
| `P3-14` 50 phone photos | 50 sound dataset PDF pages turned into simulated phone photos (`ml/src/simulate_photos.py`); CER against the text layer and against the clean scan (`ml/reports/04_photo_ocr.md`) | No printer or phone available; marked as simulated |

Laptop limit: Windows Application Control blocks newly published Python wheels and the `_ssl` module of the uv Python. The `clause` lock pins `regex` 2025.11.3, `scikit-learn` 1.9.1 and `pandas` 3.1.1, and the base models are downloaded with `curl` into `ml/models/base/` (not committed).


### 6.1 Model B training and export (2026-12-11)

| Choice | Measured reason |
|---|---|
| AraBERT v02 kept over ARBERTv2 | Chosen on val in the final run (0.672 vs 0.652); also better on test (0.665 vs 0.656) and gold (0.663 vs 0.650) |
| Input is `[<type>] <clause>` | The same clause means different risks in different document types; with the type and 10 epochs (lr 5e-5, patience 3) gold macro-F1 went from 0.652 to 0.66–0.71. Two runs with the same settings and seed gave 0.705 and 0.663 (GPU training is not exactly repeatable); the run kept is the one with the better **val** score, never chosen on gold. `clauseModel.js` builds the same input from Model A's type |
| Thresholds: F1 per label on val; a label with fewer than 10 val examples keeps 0.5 | Tuning on 4–5 examples picked thresholds by chance. Test is not used for tuning, because the gold documents are inside test |
| int8 with `per_channel` and `reduce_range` on `MatMul` and `Gather` | The default `quantize_dynamic` kept the size (136 MB) but dropped gold macro-F1 from 0.705 to 0.29. The new settings: 136 MB and the same F1 as the full model (final run: gold 0.666 int8 vs 0.663). The notebook now measures the int8 file itself |
| `clauseModel.js` puts `[SEP]` back after cutting | Transformers.js 4.3 cuts a long clause without its closing `[SEP]`; Python keeps it. With the fix, the largest JS–Python difference on 20 clauses is 5e-7 |
| Public Hugging Face repo, upload with `fetch` (`server/scripts/push-clause-model.js`) | The server reads a public repo without a token. The `huggingface_hub` Python client cannot run here (Application Control blocks `_ctypes` and the uv Python's `_ssl`), so the script uses the Hub HTTP API and Git LFS directly, with no new library. Only model files, tokenizer, thresholds and a model card are uploaded, never data |

### 6.2 Model B on the Preview (2026-12-12)

`CLAUSE_MODEL=onnx` and `CLAUSE_MODEL_ID=MohamedddIsmailll/iqra-li-clause-risk` were set for Preview only (Production unchanged). The upload to the Hub used `curl` for each 16 MB part, with retries, because `fetch` dropped long uploads on this connection (about 90 KB/s).

- **First run found a silent failure:** all 6 analyses reached `done`, but every one logged `Model B failed, Gemini decides alone: Cannot find module 'onnxruntime-node'`. Transformers.js loads `onnxruntime-node` with `createRequire`, so Vercel's file tracing left it out. The pipeline fell back to Gemini as designed.
- **Fix in `vercel.json`:** `includeFiles` adds `server/node_modules/onnxruntime-*/**`; `excludeFiles` drops `onnxruntime-web` and the Windows, macOS and arm64 binaries, so only the linux/x64 runtime ships (about 46 MB instead of 288 MB). Vercel limits `includeFiles` to 256 characters; the first two attempts (406 characters) were rejected before the build.
- **Second run** (`server/scripts/measure-analysis.js`, same 6 documents as section 5):

| Document | Total, Model B off (section 5) | Total, Model B on |
|---|---|---|
| Photo, 1 page (cold, first call) | 17.2 s | 20.4 s (the `score` stage took 5.5 s: download and load of the 136 MB model) |
| Photo, 3 pages | 25.0 s | **25.4 s** |
| Photo, 5 pages | 82.1 s | 94.8 s |
| PDF, 1 page | 9.8 s | 14.2 s |
| PDF, 3 pages | 22.0 s | 22.0 s |
| PDF, 5 pages | 61.8 s | 69.4 s |

- Once loaded, scoring takes under a second (the `score` stage is not seen by the once-a-second poll); the differences in the other rows come from OCR and Gemini, which vary run to run. The 3-page photo target (< 90 s) is still met.
- Evidence that Model B ran: the `score` stage appears on the cold call (5.5 s; a failure returns at once, as in the first run). The runtime log page did not load in the browser during this check, so the absence of the failure line was not read again.
