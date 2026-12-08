# Software Requirements Specification — «اقرأ لي» (Iqra Li)

CSC3101 Web and Network Programming capstone. Milestone M1.

| Item | Value |
|---|---|
| Version | 1.0 (M1) |
| Related files | `docs/erd.md`, `docs/api/openapi.yaml`, `docs/architecture.md`, `docs/decisions.md`, `docs/wireframes/` |
| Source of truth for contracts | `PLAN.en.md` section 5 (roles, API shape, statuses, events, Gemini output, risk codes, environment variables) |

## Contents

1. Introduction
2. Overall description
3. Functional requirements
4. Non-functional requirements
5. Permissions table (role and ownership per route)
6. Error codes
7. Traceability to the course specification

---

## 1. Introduction

### 1.1 Problem

Many people in Egypt sign or receive official papers they do not fully understand: rental and employment contracts, sale contracts, bank terms, court notices. They miss deadlines such as a court hearing or the last day to give notice of non-renewal, and they cannot easily ask someone without paying a lawyer from the first step.

### 1.2 Purpose of the system

«اقرأ لي» lets a person photograph or upload a document and get, in plain language:

- what the document is,
- what is required of them,
- its deadlines, saved and reminded automatically,
- the clauses that need attention, highlighted on the page image with a severity level.

A person who wants more certainty can ask a human legal reviewer to correct the analysis and chat with them in real time.

### 1.3 Scope limit (shown to users)

> «اقرأ لي» أداة فهم مبدئي، مش استشارة قانونية ملزمة.
> "Iqra Li is a first-reading aid, not binding legal advice."

This sentence appears on the home page, the privacy page, under every analysis, and in the report.

### 1.4 Definitions

| Term | Meaning |
|---|---|
| Document | One upload of 1 to 5 pages (images or one PDF) owned by one user |
| Page | One image, or one page of a PDF, with its read text and line boxes |
| Clause | A part of the document text found by the clause splitter, with its line range on a page |
| Risk category | One of the 12 risk codes in `PLAN.en.md` 5.6, or one added later by the admin |
| Severity | `high`, `medium`, `info` or `none` |
| Uncertain | A clause where the local model and Gemini disagree, or whose quoted text was not found; shown grey «غير مؤكد», never red |
| Viewer | A registered user the owner shared a document with, read-only |
| Review request | A user's request for a human reviewer to check one analyzed document |
| Redaction | Hiding national ids, phone numbers, account numbers, IBANs and emails before text leaves our server |
| Model A | Local document-type classifier (TF-IDF + logistic regression, JSON weights) |
| Model B | Local clause-risk model (fine-tuned AraBERT, ONNX), can be switched off |

### 1.5 References

- Course specification: `Web Programming Semester Project Specification and Rubric.pdf`.
- Product idea: `IDEA.md`. Execution plan: `PLAN.en.md`.
- WCAG 2.1 Level AA. OWASP Top 10 (2021).

---

## 2. Overall description

### 2.1 Actors and roles

The system has three roles (`PLAN.en.md` 5.1). A user account has exactly one role. In the course specification's terms: admin = Super Admin, reviewer = Staff, user = Standard User.

| Role | Who | Can |
|---|---|---|
| `user` | Anyone who registers | Upload and analyze their own documents, read results, manage deadlines, share read-only, ask questions, request a review, chat with their reviewer |
| `reviewer` | Legal reviewer, created by the admin (an existing account promoted) | See the queue of requests matching their specialties, claim one, correct clauses, add missed clauses, chat with the user, finish the review |
| `admin` | Platform operator | Manage accounts, roles, reviewer specialties, document types and risk categories; see aggregated statistics. **Never reads document content** |

Unregistered visitors can read the home and privacy pages, register and log in. A viewer is not a role: it is a `user` with a `Share` record for a document.

### 2.2 Main flows

1. **Analyze:** user photographs pages or picks a PDF → gives consent → the browser uploads directly to Cloudinary with a signature from our server → `POST /documents` returns 202 → analysis runs in the background → the user watches live progress → the result opens.
2. **Read:** page image with colored boxes on risky clauses; clause cards with the original text, «يعني إيه», «ليه خطير», «تعمل إيه»; summary, obligations and deadlines; «اسمع» reads the explanation aloud; «اسأل عن ورقتك» answers from the document only.
3. **Follow up:** deadlines are saved; email and in-app reminders 7 days and 1 day before; the document is deleted automatically after the retention period.
4. **Review:** user requests a review → matching reviewers see it in their queue without content → one claims it → corrects clauses and chats with the user → finishes → the user is notified.
5. **Administer:** admin manages accounts and reference data and watches the dashboard, including the corrected-clause ratio as a direct measure of AI accuracy.

### 2.3 Operating environment

- Browser: current Chrome, Edge, Firefox and Safari on phones (375 px), tablets (768 px) and desktops (1440 px).
- Server: one Vercel project in region `fra1` (React build on the CDN, Express 5 as one function), MongoDB Atlas M0 in Frankfurt.
- External services: Cloudinary (files), Ably (real time), Google Gemini (explanation, OCR fallback), Brevo SMTP (email), Hugging Face (Model B files), GitHub Actions (CI/CD).

### 2.4 Constraints

| Constraint | Effect |
|---|---|
| Vercel function limit 300 s and about 4.5 MB request body | Max 5 pages per document; files go directly to Cloudinary; analysis has a 240 s time guard |
| Vercel Hobby cron: two jobs, once a day | Only two daily jobs: reminders and purge |
| Free tiers (Atlas 512 MB, Cloudinary, Ably, Gemini) | Images only in Cloudinary; retention purge; one Gemini call per document |
| Course simplicity rules (`PLAN.en.md` 2.3) | JavaScript only, Express like the lectures, Mongoose validation, sessions, plain CSS, closed library list |
| Team defense | Every member must be able to explain and change any line |

### 2.5 Assumptions

- Users have a phone camera or PDF files and a modern browser.
- Documents are Egyptian, mostly Arabic, some English.
- Demo and test data are fake (filled public templates); no real person's document is ever stored in the repository or the seed.

### 2.6 Out of scope

- Binding legal advice, signing documents, payments, lawyer marketplace.
- Native mobile apps (the web app is responsive instead).
- Handwritten documents and documents longer than 5 pages.

---

## 3. Functional requirements

Priority: **M** = must (needed for the milestone demos), **S** = should.
"Route" refers to `docs/api/openapi.yaml` (all under `/api/v1` unless shown). "Task" refers to `PLAN.en.md`.

### 3.1 Accounts and session

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-01 | A visitor registers with name, email, password (≥ 8 characters with a letter and a digit) and language (`ar`/`en`). The role is always `user`; a role in the request is ignored. A taken email returns 409 `EMAIL_TAKEN`. | M | `POST /auth/register` | `P2-11` |
| FR-02 | A user logs in with email and password. On success the session is regenerated and an `httpOnly`, `Secure`, `SameSite=Strict` cookie is set. Wrong email or password returns the same 401 `INVALID_CREDENTIALS`. A disabled account returns 401 `ACCOUNT_DISABLED`. Login is limited to 10 tries per 15 minutes per IP. | M | `POST /auth/login` | `P2-12`, `P2-15` |
| FR-03 | A user logs out; the session is destroyed and the cookie cleared. | M | `POST /auth/logout` | `P2-13` |
| FR-04 | A logged-in user reads their profile, and changes their name, language and default retention period (30, 90 or 365 days). | M | `GET /auth/me`, `PATCH /auth/me` | `P2-13`, `P6-10` |
| FR-05 | A user deletes their own account after re-entering the password. All their documents (with clauses, deadlines, shares, review requests, messages and Cloudinary files) and notifications are deleted. The last active admin cannot delete their account. | S | `DELETE /auth/me` | `P2-10`, `P6-10` |
| FR-06 | Interface settings: language (Arabic RTL / English LTR), theme (light, dark, system), font size (3 levels), high contrast. Saved in the browser; language also saved to the profile. | M | `PATCH /auth/me` | `P5-06` |

### 3.2 Upload and analysis

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-07 | A user uploads 1–5 pages: JPG/PNG images (≤ 8 MB each) from camera or files, or one PDF (≤ 10 MB, ≤ 5 pages). The browser uploads directly to Cloudinary into the user's own folder, using a signature from our server. Uploads are limited to 5 documents per hour per user. | M | `POST /uploads/sign` | `P4-01`, `P6-01` |
| FR-08 | Before analysis the user must accept: «النص بعد إخفاء الأرقام الشخصية بيتبعت لخدمة Google، والصفحة اللي صورتها مش واضحة بتتبعت صورتها كاملة». Without consent: 400 `CONSENT_REQUIRED`. | M | `POST /documents` | `P4-04` |
| FR-09 | Creating a document checks that every file is inside the user's folder and exists, checks the file type by its first bytes (JPEG, PNG, PDF), returns 202 with the document id, and starts the analysis in the background. Only one running analysis per user (409 `ANALYSIS_RUNNING`). | M | `POST /documents` | `P4-05` |
| FR-10 | The system reads each page: a PDF page with a sound text layer uses that text; any other page uses Arabic OCR with line boxes and confidence; a page under 70% mean confidence is read by Gemini instead (no highlight boxes on that page). | M | — | `P4-06`, `P4-07` |
| FR-11 | Before any text leaves the server, national ids (14 digits), mobile numbers, account numbers, IBANs and emails are hidden. | M | — | `P4-08` |
| FR-12 | The system classifies the document type (`rental`, `employment`, `ownership`, `court`, `bank`, `other`). Below 0.6 confidence the user is asked to confirm or change the type. | M | `PATCH /documents/:id` | `P4-09` |
| FR-13 | The system splits the text into clauses with line ranges, scores each clause against the risk categories (Model B, when on), and asks Gemini once per document for: summary, obligations, deadlines, and per clause the plain explanation, why it is risky, what to do, categories and severity. Answers are in the user's language at upload time. | M | — | `P4-10`–`P4-12` |
| FR-14 | Every model answer is verified: shape matches `PLAN.en.md` 5.5; every clause id exists; quoted text exists in the document. If Model B and Gemini disagree on risk, or the text is not found, the clause is marked `uncertain` and is never shown red. | M | — | `P4-13` |
| FR-15 | The user sees live progress per stage and page (e.g. «بقرا صفحة 2 من 3»), within 1 s of each stage. Progress is also stored on the document, so a page reload shows the same state. | M | Ably `analysis:progress` | `P4-16` |
| FR-16 | Analysis stops cleanly after 240 s with `failed`/`TIMEOUT`. Any failed analysis can be retried by the owner. | M | `POST /documents/:id/retry` | `P4-17` |
| FR-17 | When the analysis finishes or fails, the owner gets an in-app notification. | M | Ably `analysis:done`, `analysis:failed`, `notification:new` | `P4-15`, `P7-04` |

### 3.3 Reading results

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-18 | The document view shows each page image with boxes over risky clauses in the severity color, always with an icon and a word: red «خطير», orange «انتبه», blue «للعلم», grey «غير مؤكد». Clicking a box opens its card and vice versa. Pages without boxes show the text instead. | M | `GET /documents/:id`, `GET /documents/:id/pages/:n` | `P6-02` |
| FR-19 | Page images are served only through our API after an ownership check, with `Cache-Control: private, no-store`. The Cloudinary address never reaches the browser. | M | `GET /documents/:id/pages/:n` | `P4-03` |
| FR-20 | Each clause card shows the original text, «يعني إيه», «ليه خطير», «تعمل إيه», its categories and severity. | M | `GET /documents/:id` | `P6-03` |
| FR-21 | «اسمع» reads the summary or a clause explanation aloud in the document language (Web Speech API). If no matching voice exists, a clear message is shown. | S | — | `P6-04` |
| FR-22 | «اسأل عن ورقتك»: the owner asks a question; the answer comes from the document text only and links to the clause it is based on. If no clause supports an answer: «مش لاقي إجابة في ورقتك». Limited to 20 questions per hour per user. | M | `POST /documents/:id/questions` | `P4-18`, `P6-05` |
| FR-23 | «مستنداتي»: the owner's documents with server-side pagination, sorting and combined filters (type, status, highest severity, date range, title search). Filters stay in the URL. | M | `GET /documents` | `P2-18`, `P6-07` |
| FR-24 | The owner renames a document, confirms or changes its type, changes its retention period, or deletes it with everything linked to it. | M | `PATCH /documents/:id`, `DELETE /documents/:id` | `P2-18`, `P2-10` |

### 3.4 Deadlines and reminders

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-25 | Deadlines found by the analysis are saved with their clause. A relative deadline without a start date (e.g. «خلال 15 يوم من الإعلان») is saved with `needsConfirmation` and no date until the user sets it. | M | — | `P4-14` |
| FR-26 | The owner lists upcoming deadlines (paginated, filter by document and date range), adds, edits, confirms and deletes deadlines. | M | `GET/POST /deadlines`, `PATCH/DELETE /deadlines/:id` | `P6-06` |
| FR-27 | «أضف لتقويمي» downloads a standard `.ics` file for one deadline. | M | `GET /deadlines/:id/ics` | `P6-06` |
| FR-28 | A daily job sends an email and an in-app notification 7 days and 1 day before each dated deadline, once each. | M | `GET /cron/reminders` | `P7-02` |

### 3.5 Sharing

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-29 | The owner shares a document read-only with another registered user by email, lists who it is shared with, and removes a share. A viewer can also remove a share from their own list. Sharing with yourself, or twice with the same person, is refused. | M | `POST /documents/:id/shares`, `GET /documents/:id/shares`, `DELETE /shares/:id` | `P6-08` |
| FR-30 | A viewer sees «مشارَك معي» and opens shared documents read-only: no editing, no questions, no deadlines, no review requests. The viewer is notified when a document is shared with them. | M | `GET /shares/with-me` | `P6-08` |

### 3.6 Human review and chat

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-31 | The owner requests a review of an analyzed (`done`) document with an optional note. Only one open or claimed request per document (409 `REVIEW_EXISTS`). The owner follows its status. | M | `POST /documents/:id/review-requests`, `GET /review-requests`, `GET /review-requests/:id` | `P6-09` |
| FR-32 | A reviewer sees a paginated, filterable queue (type, status, date) of open requests whose document type is in their specialties. The queue shows type, page count, date and note only, never document content. | M | `GET /review-requests?view=queue` | `P6-11` |
| FR-33 | A reviewer claims an open request matching their specialties; then they can read the document while the request is claimed. Two reviewers cannot claim the same request (409 `INVALID_STATE`). | M | `PATCH /review-requests/:id` | `P6-11` |
| FR-34 | The assigned reviewer changes a clause's severity, categories, explanation, why-risky and what-to-do text, marks or clears `uncertain`, and adds a clause the model missed. Every change is recorded as a correction (who and when). | M | `PATCH /clauses/:id`, `POST /documents/:id/clauses` | `P6-12` |
| FR-35 | The owner and the assigned reviewer chat in real time. Sending is a normal request (validated, saved), then published to the review channel. Messages up to 2000 characters. | M | `GET/POST /review-requests/:id/messages`, Ably `review:message` | `P6-13` |
| FR-36 | The reviewer finishes the review; the request becomes `done`, the number of corrected clauses is stored, and the owner is notified. Chat history stays readable for both, but no new messages. | M | `PATCH /review-requests/:id` | `P6-13` |

### 3.7 Notifications

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-37 | Each user has in-app notifications (analysis done or failed, deadline reminder, document shared, review claimed, new message, review done) that arrive live and are listed with pagination. Notification text is built in the reader's language from a type and parameters. | M | `GET /notifications`, Ably `notification:new` | `P7-04` |
| FR-38 | The user marks one or all notifications as read. | M | `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | `P7-04` |

### 3.8 Administration

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-39 | The admin lists accounts with pagination, search by name or email, and filters (role, active); changes role, reviewer specialties and active flag. The admin cannot disable or demote themselves. | M | `GET /users`, `PATCH /users/:id` | `P2-17`, `P6-15` |
| FR-40 | The admin creates, edits and deletes document types (Arabic and English names, prompt hints, active flag). Everyone can read active types. A type used by any document or reviewer cannot be deleted (409 `IN_USE`); it can be deactivated instead. The `key` cannot change after creation. | M | `/document-types` | `P2-16`, `P6-16` |
| FR-41 | The admin creates, edits and deletes risk categories (Arabic and English names, description, default severity, active flag), under the same rules as FR-40. The 12 seeded codes are the ones the models know; a category added later can be assigned by reviewers. | M | `/risk-categories` | `P2-16`, `P6-16` |
| FR-42 | The admin dashboard shows, for a chosen date range: total documents and users, documents by type, risk distribution, corrected-clause ratio (AI accuracy), and average processing time, as charts. | M | `/stats/*` | `P6-14` |
| FR-43 | The admin never receives document content: no route returns document text, clauses, pages, questions or messages to the admin role. Statistics are aggregated numbers only. | M | all | `P1-04` |

### 3.9 Automatic jobs

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-44 | A daily job deletes documents past their `deleteAt`, with clauses, deadlines, shares, review requests, messages and Cloudinary files. | M | `GET /cron/purge` | `P7-03` |
| FR-45 | The same job marks documents stuck in `queued` or `processing` for over 1 hour as `failed` with `TIMEOUT`, so the user sees «حاول تاني». | M | `GET /cron/purge` | `P7-03` |
| FR-46 | Cron routes accept only Vercel Cron calls carrying `Authorization: Bearer <CRON_SECRET>`; anything else gets 401. | M | `/cron/*` | `P7-01` |

### 3.10 Public pages and system routes

| Id | Requirement | Pri | Route | Task |
|---|---|---|---|---|
| FR-47 | The home page explains what the service does, how it works in three steps, shows a real analyzed sample page from the seed data, and states privacy and limits, in both languages. | M | `GET /document-types` (public) | `P6-17` |
| FR-48 | The privacy page explains what is stored, what is sent to Google, redaction, retention and deletion. | M | — | `P6-17` |
| FR-49 | `GET /api/health` returns `{ status, db, version }`: 200 when the database is connected, 503 otherwise. | M | `GET /api/health` | `P2-05` |
| FR-50 | `GET /api/docs` serves this API specification (Swagger UI). | M | `GET /api/docs` | `P2-19` |

---

## 4. Non-functional requirements

### 4.1 Performance (measured, `PLAN.en.md` 2.4)

| Id | Requirement | Measured in |
|---|---|---|
| NFR-01 | API read (warm), p95 < 300 ms | `P4-19`, `P8-08` |
| NFR-02 | Cold start of the API function < 3 s, and never a crash. Measured in `P0-08`: 2.1 s | `P0-08`, `P8-08` |
| NFR-03 | Analysis of a 3-page photographed document < 90 s; hard limit inside the 300 s function limit | `P4-19`, `P4-17` |
| NFR-04 | Progress shown within 1 s of each stage | `P4-16` |
| NFR-05 | Mobile 4G page load: LCP < 2.5 s; Lighthouse mobile performance ≥ 85 | `P8-08` |
| NFR-06 | List queries use indexes and `.lean()`; page size max 50 | `P2-08`, `P2-18` |

### 4.2 Availability and operations

| Id | Requirement |
|---|---|
| NFR-07 | Live over HTTPS on Vercel with MongoDB Atlas; production deploys only through GitHub Actions after all checks pass, then `/api/health` must return 200 |
| NFR-08 | A scheduled GitHub Actions job calls `/api/health` every 30 minutes; a failure alerts the team by email |
| NFR-09 | One cached database connection reused by warm function instances; a lost connection is reopened on the next request |
| NFR-10 | Analysis progress is saved on the document, so real-time outages do not lose state |

### 4.3 Security (OWASP Top 10)

| Id | Requirement |
|---|---|
| NFR-11 | Passwords hashed with bcrypt (12 rounds); never returned by any route |
| NFR-12 | Session cookie `httpOnly`, `Secure` in production, `SameSite=Strict`; session regenerated on login and destroyed on logout; sessions stored in MongoDB |
| NFR-13 | Every route enforces role and ownership on the server (section 5); the client's route guards are for convenience only. Someone else's resource returns 404, not 403, so its existence is not revealed |
| NFR-14 | Input validated by Mongoose schemas and small validator middleware; `sanitizeFilter` on; no query built from raw strings |
| NFR-15 | No HTML from users or models is rendered as HTML (no `dangerouslySetInnerHTML`); `helmet` with a content security policy |
| NFR-16 | CORS allows only the app's own origin (plus `http://localhost:5173` in development) |
| NFR-17 | Rate limits stored in MongoDB: login 10/15 min per IP; general 100/min per IP; uploads 5/hour per user; questions 20/hour per user → 429 `RATE_LIMIT` |
| NFR-18 | Secrets only in `.env`, Vercel environment variables and GitHub secrets; `gitleaks` in CI and before every push; `npm audit` with no high findings |
| NFR-19 | Uploads signed for the user's own Cloudinary folder only, `authenticated` delivery type, file type checked by its first bytes |
| NFR-20 | Document text is passed to Gemini as data inside clear delimiters, never as instructions; every model output is verified before saving |
| NFR-21 | The server never fetches a user-supplied URL, only our own Cloudinary ids |
| NFR-22 | Production errors return a generic message; details and stacks only in logs; logs never contain document text or personal numbers |
| NFR-23 | Real-time tokens allow only `subscribe`, only on the user's own channel and on review channels where the user is the owner or the assigned reviewer; only the server publishes |

### 4.4 Privacy

| Id | Requirement |
|---|---|
| NFR-24 | Personal numbers are redacted before any text is sent to Gemini (FR-11), and the user gives explicit consent (FR-08). Exception, named in the consent: a page under 70% OCR confidence is sent to Gemini as an image, which is not redacted (M-11) |
| NFR-25 | Documents are deleted automatically after the chosen retention (30, 90 or 365 days; default 90) and immediately on owner request |
| NFR-26 | The admin role never reads document content (FR-43) |
| NFR-27 | Demo, seed and test data are fake; no real person's document in the repository |

### 4.5 Accessibility and usability

| Id | Requirement |
|---|---|
| NFR-28 | WCAG 2.1 AA in both languages and both themes: contrast, full keyboard use, visible focus, labels for every input, errors linked to fields, `aria-live` for progress |
| NFR-29 | Layouts work at 375, 768 and 1440 px with no horizontal scrolling |
| NFR-30 | Severity is never shown by color alone: always color + icon + word |
| NFR-31 | Three font sizes and a high-contrast mode; large touch targets (at least 44 × 44 px) |
| NFR-32 | Every screen has loading, success, empty and error states; no console errors |
| NFR-33 | Lighthouse mobile accessibility ≥ 90 |

### 4.6 Language

| Id | Requirement |
|---|---|
| NFR-34 | Full interface in Egyptian Arabic (professional tone, RTL) and English (LTR); `lang` and `dir` set on `<html>` before first paint |
| NFR-35 | No hard-coded interface text in components: every string comes from `ar.json` / `en.json` with identical keys; error messages come from `errors.<code>` |
| NFR-36 | Dates and numbers formatted for the current language |

### 4.7 Maintainability and quality

| Id | Requirement |
|---|---|
| NFR-37 | Code follows the simplicity rules in `PLAN.en.md` 2.3 (JavaScript only, lecture-style Express and Mongoose, closed library list, functions about 40 lines) |
| NFR-38 | At least 15 automated tests (target 35): API integration, client components, three end-to-end flows |
| NFR-39 | Feature branches and pull requests into a protected `main`, with the `ci` check required |
| NFR-40 | Database changes through `migrate-mongo` migrations; demo data through a seed script |

---

## 5. Permissions table (`P1-04`)

All routes are under `/api/v1` except `/api/health` and `/api/docs`. Enforcement happens on the server only.

**How to read it:**

- **Role:** checked by `requireAuth` and `requireRole(...)` middleware. "Any" means any logged-in role.
- **Ownership:** checked inside the controller. When it fails the answer is **404**, so the resource's existence is not revealed. A wrong role on a role-only route is **403**.
- **Owner** = `Document.owner` (or `Deadline.user`, `Notification.user`) is the current user.
- **Viewer** = a `Share` exists for this document with `viewer` = current user.
- **Assigned reviewer** = a `ReviewRequest` for this document has `reviewer` = current user and `status: "claimed"`.
- **Admin never reads document content.** No admin row below returns text, clauses, pages, questions or messages.

### 5.1 Public and system

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| GET | `/api/health` | public | — |
| GET | `/api/docs` | public | — |
| POST | `/auth/register` | public (not logged in) | role always set to `user` |
| POST | `/auth/login` | public | rate limit 10/15 min per IP |
| GET | `/document-types` | public | admin also sees inactive types |
| GET | `/risk-categories` | public | admin also sees inactive categories |
| GET | `/cron/reminders` | Vercel Cron | `Authorization: Bearer <CRON_SECRET>`, else 401 |
| GET | `/cron/purge` | Vercel Cron | `Authorization: Bearer <CRON_SECRET>`, else 401 |

### 5.2 Account

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| POST | `/auth/logout` | any | own session |
| GET | `/auth/me` | any | own account |
| PATCH | `/auth/me` | any | own account; only `name`, `language`, `retentionDays` |
| DELETE | `/auth/me` | any | own account; password re-entered; not the last active admin |
| GET | `/realtime/token` | any | token covers `user:<ownId>` and `review:<id>` where owner or assigned reviewer |
| GET | `/notifications` | any | own notifications only |
| PATCH | `/notifications/:id/read` | any | owner of the notification |
| PATCH | `/notifications/read-all` | any | own notifications only |

### 5.3 Documents

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| POST | `/uploads/sign` | `user` | signature limited to folder `docs/<ownId>/`; rate limit 5/hour |
| POST | `/documents` | `user` | every file inside `docs/<ownId>/`; consent; one running analysis |
| GET | `/documents` | `user` | own documents only |
| GET | `/documents/:id` | `user`, `reviewer` | owner, viewer, or assigned reviewer |
| PATCH | `/documents/:id` | `user` | owner; only `title`, `type`, `retentionDays` |
| DELETE | `/documents/:id` | `user` | owner |
| POST | `/documents/:id/retry` | `user` | owner; status `failed`; one running analysis |
| GET | `/documents/:id/pages/:n` | `user`, `reviewer` | owner, viewer, or assigned reviewer |
| POST | `/documents/:id/questions` | `user` | owner; status `done`; rate limit 20/hour |

### 5.4 Clauses (reviewer corrections)

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| PATCH | `/clauses/:id` | `reviewer` | assigned reviewer of the clause's document |
| POST | `/documents/:id/clauses` | `reviewer` | assigned reviewer of the document |

### 5.5 Deadlines

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| GET | `/deadlines` | `user` | own deadlines only |
| POST | `/deadlines` | `user` | `document` must be owned by the user |
| PATCH | `/deadlines/:id` | `user` | owner |
| DELETE | `/deadlines/:id` | `user` | owner |
| GET | `/deadlines/:id/ics` | `user` | owner; deadline has a date |

### 5.6 Sharing

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| POST | `/documents/:id/shares` | `user` | owner; viewer is another active `user` account |
| GET | `/documents/:id/shares` | `user` | owner |
| DELETE | `/shares/:id` | `user` | the share's owner or its viewer |
| GET | `/shares/with-me` | `user` | shares where viewer is the current user |

### 5.7 Reviews and chat

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| POST | `/documents/:id/review-requests` | `user` | owner; status `done`; no other open or claimed request |
| GET | `/review-requests` | `user`, `reviewer` | user: own requests. Reviewer: `view=queue` → open requests in their specialties (no content); `view=mine` → requests they claimed |
| GET | `/review-requests/:id` | `user`, `reviewer` | owner; or any reviewer with the type in their specialties while `open`; or the assigned reviewer |
| PATCH | `/review-requests/:id` | `reviewer` | `claimed`: request is `open` and type in their specialties. `done`: they are the assigned reviewer and it is `claimed` |
| GET | `/review-requests/:id/messages` | `user`, `reviewer` | owner or the request's reviewer; status `claimed` or `done` |
| POST | `/review-requests/:id/messages` | `user`, `reviewer` | owner or the assigned reviewer; status `claimed` |

### 5.8 Administration

| Method | Route | Role | Ownership / condition |
|---|---|---|---|
| GET | `/users` | `admin` | — |
| PATCH | `/users/:id` | `admin` | only `role`, `specialties`, `isActive`; not on their own account |
| POST | `/document-types` | `admin` | `key` unique |
| PATCH | `/document-types/:id` | `admin` | `key` cannot change |
| DELETE | `/document-types/:id` | `admin` | not used by any document or reviewer, else 409 `IN_USE` |
| POST | `/risk-categories` | `admin` | `key` unique |
| PATCH | `/risk-categories/:id` | `admin` | `key` cannot change |
| DELETE | `/risk-categories/:id` | `admin` | not used by any clause, else 409 `IN_USE` |
| GET | `/stats/overview` | `admin` | aggregated numbers only |
| GET | `/stats/documents-by-type` | `admin` | aggregated numbers only |
| GET | `/stats/risk-distribution` | `admin` | aggregated numbers only |
| GET | `/stats/ai-accuracy` | `admin` | aggregated numbers only |
| GET | `/stats/processing-time` | `admin` | aggregated numbers only |

**Count:** 8 + 8 + 9 + 2 + 5 + 4 + 6 + 13 = **55 route entries**: the 54 operations in `openapi.yaml`, plus `GET /api/docs`, which serves that file.

---

## 6. Error codes

Every error has the shape `{ "error": "English message for logs", "code": "CODE", "details": [...] }` (`PLAN.en.md` 5.2). The client shows `t("errors.<code>")`; an unknown code shows the generic message.

| Status | Code | When |
|---|---|---|
| 400 | `VALIDATION` | Invalid body or query; `details` lists `{ field, message }` |
| 400 | `INVALID_ID` | An id in the path or body is not a valid ObjectId |
| 400 | `CONSENT_REQUIRED` | Upload without consent |
| 400 | `BAD_FILE` | File type is not JPEG, PNG or PDF by its first bytes, or file not in the user's folder |
| 400 | `SHARE_SELF` | Sharing a document with yourself |
| 401 | `UNAUTHENTICATED` | Not logged in, session expired, or bad cron secret |
| 401 | `INVALID_CREDENTIALS` | Wrong email or password (same message for both) |
| 401 | `ACCOUNT_DISABLED` | The account was disabled by the admin |
| 403 | `FORBIDDEN` | Logged in, but the role is not allowed, or a reviewer outside their specialties |
| 404 | `NOT_FOUND` | Route or resource not found, or not yours |
| 404 | `USER_NOT_FOUND` | Share target email is not an active user account |
| 409 | `EMAIL_TAKEN` | Register with an existing email |
| 409 | `DUPLICATE` | Any other unique value already exists (e.g. same type key, same share) |
| 409 | `ANALYSIS_RUNNING` | The user already has an analysis in `queued` or `processing` |
| 409 | `REVIEW_EXISTS` | The document already has an open or claimed review request |
| 409 | `INVALID_STATE` | Action not allowed in the current status (e.g. retry a `done` document, claim a claimed request, question before `done`) |
| 409 | `IN_USE` | Deleting a type or category that is referenced |
| 409 | `LAST_ADMIN` | Deleting, disabling or demoting the last active admin |
| 413 | `TOO_LARGE` | File over its size limit, or more than 5 pages |
| 429 | `RATE_LIMIT` | Over a rate limit |
| 500 | `SERVER_ERROR` | Unexpected error; generic message |
| 503 | `DB_DOWN` | Health check only: the database is not connected |

Analysis failure codes, stored on `Document.errorCode` and sent in `analysis:failed`: `OCR_FAILED`, `AI_FAILED`, `TIMEOUT`, `FILE_MISSING`.

---

## 7. Traceability to the course specification

| Course requirement | Where in this design |
|---|---|
| Three roles enforced by backend middleware | 2.1, section 5 |
| REST, status codes, `/api/v1`, central error handling | section 5, section 6, `openapi.yaml` |
| bcrypt and secure HTTP-only session cookies | FR-02, NFR-11, NFR-12 |
| At least three advanced workflows | real time (FR-15, FR-35, FR-37), background jobs and scheduled emails (FR-09, FR-28, FR-44), cloud uploads (FR-07), third-party API (FR-13), email (FR-28) |
| Dashboard with charts, server pagination, multi-filters, real-time validation | FR-42, FR-23, FR-32, FR-39, FR-01 |
| 6–8 entities with one-to-many and many-to-many | `docs/erd.md`: 10 entities |
| Integrity, validation, migrations, seed, indexes | FR-05, FR-24, NFR-14, NFR-40, NFR-06 |
| OWASP, injection, XSS, CORS, secrets, rate limiting | 4.3 |
| Responsive 375/768/1440, WCAG 2.1 AA | 4.5 |
| HTTPS cloud hosting, CI/CD, health checks | 4.2, FR-49 |
