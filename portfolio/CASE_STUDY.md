# Movie Atlas: case study

## The product

Movie Atlas is a film discovery app with personal libraries: watchlist, ratings, reviews and a public profile with
privacy controls. It is a Next.js web app and a NestJS API over PostgreSQL, with catalogue data ingested from TMDB.

It currently runs locally. A production redeployment is planned and has not happened.

![Home](screenshots/home.jpg)

## Architecture in brief

![Architecture](diagrams/architecture.svg)

## Problems solved during closure

**Logout that actually ends a session.** Clearing cookies leaves a copied token valid. Each login now carries a
session id; logout records it and every guard checks it. Without Redis the list is in memory, which would forget
revocations on restart, so the API also refuses tokens issued before the process started.

**Privacy on public pages.** Public routes still need to know who is asking. An optional-auth guard identifies the
viewer when a valid cookie exists and never rejects guests, so the owner sees their data and others get what the
privacy switches allow.

**Search that finds "the".** English full-text search drops stop words and misses partial and non-Latin titles. The
query combines `tsvector` ranking with an escaped `ILIKE` match and puts title matches first.

**Cookies across two apps.** Separate web and API origins make auth cookies third-party. The web app proxies
`/api/*`, keeping them first-party with `SameSite=Lax`. The API then has to trust the proxy hop so rate limiting
sees real client addresses.

## Verification

93 API unit tests, 8 web unit tests, and a Playwright run on desktop and emulated mobile (41 passed, 5 skipped)
at local closure.

## Limits and next steps

- Deploy: web host, API host, production database migration and an email path the host allows.
- A single API instance until Redis is configured.
- Films only; TV ingestion is not implemented.
- No review delete button in the interface.
- Untested: Firefox, Safari, physical devices, screen readers.
