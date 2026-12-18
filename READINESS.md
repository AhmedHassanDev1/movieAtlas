# Movie Atlas: closure report (2026-12-18)

**Verdict: HOLD.** The code is ready. It is not deployed: that needs approval, a new Railway service, a Google
redirect URI and an email path that works on Railway. `main` is unchanged and nothing has been pushed.

## Verified locally and on Neon

| Check | Result |
| --- | --- |
| Server unit tests | 95 / 95 |
| Client unit tests | 8 / 8 |
| E2E, desktop + emulated mobile, Edge | 41 passed, 5 skipped (35 in the full run; 6 that failed on test setup passed on rerun) |
| Type checks, `nest build`, `next build` | pass |
| Lint | server clean; client 0 errors, warnings only |
| `npm audit` | 0 in root, client and server production dependencies (server dev tools: 19 moderate, last checked earlier) |
| Neon: 9 migrations; signup, login, profile, privacy, rating, watchlist, review, logout, old cookie rejected | pass (test user removed) |
| Secrets in git history | none, **except TMDB credentials** (below) |

The E2E run covers registration with an emailed code (local mail catcher). Avatar upload passed against the real
Cloudinary account in an earlier run; that code has not changed.

## Blocking

1. **Google sign-in:** Google answers `redirect_uri_mismatch` for every callback URL of this app.
2. **Email in production:** Railway blocks SMTP below Pro. SMTP itself was accepted by Gmail locally; arrival
   in the inbox was not confirmed. The Brevo path is unit tested only.
3. **API hosting:** the old Railway app answers "Application not found".
4. **Web hosting:** the Vercel site is up but runs the old version and its `/api` calls fail.

## Act on this

The TMDB API key and read token are in this **public** repository's history (`server/data/seed.tmdb.mjs`, two old
commits). Regenerate them at <https://www.themoviedb.org/settings/api>, then update `server/.env` and Railway.

## Known limitations (not blocking)

- No Redis: one API instance; restarts sign everyone out.
- No Firefox, Safari, physical device or screen-reader testing.
- Submitting a review replaces your earlier one; no delete button. Only ratings and watchlist have privacy
  switches. List `limit` parameters are unbounded.
- Catalogue lists are cached by the web app for an hour.
- Neon holds a 20-title sample until the catalogue is synced. Old Supabase data was not moved.

Deployment steps: [DEPLOYMENT.md](DEPLOYMENT.md).
