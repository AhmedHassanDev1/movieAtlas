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

## Steps (in order)

Secrets go from local files into the host dashboards. Never into chat or git.

1. **Google** ([credentials](https://console.cloud.google.com/apis/credentials), the OAuth client matching
   `GOOGLE_CLIENT_ID`): add these under **Authorized redirect URIs**. If the consent screen is in "Testing",
   publish it or add your test users.
   - `https://movie-atlas-client.vercel.app/api/auth/google/callback`
   - `http://localhost:3000/api/auth/google/callback`
2. **Email.** Railway blocks SMTP below the Pro plan
   ([docs](https://docs.railway.com/networking/outbound-networking)). Without Pro: create a free
   [Brevo](https://app.brevo.com) account, verify the `EMAIL_FROM` address as a sender, create an API key and put it
   in `BREVO_API_KEY`. With Pro: leave `BREVO_API_KEY` out and SMTP is used.
3. **Merge** `production-closure` into `main` and push.
4. **Railway:** New project → Deploy from GitHub → `movieAtlas`. Settings: Root Directory `/server`, one
   replica. Variables → Raw Editor: paste `server/.env.production.local` (generated, git-ignored; remove the
   empty `BREVO_API_KEY` line if unused). Networking → Generate Domain.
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
