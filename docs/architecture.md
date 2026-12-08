# Architecture — «اقرأ لي»

Milestone M1, task `P1-06`. Reasons for each choice: `docs/decisions.md`. Contracts: `PLAN.en.md` section 5.

## Contents

1. System diagram
2. Parts and responsibilities
3. Request path through Express
4. Analysis pipeline
5. Real time
6. Daily jobs
7. Deploy pipeline
8. Where data lives

---

## 1. System diagram

```mermaid
flowchart LR
    subgraph Browser["Browser (phone or desktop)"]
        SPA["React app<br/>Arabic RTL / English LTR"]
    end

    subgraph Vercel["Vercel project, region fra1"]
        CDN["CDN<br/>static React build"]
        FN["One serverless function<br/>Express 5 app (api/index.js)"]
        CRON["Vercel Cron<br/>2 daily jobs"]
    end

    ATLAS[("MongoDB Atlas M0<br/>Frankfurt<br/>data + sessions")]
    CLD["Cloudinary<br/>private files,<br/>page images"]
    ABLY["Ably<br/>WebSocket channels"]
    GEM["Google Gemini<br/>explanation, OCR fallback"]
    HF["Hugging Face<br/>Model B files"]
    BREVO["Brevo SMTP<br/>reminder emails"]
    GH["GitHub Actions<br/>CI, deploy, health check"]

    SPA -- "HTML, JS, CSS" --> CDN
    SPA -- "fetch /api/v1 (same origin, session cookie)" --> FN
    SPA -- "direct signed upload" --> CLD
    SPA -- "subscribe only" --> ABLY
    CRON -- "GET /api/v1/cron/* with CRON_SECRET" --> FN
    FN --> ATLAS
    FN -- "sign uploads, fetch page images" --> CLD
    FN -- "publish events, sign tokens" --> ABLY
    FN -- "redacted text only" --> GEM
    FN -- "model download on cold start" --> HF
    FN --> BREVO
    GH -- "deploy, then GET /api/health" --> Vercel
```

**Same origin:** the React build and the API share one domain, so there is no CORS between them and the `SameSite=Strict` session cookie works.

---

## 2. Parts and responsibilities

| Part | Runs where | Does | Does not |
|---|---|---|---|
| React app | Browser | Screens, translations, settings, live updates, direct upload | Enforce security (route guards are for convenience) |
| Express app | One Vercel function (`fra1`), `maxDuration` 300 s | Auth, roles, ownership, validation, database, analysis, signing, publishing | Hold sockets or run forever; it answers, then may finish background work with `waitUntil` |
| MongoDB Atlas | Frankfurt | Business data, sessions, rate-limit counters | Store images |
| Cloudinary | Cloud | Store uploads privately (`authenticated`), make page JPGs (resize, grayscale, PDF page) | Give the browser a usable URL (pages come through our API) |
| Ably | Cloud | Deliver server events to subscribed browsers | Accept messages from browsers (tokens are subscribe-only) |
| Gemini | Cloud | One explanation call per document; OCR for low-confidence pages; answers to questions | See personal numbers (redacted before) |
| Vercel Cron | Vercel | Call two protected routes once a day | — |
| GitHub Actions | GitHub | Lint, test, scan, deploy, health check every 30 minutes | — |

---

## 3. Request path through Express

Order in `server/src/app.js` (lecture 7–8 order, `P2-03`):

```mermaid
flowchart TB
    REQ["Request /api/..."] --> TP["trust proxy"]
    TP --> HEL["helmet (security headers, CSP)"]
    HEL --> COR["cors (APP_URL only)"]
    COR --> JSON["express.json (1 MB)"]
    JSON --> DB["connectDb (await cached connection)"]
    DB --> SES["express-session + connect-mongo"]
    SES --> RL["general rate limit (MongoDB counter)"]
    RL --> RT{"route"}
    RT -->|"/api/health, /api/docs"| SYS["system routes"]
    RT -->|"/api/v1/..."| R["router → requireAuth → requireRole → validator → controller"]
    R --> M["model or service"]
    RT -->|"no match"| NF["notFound → 404 NOT_FOUND"]
    M -. "thrown error / rejected promise" .-> EH["errorHandler → { error, code, details }"]
    R -. "ApiError" .-> EH
```

- Express 5 passes rejected promises from async handlers to `errorHandler` automatically.
- On Vercel there is no `listen()`: `api/index.js` exports the app. Locally `server.js` connects to the database, then listens.

---

## 4. Analysis pipeline

### 4.1 Flow

```mermaid
sequenceDiagram
    autonumber
    participant B as Browser
    participant A as Express (Vercel)
    participant C as Cloudinary
    participant D as MongoDB
    participant G as Gemini
    participant R as Ably

    B->>A: POST /uploads/sign
    A-->>B: signature for folder docs/<userId>/
    B->>C: upload files (multipart/form-data)
    C-->>B: publicIds
    B->>A: POST /documents { title, files, consent }
    A->>C: check files exist, read first bytes
    A->>D: save Document (queued)
    A-->>B: 202 { _id, status: queued }
    Note over A: waitUntil(analyzeDocument)
    loop each page
        A->>C: page JPG (signed URL, server-side)
        A->>A: text layer or tesseract.js OCR
        A->>D: save stage, percent
        A->>R: analysis:progress
        R-->>B: «بقرا صفحة 2 من 3»
    end
    A->>A: redact, Model A type, split clauses, Model B scores
    A->>G: one call: redacted text as data + type hints + language
    G-->>A: JSON (summary, obligations, deadlines, clauses)
    A->>A: verify (shape, clause ids, quoted text, disagreement → uncertain)
    A->>D: save clauses, deadlines, status done
    A->>R: analysis:done + notification:new
    R-->>B: open the result
```

### 4.2 Steps

Detail per step, file and failure rule: `PLAN.en.md` 4.2.

```mermaid
flowchart LR
    S1["1 Read<br/>unpdf or tesseract.js"] --> S2{"confidence<br/>≥ 70%?"}
    S2 -- "no" --> S2b["2 Gemini reads<br/>the page"]
    S2 -- "yes" --> S3
    S2b --> S3["3 Redact<br/>ids, phones,<br/>accounts, emails"]
    S3 --> S4["4 Model A<br/>document type"]
    S4 --> S5["5 Split<br/>clauses c1..cn<br/>with line ranges"]
    S5 --> S6["6 Model B<br/>risk scores<br/>(if on)"]
    S6 --> S7["7 Gemini<br/>one call per<br/>document"]
    S7 --> S8["8 Verify<br/>shape, ids, quotes,<br/>disagreement"]
    S8 --> S9["9 Deadlines<br/>dates or<br/>needsConfirmation"]
    S9 --> S10["10 Save<br/>status done,<br/>notify"]
```

| Stage (`Document.stage`) | Pipeline steps | Typical `percent` |
|---|---|---|
| `ocr` | 1–2 | 0–50 (split by page) |
| `classify` | 3–4 | 55 |
| `split` | 5 | 60 |
| `score` | 6 | 65 |
| `explain` | 7 | 70–85 |
| `verify` | 8–9 | 90 |
| `save` | 10 | 100 |

### 4.3 Safety rules inside the pipeline

- Text sent to Gemini is redacted and wrapped in clear delimiters as data; the instructions say to ignore any instructions inside it.
- Every Gemini answer is checked against the fixed schema (`PLAN.en.md` 5.5); unknown clause ids are dropped; quoted text must exist in the document.
- Model B and Gemini disagreeing on whether a clause is risky makes it `uncertain` (grey, never red).
- A time guard stops at 240 s with `failed` / `TIMEOUT`; the owner can retry.
- One running analysis per user.

### 4.4 Highlight boxes

OCR stores each line's box. The splitter returns line ranges, so a clause's highlight is the union of its lines' boxes on that page. Pages read by Gemini or from a PDF text layer without positions show text instead of boxes.

---

## 5. Real time

| Event | Channel | Published by |
|---|---|---|
| `analysis:progress`, `analysis:done`, `analysis:failed` | `user:<userId>` | analysis job |
| `notification:new` | `user:<userId>` | `services/notifier.js` |
| `review:message` | `review:<reviewRequestId>` | `POST /review-requests/:id/messages` after saving |

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Express
    participant R as Ably
    B->>A: GET /realtime/token (session cookie)
    A-->>B: token request: subscribe on user:<id> and own review channels
    B->>R: connect with the token, subscribe
    Note over B,A: sending a chat message
    B->>A: POST /review-requests/:id/messages
    A->>A: validate, check access, save Message
    A->>R: publish review:message
    R-->>B: message arrives for both sides
```

Browsers never publish. If Ably is unreachable, the document's saved `stage` and `percent` still show the right state after a reload.

---

## 6. Daily jobs

| Job | Route | Schedule (UTC) | Does |
|---|---|---|---|
| Reminders | `GET /api/v1/cron/reminders` | `0 5 * * *` (07:00 Cairo in winter, 08:00 in summer) | Email + notification 7 days and 1 day before each dated deadline; flags prevent repeats |
| Purge | `GET /api/v1/cron/purge` | `0 2 * * *` | Deletes documents past `deleteAt` with everything linked; marks analyses stuck over 1 hour as `failed` |

Both routes require `Authorization: Bearer <CRON_SECRET>`; Vercel sends it automatically. The Hobby plan allows exactly two daily jobs.

---

## 7. Deploy pipeline

```mermaid
flowchart LR
    DEV["feature branch"] --> PR["pull request"]
    PR --> CI["ci.yml: install, lint,<br/>tests, gitleaks, npm audit"]
    CI -- "pass" --> PREV["deploy.yml: preview deploy<br/>(staging database)"]
    PR -- "review + ci pass" --> MAIN["merge to main"]
    MAIN --> CI2["ci.yml again"]
    CI2 -- "pass" --> MIG["migrate-mongo up (prod)"]
    MIG --> PROD["vercel build --prod<br/>vercel deploy --prebuilt --prod"]
    PROD --> HC["GET /api/health must be 200"]
    HC -- "fail" --> RB["job fails; vercel rollback"]
    CRONH["health.yml every 30 min"] --> HC2["GET /api/health on production"]
```

Vercel's own Git deploys are off for `main` (`git.deploymentEnabled: { "main": false }`), so nothing reaches production without passing the checks; other branches get Preview deploys from Vercel against the `staging` database (D-17).

---

## 8. Where data lives

| Data | Place | Deleted when |
|---|---|---|
| Accounts, documents, clauses, deadlines, shares, reviews, messages, notifications | MongoDB Atlas | Document: retention or owner request. Account: owner request |
| Sessions | MongoDB Atlas (`sessions`, TTL) | Expiry or logout |
| Rate-limit counters | MongoDB Atlas (`ratelimits`, TTL) | Window end |
| Uploaded images and PDFs | Cloudinary, `docs/<userId>/`, `authenticated` | With the document |
| Read text and line boxes | Inside the document (redacted) | With the document |
| Model A weights | `server/ml-models/` in the repository | — |
| Model B files | Hugging Face model repository, cached in `/tmp` on a warm function | — |
| Interface settings | Browser `localStorage` (language also on the profile) | User clears them |
| Secrets | `.env` (local), Vercel environment variables, GitHub secrets | Rotated by the user |
