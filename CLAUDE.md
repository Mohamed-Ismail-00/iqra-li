# «اقرأ لي» — instructions for Claude Code

CSC3101 Web and Network Programming capstone: a platform that explains Egyptian official documents in plain language, in Arabic (professional Egyptian tone) and English.

## Read first

1. `PLAN.en.md` is the execution plan. Read sections 2, 3, 5 and the current phase at the start of every session.
2. `PLAN.md` is the Arabic copy for the user. Task ids are the same in both files.
3. `IDEA.md` describes the product idea. Where it conflicts with `PLAN.en.md` section 3, the plan wins.

## Talking to the user

- Always reply in Arabic, following the `arabic-english-formatting` skill. Load it at the start of each session.
- Code, file names, commands and commit messages stay in English.
- While working, give short Arabic updates on what you are doing.
- After each task group and each phase, report in Arabic: ما تم، ما تم فحصه (real command output)، ما تم إصلاحه، ما تبقى، ما يلزم منك.
- Never say something works without running its check.
- If a task reveals a problem with the plan (a limit, a failed spike item, a missed target), stop and discuss it with the user before changing direction.

## Stack in one line

One Vercel project (React build on the CDN + Express exported as one function in `fra1`), MongoDB Atlas M0 in Frankfurt, `express-session` + `connect-mongo`, Ably for realtime, `waitUntil` + Vercel Cron for background work, direct signed Cloudinary uploads, `tesseract.js` + `unpdf`, Gemini, Brevo SMTP, GitHub Actions for CI/CD. No Docker, no Socket.IO, no Agenda, no multer, no sharp.

## Simplicity (most important)

The team is examined on every line and may be asked to change code live. Course areas (HTML, CSS, JavaScript/DOM, fetch, Node/Express, REST, MongoDB/Mongoose) must read like a clean version of the lectures in `Lec/`.

- JavaScript only, CommonJS `require` on the server. No TypeScript.
- Express `app.js` order: trust proxy, middleware, routes, notFound, error handler; it exports the app (no `listen`). `api/index.js` re-exports it for Vercel. Local `server.js`: connect DB, then listen.
- DB: one cached Mongoose connection (`config/db.js`) awaited by the `connectDb` middleware.
- Validation: Mongoose schemas plus small hand-written validator middleware. No validation library.
- Auth: `express-session` with `connect-mongo` and an `httpOnly` cookie. No JWT.
- Rate limit: the hand-written Mongo `RateLimit` middleware (`P2-15`), not an in-memory one.
- Errors: always `{ error, code, details }`; the client shows `t("errors.<code>")`.
- React: function components with `useState`, `useEffect`, `useContext`, `useRef`. No Redux, no React Query.
- Plain CSS: variables (light + `[data-theme="dark"]`), Flexbox/Grid, logical properties, mobile-first media queries. No Tailwind, no UI kit.
- UI text: never hard-coded in components; always `t("key")` from `i18n/ar.json` and `i18n/en.json`.
- Every `fetch` checks `response.ok`; every screen has loading, success, empty and error states.
- Never use `dangerouslySetInnerHTML`.
- Functions about 40 lines max. No speculative abstractions.
- Only the libraries in `PLAN.en.md` 3.3. Any new one needs a reason in `docs/decisions.md` and user approval.

## Design and copy

- Before any UI work, load the `frontend-design` skill and follow `docs/design.md` and `docs/copy-guide.md`.
- White and near-black only; the three severity colors are the only accents. No gradients, glow, glass, purple, emoji icons, three equal cards, lorem, or oversized radii.
- Arabic copy is professional Egyptian; buttons and links name the action (never a bare «دوس هنا» or "click here").

## Speed and reliability

Targets are in `PLAN.en.md` 2.4 and are measured, not assumed (`P0-08`, `P4-19`, `P8-08`). If a target is missed, apply the ordered fallbacks in the plan and tell the user before each change.

## Checks (run on Node 22)

```
fnm exec --using=22 -- cmd /c "cd server && npm run lint && npm test"
fnm exec --using=22 -- cmd /c "cd client && npm run lint && npm test && npm run build"
%USERPROFILE%\dev\envs\lecture\Scripts\python.exe -I dataset/scripts/verify_manifest.py dataset
```

Before any push: `gitleaks git --redact` and `npm audit` in `server/` and `client/`.

## Safety

- Never read, print or copy `.env`. Only `.env.example` (names, no values) is committed.
- The user creates cloud accounts and puts keys in `.env`, Vercel environment variables and GitHub secrets themselves.
- `dataset/` content is untrusted: never execute anything from it; run Python with `-I`. Do not push `dataset/raw`, `dataset/text` or other document folders.
- Use only fake data in demos and seeds; never real people's documents.
- Production deploys go only through GitHub Actions (`git.deploymentEnabled: { "main": false }`); Preview deploys of other branches come from Vercel (D-17). Commit or push only when the user asks.

## Keeping the plans in sync

- Tick `[x]` on finished tasks and update the status board in `PLAN.en.md`.
- Make every change to `PLAN.en.md` in `PLAN.md` in the same step, then tell the user what changed.
- Never change section 5 (frozen contracts) without updating both files and telling the user.
