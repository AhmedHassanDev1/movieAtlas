# Movie Atlas: readiness report (2026-12-18)

**Verdict: HOLD.** The code is ready to merge. It cannot be deployed yet: the configured production
database and Redis no longer answer, and Google rejects the OAuth callback. Nothing was pushed or
deployed, and `main` is untouched in all three repositories.

## Evidence (local, final build)

| Check | Result |
| --- | --- |
| Server unit tests (Jest) | 88 / 88 passed |
| Client unit tests (Vitest 4.1.12) | 8 / 8 passed |
| E2E, desktop + emulated mobile, Microsoft Edge | 38 passed, 4 skipped by design, 0 failed |
| Rating / watchlist specs repeated 4 times | 12 / 12 passed |
| Client `tsc`, `eslint`, `next build` | pass (41 unused-variable warnings) |
| Server `tsc`, `nest build` | pass |
| Server production Docker image | builds, starts, serves data, refuses unauthenticated sync, contains no `.env` |
| Client `npm audit` (all dependencies) | 0 vulnerabilities |
| Server `npm audit --omit=dev` | 0 critical, 0 high, 44 moderate |
| Server `npm audit` (with dev) | 0 critical, 0 high, 61 moderate |
| `npm ci` under npm 10 | both lockfiles accepted |

The server's `eslint.config.mjs` is entirely commented out (older than this work), so `npm run lint`
checks nothing there. A one-off run with recommended rules found 15 unused variables and 8 `prefer-const`.

E2E used a disposable local Postgres, an in-memory cache, a local mail catcher and stubbed images.

E2E covers: registration with an emailed code and a wrong code, login, logout, session after reload,
access-token refresh, protected routes, ratings, watchlist, watched, review create/edit/delete
authorization, profile editing, privacy, search, title page and 404.

## Real-service checks

| Service | Result |
| --- | --- |
| SMTP (Gmail) | Authentication succeeds, with the current settings and with `smtp.gmail.com` under strict TLS. **No message was delivered**: the test send failed certificate validation against the configured raw IP, and the retry failed on a DNS timeout. Inbox delivery is unverified. |
| Google OAuth | `redirect_uri_mismatch` for the configured callback. Sign-in not verified. |
| Redis | Failed: the hostname does not exist on public DNS. |
| PostgreSQL (Supabase) | Failed: `tenant/user ... not found`. |
| Cloudinary avatar upload | Not run (`E2E_AVATAR=1` enables it). |

## Dependency advisories

| Package | Exposure | Action |
| --- | --- | --- |
| `nodemailer` (high) | Sends to the address a visitor types at sign-up | Upgraded to 10.6.7 |
| `effect` via `prisma`, `@prisma/config` (high) | Prisma CLI configuration, not the request path | Overridden to `^3.22.6` |
| `@railway/cli` > `tar` (critical, dev) | Unused dev dependency; latest CLI still pins the old `tar` | Removed |
| `vitest`, `tinypool` (critical, client dev) | Test runner only | Upgraded to 4.1.12 |
| `css-what` chain via `@nestjs-modules/mailer` > `mjml` (moderate) | MJML adapter is not used (Handlebars) | Accepted |
| `glob` / `minimatch` chains (moderate) | Patterns are not user-controlled | Accepted; needs a major mailer upgrade |

## Fixed in this closure

- **Privacy:** hidden ratings and watchlists answer 403 to everyone but the owner; hidden counts are not
  disclosed. Profile updates no longer return the password hash.
- **Sessions and state:** hydration error for signed-in users; header still signed out after email
  verification; early clicks on Rate/Watchlist sending members to login; a stale request restoring the old
  rating.
- **Accessibility:** focus rings, names for icon controls, keyboard-reachable language and watchlist
  controls, no buttons inside links, one `main` landmark, contrast, numeric keyboard for the code.
- **UI:** cards, profile, profile editing, rating dialog, toasts and error pages, in all seven locales;
  dead buttons removed.
- **Deployment:** `npm ci` failed in the production image; no `.dockerignore`.

Before and after screenshots are in `qa-screenshots/` (local only, not committed).

## Not verified

- Firefox and Safari/WebKit: their Playwright executables disappear after installation on this machine
  (Avast is running; suspected cause). Mobile is emulated; no physical device.
- No screen-reader pass and no full WCAG audit.
- Vercel and Railway configuration, deployment and production smoke tests.

## Remaining risks

- Privacy flags are enforced, but no screen or endpoint lets a user change them.
- There is no form for writing reviews; the API works and is tested.
- SMTP is configured with `tls.rejectUnauthorized: false`. After `EMAIL_HOST=smtp.gmail.com`, remove that
  line in `server/src/auth/auth.module.ts`.
- Logout deletes cookies but does not revoke issued tokens.
- Swagger (`/swagger`) is public; list `limit` parameters are unbounded.
- `TRUST_PROXY_HOPS` must be checked after deploy.
- The logo image reads "MOVIE ALTAS".
- Local npm 11 drops lockfile entries that npm 10 needs. After any `npm install`, run
  `docker build` (or `npm ci` with npm 10) before pushing.
- The root repository duplicates `client/` and `server/`; the two copies have to be committed together.
- `client/scratch/*.js` (old one-off translation scripts) are still tracked.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md). Both apps must ship together; users sign in again once.
