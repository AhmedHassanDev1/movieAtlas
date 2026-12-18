# E2E tests

Run against a disposable local stack only. The specs write users, ratings and privacy flags.

1. Postgres: `docker run -d --name movieatlas-e2e-pg -p 55432:5432 -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=moviehub_e2e postgres:16-alpine`
2. Schema and test users, from `server/` with `DATABASE_URL` and `DIRECT_URL` set to
   `postgresql://postgres:postgres@127.0.0.1:55432/moviehub_e2e`:
   `npx prisma migrate deploy`, `npm run build`, `node scripts/seed-e2e.js`.
3. Mail catcher (receives verification codes), from `client/`: `node e2e/support/smtp-sink.mjs`
4. API, from `client/`: `bash e2e/support/local-api.sh` (port 8100). It overrides every setting that could
   reach a real database, cache or mailbox.
5. Titles (first run only): `POST /api/discover/sync/popular` with the `x-admin-key` set in that script.
6. Client, from `client/`. All three variables must be set for both the build and the start, because
   `NEXT_PUBLIC_BASE_API` is compiled into the bundle and `client/.env` otherwise wins:

   ```bash
   export NEXT_PUBLIC_BASE_API=http://localhost:8100/api API_URL=http://localhost:8100/api API_ORIGIN=http://localhost:8100
   npx next build && npx next start -p 3100
   ```
7. Tests: `npm run test:e2e`

## Options

| Variable | Effect |
| --- | --- |
| `E2E_CHANNEL=msedge` | Use the installed Edge for the desktop and mobile projects. Needed where local security software stalls Playwright's bundled Chromium. |
| `E2E_PASSWORD` | Password of the seeded users, if you seeded a different one. |
| `E2E_AVATAR=1` | Also run the avatar upload test. It uploads to the real Cloudinary account configured for the API; delete the printed `public_id` afterwards. |

Posters, backdrops and video embeds are stubbed (`e2e/support/test.ts`), so the suite does not depend on
third-party image hosts. It therefore does not test that those images load.
