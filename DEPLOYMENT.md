# Deployment

Client: Vercel (`movie-atlas-client` repo). API: Railway (`movie-atlas-server` repo, Dockerfile).
The browser only talks to the client's domain; Next.js proxies `/api/*` to the API, so the
session cookies are first-party.

## Blockers to clear first (checked on 2026-12-18 with `server/.env`)

| Service | What was observed | What is needed |
| --- | --- | --- |
| PostgreSQL (Supabase) | `prisma migrate status`: `tenant/user ... not found` | Restore the project or create a new one; set `DATABASE_URL` (and `DIRECT_URL`) |
| Redis (Redis Cloud) | Hostname does not exist on public DNS (8.8.8.8, 1.1.1.1) | Create a new database; set `CACHE_URL` |
| Google OAuth | `redirect_uri_mismatch` for the configured callback | Register the callback URI(s) in Google Cloud Console |
| SMTP (Gmail) | Login succeeds; `EMAIL_HOST` is a raw IP address | Set `EMAIL_HOST=smtp.gmail.com` |

A new, empty database needs `npx prisma migrate deploy` (9 migrations) and a catalogue sync (step 6).

## Variables

**Railway** (see `server/.env.example`)

- `NODE_ENV=production`, `PORT`, `CLIENT_URL=https://<client-domain>`, `TRUST_PROXY_HOPS=1`, `TTL`, `LIMIT`
- `DATABASE_URL`, `DIRECT_URL`, `CACHE_URL`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (long random values, different from each other)
- `ADMIN_API_KEY` (protects `POST /api/discover/sync`)
- `TMDB_ACCESS_TOKEN`, `TMDB_API_KEY`, `INGEST_MAX_PAGES`
- `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, `EMAIL_FROM`
- `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `GOOGLE_CALLBACK_URL=https://<client-domain>/api/auth/google/callback`

**Vercel** (see `client/.env.example`). All are read at build time.

- `API_URL=https://<api-domain>/api`, `API_ORIGIN=https://<api-domain>`, `NEXT_PUBLIC_BASE_API=https://<api-domain>/api`
- `DOMAIN_URL`, `NEXT_PUBLIC_AVATAR_URL`, `NEXT_PUBLIC_BACKDROP_URL`, `NEXT_PUBLIC_POSTER_URL`,
  `NEXT_PUBLIC_SMALL_POSTER_URL`, `NEXT_PUBLIC_PERSON_URL`
- `NEXT_PUBLIC_GOOGLE_CALLBACK` is no longer used.

**Google Cloud Console**, authorized redirect URIs:

- `https://<client-domain>/api/auth/google/callback`
- for local development, whatever `GOOGLE_CALLBACK_URL` is set to (currently `http://localhost:8000/api/auth/google/callback`)

## Order (both sides must ship together: cookie and proxy behaviour changed)

1. Clear the blockers above and set the Railway and Vercel variables.
2. Apply the schema: `npx prisma migrate deploy` from `server/` against the production database.
   No migration was added by this release. The Dockerfile does not run migrations.
3. Merge `production-closure` into `main` in the server repo, push, wait for Railway to be healthy.
4. Merge and push the client repo.
5. The root `movieAtlas` repo holds a copy of both folders; push it last so it matches.
6. New database only: `POST /api/discover/sync/popular` with header `x-admin-key` (repeat for the other lists).

Existing sessions end once (cookies move to the client's domain); users sign in again.

## Smoke test

- Home, a title page and search (`the`, an Arabic word) return results.
- Sign up (the code arrives in a real inbox), log in, reload, wait 15+ minutes, reload (still signed in),
  log out, reload.
- Google sign-in returns to the client signed in.
- Rate a title, add it to the watchlist, mark it watched, edit the profile, upload an avatar.
- Privacy: set `allow_rating = false` for a test account in the database, then confirm
  `GET /api/user/<id>/rating` answers 403 without that account's cookies.
- `POST /api/discover/sync` without `x-admin-key` is refused.
- Rate limit / client IP: check which IP the API sees. If all visitors share one IP (logins throttled for
  everyone), set `TRUST_PROXY_HOPS=2`. A value of 2 lets callers who hit the Railway URL directly spoof
  the IP, so use the lowest value that works.

Do not run the E2E suite against production: it writes users, ratings and privacy flags.

## Rollback

1. Redeploy the previous Vercel and Railway deployments together (old client with new API, or the
   reverse, breaks sign-in).
2. No schema change ships, so the database needs no rollback.
3. In git, `main` stays at its current commit until the merge: client `d1fffd8`, server `daa284c`,
   root `4aab8ba`.
