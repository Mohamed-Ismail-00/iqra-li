# «اقرأ لي» (Read For Me) — Execution Plan for Claude Code

> **Canonical execution plan.** `PLAN.md` is the Arabic copy for the user. Task ids (`P<phase>-<nn>`) are identical in both files.
> Any change made here must be made in `PLAN.md` in the same step, and the user told about it.
> Last updated: 2026-12-12 (`P6-11`–`P6-13` checked on Preview with two browsers; `P6-14`–`P6-16` done and pushed at `f8fb1b6`, accepted by the user without a Preview test; `P6-17` built and checked locally, waits for your approval).

## Contents

1. Status board
2. Working rules (communication, simplicity, speed targets, checks, Git)
3. Final technical decisions
4. Project folder structure
5. Frozen contracts between parts
6. Phases 0–9
7. Integration map
8. Spec requirement traceability
9. Lecture-to-code map (defense)
10. Risks and mitigations
11. Team split

---

## 1. Status board

| Phase | Name | Milestone | Status |
|---|---|---|---|
| 0 | Setup, accounts, hosting proof | — | in progress: `P0-01`–`P0-05`, `P0-07` and `P0-08` done; `P0-06` waits for Gemini, Brevo and Hugging Face |
| 1 | Documentation and design | M1 | in progress: `P1-01`–`P1-09` written and checked; waits for the user to approve `design.md` and `copy-guide.md` |
| 2 | Server foundation, database, auth | M2 | done: `P2-01`–`P2-23` checked (24 tests, staging Preview up, `ci` required on `main`) |
| 3 | Data, labeling, training both models | M3 (parallel track) | done: `P3-01`–`P3-15`; Model B runs on Preview from the Hub (decisions.md 6.2). Model A test macro-F1 0.992; Model B (AraBERT, int8) gold macro-F1 0.67, JS parity 5e-7; labeling and photos done differently (decisions.md 6) |
| 4 | Document analysis pipeline (server) | M3 | done: `P4-01`–`P4-19` (78 server tests, `CLAUSE_MODEL=off`; 6 documents analyzed on Preview, 3-page photo document 25 s) |
| 5 | Frontend foundation (design, AR/EN) | M3 | done: `P5-01`–`P5-11` (37 client tests; on Preview login, logout and session restore pass in both languages and both themes, zero console errors) |
| 6 | User, reviewer and admin screens | M3 | in progress: `P6-01`–`P6-03` done (50 client tests; on Preview: upload, live Ably progress, box and card links, 375 / 768 / 1440 px in both languages and themes, zero console errors); `P6-04`–`P6-10` done (62 client and 89 server tests, checked locally against staging; on Preview at `174484e`: ask with «ورّيني البند», add deadline and its `.ics`, share to an unknown email gives `USER_NOT_FOUND`, review request and chat token, 7 pages at 375 / 768 / 1440 px in both languages and themes, zero console errors); `P6-11`–`P6-13` done (65 client and 93 server tests; on Preview at `7abf927` with two browsers: claim, clause correction, added clause, finish with 2 corrected clauses, live messages both ways, reviewer and owner pages at 375 / 768 / 1440 px in both languages and themes, no layout overflow). Three fixes from that test are local until the next push: the owner's request page now reloads on `notification:new`, the editor's text fields stack under their labels, and user-written titles and names get `dir="auto"` / `<bdi>`. `P6-14`–`P6-16` built (69 client and 96 server tests; `/stats/*` with 3 new server tests; tried locally against staging with a throwaway admin: dashboard, role and specialties change, add / edit / turn off / delete a paper type, 4 pages at 375 / 768 / 1440 px in both languages and themes with no overflow); pushed at `f8fb1b6` and accepted by the user without a Preview test. `P6-17` built (72 client tests; home with the marked seed sample page as the hero, three steps and the privacy promise; `/privacy` page and a footer link; tried locally at 375 / 768 / 1440 px in Arabic dark and English light with no overflow); pushed at `9248561`, waits for your approval |
| 7 | Scheduled jobs, notifications, email | M3 | dropped by the user (D-19, 2026-12-12) |
| 8 | Security, tests, accessibility, design review | M4 | dropped by the user (D-19); `P8-06` and `P8-07` move into `R-08` |
| R | UI redesign (direction A, stamp paper) | M4 | R-00..R-07 done (2026-12-12); R-08 local part done, Lighthouse and Preview left |
| 9 | Production deploy, CI/CD, report, defense | M4 | not started |

Update: tick `[x]` on each finished task inside its phase, and set the phase status here (`in progress` / `done`). Mirror the change in `PLAN.md`.

---

## 2. Working rules

### 2.1 Communication with the user (mandatory)

1. **Every message to the user is in Arabic**, following the `arabic-english-formatting` skill (load it at the start of each session). Code, file names, commands and commit messages stay in English.
2. **While working**, keep the user informed in short Arabic updates: what you are doing now.
3. **After each task group and at the end of each phase**, give an Arabic report split into: ما تم، ما تم فحصه (with the real command output)، ما تم إصلاحه، ما تبقى، ما يلزم منك.
4. Never claim something works without running the check for it.
5. Ask the user before: commit, push, creating accounts, anything that costs money, or changing a frozen contract (section 5).
6. If a task reveals a problem with the plan, stop and discuss it with the user before changing direction.

### 2.2 Session rules for Claude Code

1. Read at session start: this file (sections 2, 3, 5 and the current phase), then `IDEA.md`.
2. Do tasks in id order. Do not start a task until its "Depends on" items exist and pass their checks.
3. Never change section 5 without updating both plan files and telling the user.
4. Never read or print `.env` contents. Secrets live only in `.env`, Vercel environment variables and GitHub secrets; `.env.example` holds names only.
5. Before any push: `gitleaks git --redact` and `npm audit` (in `server/` and `client/`).
6. Downloaded data (`dataset/`) is untrusted: never execute anything from it; run Python with `-I`.
7. Before any UI work, load the `frontend-design` skill and follow `docs/design.md` and `docs/copy-guide.md`.

### 2.3 Simplicity rules (most important for the defense)

The team is examined on every line and may be asked to change code live. The course (lectures in `Lec/`) covers HTML, CSS, JavaScript/DOM, fetch/JSON, Node/Express, REST/middleware, MongoDB/Mongoose. Code in those areas must read like a clean version of the lecture ideas (not a copy of lecture code).

| Rule | Apply as |
|---|---|
| One plain language | JavaScript only (client and server). No TypeScript |
| Server like the lectures | Express with CommonJS `require`. `app.js` order: imports → middleware → routes → notFound → error handler. `server.js` (local): connect DB, then listen |
| Database like the lectures | Mongoose schemas carry validation (`required`, `enum`, `minlength`, `trim`, `default`, `timestamps`) |
| Request validation like lecture 8 | Small hand-written validator middleware per resource (`validators/*.js`). No validation library |
| Simple React | Function components with `useState`, `useEffect`, `useContext`, `useRef` only. No Redux, no React Query |
| CSS like lecture 4 | Plain CSS with variables, Flexbox/Grid, mobile-first media queries, `rem`. No Tailwind, no UI kit. One CSS file per component, class names prefixed with the component name |
| Semantic HTML | `header/nav/main/section/article/footer`, one `h1` per page, `label` for every input, real `alt` text |
| Network calls like lecture 6 | `async/await`, check `response.ok`, `try/catch/finally`, four UI states: loading, success, empty, error |
| User/document text | Render as text only. Never `dangerouslySetInnerHTML` (same idea as `textContent`) |
| UI text | Never written inside components: always `t("key")` from `i18n/ar.json` and `i18n/en.json` |
| Function size | About 40 lines max; split longer ones |
| Naming | `camelCase` variables/functions, `PascalCase` components and models |
| Libraries | Only those in 3.3. Any addition needs a reason in `docs/decisions.md` and user approval |
| Comments | Few; explain *why*, not *what* |
| No speculative code | No abstraction layers, factories, generic repositories, or config systems "for later". Build what a task needs |

**Golden rule:** if a simpler way meets the same requirement, use it. Complexity only when a requirement truly needs it.

### 2.4 Speed and reliability targets (measured, not assumed)

| Target | Value | Measured in |
|---|---|---|
| API read (warm), p95 | < 300 ms | `P4-19`, `P8-08` |
| Cold start of the API function | < 3 s, and never a crash | `P0-08`, `P8-08` |
| Analysis of a 3-page photographed document | < 90 s | `P0-08`, `P4-19` |
| Analysis hard limit | must finish inside the 300 s function limit (max 5 pages) | `P4-17` |
| Progress shown to the user | within 1 s of each stage (Ably) | `P4-16` |
| Page load (LCP) on mobile 4G | < 2.5 s | `P8-08` |
| Lighthouse (mobile): performance / accessibility | ≥ 85 / ≥ 90 | `P8-08` |
| Production deploy | only after all tests pass, then `/api/health` returns 200 | `P9-02` |

How we keep it fast: Vercel function region `fra1` (Frankfurt) and Atlas cluster in Frankfurt (closest to Egypt), one cached DB connection, `.lean()` and indexes on list queries, one Gemini call per document (not per clause), Tesseract language data bundled (no download at runtime), `React.lazy` only for the admin charts page.

### 2.5 Check commands for this project

All Node commands run on Node 22:

```
fnm exec --using=22 -- cmd /c "cd server && npm run lint && npm test"
fnm exec --using=22 -- cmd /c "cd client && npm run lint && npm test && npm run build"
```

Dataset check:

```
%USERPROFILE%\dev\envs\lecture\Scripts\python.exe -I dataset/scripts/verify_manifest.py dataset
```

ML notebooks (on a copy):

```
%USERPROFILE%\dev\envs\data-science\Scripts\python.exe -m pytest --nbmake <notebook copy>
```

### 2.6 Git workflow

- `main` is protected: no direct pushes; every change through a Pull Request reviewed by another member, and the `ci` check must pass before merge.
- Branches: `feat/<area>-<short>`, `fix/...`, `docs/...` (e.g. `feat/auth-session`).
- Commits: `feat(auth): add session login (P2-12)` — include the task id.
- Small PRs (one or two tasks) so contributions stay balanced (graded).
- Commit or push only when the user asks.

---

## 3. Final technical decisions

### 3.1 Changes from `IDEA.md` and why

| Item | Was | Now | Reason |
|---|---|---|---|
| Server | NestJS | Express 5 | Taught in lectures 7–8; easiest to explain |
| Database | PostgreSQL + Prisma | MongoDB Atlas + Mongoose | Lecture 9; Atlas is named in the spec |
| Language | TypeScript | JavaScript | Simpler defense; matches lectures |
| Auth | JWT + refresh rotation | `httpOnly` session cookie, sessions stored in MongoDB | Spec allows "secure HTTP-only session cookies"; removes token refresh logic and a model |
| Validation | zod | Mongoose schema validation + small validator middleware | Lecture 8 pattern; one less library |
| Hosting | Vercel + Render | One Vercel project: React build on the CDN + Express as one function, same domain | Free without a card; Vercel is named in the spec; same origin means no CORS or third-party cookie problems |
| Real time | Socket.IO | Ably (managed WebSockets) | Serverless functions cannot hold sockets; Ably is free without a card and keeps real WebSockets |
| Background jobs | BullMQ + Redis | `waitUntil` for analysis + Vercel Cron for daily jobs | No long-running server on Vercel; no extra service |
| OCR | Tesseract binary in Docker | `tesseract.js` (same engine in JavaScript) | No Docker on Vercel; nothing to install on team machines |
| Uploads | Through our server with multer | Browser uploads directly to Cloudinary with a signature from our server | Vercel request body limit is about 4.5 MB; phone photos are larger |
| Email | Resend | Nodemailer over Brevo SMTP | Resend free needs a domain; Brevo needs a verified sender only |
| Model A runtime | ONNX | JSON weights + a short JS function | No runtime library; light; explainable |
| CI/CD | — | GitHub Actions: checks → deploy → health check | Spec: automated pipeline on push to main (manual deploy loses marks) |

`IDEA.md` "الربط" section must be updated to match (`P0-04`).

**Express 5 note (the one difference from the lecture):** rejected promises in async route handlers go to the error handler automatically, so routes do not need `try/catch`.

**Vercel note (the second difference):** on Vercel there is no `listen()`. `api/index.js` exports the Express app; a small `connectDb` middleware makes sure the cached connection is open before routes run. Locally, `server.js` still connects then listens, exactly like lecture 9. Every member must be able to explain both notes.

### 3.2 Full stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + React Router, plain CSS (light and dark themes), Recharts |
| Server | Node.js 22 + Express 5, deployed as one Vercel function (region `fra1`) |
| Database | MongoDB Atlas M0 (Frankfurt) + Mongoose + migrate-mongo |
| Sessions | express-session + connect-mongo |
| Real time | Ably: analysis progress, notifications, review chat. Packages: `@ably/pubsub-server` (`createHttpClient`) on the server and `@ably/pubsub-device` (`createClient`) in the browser; new Ably accounts reject the old `ably` package (found in `P0-08`) |
| Background work | `waitUntil` (analysis after the 202 response); Vercel Cron (daily reminders, daily purge) |
| File storage | Cloudinary, `authenticated` type, direct signed upload, pages served only through our API after an ownership check, transformations for resize/grayscale/PDF page images |
| OCR | `tesseract.js` with Arabic data bundled; Gemini fallback under 70% confidence |
| PDF text | `unpdf` (text layer per page) |
| Model A (document type) | TF-IDF + Logistic Regression, exported to JSON |
| Model B (clause risk) | Fine-tuned AraBERT v02, ONNX int8, run with `@huggingface/transformers` (switchable off) |
| Explanation | Gemini with fixed JSON output (`responseSchema`), in the user's language |
| Languages | Arabic (Egyptian, professional) and English; RTL/LTR |
| Password hashing | bcryptjs (bcrypt algorithm, no native build) |
| Tests | Jest + Supertest + mongodb-memory-server (server); Vitest + Testing Library (client); Playwright (3 flows) |
| CI/CD | GitHub Actions: `ci.yml`, `deploy.yml` (Vercel CLI), `health.yml` |

### 3.3 Allowed libraries (closed list)

| Place | Libraries |
|---|---|
| Server | `express` `mongoose` `dotenv` `bcryptjs` `express-session` `connect-mongo` `cors` `helmet` `cloudinary` `@ably/pubsub-server` `@vercel/functions` `tesseract.js` `unpdf` `@google/genai` `@huggingface/transformers` `nodemailer` `swagger-ui-express` `yaml` |
| Server dev | `nodemon` `jest` `supertest` `mongodb-memory-server` `migrate-mongo` `eslint` `prettier` |
| Client | `react` `react-dom` `react-router-dom` `@ably/pubsub-device` `recharts` |
| Client dev | `vite` `@vitejs/plugin-react` `vitest` `@testing-library/react` `@testing-library/user-event` `jsdom` `@playwright/test` `eslint` `prettier` |
| CI only | `vercel` CLI (pinned version, run with `npx` in workflows) |
| ML (Python, Colab/venv) | `scikit-learn` `transformers` `datasets` `optimum[onnxruntime]` `pandas` |

Rate limiting is a small hand-written middleware with a MongoDB counter (`P2-15`), because in-memory counters do not work across serverless instances.

---

## 4. Project folder structure

```
Web project/
├── PLAN.en.md  PLAN.md  IDEA.md  CLAUDE.md
├── README.md                    live URL, architecture diagram, demo accounts for 3 roles
├── vercel.json                  build, rewrites, region fra1, crons, maxDuration, git deploys off for main
├── api/index.js                 Vercel entry: exports the Express app from server/src/app.js
├── .gitignore  .nvmrc  .editorconfig
├── .github/workflows/
│   ├── ci.yml                   lint + tests + gitleaks + npm audit on every PR and push
│   ├── deploy.yml               PR: preview deploy. main: checks → migrate → deploy → health check
│   └── health.yml               every 30 minutes: GET /api/health on production
├── docs/
│   ├── srs.md  erd.md (Mermaid)  architecture.md  decisions.md  security.md
│   ├── design.md                visual direction, tokens, components, what to avoid
│   ├── copy-guide.md            Egyptian Arabic + English tone, glossary, button rules
│   ├── labeling-guide.md        the 12 risks with examples
│   ├── api/openapi.yaml
│   ├── wireframes/  design/     wireframes; final screenshots (both themes, both languages)
│   └── report/                  final PDF report
├── server/
│   ├── package.json  .env.example  migrate-mongo-config.js  eslint.config.js
│   ├── migrations/              001-indexes.js  002-document-types.js  003-risk-categories.js
│   ├── scripts/                 seed.js  export-clauses.js
│   ├── seed-data/               analyzed-documents.json (fixture for demo + e2e)
│   ├── ml-models/               type-classifier.json  thresholds.json  tessdata/ara.traineddata
│   ├── src/
│   │   ├── server.js            local only: connect DB, then listen
│   │   ├── app.js               Express app: middleware, routes, errors (exported)
│   │   ├── config/              env.js  db.js (cached connection)  session.js
│   │   ├── models/              User DocumentType RiskCategory Document Clause Deadline
│   │   │                        Share ReviewRequest Message Notification RateLimit
│   │   ├── routes/              one file per resource, plus cron.routes.js
│   │   ├── controllers/         one file per resource
│   │   ├── validators/          plain functions + middleware per resource
│   │   ├── middleware/          connectDb.js requireAuth.js requireRole.js rateLimit.js
│   │   │                        requireCronSecret.js notFound.js errorHandler.js
│   │   ├── services/
│   │   │   ├── analysis/        pipeline.js pdfText.js ocr.js redact.js typeClassifier.js
│   │   │   │                    clauseSplitter.js clauseModel.js gemini.js verify.js deadlines.js
│   │   │   ├── storage.js  realtime.js  mailer.js  notifier.js  ics.js
│   │   ├── jobs/                analyzeDocument.js sendReminders.js purgeExpired.js
│   │   └── utils/               ApiError.js pagination.js runInBackground.js
│   └── tests/                   setup.js  integration/  unit/  fixtures/
├── client/
│   ├── package.json  vite.config.js  index.html  eslint.config.js
│   ├── public/                  fonts/ (self-hosted)  favicon
│   ├── src/
│   │   ├── main.jsx  App.jsx  routes.jsx
│   │   ├── api/                 client.js auth.js documents.js reviews.js admin.js
│   │   ├── context/             AuthContext.jsx RealtimeContext.jsx SettingsContext.jsx
│   │   ├── i18n/                ar.json en.json index.js (t function)
│   │   ├── hooks/               useFetch.js
│   │   ├── components/
│   │   │   ├── layout/          Header Footer Sidebar ProtectedRoute
│   │   │   ├── ui/              Button Field Modal Spinner EmptyState ErrorState Pagination
│   │   │   ├── document/        UploadForm ProgressBar PageViewer ClauseCard RiskBadge AskBox
│   │   │   └── charts/          ChartCard
│   │   ├── pages/
│   │   │   ├── public/          Home Login Register Privacy NotFound
│   │   │   ├── user/            MyDocuments DocumentView Deadlines SharedWithMe Settings
│   │   │   ├── reviewer/        Queue ReviewEditor
│   │   │   └── admin/           Dashboard Users DocumentTypes RiskCategories
│   │   ├── utils/               validators.js dates.js speech.js
│   │   └── styles/              variables.css (light + dark) base.css layout.css
│   └── tests/                   unit/  e2e/
├── ml/
│   ├── README.md  requirements.txt
│   ├── notebooks/               01_type_classifier.ipynb 02_clause_model.ipynb 03_evaluation.ipynb
│   ├── src/                     fill_templates.py prelabel_gemini.py build_splits.py
│   ├── data/                    clauses.jsonl labels.csv splits.json (not committed)
│   └── reports/
└── dataset/                     existing, verified (commit only manifest.csv, sources.csv, scripts/)
```

**Placement rule:** route → controller → model or service. No business logic in route files. No file exists without a task that needs it.

---

## 5. Frozen contracts between parts

Written in Phase 1 and frozen. Changing any of them means updating this section, `PLAN.md`, and everything that depends on it.

### 5.1 Roles

`user` · `reviewer` · `admin`

### 5.2 API shape

- All routes under `/api/v1/...`, except `/api/health` and `/api/docs`.
- Single resource success: the resource itself.
- List success: `{ "items": [...], "page": 1, "limit": 20, "total": 134 }`.
- Error, always: `{ "error": "English message for logs", "code": "EMAIL_TAKEN", "details": [...] }`. The client shows `t("errors.<code>")`; unknown codes show a generic message. `details` is optional (validation).
- List params: `page` (from 1), `limit` (max 50), `sort` (e.g. `-createdAt`), then filters.

| Code | When |
|---|---|
| 200 | read, update, delete succeeded |
| 201 | created |
| 202 | document accepted; analysis started in the background |
| 400 | invalid input, or invalid id (`CastError`) |
| 401 | not logged in / session expired |
| 403 | logged in but role not allowed |
| 404 | not found, or not yours (do not reveal existence) |
| 409 | duplicate unique value (`11000`), or an analysis already running for this user |
| 413 | file or page count too large |
| 429 | rate limit |
| 500 | server error (generic message; details only in logs) |

### 5.3 Document status and analysis stage

- `status`: `queued` → `processing` → `done` | `failed`
- `stage`: `ocr` → `classify` → `split` → `score` → `explain` → `verify` → `save`
- `percent` (0–100) is stored on the document, so a page reload shows the same progress as the live event.

### 5.4 Real-time events (Ably)

| Event | Channel | Payload |
|---|---|---|
| `analysis:progress` | `user:<userId>` | `{ documentId, stage, page, totalPages, percent }` |
| `analysis:done` | `user:<userId>` | `{ documentId }` |
| `analysis:failed` | `user:<userId>` | `{ documentId, code }` |
| `notification:new` | `user:<userId>` | full notification |
| `review:message` | `review:<reviewRequestId>` | full message |

- Only the server publishes. Browsers only subscribe.
- Sending a chat message is a normal REST call (`POST /review-requests/:id/messages`): the server validates, saves, then publishes.
- `GET /api/v1/realtime/token` returns an Ably token limited to `subscribe` on the user's own channel and on review channels where the user is the owner or the assigned reviewer.

### 5.5 Gemini analysis output (requested with `responseSchema`, checked by `verify.js` before saving)

```json
{
  "summary": "string",
  "obligations": ["string"],
  "deadlines": [{ "title": "string", "date": "YYYY-MM-DD | null", "relativeText": "string | null", "clauseId": "c3" }],
  "clauses": [{
    "clauseId": "c3",
    "plain": "explanation in the document's language (Egyptian Arabic or English)",
    "whyRisky": "string",
    "whatToDo": "string",
    "categories": ["penalty_clause"],
    "severity": "high | medium | info | none"
  }]
}
```

The explanation language is the user's language at upload time, stored as `Document.language` (`ar` | `en`).

### 5.6 The 12 risk codes (same in code, training, UI)

| Code | Arabic | English |
|---|---|---|
| `penalty_clause` | شرط جزائي | Penalty clause |
| `auto_renewal` | تجديد تلقائي | Automatic renewal |
| `annual_increase` | زيادة سنوية | Annual increase |
| `late_fee` | غرامة تأخير | Late fee |
| `variable_interest` | فوائد متغيرة | Variable interest |
| `waiver_of_right` | تنازل عن حق | Waiver of a right |
| `notice_period` | مدة إخطار | Notice period |
| `termination_eviction` | فسخ أو إخلاء | Termination or eviction |
| `guarantor` | كفيل أو ضامن | Guarantor |
| `jurisdiction` | اختصاص محكمة | Court jurisdiction |
| `non_compete` | عدم منافسة | Non-compete |
| `legal_deadline` | ميعاد قانوني (طعن أو جلسة) | Legal deadline (appeal or hearing) |

Severity → UI: `high` red «خطير / Serious», `medium` orange «انتبه / Watch out», `info` blue «للعلم / For your info»; each color always with an icon and a word, and with AA contrast in both themes. `uncertain` clauses show grey «غير مؤكد / Not sure», never red. These three colors are the only colors in an otherwise white/black interface.

Document types: `rental` `employment` `ownership` `court` `bank` `other`.

### 5.7 Environment variables (names only, in `.env.example`)

```
NODE_ENV PORT APP_URL MONGO_URI
SESSION_SECRET SESSION_TTL_DAYS
CLOUDINARY_CLOUD_NAME CLOUDINARY_API_KEY CLOUDINARY_API_SECRET
GEMINI_API_KEY GEMINI_MODEL_EXPLAIN GEMINI_MODEL_OCR
ABLY_API_KEY  CRON_SECRET
CLAUSE_MODEL (onnx | off)  CLAUSE_MODEL_REPO
SMTP_HOST SMTP_PORT SMTP_USER SMTP_PASS MAIL_FROM
SEED_ADMIN_EMAIL SEED_REVIEWER_EMAIL SEED_USER_EMAIL SEED_PASSWORD
```

GitHub secrets (CI only, never in code): `VERCEL_TOKEN` `VERCEL_ORG_ID` `VERCEL_PROJECT_ID` `MONGO_URI_STAGING` `MONGO_URI_PROD` `PROD_URL`.

---

## 6. Phases

Each phase: goal, depends on, numbered tasks, hands over, checks, done when.

---

### Phase 0 — Setup, accounts, hosting proof

**Goal:** one working setup for the whole team, a clean repo, and proof that every risky hosting piece works on Vercel before we build on it.
**Depends on:** nothing.

- [x] `P0-01` `git init`; `.gitignore` excludes `node_modules`, `.env` and `.env.*` (except `.env.example`), `.vercel`, `dataset/raw`, `dataset/text`, `dataset/filled`, `dataset/photos`, `dataset/manifests`, `dataset/annotations`, `ml/data`, `server/.cache`, `client/dist`, `spike/samples`, `Lec/` and PDFs (course material and the spec are not ours to publish; `docs/report/*.pdf` is allowed).
- [x] `P0-02` `.nvmrc` = `22`, plus `.editorconfig`; `"engines": { "node": ">=22 <23" }` in each `package.json` (done in `spike/`; `P2-01` and `P5-01` add it to `server/` and `client/`).
- [x] `P0-03` `CLAUDE.md` pointing to this file, with the communication and simplicity rules.
- [x] `P0-04` Update the "الربط" section of `IDEA.md` per 3.1 (Arabic, same style as the file).
- [x] `P0-05` Every member: Node 22 through fnm, Git, an editor. Check: `node -v` prints 22. (The user's laptop: Node 22.23.5 through fnm, Git 2.56, gh logged in. Other members are not tracked here, by the user's choice.)
- [ ] `P0-06` Free accounts, no card needed: MongoDB Atlas (one M0 cluster in Frankfurt with databases `staging` and `prod`), Cloudinary, Gemini API key, Brevo, Vercel, Ably, Hugging Face. **The user creates the accounts and puts keys in `.env`, Vercel and GitHub secrets only.**
- [x] `P0-07` GitHub repo; protect `main` (PR + passing `ci` check); add the instructor as collaborator before final submission. Status: public repo https://github.com/Mohamed-Ismail-00/iqra-li (public was the user's choice; private needs GitHub Pro for branch protection). `main` is protected: pull request with 1 approving review, stale reviews dismissed, no force pushes, no deletion. The `ci` check is added to the rule in `P2-23`. The instructor is added as a collaborator before final submission.
- [x] `P0-08` **Hosting proof (go / no-go)** on a throwaway branch `spike/hosting`, deployed as a Vercel preview. Prove and time each item, and write the numbers in `docs/decisions.md`:
  1. Express function answers and connects to Atlas; cold start time.
  2. Session cookie survives requests (`httpOnly`, `secure`).
  3. `waitUntil` keeps a 60-second task running after a 202 response.
  4. Ably: token from our endpoint, server publish, browser receives within 1 s.
  5. Cloudinary: direct signed upload from the browser; a PDF page delivered as a JPG (`pg_2`).
  6. `tesseract.js` reads one Arabic photo page with the bundled data; seconds per page.
  7. Vercel Cron calls a protected route.
  8. Model B: does the function stay under 250 MB, and how long is the first run? (decides `CLAUSE_MODEL` for production)

  **If an item fails:** stop and discuss with the user. Known fallbacks: OCR by Gemini only (no image highlights); `CLAUSE_MODEL=off`; PDF read by Gemini directly.

**Hands over:** organized repo, env var names, measured hosting numbers.
**Done when:** items 1–7 pass and their numbers meet section 2.4; the decision for item 8 is written.

---

### Phase 1 — Documentation and design (M1, 10 marks)

**Goal:** all design written before code; the frozen contracts come out of it.
**Depends on:** Phase 0.

- [x] `P1-01` `docs/srs.md`: problem, the 3 roles and permissions, functional requirements `FR-xx`, non-functional `NFR-xx` (section 2.4 targets, accessibility, security, privacy, both languages), and the limit statement: «أداة فهم مبدئي، مش استشارة قانونية ملزمة».
- [x] `P1-02` `docs/erd.md` with a Mermaid ER diagram of the 10 entities:

| Entity | Key fields | Relationships |
|---|---|---|
| `User` | `name` `email` (unique) `passwordHash` `role` `isActive` `language` `specialties[]` `retentionDays` | reviewer specialties: **many-to-many** with `DocumentType` |
| `DocumentType` | `key` `nameAr` `nameEn` `promptHints` `isActive` | — |
| `RiskCategory` | `key` `nameAr` `nameEn` `defaultSeverity` `description` | — |
| `Document` | `owner` `type` `typeConfidence` `title` `language` `pages[]` (`publicId`, `width`, `height`, `lines[]` with box) `status` `stage` `percent` `summary` `obligations[]` `deleteAt` `processingMs` | user has many documents: **one-to-many** |
| `Clause` | `document` `order` `text` `page` `lineStart` `lineEnd` `plain` `whyRisky` `whatToDo` `categories[]` `severity` `modelScores` `uncertain` `source` (`ai`/`reviewer`) `editedBy` | clause ↔ risk category: **many-to-many** |
| `Deadline` | `document` `user` `title` `date` `clause` `needsConfirmation` `remind7Sent` `remind1Sent` | — |
| `Share` | `document` `owner` `viewer` | document ↔ viewers: **many-to-many** through this entity |
| `ReviewRequest` | `document` `user` `reviewer` `status` (`open`/`claimed`/`done`) `note` `correctedCount` | — |
| `Message` | `reviewRequest` `sender` `text` `readAt` | — |
| `Notification` | `user` `type` `params` `link` `isRead` | — |

Technical collections (not business entities): `sessions` (managed by `connect-mongo`) and `ratelimits` (`RateLimit` model, auto-deleted by a TTL index). `Notification` stores a `type` and `params`, and the client builds the text with `t()`, so notifications appear in the reader's language.

- [x] `P1-03` `docs/api/openapi.yaml` with every route below, request/response examples and status codes from 5.2:

| Resource | Routes | Who |
|---|---|---|
| Auth | `POST /auth/register` `POST /auth/login` `POST /auth/logout` `GET /auth/me` `PATCH /auth/me` (name, language, retention) `DELETE /auth/me` | all |
| Uploads | `POST /uploads/sign` | logged in |
| Documents | `POST /documents` `GET /documents` `GET /documents/:id` `PATCH /documents/:id` `DELETE /documents/:id` `POST /documents/:id/retry` `GET /documents/:id/pages/:n` | owner (viewer read-only) |
| Questions | `POST /documents/:id/questions` | owner |
| Clauses | `PATCH /clauses/:id` `POST /documents/:id/clauses` | assigned reviewer |
| Deadlines | `GET /deadlines` `POST /deadlines` `PATCH /deadlines/:id` `DELETE /deadlines/:id` `GET /deadlines/:id/ics` | owner |
| Shares | `POST /documents/:id/shares` `GET /documents/:id/shares` `DELETE /shares/:id` `GET /shares/with-me` | owner, viewer |
| Reviews | `POST /documents/:id/review-requests` `GET /review-requests` `GET /review-requests/:id` `PATCH /review-requests/:id` `GET /review-requests/:id/messages` `POST /review-requests/:id/messages` | user, reviewer |
| Notifications | `GET /notifications` `PATCH /notifications/:id/read` `PATCH /notifications/read-all` | all |
| Real time | `GET /realtime/token` | logged in |
| Admin | `GET /users` `PATCH /users/:id` CRUD `/document-types` CRUD `/risk-categories` | admin (public read for types and categories) |
| Stats | `GET /stats/overview` `/stats/documents-by-type` `/stats/risk-distribution` `/stats/ai-accuracy` `/stats/processing-time` | admin |
| Cron | `GET /cron/reminders` `GET /cron/purge` | Vercel Cron only (`CRON_SECRET`) |

- [x] `P1-04` Permission table in `srs.md`: for each route, allowed role and ownership condition. **Admin never reads document content**; only aggregates.
- [x] `P1-05` Low-fidelity wireframes (mobile + desktop) in `docs/wireframes/`: home, login, upload with progress, document view (highlights + clause cards), deadlines, reviewer queue, review editor with chat, admin dashboard. Each in Arabic (RTL); English (LTR) for home and document view.
- [x] `P1-06` `docs/architecture.md` (system diagram: browser, Vercel CDN, Vercel function, Atlas, Cloudinary, Ably, Gemini, Brevo, GitHub Actions; analysis pipeline diagram; Mermaid) and `docs/decisions.md` (section 3 decisions with reasons, plus the `P0-08` numbers).
- [x] `P1-07` `docs/labeling-guide.md`: each of the 12 risks defined, two positive and one negative example from the dataset, edge-case rules.
- [x] `P1-08` `docs/design.md` — a human, editorial look, not a template:
  - **Palette:** white `#FFFFFF` and warm off-white surfaces; near-black `#0E0E0E` text; greys for lines; dark theme is the inverse. The three severity colors (5.6) are the only accents.
  - **Type:** one Arabic face with character for headings and one calm face for body text (both Arabic + Latin, self-hosted, chosen and justified here); a clear size scale.
  - **Layout:** strong grid, generous white space, thin rules instead of boxes and shadows, asymmetric hero showing a real analyzed page (from the seed), not a stock illustration.
  - **Avoid (looks AI-made):** gradients, glow, glassmorphism, purple accents, emoji as icons, three equal cards under a centered headline, lorem ipsum, oversized rounded corners everywhere.
  - **Components:** states for buttons, fields, cards, badges (default, hover, focus, disabled, error) in both themes.
  - **Motion:** short and functional only (progress, opening a clause card); respects `prefers-reduced-motion`.
- [x] `P1-09` `docs/copy-guide.md`:
  - **Arabic:** Egyptian, warm and professional («ارفع ورقتك»، «دوس وارفع ورقتك»، «مش لاقي إجابة في ورقتك»); no heavy slang; legal terms stay correct.
  - **English:** plain and short.
  - **Buttons and links say the action** (never a bare «دوس هنا» / "click here"; WCAG link purpose).
  - **Glossary:** one fixed word per concept in each language (risk names from 5.6, statuses, roles).

**Hands over:** section 5 written formally; field and route names; design and copy rules for Phases 5–6.
**Checks:** review checklist — every `FR` has a route; every route has a role in the permission table; every entity has a model task in Phase 2. `openapi.yaml` opens without errors in Swagger Editor. The user approves `design.md` and `copy-guide.md`.
**Done when:** checklist passes; 6+ entities with one-to-many and many-to-many relationships.

---

### Phase 2 — Server foundation, database, auth (M2, 15 marks)

**Goal:** a real API deployed on Vercel with auth, roles and core routes.
**Depends on:** Phase 1 (ERD and contracts), `P0-08` passed.

#### 2.1 Structure

- [x] `P2-01` `server/` with `npm init`; scripts: `dev` (nodemon), `start`, `test`, `lint`, `migrate`, `seed`.
- [x] `P2-02` `config/env.js`: read required variables; exit with a clear message if one is missing.
- [x] `P2-03` `app.js` in lecture order, exported (no `listen` here): `app.set("trust proxy", 1)` (Vercel runs behind a proxy; needed for client IPs and `Secure` cookies), `helmet`, `cors` (only `APP_URL`; plus `http://localhost:5173` in development), `express.json({ limit: "1mb" })`, `connectDb`, session middleware, general rate limit, routes under `/api/v1`, `/api/health`, `/api/docs`, `notFound`, `errorHandler`.
- [x] `P2-04` `config/db.js` keeps one cached Mongoose connection (reused by warm function instances); `middleware/connectDb.js` awaits it. `server.js` (local): connect, then listen, like lecture 9.
- [x] `P2-05` `GET /api/health` → `{ status: "ok", db: "up", version }`; 503 if the DB is not connected.
- [x] `P2-06` Central error handler (4 parameters): Mongoose `ValidationError` → 400 `VALIDATION` with field `details`; `CastError` → 400 `INVALID_ID`; `11000` → 409 `DUPLICATE`; `ApiError` → its status and code; anything else → 500 `SERVER_ERROR` with a generic message (stack logged only).

#### 2.2 Database

- [x] `P2-07` The 10 Mongoose models from `docs/erd.md` plus `RateLimit`, validation in schemas, `timestamps`; `mongoose.set("sanitizeFilter", true)` against NoSQL injection.
- [x] `P2-08` migrate-mongo: `001` indexes (`User.email` unique, `Document {owner, createdAt}`, `Clause {document, order}`, `Deadline {user, date}`, `Notification {user, isRead}`, `ReviewRequest {status, reviewer}`, `Share {viewer}`, `RateLimit.expiresAt` TTL); `002` six document types (Arabic + English names); `003` twelve risk categories.
- [x] `P2-09` `seed.js`: one account per role (from `SEED_*` env vars), 20 fake users, and **already analyzed** demo documents loaded from `seed-data/analyzed-documents.json` (fake data from filled templates; some Arabic, one English explanation) so the dashboard, home page and e2e tests work without calling Gemini.
- [x] `P2-10` Referential integrity (MongoDB does not enforce foreign keys): controllers check referenced documents exist before saving; deleting a document deletes its clauses, deadlines, shares, review requests, messages and Cloudinary images.

#### 2.3 Auth and roles

- [x] `P2-11` Register: `validators/auth.js` (name, email format, password ≥ 8 with a letter and a digit, language `ar`/`en`), `bcryptjs` with 12 rounds, role always `user` (never taken from the request).
- [x] `P2-12` Login: compare hash; `req.session.regenerate()` (prevents session fixation); store `userId` and `role`. Cookie: `httpOnly`, `secure` in production, `sameSite: "strict"`, `maxAge` = `SESSION_TTL_DAYS`. Store: `connect-mongo`.
- [x] `P2-13` Logout destroys the session and clears the cookie; `GET /auth/me` returns the current user or 401; `PATCH /auth/me` changes name, language and `retentionDays` (30, 90 or 365); `DELETE /auth/me` deletes the account and everything it owns after the password is re-entered (never the last active admin).
- [x] `P2-14` `requireAuth` (loads the user each request; inactive users get 401) and `requireRole(...roles)`; ownership checks inside controllers. All enforcement on the server.
- [x] `P2-15` `middleware/rateLimit.js`: one function `rateLimit({ name, max, windowMinutes, by })` that increments a `RateLimit` document with `findOneAndUpdate` + `$inc` (upsert) and returns 429 `RATE_LIMIT` over the max. Limits: login 10 per 15 min per IP; general 100 per min per IP; uploads 5 per hour per user; questions 20 per hour per user.

#### 2.4 Core routes

- [x] `P2-16` Document types and risk categories: CRUD for admin; read for everyone.
- [x] `P2-17` Users (admin): paginated list with filters (`role`, `isActive`, name/email search); change role, specialties, active flag.
- [x] `P2-18` Documents without upload: list (pagination + filters `type`, `status`, `severity`, date range; `.lean()`), details with clauses, `PATCH` title/retention, delete. Upload comes in Phase 4.
- [x] `P2-19` Serve `openapi.yaml` at `/api/docs`.

#### 2.5 Tests and staging deploy

- [x] `P2-20` Integration tests (15 in this phase): register 201; duplicate email 409; wrong password 401; login sets an `httpOnly` cookie; `me` with session 200 and without 401; logout then `me` 401; user on admin route 403; another user's document 404; invalid id 400 with code `INVALID_ID`; health 200; paginated list shape; filter by type; create type without name 400; deleting a document removes its clauses; login rate limit 429.
- [x] `P2-21` Status: done. `P5-01` switched the build: `installCommand` installs `server/` and `client/`, `buildCommand` is `npm run build --prefix client`. Earlier note: done for the server. Until `P5-01` creates `client/`, the build command only writes a one-line placeholder `client/dist/index.html` (Vercel refuses an empty output folder); `P5-01` switches it to the client build. The `tesseract.js`/`onnxruntime` include and exclude globs are added in Phase 4 with those packages. `includeFiles` already carries `docs/api/openapi.yaml` and `swagger-ui-dist`. Task: `vercel.json` and `api/index.js`: build the client into `client/dist`; rewrite `/api/*` to the function and everything else to `index.html`; `regions: ["fra1"]`; `maxDuration: 300`; `includeFiles` for the bundled Arabic data, `tesseract.js-core` and only the Linux x64 `onnxruntime-node` binary, and `excludeFiles` for `onnxruntime-web` and the other platforms (the Node build never loads them; `P0-08` measured the deployed function at 270 MB with Model B, and it built and ran; if a later build is refused for size, set `CLAUSE_MODEL=off`, approved by the user); `git.deploymentEnabled: { "main": false }` (production deploys only through GitHub Actions; Preview deploys of other branches come from Vercel's Git integration, decision D-17).
- [x] `P2-22` Status: done. Atlas `staging` migrated (3 migrations) and seeded (23 accounts, 3 documents), checked locally (health 200, demo login 200, 3 documents). The Preview deploy https://iqra-li-git-feat-phase-2-server-huawei2.vercel.app returns `/api/health` 200 with `db: "up"` and the 6 document types (Preview env vars set on the `iqra-li` project; branches deploy from Vercel, D-17). Task: Staging = Vercel Preview environment with the Atlas `staging` database (env vars set per environment by the user); run migrations and seed on staging.
- [x] `P2-23` Status: done. Phase 5 added the client steps (install, lint, tests, build, audit) inside the same `ci` job, so the required check name stays `ci`. `.github/workflows/ci.yml` written (job `ci`, `server/` only until `P5-01` adds the client); first run passed on PR #3; `ci` is a required check on `main` (checked with the GitHub API). Task: `ci.yml`: install, lint, tests, `gitleaks`, `npm audit --audit-level=high` on every PR and push; required check on `main`.

**Hands over:** to Phase 4 — `Document`, `Clause`, `Deadline` models and document routes; to Phase 5 — final auth contract and demo accounts.
**Checks:** server check command; `curl https://<preview-url>/api/health`.
**Done when:** all tests pass; health returns 200 from a preview URL; gitleaks clean.

---

### Phase 3 — Data, labeling, training both models (parallel track, starts with Phase 2)

**Goal:** two trained models measured with real numbers, ready to run in the server.
**Depends on:** current dataset (1139 usable documents, `dataset/manifest.csv`), `P1-07`, and `P2-01` (server package exists for the splitter).

#### 3.1 Clauses

- [x] `P3-01` Status: done. 157 filled copies (employment 68, rental 55, bank 34), so each of the three types has 100 documents; filled from the 117 templates with at least 3 blanks; fixed seed; list in `dataset/filled/filled.csv`. Task: `ml/src/fill_templates.py`: fill template blanks with fake Egyptian names, dates, amounts. Priority: employment, rental, bank until each type has ≥ 100 documents. Output to `dataset/filled/`.
- [x] `P3-02` Status: done, 6 unit tests; returns `clauseId` (`c1`…) too; text before the first heading is its own clause. Task: **Clause splitter written once in JS**: `server/src/services/analysis/clauseSplitter.js` with unit tests. Splits on «البند», «أولاً/ثانياً…», Arabic and Western numerals, bullets. Input: array of lines; output: clauses with `lineStart`, `lineEnd`, `text`.
- [x] `P3-03` Status: done. 1336 texts, 11723 clauses (median 214 characters). Each row has `docId`, `type`, `source`, `templateId`, `clauseId`, `lineStart`, `lineEnd`, `text`. Task: `server/scripts/export-clauses.js` runs the same splitter over `dataset/text` and `dataset/filled` → `ml/data/clauses.jsonl`. **Training and production split text identically.**
- [x] `P3-04` Status: done. `pdfText.js` (`checkPageText`, the rule of 4.2 step 1) and `ocr.js` (bundled `ara.traineddata.gz`) are written now and reused in Phase 4. 138 PDFs, 458 pages: 255 pages in 87 PDFs failed (177 swapped lam-alef, 76 under 30 Arabic letters, 2 garbled), including the three known cases. Failed pages were rendered at 200 dpi (PyMuPDF) and read by `tesseract.js`; the whole text of those 87 PDFs was rebuilt page by page (sound pages from `unpdf`, others from OCR), old text kept in `dataset/manifests/text-before-p3-04/`. Median confidence 80; **88 pages are under 70** (dense bilingual bank pages such as `bank_04` and `hsbc_insurance`), which the pipeline would send to Gemini; re-read them with Gemini after `P0-06`. `pages` and `notes` updated for all 138 PDF rows; `verify_manifest.py` passes. Task: Run the same "text layer is sound" check from step 1 of 4.2 on every PDF in the dataset (not only the lam-alef rows in `notes`). For pages that fail, replace the text in `dataset/text` with `tesseract.js` OCR text, and record the page count per document in `manifest.csv` `notes`. Known failures from `P0-08`: `hsbc_balance_transfer` (no Arabic in the layer), `court_07` pages 2–3, `hsbc_insurance` (garbled).

#### 3.2 Labeling

- [x] `P3-05` Status: done, in Node (`server/scripts/prelabel-gemini.js`, decisions.md 6). 8732 distinct clauses (11723 before removing duplicates); every one labeled by `gemini-3.1-flash-lite` and 7173 by `gemini-3.5-flash-lite`, with the whole labeling guide in the prompt; results cached in `ml/data/prelabels/`. Task: `ml/src/prelabel_gemini.py`: pre-label with Gemini Flash-Lite; cache results on disk; respect free-tier rate limits.
- [x] `P3-06` Status: done differently (decisions.md 6, the user works alone). Two Gemini labelers instead of the team; kappa between them on 7073 clauses: 83% exact agreement, ≥ 0.70 for 8 of 12 risks (lowest `waiver_of_right` 0.57). A code from one labeler only is kept when its keyword signal is in the text. `ml/src/build_labels.py` writes `labels.csv`: 11712 clauses, 1437 marked uncertain. Task: Human review of every clause in `labels.csv` (Google Sheets), split across the team. 200 clauses labeled by two people to measure agreement.
- [x] `P3-07` Status: done, partly with written clauses. 8732 distinct real clauses; 7 rare risks are too few in the data, so 532 written clauses (plus 120 near misses), each checked against the guide, go to **train only** (`server/scripts/synth-clauses.js`). Train now has 92 to 428 examples per risk; under 150 are `non_compete` 92, `annual_increase` 119, `guarantor` 142; the free quota stopped generation. Task: Target 4000–6000 clauses, ≥ 150 per risk. Short categories: keyword search in the dataset to find more.
- [x] `P3-08` Status: done differently. 568 clauses from the gold originals (548 distinct): 263 where both labelers agreed, 285 decided by hand by Claude with the guide (`ml/data/review.jsonl`). No team and no real photos, so Gemini rows of `P3-15` are biased. Task: **Gold test set:** the 43 original documents and the phone photos, labeled by hand **without** Gemini pre-labels, to avoid bias.

#### 3.3 Splits and training

- [x] `P3-09` Status: done (`ml/src/build_splits.py`). 1331 documents in 1139 groups; each type 70/15/15 (±1). Exact duplicates are left out. The 42 gold originals with text (`P3-08`; `employment_04` is scanned) and their filled copies always go to test, so the gold set is never trained on. Task: `splits.json`: split by source template; `near_duplicate` documents go with their original. 70 / 15 / 15.
- [x] `P3-10` Status: done. C = 16 chosen on val; final model on train + val; **test macro-F1 0.992** (198 documents; one `other` predicted as `ownership`); 20000 features, 2.26 MB; text = first 4000 characters after the shared `prepareText` steps; report in `ml/reports/01_type_classifier.md`; nbmake passes on a copy. Limit: the test texts are clean typed text, and English documents are rare in the data (English test texts lean to `bank`). Task: Model A (`01_type_classifier.ipynb`): TF-IDF char 2–5 grams, class weights, macro-F1 target ≥ 0.90; export `type-classifier.json` (≤ 20000 features, < 5 MB).
- [x] `P3-11` Status: done. Largest difference on the 20 parity texts: 5e-11 (texts written for the test, not taken from the dataset). Task: `typeClassifier.js` reads the same JSON. **Parity test:** 20 texts, Python vs JS probability difference < 1e-6.
- [x] `P3-12` Status: done on the laptop GPU (decisions.md 6, 6.1). AraBERT v02 chosen on val (0.672 vs ARBERTv2 0.652). Final run: test macro-F1 0.665, gold 0.663; input `[<type>] <clause>`, lr 5e-5, 10 epochs, F1 thresholds on val (0.5 for labels with < 10 val examples). Two runs with the same settings gave gold 0.663 and 0.705. Report `ml/reports/02_clause_model.md`. Task: Model B (`02_clause_model.ipynb`, Colab GPU): AraBERT v02 multi-label (13 outputs: 12 risks + `none`), weighted BCE, 3–5 epochs, per-label thresholds tuned for recall. Compare with ARBERTv2.
- [x] `P3-13` Status: done. Uploaded to `MohamedddIsmailll/iqra-li-clause-risk`; loads from the Hub with the same parity (5e-7); runs on Preview with `CLAUSE_MODEL=onnx` (first cold call 5.5 s for the model, then under 1 s; `vercel.json` ships the linux/x64 ONNX runtime, decisions.md 6.2). Before: int8 ONNX 136 MB (per-channel quantization; the default one lost half the F1), gold macro-F1 of the int8 file 0.666; `thresholds.json` in `server/ml-models/`; `clauseModel.js` runs it with Transformers.js, **parity on 20 clauses: 5e-7** (`tests/unit/clauseModel.test.js`, runs where the model folder exists). Repo `MohamedddIsmailll/iqra-li-clause-risk` created (public); the upload `server/scripts/push-clause-model.js` waits for `HF_TOKEN` in `server/.env`. Task: Export ONNX int8, push to a Hugging Face model repo; `thresholds.json` into `server/ml-models/`. **Parity test:** 20 clauses, Python vs Transformers.js.
- [x] `P3-14` Status: done with simulated photos (decisions.md 6). 50 sound PDF pages turned into phone-like photos (`ml/src/simulate_photos.py`: tilt, perspective, shadow, blur, JPEG). Median CER on reliable pages: clean scan 0.20, photo 0.35; median confidence 79 vs 67, so real photos mostly go to the Gemini fallback (under 70). Report `ml/reports/04_photo_ocr.md`. Task: Phone photos: ≥ 50 photos of printed filled templates (varied light and angles) with ground-truth text, for character error rate (CER) of `tesseract.js`.

#### 3.4 Measurement

- [x] `P3-15` Status: done (`ml/reports/03_method_comparison.md`). Gold macro-F1: keyword rules 0.512, Model B int8 0.666, Gemini alone 0.767 (`3.5-flash-lite`) and 0.860 (`3.1-flash-lite`) on 356 clauses, with a bias note (gold labels partly from Gemini). Model B about 60 ms per clause in Node. Task: Comparison on the gold set in `ml/reports/`: keyword rules vs AraBERT vs ARBERTv2 vs Gemini-only. Precision, recall, F1 per risk; analysis time.

**Hands over:** `type-classifier.json`, Model B on Hugging Face, `thresholds.json`, tested splitter.
**Checks:** notebook run with nbmake (on a copy); `npm test -- typeClassifier clauseSplitter` in `server/`.
**Done when:** both parity tests pass; comparison table written with real numbers.

---

### Phase 4 — Document analysis pipeline (M3)

**Goal:** a page is uploaded, read, classified and analyzed in the background, with live progress.
**Depends on:** Phase 2 (models, routes), Phase 3 (models, splitter), `P0-08` numbers. **If Model B is not ready or does not fit:** `CLAUSE_MODEL=off`, no contract change.

#### 4.1 Upload and storage

- [x] `P4-01` Status: done; checked live against Cloudinary (signed upload of `court_07.pdf`, `public_id` starts with `docs/<userId>/`, test file deleted). Task: `POST /uploads/sign` (`services/storage.js`): returns a Cloudinary signature for folder `docs/<userId>/`, type `authenticated`, `allowed_formats: jpg,png,pdf`. Limits: max 5 pages per document, 8 MB per image, 10 MB per PDF (Cloudinary free limit).
- [x] `P4-02` Image preparation through Cloudinary transformation URLs (no image library on our server): limit width to 2000 px, grayscale for OCR; a PDF page `n` is delivered as a JPG with `pg_n`.
- [x] `P4-03` `GET /documents/:id/pages/:n`: check ownership (owner or viewer), fetch the page JPG from Cloudinary with a server-side signed URL (`pg_n`, `w_2000`), and send the bytes with `Cache-Control: private, no-store`. The Cloudinary URL never reaches the browser. (Free-plan expiring URLs cannot carry transformations; found in `P0-08`.)
- [x] `P4-04` Explicit consent at upload: «النص بعد إخفاء الأرقام الشخصية بيتبعت لخدمة Google، والصفحة اللي صورتها مش واضحة بتتبعت صورتها كاملة» (changed in Phase 4, decision M-11: the step 2 fallback sends a page image, which cannot be redacted). Without it → 400 `CONSENT_REQUIRED`.
- [x] `P4-05` `POST /documents` with `{ title, files: [publicId...], consent }`: checks every `publicId` is inside the user's folder and exists, checks magic bytes of the first downloaded bytes (`FF D8` JPEG, `89 50 4E 47` PNG, `%PDF`), returns 202 with the document id, and starts `jobs/analyzeDocument.js` through `utils/runInBackground.js` (`waitUntil` on Vercel). One running analysis per user (another → 409 `ANALYSIS_RUNNING`).

#### 4.2 Analysis job (`jobs/analyzeDocument.js` calls `services/analysis/pipeline.js`)

| Step | File | What happens | On failure |
|---|---|---|---|
| 1 Read | `pdfText.js`, `ocr.js` | PDF page whose text layer is sound: `unpdf` text. A page is sound when, after `normalize("NFKC")`, it has at least 30 Arabic letters, under 5% garbled characters (outside Arabic, Latin, digits, punctuation, spaces), and no swapped lam-alef (e.g. «األ»); found in `P0-08` that many official PDFs fail this. Any other page: page image from Cloudinary → `tesseract.js` (Arabic data bundled, worker reused while the instance is warm) → lines with boxes and confidence | retry once |
| 2 Fallback | `gemini.js` | Page with mean confidence < 70%: Gemini reads it. That page has no image highlights | keep Tesseract text with a warning |
| 3 Redact | `redact.js` | Hide national id (14 digits), mobile numbers, account numbers, IBAN, emails before anything is sent | send nothing |
| 4 Type | `typeClassifier.js` | Model A; below 0.6 confidence the user is asked to confirm the type | `other` |
| 5 Split | `clauseSplitter.js` | Clauses `c1, c2...` with line ranges | whole page as one clause |
| 6 Score | `clauseModel.js` | Model B per clause with `thresholds.json` (if `CLAUSE_MODEL=onnx`) | skipped; Gemini decides |
| 7 Explain | `gemini.js` | **One call per document**; type-specific instructions; answer in `Document.language`; document text inside clear delimiters as data only; output per 5.5 | retry once, then `failed` |
| 8 Verify | `verify.js` | Shape check of 5.5; every `clauseId` exists; quoted text exists in the document. **Model B and Gemini disagree on risk → `uncertain`** | clause `uncertain` |
| 9 Deadlines | `deadlines.js` | Parse dates; relative deadlines without a start date get `needsConfirmation` | saved without a date |
| 10 Save | `pipeline.js` | Clauses, deadlines, `processingMs`; status `done`; notification | `failed` with a code |

- [x] `P4-06` … `P4-15` Status: done. Files: `readPages.js` (steps 1–2), `redact.js`, `typeClassifier.js`, `clauseSplitter.js` (per page, ids `c1`… across the document), `clauseModel.js` (off until `P3-13`), `gemini.js` (default model `gemini-3.5-flash`: `gemini-2.5-flash` is closed to new keys), `verify.js`, `deadlines.js`, `saveResults.js` (step 10), `pipeline.js`. Unit and integration tests mock Gemini, Cloudinary, Ably and Tesseract. Task: Implement steps 1–10 in order; each file has unit tests (Gemini, Cloudinary, Ably and Tesseract mocked in tests).
- [x] `P4-16` After each page and stage: save `stage` and `percent` on the document and publish `analysis:progress` (UI text like «بقرا صفحة 2 من 3»).
- [x] `P4-17` Time guard: the job checks elapsed time; if it passes 240 s it stops cleanly with `failed` / `TIMEOUT` (the user can retry). External calls retry with a short growing delay on 429/503.
- [x] `P4-18` «اسأل عن ورقتك»: question + redacted text to Gemini; the answer (in the user's language) must cite a clause id that exists, otherwise «مش لاقي إجابة في ورقتك».
- [x] `P4-19` Status: done; 6 documents (photos and PDFs, 1/3/5 pages) reached `done` on Preview. 3-page photos 25 s, slowest (5 photos) 82 s, cold health 2.6 s vs warm 0.33 s; no fallback needed. Table in `docs/decisions.md` section 5. Task: **Measure on a preview deploy:** 1, 3 and 5-page documents (photos and PDFs): total time, time per stage, cold vs warm. Record in `docs/decisions.md`. **If a 3-page photo document takes more than 90 s,** apply in this order: Gemini OCR for photos, then `CLAUSE_MODEL=off`, then max 3 pages; tell the user before each change.

**Highlight method (keep simple):** OCR builds the text line by line and stores each line's box. The splitter returns line ranges, so a clause's highlight is the union of its lines' boxes on that page. No word-level matching.

**Hands over:** to Phase 6 — the final analyzed document shape and progress events; to Phase 7 — `Deadline` records.
**Checks:** unit tests; an integration test of `POST /documents` with mocked services; real analysis of 5 gold documents on a preview deploy.
**Done when:** 5 documents reach `done`, live progress shows, times meet section 2.4 and are written down.

---

### Phase 5 — Frontend foundation (M3)

**Goal:** a clean React base in Arabic (RTL) and English (LTR), light and dark themes, with login and route guards.
**Depends on:** Phase 2 (auth contract), `P1-08`, `P1-09`.

- [x] `P5-01` Status: done. `public/boot.js` sets `lang`, `dir`, `data-theme`, contrast and font size from `localStorage` before the first paint (a small classic script, so a later CSP needs no inline hash). Task: `client/` with Vite; `index.html` with `lang`, `dir` and `data-theme` set before first paint (no flash), viewport meta; dev proxy for `/api` to the local server.
- [x] `P5-02` Status: done. Fonts are the Arabic and Latin `woff2` subsets from Google Fonts (OFL) in `client/public/fonts/`; Reem Kufi is one variable file for 500–700. Task: Styles from `docs/design.md`: variables for the light theme and `[data-theme="dark"]`, default from `prefers-color-scheme`; self-hosted fonts with `font-display: swap`; `box-sizing` reset; `img { max-width: 100%; height: auto }`; mobile-first with breakpoints 768 and 1440; logical properties (`margin-inline-start`) so RTL and LTR both work with no extra CSS.
- [x] `P5-03` Status: done. Only the code `UNAUTHENTICATED` clears the user (a wrong password at login is also 401 but must not). No connection becomes the client code `NETWORK`; a 5xx without JSON becomes `SERVER_ERROR`. Task: `api/client.js`: one `fetch` helper — same-origin cookies, JSON headers, checks `response.ok`, throws an error carrying the server `code`; on 401 clears the user and goes to login.
- [x] `P5-04` Status: done. A `signedIn` flag in `localStorage` (not a secret; the cookie stays `httpOnly`) means a first-time guest does not call `GET /auth/me`, so the console shows no 401. Task: `AuthContext`: current user from `GET /auth/me` on load; `login`, `logout`, `register`.
- [x] `P5-05` Status: done; tests mock `@ably/pubsub-device`. Pages use `useRealtime().userChannel`. Task: `RealtimeContext`: after login, connect to Ably with `authUrl: "/api/v1/realtime/token"`, subscribe to `user:<id>`; close on logout. Pages subscribe to review channels when open.
- [x] `P5-06` Status: done. After login the account's language wins; a change while logged in is saved with `PATCH /auth/me`. The settings page with font size and contrast controls is `P6-10`. Task: `SettingsContext`: language (`ar`/`en`), theme (light/dark/system), font size (3 levels), high contrast; saved in `localStorage`; language also saved to the profile with `PATCH /auth/me`. Changing language updates `<html lang dir>`.
- [x] `P5-07` Status: done. Paths now: `/`, `/login`, `/register`, `/documents` (a first «مستنداتي» list with the four states and pagination; `P6-07` adds filters and links). Task: Routes and `ProtectedRoute` by role. **Real protection is on the server; this is for UX only.**
- [x] `P5-08` Status: done. A field shows its message once it was left or the form was sent, then updates while typing. Task: Login and register with live validation while typing (`utils/validators.js`, lecture 6 idea), `label` for each field, errors linked with `aria-describedby`.
- [x] `P5-09` Status: done: `Button`, `Field`, `Icon`, `Spinner`, `Skeleton`, `EmptyState`, `ErrorState`, `Pagination`, and `document/RiskBadge`. `Modal` and the toast come with their first use in Phase 6 (delete confirmation, saved messages). Task: Shared `ui/` components per `design.md`, including loading, empty and error states and `Pagination`.
- [x] `P5-10` Status: done (`ErrorState` with «حاول تاني», also when `GET /auth/me` fails on load). Task: Error screen for network failures and 5xx with a retry button.
- [x] `P5-11` Status: done. Task: `i18n/`: `ar.json`, `en.json`, and `index.js` with `t(key, params)` (about 20 lines, no library). Dates and numbers with `Intl.DateTimeFormat` / `Intl.NumberFormat` in the current language. Unit test: both files have exactly the same keys.

**Hands over:** base, shared components, contexts, translations.
**Checks:** client check command.
**Done when:** login, logout and session restore on reload work against a preview deploy, in both languages and both themes; zero console errors.
**Status:** done on https://iqra-li-git-feat-phase-5-frontend-huawei2.vercel.app with a temporary account (deleted afterwards): register, wrong password message, login, reload restores the session, logout, Arabic/light and English/dark; the language is saved on the account; `/realtime/token` 200 and Ably connected; no console errors. Note for `P8-08`: the Vercel toolbar reported INP 263–418 ms on the email field during automated typing.

---

### Phase 6 — User, reviewer and admin screens (M3)

**Goal:** the whole idea visible and wired to the real API, in both languages.
**Depends on:** Phase 4 (analyzed document shape) and Phase 5.

#### 6.1 User

- [x] `P6-01` Status: done. `pages/user/Upload.jsx`; the browser checks type, size, page count and "one PDF alone" first (`utils/uploadRules.js`, same limits as the server). After `202` the person goes to the document page, which shows the progress (`components/document/AnalysisProgress.jsx`); a check every 15 s covers a missed Ably event. Task: Upload: camera images or PDF, preview, consent, upload to Cloudinary with per-file status, then live analysis progress with an `aria-live` region.
- [x] `P6-02` Status: done. `pages/user/DocumentView.jsx` + `components/document/PageViewer.jsx`; a clause box is the union of its lines' boxes (`utils/clauses.js`). Cards sit beside the page from 1024 px (at 768 px the cards column would be under 300 px), stacked below that. Task: Document view: page image with colored boxes over clauses (5.6 colors, always with icon and word); clause cards beside it on desktop, below on mobile; clicking a box opens its card and vice versa. Pages without boxes show text view.
- [x] `P6-03` Status: done. `components/document/ClauseCard.jsx`; headings follow the glossary in `copy-guide.md` 5.1 («ليه ده مهم» / "Why it matters"). Task: Clause card: original text, «يعني إيه», «ليه خطير», «تعمل إيه» (English labels from `en.json`). `uncertain` → grey «غير مؤكد».
- [x] `P6-04` Status: done. `components/document/ListenButton.jsx` in the summary and in each open card; it waits up to 1 s for the voice list, then says `speech.noVoice` if no voice matches the paper's language (checked locally with an `ar-EG` voice). Task: «اسمع» button with Web Speech API in the document language; clear message if no matching voice exists.
- [x] `P6-05` Status: done. `components/document/AskQuestion.jsx`; «ورّيني البند n» opens the clause's card, a clause without a card is quoted. Found while testing: a viewer of a share could ask; `questions.controller.js` now allows only the owner (FR-30), with a test. Task: «اسأل عن ورقتك» with a link to the clause the answer is based on.
- [x] `P6-06` Status: done. The server routes in 5.2 did not exist yet and were added: `routes/deadlines.routes.js`, `utils/ics.js` (all-day event). Pages: «مواعيدي» (`pages/user/Deadlines.jsx`: to confirm first, then upcoming) and the paper's own list with an add form (`components/deadlines/`). Task: Deadlines: upcoming list, edit, confirm relative deadlines, «أضف لتقويمي» downloads `.ics`.
- [x] `P6-07` Status: done. `components/document/DocumentFilters.jsx`; every change goes to the URL query and back to page 1; no match offers «امسح الفلاتر». Task: «مستنداتي»: server pagination, multi-filters (type, status, highest severity, date) kept in the URL query.
- [x] `P6-08` Status: done. Server: `routes/shares.routes.js` and `POST/GET /documents/:id/shares` (the viewer gets a `document_shared` notification). Client: `SharePanel.jsx` in the paper and `pages/user/SharedWithMe.jsx`; a viewer sees «الورقة دي متشاركة معاك للقراءة بس.» and no owner tools. Task: Share by email (read-only) and «مشارَك معي».
- [x] `P6-09` Status: done for the user side. Server: create, list, read and the chat messages (`routes/reviews.routes.js`); the reviewer's queue, claim and finish are `P6-11`/`P6-13`. Client: `ReviewPanel.jsx`, «طلبات المراجعة» and `components/review/ReviewChat.jsx` (asks Ably for a fresh token, then subscribes to `review:<id>`). Live delivery between two people is checked in group 4, when a reviewer can claim. Task: Request a review, follow its status, live chat with the reviewer.
- [x] `P6-10` Status: done. `pages/user/Settings.jsx`; deleting asks for the password and a browser confirmation, then logs out (checked locally: the paper, its share and its files went with the account). Also from this group: below 1024 px the header links sit behind «القائمة» (seven links overflowed at 375 and 768 px); confirmations use `window.confirm` and `role="status"` lines instead of the `Modal` and toast `P5-09` planned. Task: Settings: language, theme, retention (30/90/365 days), font size, contrast, delete account.

#### 6.2 Reviewer

- [x] `P6-11` Status: done (checked on Preview at `7abf927`: the queue shows type, pages and date only; claiming opens the editor). Server: `GET /review-requests` takes `view=queue|mine`, `status`, `type`, `from`, `to` for reviewers; queue items have no title and no owner. `PATCH /review-requests/:id` `{ status: "claimed" }` updates only while the request is still open, so a second claim is 409 `INVALID_STATE`. Client: `pages/reviewer/Queue.jsx` («طلبات مستنية» / «طلباتي», filters in the URL). Reviewers land on `/reviewer` after login (`utils/homePath.js`); «مستنداتي» is for the user role only. The demo reviewer on staging also got the `bank` specialty for the Preview test. Task: Queue: requests matching the reviewer's specialties, pagination and filters (type, status, date). No content before claiming.
- [x] `P6-12` Status: done (on Preview: one clause corrected, one missed clause added). Found on Preview: the three text fields sat beside their labels; they now use the `field` column layout. `PATCH /clauses/:id` and `POST /documents/:id/clauses` (`controllers/clauses.controller.js`), only for the reviewer holding a claimed request; each save sets `editedBy`/`editedAt` and recomputes the paper's `highestSeverity`. Client: `pages/reviewer/ReviewEditor.jsx` + `components/review/ClauseEditor.jsx` (one form per clause, plus one for a missed clause). Task: Review editor: change severity, categories and explanation per clause; add a missed clause; every edit counts as a correction.
- [x] `P6-13` Status: done (on Preview, two browsers: messages arrive live both ways without a reload; finishing shows «البنود المصححة: 2»). Found on Preview: the owner's request page kept «مستني مراجع» after a claim until reloaded; `pages/user/ReviewView.jsx` now listens for `notification:new` that links to it and reads the request again (client test added). `{ status: "done" }` counts the corrected clauses into `correctedCount` and notifies the owner (`review_done`); claiming notifies too (`review_claimed`). Finishing asks with `window.confirm`, like `P6-10`. Task: Live chat with the user (REST send + Ably receive); finishing the review sends a notification.

#### 6.3 Admin

- [x] `P6-14` Dashboard (Recharts, loaded with `React.lazy`): documents by type, risk distribution, **corrected-clause ratio as the AI accuracy metric**, average processing time; date-range filter. *(Done: checked locally; Recharts is only in the lazy `Dashboard` chunk; pushed at `f8fb1b6`; the user accepted it without a Preview test.)*
- [x] `P6-15` Users and reviewers table: pagination, filters, search; change role, specialties, active flag. *(Done: checked locally; pushed at `f8fb1b6`; accepted by the user without a Preview test.)*
- [x] `P6-16` Manage document types and risk categories (Arabic and English names). *(Done: checked locally; pushed at `f8fb1b6`; accepted by the user without a Preview test.)*

#### 6.4 Public

- [ ] `P6-17` Home and privacy pages per `design.md` and `copy-guide.md`: what the service does, how it works in three steps, a real analyzed sample page from the seed, privacy and limits statement; both languages. *(Built and checked locally: the sample is the seed's rental paper in Arabic and its loan paper in English, copied to `client/src/data/sample-pages.json`; pushed at `9248561`, waits for your approval.)*

**Hands over:** complete UI for testing and review.
**Checks:** client check command; manual run of the three role journeys on a preview deploy at 375, 768 and 1440 px, in both languages and both themes.
**Done when:** every `FR` in `srs.md` has a working screen; every screen has the four states; no hard-coded UI text.

---

### Phase 7 — Scheduled jobs, notifications, email (M3)

**Goal:** the platform follows deadlines and cleans data by itself.
**Depends on:** Phase 4 (deadlines), Phase 2 (notifications model).

- [ ] `P7-01` `routes/cron.routes.js` protected by `requireCronSecret` (Vercel sends `Authorization: Bearer <CRON_SECRET>`); two daily crons in `vercel.json` (the Hobby limit is two, once a day).
- [ ] `P7-02` `GET /cron/reminders` early morning Cairo time: deadlines 7 days and 1 day ahead → email + notification; flags prevent duplicates.
- [ ] `P7-03` `GET /cron/purge` daily: delete expired documents with clauses, deadlines, shares, reviews, messages and Cloudinary images; mark documents stuck in `processing` for over 1 hour as `failed` (the user sees «حاول تاني»).
- [ ] `P7-04` `services/notifier.js`: save a notification and publish it to the user's channel; used by every part.
- [ ] `P7-05` `services/mailer.js`: simple email template in the user's language; in development it logs instead of sending.

**Checks:** tests with a fake clock: a deadline 7 days ahead sends exactly once; an expired document is deleted with all dependents; a cron route without the secret returns 401.
**Done when:** the tests pass; a real email arrives from the preview deploy.

---

### Phase 8 — Security, tests, accessibility, design review (M4)

**Goal:** production quality, reviewed against checklists.
**Depends on:** Phases 2–7.

#### 8.1 Security review (OWASP Top 10)

| Item | Check |
|---|---|
| Access control | every route has role and ownership tests; admin cannot reach document content; Ably tokens only allow the user's own channels |
| Cryptography | bcrypt hashes, HTTPS, `Secure` + `httpOnly` + `SameSite=Strict` cookie |
| Injection | `sanitizeFilter`, validators on every input, no query built from raw strings |
| XSS | React renders text as text; no `dangerouslySetInnerHTML`; CSP from helmet |
| Insecure design | document text is data, never instructions, for Gemini; every model output verified |
| Misconfiguration | helmet; CORS for one origin; no error details in production; cron routes need `CRON_SECRET` |
| Vulnerable components | `npm audit` with no high findings |
| Auth failures | login rate limit; session regenerated on login; destroyed on logout |
| Data integrity | signed Cloudinary uploads limited to the user's folder; magic-byte check |
| Logging | errors logged without document text or personal numbers |
| SSRF | the server never fetches a user-supplied URL (only our own Cloudinary ids) |
| Database access | Atlas allows all IPs (Vercel IPs change), so the DB user has a long random password and access to its own database only |

- [ ] `P8-01` Apply the checklist, fix gaps, record results in `docs/security.md`.
- [ ] `P8-02` `gitleaks` over the full history.

#### 8.2 Tests (target ≥ 35; required 15)

- [ ] `P8-03` Server tests: analysis (mocked), reviews, chat permissions, realtime token channels, shares, stats, cron routes.
- [ ] `P8-04` Client tests: login form validation, `ProtectedRoute` by role, clause card, the four states, pagination and filters, language switch (direction changes), translation key parity.
- [ ] `P8-05` Three Playwright flows on seeded analyzed documents: user opens a document and sees highlights and cards; reviewer edits a clause; admin sees the dashboard. One flow also runs in English.

#### 8.3 Accessibility, responsiveness, design, speed

- [ ] `P8-06` WCAG 2.1 AA in both languages and both themes: contrast, keyboard-only navigation, visible focus, screen reader on two pages.
- [ ] `P8-07` Every page at 375, 768, 1440 px; zero console errors.
- [ ] `P8-08` Design and speed review: compare every page with `docs/design.md` (including the "avoid" list); screenshots of both themes and languages in `docs/design/`; Lighthouse mobile and API timings against section 2.4.

**Checks:** all check commands, `npm audit`, `gitleaks`, Lighthouse.
**Done when:** checklists covered; all tests pass; section 2.4 targets met or the gap discussed with the user.

---

### Phase R — UI redesign (added with the user, 2026-12-12)

**Goal:** a professional, animated interface with its own identity, so the product does not look like plain text on a dark page or like a generated template.
**Depends on:** Phase 6. Replaces phases 7 and 8, which the user dropped (D-19).
**Direction (chosen by the user): A, "stamp paper".** The look comes from Egyptian official paper: a light background with a fine guilloche line pattern drawn in SVG, like certificates and revenue stamps; dark ink blue as the identity color; stamp red only for the stamp and for high risk. Signature motion: a stamp lands when an analysis finishes, and a pen marks the clauses one after another.
**Rules that stay:** plain CSS (`@keyframes`, `transition`, `IntersectionObserver`, View Transitions), no new library, SVG drawn in JSX, every text through `t()`, no `dangerouslySetInnerHTML`, `prefers-reduced-motion` stops all motion, WCAG 2.1 AA contrast, mobile speed kept.

- [x] `R-00` Remove the auto-delete promise (home, privacy page, settings retention choice, document retention line), because `P7-03` will not be built. *(Done; a «امسح الورقة» panel was added to the document view, since the privacy page promises it.)*
- [ ] `R-01` Foundation: new light and dark palette, type scale, guilloche pattern, radius and depth rules, motion tokens; rewrite `docs/design.md`. *(Done: `variables.css`, `guilloche.css`, contrast measured in design.md 2.3.)*
- [x] `R-02` Motion system: `styles/motion.css`, a small `useInView` hook, page transitions with the View Transitions API, reduced-motion rules. *(Built with a CSS entrance keyed by the path instead of View Transitions; approved by the user 2026-12-12.)*
- [x] `R-03` App shell: header, desktop sidebar, mobile bottom bar, footer, page header. *(Built as an ink-blue letterhead header (one row on phones), sheets with a guilloche strip, and a guilloche footer; no sidebar or bottom bar. Approved by the user 2026-12-12.)*
- [x] `R-04` Public pages: home (the sample paper gets marked live, then stamped; illustrated steps), privacy, login and register.
- [x] `R-05` User screens: my documents, upload (scan line), document view (marks drawn in, card links), deadlines, shared, reviews, settings.
- [x] `R-06` Reviewer and admin screens: queue, clause editor, dashboard (numbers count up, charts draw in), accounts, paper and risk types. *(Done; the dashboard was checked by its tests only, not by eye.)*
- [x] `R-07` States: paper-like loading skeletons, illustrated empty states, error states.
- [ ] `R-08` Check (takes over `P8-06` and `P8-07`): every page at 375, 768, 1440 px in both languages and both themes, with motion on and reduced; AA contrast; zero console errors; Lighthouse mobile; all tests; Preview test; screenshots in `docs/design/`. *(Local part done 2026-12-12: 71 client tests, lint, format, build; no overflow on 9 pages at 375 / 768 / 1440 in ar light and en dark; console clean except the known local `/realtime/token` 500; contrast AA; 15 screenshots. Left: Lighthouse, Preview, an eye check of the admin dashboard.)*

**Checks:** client check command after each step; screenshots at the three sizes shown to the user after each step.
**Done when:** every screen follows the new `docs/design.md`; `R-08` passes; the user approves the look.

---

### Phase 9 — Production deploy, CI/CD, report, defense (M4, 60 marks)

**Goal:** a stable production release with an automated pipeline, and a team ready for individual defense.
**Depends on:** Phase R (phases 7 and 8 were dropped, D-19).

- [ ] `P9-01` Vercel Production environment with the Atlas `prod` database (env vars set by the user); migrations and seed.
- [ ] `P9-02` `deploy.yml` (Preview deploys come from Vercel's Git integration since `P2-22`, D-17): on a PR → checks; on push to `main` → checks, `migrate-mongo up` on prod, `vercel build --prod` + `vercel deploy --prebuilt --prod`, then `curl` `/api/health` must return 200 or the job fails. Failed production deploys are rolled back with `vercel rollback` (documented in README).
- [ ] `P9-03` `health.yml`: every 30 minutes, `GET /api/health` on production; a failure marks the run red and GitHub emails the team (the spec's "active health checks").
- [ ] `P9-04` `README.md`: live URL, architecture diagram, demo accounts for the 3 roles, local run steps, pipeline description, docs links; screenshots in both languages.
- [ ] `P9-05` Final PDF report: problem, architecture, ERD, decisions and reasons (with `P0-08` and `P4-19` numbers), both models with the comparison table, security, tests, design, limits.
- [ ] `P9-06` Written 20-minute demo script: from photographing a page to reviewer correction and the admin dashboard, switching language once.
- [ ] `P9-07` Defense prep: each member explains their files line by line; a question bank from the lectures (section 9) with answers.
- [ ] `P9-08` Live-change drill: each member makes a small change requested by a teammate in under 10 minutes (add a field, change a status code, adjust a style, add a translation).

**Done when:** the URL works over HTTPS; checks, deploy and health checks run automatically; README complete; report ready.

---

## 7. Integration map

| Produced | Phase | Used by | Risk if changed |
|---|---|---|---|
| Section 5 contracts | 1 | all | high: breaks UI and tests |
| `P0-08` hosting numbers | 0 | 2, 4, 9 | high: decide fallbacks early |
| `design.md`, `copy-guide.md` | 1 | 5, 6, 8 | medium |
| Mongoose models | 2 | 4, 6, 7 | high |
| Session auth contract | 2 | 5, realtime token | high |
| `vercel.json` (rewrites, crons, region) | 2 | 7, 9 | high |
| JS clause splitter | 3 | 3 (export), 4 (runtime) | high: training/runtime mismatch |
| `type-classifier.json` | 3 | 4 | medium: parity test catches it |
| Model B + `thresholds.json` | 3 | 4 | medium: `CLAUSE_MODEL=off` switch |
| 12 risk codes | 1 | 2, 3, 4, 6 | high |
| Real-time events and channels | 1 | 4, 6, 7 | medium |
| Error codes | 2 | 5 (translations) | medium: unknown code shows a generic message |
| Translation keys | 5 | 6, 8 | low: parity test catches it |
| Analyzed document shape | 4 | 6 | high |
| Seeded analyzed documents | 2 | 6, 8 (e2e), 9 (demo) | medium |
| `Deadline` | 4 | 6, 7 | medium |

**Rule:** each phase starts by checking its "Depends on" items exist and pass. If something is missing, stop and finish it first.

---

## 8. Spec requirement traceability

| Spec requirement | Where |
|---|---|
| Modern framework, reusable components, client routing, protected routes | `P5-01` `P5-07` `P5-09` |
| Responsive 375/768/1440, WCAG 2.1 AA | `P5-02` `P8-06` `P8-07` |
| Analytics dashboard with charts, server pagination, multi-filters, real-time validation | `P6-14` `P6-07` `P6-11` `P6-15` `P5-08` |
| REST, proper status codes, `/api/v1`, central error handling | 5.2, `P2-06` |
| Salted hashing (bcrypt) and secure HTTP-only session cookies | `P2-11` `P2-12` `P2-13` |
| 3 roles enforced by backend middleware | `P2-14`, `P1-04` |
| ≥ 3 advanced workflows | 5: real-time WebSockets (Ably), background jobs and scheduled emails (`waitUntil`, Vercel Cron), cloud uploads (Cloudinary), third-party API (Gemini), email (Brevo) |
| 6–8 entities, one-to-many and many-to-many | 10 entities, `P1-02` |
| Schema validation, migrations, seed scripts, indexes | `P2-07` `P2-08` `P2-09` |
| Foreign-key integrity | `P2-10` |
| OWASP, injection, XSS, strict CORS, env secrets, rate limiting | `P2-03` `P2-15` 8.1 |
| ≥ 15 automated tests (API + frontend) | `P2-20` `P8-03`–`P8-05` (target 35) |
| Git hygiene: branches, PRs, balanced contributions | 2.6, section 11 |
| Cloud hosting (Vercel) + managed DB (MongoDB Atlas) + HTTPS | `P2-21` `P2-22` `P9-01` |
| Automated CI/CD on push to main | `P2-23` `P9-02` |
| `/api/health` and active health checks | `P2-05` `P9-03` |
| Zero cold-start crashes | `P0-08` `P2-04` `P8-08` |
| README: live URLs, architecture diagram, credentials for 3 roles | `P9-04` |
| M1: SRS, ERD, OpenAPI, wireframes | Phase 1 |
| M2: repo, migrations and seeders, RBAC auth, core routes, staging deploy | Phase 2 |
| M3: full UI on live API, advanced workflows (WebSockets, file storage, dashboards), preliminary deploy | Phases 4–7 |
| M4: hardened deploy, tests, report, demo + individual defense | Phases 8–9 |

Idea features (`IDEA.md`) → tasks: highlights on the image `P6-02`; clause cards `P6-03`; 12 risks 5.6; listen + big font + contrast `P6-04` `P5-06`; ask your document `P4-18` `P6-05`; add to calendar `P6-06`; reminders 7d/1d `P7-02`; auto-delete 30/90/365 `P6-10` `P7-03`; PII redaction step 3; prompt-injection safety steps 7–8; `uncertain` step 8; correction ratio `P6-14`; read-only sharing `P6-08`; reviewer chat `P6-13`; admin cannot read content `P1-04`; Arabic and English `P5-11` `P1-09`; human design `P1-08` `P8-08`.

---

## 9. Lecture-to-code map (defense)

| Lecture | Where in the project | Expected question |
|---|---|---|
| 1 Request/response, DNS | `api/client.js`, DevTools Network | What happens from typing the URL to seeing the page? |
| 2 Semantic HTML, alt | all `pages/` | Why `main` and not `div`? Why `lang` and `dir` on `html`? |
| 3 Forms, label, name | Login, Register, UploadForm | `id` vs `name`? Why `multipart/form-data` for Cloudinary? |
| 4 CSS specificity, Flexbox, Grid, media queries | `styles/`, component CSS | `#id` vs `.class` — who wins? How do the dark theme variables work? |
| 5 JS, events, preventDefault | `validators.js`, forms, `i18n/index.js` | `==` vs `===`? How does `t()` find a key? |
| 6 HTTP, JSON, fetch | `api/client.js` | Why does fetch not reject on 404? |
| 7 Node, Express, modules | `app.js`, `server.js`, `api/index.js`, `routes/` | Order of `app.js`? Why no `listen()` on Vercel? |
| 8 REST, middleware, errors | `middleware/`, `validators/`, `controllers/` | What if `next()` is missing? Why 202 for upload? |
| 9 MongoDB, Mongoose | `models/`, `config/db.js`, `migrations/` | Embed or reference? Duplicate email? Why cache the connection? |

`P9-07`: a written question bank; every member answers every question aloud at least once.

---

## 10. Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Vercel function limit 300 s | long analysis cut off | max 5 pages, one Gemini call per document, time guard `P4-17`, measured in `P0-08` and `P4-19` |
| Vercel request body about 4.5 MB | large photos fail | direct signed upload to Cloudinary `P4-01` |
| Hobby cron: 2 jobs, once a day | no frequent jobs | only two daily jobs needed; stuck analyses handled by purge + retry button |
| `tesseract.js` slower than native | slow analysis | bundled language data, warm worker reuse, measured early; fallback to Gemini OCR |
| Model B too big or slow for a function | cannot run in production | `CLAUSE_MODEL=off`; results shown in the report and comparison |
| Cold start | slow first request | small function, cached DB connection, region near Atlas; measured |
| Atlas open to all IPs | database exposure | strong random password, least-privilege DB user, no URI in code |
| Gemini free tier may use data to improve Google products | privacy | mandatory redaction, explicit consent, fake data only in demos |
| Gemini free rate limits | failures under load | one call per document, retries with delay, per-user upload limit |
| Ably free limits (6M messages/month, 500 monthly users) | real time stops | far above our usage; progress also saved on the document, so a reload still works |
| Phone photo OCR quality | wrong clauses | Gemini fallback, «غير مؤكد», human reviewer |
| Class imbalance | weak employment/rental model | filled templates `P3-01`, class weights |
| Model B over GitHub's 100 MB limit | push fails | model on Hugging Face |
| Atlas M0 storage 512 MB | database full | images only in Cloudinary; retention purge |
| Design looks generic | weaker impression | `design.md` avoid-list, review in `P8-08` |
| No voice for the language in some browsers | «اسمع» fails | clear message; text stays readable in large font |
| Members not understanding others' code | lost defense marks | cross-member PR review, `P9-07`, `P9-08` |

---

## 11. Team split

Written for 4 members; with fewer, merge neighboring roles.

| Member | Main ownership | Reviews PRs of |
|---|---|---|
| 1 | Server: structure, auth, roles, admin, stats, rate limit, security | 2 |
| 2 | Analysis pipeline, both models, training, cron jobs | 1 |
| 3 | User UI: design system, AR/EN, upload, document view, deadlines, sharing, accessibility | 4 |
| 4 | Reviewer and admin UI, charts, real time, GitHub Actions, Vercel, e2e tests | 3 |

- Everyone: labeling `P3-06`, photos `P3-14`, defense prep.
- Balance rule: every member opens at least one PR per week (Git history can move individual grades by up to 20%).
