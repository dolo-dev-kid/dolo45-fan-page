# Dolo45 Fan Page — Wesley Robinson, Dolo45

His official fan page as a standalone site on Render with MongoDB —
the same copy and look as the fan-page artifact, plus a Mongo-backed
fan club signup (db `dolo45-fan-page` on the shared Tap In Atlas
cluster).

## What it is

- **Fan page** — the artifact verbatim: hero (Dolo45 mirror
  portrait, `public/assets/hero-portrait.webp`), lead single
  "Baddest on the Planet", the catalog, the six-artist roster, Road
  to +1,000, Follow Everywhere, One World Three Lanes, footer.
- **Fan club** — a "Join the Fan Club" form (name + email, both
  required) on the page. Signups save `{ name, email, joinedAt }`
  to the `fans` collection, one signup per email (case-insensitive
  dedupe). The page shows the public fan count ("X fans in the
  club") and a thank-you on success.
- **Admin** — `/admin.html` lists fans newest-first for Dolo45
  only, via his Tap In login (trifecta pattern, same as Dolo Bio).
  The banned lowercase `dolo45` account never gets admin.

**Deploy note:** Tap In's `/connect` whitelist
(`TRIFECTA_APPS` in `frontend/src/pages/Connect.jsx`) and the
`ALLOWED_ORIGINS` list in `backend/server.js` do NOT include
dolo45-fan-page yet. Add `"dolo45-fan-page": { displayName:
"Dolo45 Fan Page", redirectUri:
"https://dolo45-fan-page.onrender.com" }` to `TRIFECTA_APPS` and
the origin to `ALLOWED_ORIGINS`, or admin sign-in cannot complete
in production. That is a Tap In-side change.

**Hero image:** `public/assets/hero-portrait.webp` is a binary file.
Snapshot-push corrupts binaries — the parent must upload it via
the GitHub website after the push, into
`public/assets/hero-portrait.webp`. Until then the page serves
without the photo. The file's sha256 is
`124e643193a0ff255893fb79926f97ec3ba3331903bbd2382ad19ee566b5e9f1`
(468,888 bytes) — verify after upload.

## Env vars

| Var | Required | What it is |
| --- | --- | --- |
| `MONGODB_URI` | Yes, for signups | Atlas connection string for the shared Tap In cluster (copy from the tap-in-backend Render service — never print or paste the value) |
| `MONGO_DB_NAME` | No | Defaults to `dolo45-fan-page` |
| `JWT_SECRET` | Yes, in production | Fresh random secret for the short-lived admin sessions |
| `PUBLIC_URL` | No | Defaults to `https://dolo45-fan-page.onrender.com` |
| `TAPIN_WEB_BASE` / `TAPIN_API_BASE` | No | Defaults to the live Tap In frontend / backend |
| `PORT` | No | Render sets it; defaults to 3000 locally |

Without `MONGODB_URI` the server still boots and serves the page
and `/health`; the signup endpoint answers with a clear error and
the fan count hides itself.

## Run

```
npm install
npm start       # serves on PORT (default 3000)
```

## Deploy (Render)

Free web service, Oregon region, repo `dolo-dev-kid/dolo45-fan-page`,
branch `main`:

- Build command: `npm install`
- Start command: `node server.js`
- Health check path: `/health`
- No publish path (this is a web service, not a static site)
- Env vars: `MONGODB_URI` (from tap-in-backend), fresh random
  `JWT_SECRET`, `PUBLIC_URL=https://dolo45-fan-page.onrender.com`

## Endpoints

- `GET /` — the fan page; `GET /admin.html` — the admin fan list
- `GET /health`, `GET /api/health` — `{ ok, db, app }`
- `GET /api/config` — Tap In connect URL + public URL
- `POST /api/fan-club` — `{ name, email }` → 201 on success,
  400 on bad input, 409 when the email already joined, 503 when
  the database is unavailable
- `GET /api/fan-club/count` — `{ count, db }`
- `POST /api/admin/login` — `{ tapinToken }` → admin session for
  Dolo45 only; `GET /api/admin/me`, `GET /api/admin/fans`
  (newest first, Bearer admin JWT)
