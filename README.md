<p align="center">
  <img src="portfolio/screenshots/hero.jpg" alt="Movie Atlas: the home page and a film's detail page" />
</p>

<h1 align="center">Movie Atlas</h1>

<p align="center">
  A full-stack movie discovery app: browse and search a TMDB-backed catalogue, keep a watchlist,<br>
  rate and review films, and decide what other people can see.
</p>

<p align="center">
  <code>Next.js 16</code> · <code>React 19</code> · <code>NestJS 11</code> · <code>Prisma 7</code> · <code>PostgreSQL</code> · <code>TypeScript</code>
</p>

> **Status:** runs locally. Production redeployment is pending ([DEPLOYMENT.md](DEPLOYMENT.md)); there is no public
> live demo yet.

## Contents

[Features](#features) · [Screens](#screens) · [Stack](#technology-stack) · [Architecture](#system-architecture) ·
[Authentication](#authentication-and-authorization) · [Data and API](#database-and-api) ·
[Decisions](#engineering-decisions) · [Testing and security](#testing-and-security) ·
[Run it](#run-it-locally) · [Video and slides](#demo-video-and-presentation)

## Features

| | |
| --- | --- |
| **Discover** | Trending, popular, top rated and now playing rails, plus genre pages. |
| **Film pages** | Backdrop, cast and crew, trailers, images, reviews and similar films. |
| **Search** | PostgreSQL full-text search over titles and overviews, combined with substring matching. |
| **Your library** | Watchlist, watched marks and 1 to 10 ratings. |
| **Reviews** | Write a review; it sits alongside the imported ones. |
| **Profile and privacy** | Name, bio, avatar with cropping, and switches that hide your ratings or watchlist from others. |
| **Accounts** | Email sign-up with a verification code, or Google sign-in. |
| **Seven languages** | English, Arabic (right to left), German, Spanish, French, Portuguese and Chinese interfaces. |

The interface has TV pages, but the current ingestion brings in films only.

## Screens

| Film page | Rating |
| --- | --- |
| ![Interstellar detail page](portfolio/screenshots/details.jpg) | ![Ten-star rating dialog](portfolio/screenshots/rating.jpg) |
| **Reviews** | **Genre** |
| ![Review list with a new review](portfolio/screenshots/reviews.jpg) | ![Science fiction genre page](portfolio/screenshots/genre.jpg) |
| **Watchlist** | **Profile** |
| ![Watchlist page](portfolio/screenshots/watchlist.jpg) | ![Profile with ratings, watchlist and review counts](portfolio/screenshots/profile.jpg) |
| **Search** | **Arabic, right to left** |
| ![Search results for Dune](portfolio/screenshots/search.jpg) | ![Home page in Arabic](portfolio/screenshots/arabic.jpg) |

### On a phone

![Home, film page, watchlist and profile on a phone-sized screen](portfolio/screenshots/mobile.jpg)

## Technology stack

| Layer | Used |
| --- | --- |
| Web | Next.js 16 (App Router), React 19, Material UI, TanStack Query, next-intl, React Hook Form, Zod |
| API | NestJS 11, Passport (Google OAuth 2.0), JWT, class-validator, Helmet, `@nestjs/throttler`, `@nestjs/schedule` |
| Data | PostgreSQL (Neon), Prisma 7, Redis (optional) |
| Services | TMDB, Nodemailer over SMTP, Cloudinary |
| Testing | Jest, Vitest, Playwright |

## System architecture

![System architecture](portfolio/diagrams/architecture.svg)

The browser only talks to the web app. Next.js forwards `/api/*` to the NestJS API, so auth cookies stay
first-party. The API is the only thing that touches the database and third-party services.

## Authentication and authorization

![Authentication flow](portfolio/diagrams/authentication.svg)

- Passwords are hashed with bcrypt; verification codes come from a cryptographically secure generator.
- Access (15 minutes) and refresh (7 days) tokens live in `httpOnly` cookies, `secure` in production.
- Logout revokes the session on the server, so a copied cookie stops working.
- Privacy switches are enforced by the API, not just hidden in the interface.
- Authentication endpoints are rate limited. Catalogue sync endpoints need an admin key.

## Database and API

![Data model](portfolio/diagrams/data-model.svg)

REST under `/api`, grouped by module:

| Prefix | Responsibility |
| --- | --- |
| `/auth` | Sign-up, verification, login, Google, refresh, logout |
| `/title` | Film details, credits, videos, images, similar, ratings, reviews, watchlist, watched |
| `/discover` | Curated lists, genres, filtered title lists, admin-only sync |
| `/search` | Title search |
| `/user` | Profile, avatar, privacy, a user's ratings and watchlist |
| `/interests` | Followed genres |

Swagger UI is served at `/swagger` outside production.

## Engineering decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| Copy TMDB data into PostgreSQL with a scheduled job | Pages and search run on our own indexed data, independent of TMDB latency and limits | Catalogue is as fresh as the last sync |
| Same-origin `/api` proxy | First-party cookies without cross-site cookie settings | The web server carries API traffic |
| Redis is optional | Runs with nothing but a database; simpler local setup | Single API instance; a restart signs everyone out |
| Full-text search plus `ILIKE` | Full-text alone misses stop words, partial words and non-Latin titles | No dedicated search engine or typo tolerance |
| Cache catalogue fetches for an hour | Fewer database round trips for data that changes slowly | New syncs appear with a delay |

The problems behind several of these are written up in the [case study](portfolio/CASE_STUDY.md).

## Testing and security

Results recorded at local closure, 18 December 2026:

| Check | Result |
| --- | --- |
| API unit tests (Jest) | 93 passed |
| Web unit tests (Vitest) | 8 passed |
| End to end (Playwright, desktop and emulated mobile, Edge) | 41 passed, 5 skipped; two layout fixes were made afterwards |

Also in place: whitelist validation that rejects unknown fields, Helmet headers, a restricted CORS origin, and
secrets only in git-ignored env files. Not yet tested: Firefox, Safari, physical devices and screen readers.

## Run it locally

Needs Node 22+, PostgreSQL (for example Neon), a TMDB key and SMTP credentials. Google sign-in and avatar
upload also need Google OAuth and Cloudinary credentials.

```bash
cp server/.env.example server/.env    # then fill in the values
cp client/.env.example client/.env
```

API, on port 8000 by default:

```bash
cd server
npm install
npx prisma migrate deploy
npx prisma generate
npm run build
npm run start:prod
```

Web app, on port 3000 by default:

```bash
cd client
npm install
npm run build
npm start
```

### Environment

| File | Holds |
| --- | --- |
| `server/.env` | `DATABASE_URL`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `CLIENT_URL`, `ADMIN_API_KEY`, `TMDB_*`, `EMAIL_*`, `CLOUD_*`, `GOOGLE_*`, optional `CACHE_URL` |
| `client/.env` | `API_URL`, `NEXT_PUBLIC_BASE_API`, `DOMAIN_URL`, image base URLs |

A new database is empty: sign in, then `POST /api/discover/sync` with the header `x-admin-key: <ADMIN_API_KEY>`.

## Demo video and presentation

**[Watch the 80-second product film on Vimeo](https://vimeo.com/1256593236)**

The film and a recruiter-facing slide deck are built from the sources in [`portfolio/`](portfolio/README.md). The
rendered files are kept out of the repository to keep it small.

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. Film artwork belongs to its owners.

MIT License. Built by Ahmed Hassan.
