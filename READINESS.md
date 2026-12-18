# Movie Atlas: readiness report (2026-12-18)

**Verdict: HOLD.** The code is ready to merge and the database is now on Neon. It cannot be deployed yet: the
Redis address does not exist, and Google rejected the OAuth callback when last checked. Deployment has not been approved.
Nothing was pushed or deployed, and `main` is untouched in all three repositories.

## Evidence (local, final build)

| Check | Result |
| --- | --- |
| Server unit tests (Jest) | 92 / 92 passed |
| Client unit tests (Vitest) | 8 / 8 passed |
| E2E, desktop + emulated mobile, Microsoft Edge | 41 passed, 5 skipped, 0 failed |
| Avatar upload E2E against the real Cloudinary account | passed (earlier run: 42 passed, 4 skipped); test image deleted afterwards |
| Client `tsc`, `next build` | pass |
| Server `tsc`, `nest build`, `eslint` | pass |
| `npm audit --omit=dev` (server) | **0 vulnerabilities** (was 44 moderate) |
| `npm audit` (server, with dev tools) | 19 moderate, all under `jest` and `@nestjs/cli` |
| `npm audit` (client, all) | 0 vulnerabilities |
| Server production Docker image, rebuilt after the upgrade | starts, serves data, `/swagger` answers 404 |
| Server lockfile under npm 10 and 11 | `npm ci` accepted |
| axe-core (WCAG 2 A/AA), 11 screens and dialogs, desktop and mobile | no A/AA violations |

E2E used a disposable local Postgres, an in-memory cache, a local mail catcher and stubbed images.

## Real-service checks

| Service | Result |
| --- | --- |
| SMTP (Gmail) | Certificate verified; a test verification mail from the app account to itself was **accepted** (`250 OK`). Check that inbox to confirm arrival. Registration on a deployed site is still to be tested. |
| Cloudinary | Upload and delete succeeded. |
| TMDB | Catalogue sync worked against the test database. |
| Google OAuth | `redirect_uri_mismatch`. Sign-in not verified. |
| Redis | Failed: the new hostname does not exist on public DNS (checked on 8.8.8.8 and 1.1.1.1). |
| PostgreSQL (Neon) | **Passed.** 9 migrations applied. Against the built API: signup, login, profile, privacy, rating, watchlist, review, logout and rejection of the old cookie. Test user removed; a 20-title catalogue sample remains. |

The Neon run used the in-memory cache in place of Redis, and marked the test account verified directly in the
database. The built client served the home and title pages with Neon data.

## Changed since the previous report

- **Email TLS:** certificate verification restored; STARTTLS is required on port 587; `EMAIL_HOST` in
  `server/.env` changed from an IP address to `smtp.gmail.com`.
- **Logout:** revokes the session in Redis, so copied access and refresh cookies stop working. The client's
  logout route now forwards the cookies (before, the API never received them).
- **Privacy:** switches for ratings and watchlist on the edit profile page.
- **Reviews:** a form on each title page. Input is trimmed and limited to 5000 characters.
- **Logo:** reads "MOVIE ATLAS" (the L and T of the existing artwork exchanged). Review cards pointed at a
  logo file that did not exist; fixed.
- **API docs:** Swagger is served outside production only.
- **Lint:** the server config was fully commented out. It is restored and its findings fixed, including
  silently swallowed catalogue sync errors and discovery queries that ran one after the other.
- **Dependencies:** `@nestjs-modules/mailer` 4.0.0 (no longer installs `mjml`), with `handlebars` now a
  direct dependency and its `glob` overridden to `^14.0.9`.
- **Accessibility:** image alt text, rating dialog name, link contrast, page headings.

## Not verified

- Firefox and Safari/WebKit: their Playwright executables disappear after installation on this machine.
  Mobile is emulated; no physical device; no screen-reader pass.
- Vercel and Railway configuration, deployment and production smoke tests.

## Remaining risks

- If Redis is unreachable, signed-in requests fail (revocation fails closed). Without `CACHE_URL`, a restart
  forgets logouts. With the current dead `CACHE_URL`, running the API locally with `server/.env` fails for
  signed-in users.
- Sessions issued before this release carry no session id and cannot be revoked; deploying signs everyone out.
- Submitting a review replaces your earlier one for that title; the form prefills it only when it is among
  the reviews shown on the page. There is no delete button (the API supports deletion).
- Only ratings and watchlist have privacy switches; the other `allow_*` columns are not enforced anywhere.
- List `limit` parameters are unbounded.
- `TRUST_PROXY_HOPS` must be checked after deploy.
- Heading levels skip in places (axe best-practice, not a WCAG failure).
- The root repository duplicates `client/` and `server/`; commit them together.
- `client/scratch/*.js` (old one-off scripts) are still tracked.

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md). Both apps must ship together.
