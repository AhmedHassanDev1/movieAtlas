# Deployment

Both apps deploy from this repository (`AhmedHassanDev1/movieAtlas`, branch `main`). The separate client and
server GitHub repositories no longer exist.

| Part | Host | Root directory | URL |
| --- | --- | --- | --- |
| Web app (Next.js) | Vercel | `client` | <https://movie-atlas-client.vercel.app> |
| API (NestJS, `server/Dockerfile`) | Railway | `server` | created in step 4 (the old one is gone) |
| Database | Neon, project `movie atlas`, branch `production` | | |

The browser only talks to the web app's domain; Next.js proxies `/api/*` to the API, so session cookies are
first-party.

## Before anything is pushed

Old commits of this public repository held the TMDB key and read token. The history was rewritten to remove them;
the cleaned `main` was force-pushed. GitHub may still serve old commits by ID until GitHub Support purges them. The owner chose to keep the same credentials, so
treat them as exposed: anyone who copied them earlier can still use them.

## Steps (in order)

Secrets go from local files into the host dashboards. Never into chat or git.

1. **Google** (project `Movie atlas`): **done.** Origins and redirect URIs for `localhost:3000`, `localhost:3200`, `localhost:8000`
   and the Vercel domain are registered. The consent screen is in "Testing": only listed test users can sign in.
2. **Email.** The app sends over SMTP (Nodemailer). Railway blocks SMTP below the Pro plan
   ([docs](https://docs.railway.com/networking/outbound-networking)): use Pro, or choose a mail provider with an
   HTTPS API before deploying.
3. **Merge** `production-closure` into `main` and push.
4. **Railway:** New project → Deploy from GitHub → `movieAtlas`. Settings: Root Directory `/server`, one
   replica. Variables → Raw Editor: paste `server/.env.production.local` (generated, git-ignored). Networking → Generate Domain.
5. **Vercel:** project `movie-atlas-client` → Settings → Git: connect `movieAtlas`; Root Directory `client`.
   Environment variables, with the Railway domain from step 4:
   - `API_URL` = `https://<api-domain>/api`
   - `API_ORIGIN` = `https://<api-domain>`
   - `NEXT_PUBLIC_BASE_API` = `https://<api-domain>/api`
   - `DOMAIN_URL` = `https://movie-atlas-client.vercel.app`
   - the `NEXT_PUBLIC_*_URL` image variables as in `client/.env.example`

   Then redeploy (these are read at build time).
6. **Catalogue:** sign up on the live site, then while signed in send `POST /api/discover/sync` with header
   `x-admin-key: <ADMIN_API_KEY>` (all five lists). The web app caches catalogue lists for an hour, so redeploy
   it or wait before judging the home page.

The schema is already on Neon (`npx prisma migrate status` from `server/` confirms). The Dockerfile does not run
migrations.

## No Redis

`CACHE_URL` is left unset, so verification codes and logged out sessions are held in the API's memory:

- Run exactly **one** API instance.
- A restart or redeploy signs everyone out (sessions older than the process are rejected, so a forgotten
  logout cannot come back) and discards unused verification codes (the user asks for a new one).

Setting `CACHE_URL` to a working Redis removes both limits; no code change.

## Smoke test

- Home, a title page and search (`the`, an Arabic word) return results.
- Sign up (the code arrives in a real inbox), verify, log out, log in, reload.
- Google sign-in returns to the site signed in.
- Rate a title, add it to the watchlist, write a review, edit the profile, upload an avatar.
- Turn off "Show my ratings to others", then `GET /api/user/<id>/rating` without cookies answers 403.
- Log out, then replay a copied cookie against `/api/user/me`: 401.
- `/swagger` answers 404 on the API; `POST /api/discover/sync` without the key is refused.
- If everyone's logins are throttled together, set `TRUST_PROXY_HOPS=2` (use the lowest value that works).

Do not run the E2E suite against production: it writes users, ratings and privacy flags.

## Rollback

Redeploy the previous Vercel and Railway deployments together. No schema change ships in a code rollback.
`main` before this release: `4aab8ba`.
