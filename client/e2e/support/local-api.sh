#!/usr/bin/env bash
# Starts the API for E2E against a disposable local Postgres. Run from anywhere (Git Bash).
# Every setting that could reach a real service is overridden; Cloudinary and TMDB come from server/.env.
set -e
cd "$(dirname "$0")/../../../server"
export DATABASE_URL="${E2E_DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:55432/moviehub_e2e}"
export DIRECT_URL="$DATABASE_URL" PORT=8100 CACHE_URL="" CLIENT_URL=http://localhost:3100
export LIMIT=1000 TRUST_PROXY_HOPS=2 ADMIN_API_KEY=local-e2e NODE_ENV=test
export EMAIL_HOST=127.0.0.1 EMAIL_PORT=2525 EMAIL_USERNAME=sink EMAIL_PASSWORD=sink EMAIL_FROM=e2e@example.test
export GOOGLE_CALLBACK_URL=http://localhost:3100/api/auth/google/callback
exec node dist/src/main.js
