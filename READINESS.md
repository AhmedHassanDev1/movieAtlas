# Movie Atlas: local demo readiness (2026-12-18)

**Verdict: GO for a local demo.** Production deployment is postponed; only the cleaned `main` has been pushed, and nothing is deployed.

## Start the demo

Two terminals:

```powershell
cd server; npm run start:prod
```

```powershell
cd client; npm run start -- -p 3200
```

Open <http://localhost:3200>. The API listens on 8200 (ports 3000 and 8000 are used by another local project;
set in `server/.env` and `client/.env`). The API takes about 30 seconds to start. After changing client code or
`client/.env`, run `npm run build` first.

## Verified in the browser (Chrome, against Neon)

Google sign-in (callback on 3200), home catalogue with posters, search, title page, rating, watchlist, review,
profile edit, privacy switch (guest gets 403, owner 200), profile and watchlist pages, logout (401 afterwards).

## Verified by script (against the same API)

Email and password signup (verification mail accepted by Gmail), login, rating, watchlist, review, logout, old
cookie rejected. The script marks its test account verified in the database, because the code is held in memory.

## Other checks

| Check | Result |
| --- | --- |
| Server unit tests | 93 / 93 |
| Client unit tests | 8 / 8 |
| Type checks, server lint, builds | pass |
| E2E (before today's two layout fixes) | 41 passed, 5 skipped |

Google Cloud project `Movie atlas`: origins and redirect URIs for ports 3000, 3200, 8000 and the Vercel domain;
consent screen in "Testing" with the owner as test user.

Catalogue on Neon: trending, popular, top rated (20 each), now playing (14). The "upcoming" list is empty.

## Before the demo video

- Verification email delivery is confirmed: the owner saw it arrive in the inbox.
- Restarting the API signs you out (no Redis).
- The first poster load is slow (full-size images from TMDB); browse the pages once before recording.
- The demo account already has one rating, one watchlist entry, one review and a short bio.

## Before any push or deployment

The TMDB API key and read token were removed from the whole git history (2026-12-18). The cleaned `main` was force-pushed, but GitHub
still serves old commits by ID until GitHub Support purges them. The credentials are unchanged by choice, so copies taken earlier still work.
See [DEPLOYMENT.md](DEPLOYMENT.md).

## Known limitations

- One API instance. No Firefox, Safari, physical device or screen-reader testing.
- No delete button for reviews; only ratings and watchlist have privacy switches.
- Railway blocks SMTP below its Pro plan.
