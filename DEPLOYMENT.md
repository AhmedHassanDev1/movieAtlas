# Deployment

Client: Vercel (`movie-atlas-client` repo). API: Railway (`movie-atlas-server` repo, Dockerfile).
The browser only talks to the client's domain; Next.js proxies `/api/*` to the API, so the
session cookies are first-party.

## Blockers to clear first (rechecked on 2026-12-18 with `server/.env`)

| Service | What was observed | What is needed |
| --- | --- | --- |
| PostgreSQL (Supabase) | `tenant/user ... not found` | Restore or replace the project (below) |
| Redis (Redis Cloud) | Hostname does not resolve on public DNS | Create a new database (below) |
| Google OAuth | `redirect_uri_mismatch` for the configured callback | Register the callback URIs (below) |

SMTP is fixed: `server/.env` now uses `EMAIL_HOST=smtp.gmail.com`, certificate verification is on, and Gmail
accepted a test message. Use the same host on Railway, never an IP address.

### Supabase

1. Open <https://supabase.com/dashboard>. If the old project is listed as paused, press **Restore**: the data
   comes back. If it is gone, press **New project**, pick the region closest to Railway, and save the database
   password in a password manager.
2. In the project press **Connect** and copy the **Session pooler** string (port 5432) into `DATABASE_URL`,
   with the password filled in. Prisma migrations and the app both read this one variable (`DIRECT_URL` is
   not used), and migrations fail through the transaction pooler on port 6543. Put it in `server/.env` and
   in Railway's variables, not in chat or git.
3. From `server/`: `npx prisma migrate deploy`.
4. A new project is empty: sync the catalogue after deploying (step 6 below). Old accounts and ratings only
   exist if the project was restored.

### Redis

1. Create a free database at <https://console.upstash.com> (Redis, TLS on) or <https://cloud.redis.io>, in
   the same region as Railway.
2. Set `CACHE_URL` to its connection URL, `rediss://default:<password>@<host>:<port>` (`redis://` only if
   the provider offers no TLS), in `server/.env` and Railway.
3. Redis now also stores logged out sessions. If it is unreachable, signed-in requests fail; without
   `CACHE_URL` a restart forgets logouts. Choose a plan that does not evict keys early.

### Google OAuth

In <https://console.cloud.google.com/apis/credentials> open the OAuth 2.0 client whose ID matches
`GOOGLE_CLIENT_ID` and add, exactly, under **Authorized redirect URIs**:

- `https://<client-domain>/api/auth/google/callback` (production; the client's domain, not Railway's)
- `http://localhost:3000/api/auth/google/callback` (local development)
- `http://localhost:8000/api/auth/google/callback` (the value currently in `server/.env`)

Set `GOOGLE_CALLBACK_URL` to the production URI on Railway. If the consent screen is in "Testing", add the
accounts that will sign in as test users, or publish it.

## Variables

**Railway** (see `server/.env.example`)

- `NODE_ENV=production`, `PORT`, `CLIENT_URL=https://<client-domain>`, `TRUST_PROXY_HOPS=1`, `TTL`, `LIMIT`
- `DATABASE_URL`, `CACHE_URL`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` (long random values, different from each other)
- `ADMIN_API_KEY` (protects `POST /api/discover/sync`)
- `TMDB_ACCESS_TOKEN`, `TMDB_API_KEY`, `INGEST_MAX_PAGES`
- `EMAIL_HOST=smtp.gmail.com`, `EMAIL_PORT=587`, `EMAIL_USERNAME`, `EMAIL_PASSWORD`, `EMAIL_FROM`
- `CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`,
  `GOOGLE_CALLBACK_URL=https://<client-domain>/api/auth/google/callback`

**Vercel** (see `client/.env.example`). All are read at build time.

- `API_URL=https://<api-domain>/api`, `API_ORIGIN=https://<api-domain>`, `NEXT_PUBLIC_BASE_API=https://<api-domain>/api`
- `DOMAIN_URL`, `NEXT_PUBLIC_AVATAR_URL`, `NEXT_PUBLIC_BACKDROP_URL`, `NEXT_PUBLIC_POSTER_URL`,
  `NEXT_PUBLIC_SMALL_POSTER_URL`, `NEXT_PUBLIC_PERSON_URL`
- `NEXT_PUBLIC_GOOGLE_CALLBACK` is no longer used.

## Order (both sides must ship together: cookie and proxy behaviour changed)

1. Clear the blockers above and set the Railway and Vercel variables.
2. Apply the schema: `npx prisma migrate deploy` from `server/` against the production database.
   No migration was added by this release. The Dockerfile does not run migrations.
3. Merge `production-closure` into `main` in the server repo, push, wait for Railway to be healthy.
4. Merge and push the client repo.
5. The root `movieAtlas` repo holds a copy of both folders; push it last so it matches.
6. New database only: register an account on the live site, then `POST /api/discover/sync/popular` with
   header `x-admin-key` **while signed in** (the route needs both the session and the key). Repeat per list.

Existing sessions end once (cookies move to the client's domain); users sign in again.

## Smoke test

- Home, a title page and search (`the`, an Arabic word) return results.
- Sign up (the code arrives in a real inbox), log in, reload, wait 15+ minutes, reload (still signed in),
  log out, reload.
- Google sign-in returns to the client signed in.
- Rate a title, add it to the watchlist, mark it watched, edit the profile, upload an avatar.
- Privacy: turn off "Show my ratings to others" on the edit profile page, then confirm
  `GET /api/user/<id>/rating` answers 403 without that account's cookies.
- Write a review on a title page; it appears and survives a reload.
- Log out, then replay a copied cookie against `/api/user/me`: 401.
- `/swagger` answers 404 on the API.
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
