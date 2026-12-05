# P0-08 hosting spike (throwaway)

Proves, on a real Vercel preview, every hosting risk in `PLAN.en.md` P0-08 before Phase 2 builds on it.
Not part of the final app: it lives on branch `spike/hosting` and is deleted after the numbers are in `docs/decisions.md`.

## Local checks (no accounts needed)

```
fnm exec --using=22 -- cmd /c "npm run check"
fnm exec --using=22 -- cmd /c "node scripts/ocr-bench.js <source.pdf> samples/<name>-p1-clean.png samples/<name>-p1-photo.jpg"
```

## Deploy as a Vercel preview

1. Create a Vercel project with **Root Directory = `spike`** and region `fra1`.
2. Add the variables from `.env.example` in Vercel project settings (Preview environment). Use the Atlas `staging` database. `NODE_ENV=production`.
3. From this folder: `npx vercel deploy` (the person who owns the Vercel account logs in).
4. Open the preview URL and run the buttons 1 to 8 in order. Copy the log.

## What each item must show

| Item | Pass when |
|---|---|
| 1 Health | 200 with `db: "up"`; cold start under 3 s (first call after 15 minutes idle) |
| 2 Session | count goes 1, 2, 3; cookie is `HttpOnly`, `Secure`, `SameSite=Strict` |
| 3 Background | 202 at once; job `status: "done"` after about 60 s |
| 4 Realtime | ping arrives in under 1 s; job progress events arrive during item 3 |
| 5 Upload | direct upload works; `pageJpg` is 200 `image/jpeg` for page 2 of a PDF |
| 6 OCR | Arabic text read; note `workerInitMs` and `ocrMs` per page |
| 7 Cron | a hit appears after the daily run, or after "Run" in Vercel → Settings → Cron Jobs |
| 8 Model | loads and answers; note `loadMs`, `inferenceMs` and the function size in the build log |
