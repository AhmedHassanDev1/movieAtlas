// Creates the verified test users the E2E suite signs in as. Refuses non-local databases.
const { Client } = require('pg');
const { hash } = require('bcrypt');
const { randomUUID } = require('crypto');

const url = process.env.DATABASE_URL;
if (!url || !['127.0.0.1', 'localhost'].includes(new URL(url).hostname)) {
  throw new Error('seed-e2e only runs against a local database: set DATABASE_URL');
}
const password = process.env.E2E_PASSWORD || 'E2e-local-only-1';
const users = [
  ['e2e@example.test', 'E2E Tester'],
  ['e2e-other@example.test', 'E2E Visitor'],
];

(async () => {
  const db = new Client({ connectionString: url });
  await db.connect();
  const passwordHash = await hash(password, 10);
  for (const [email, name] of users) {
    const { rows } = await db.query(
      `INSERT INTO "User" (id, user_name, email, password, is_verify, created_at, updated_at)
       VALUES ($1, $2, $3, $4, true, now(), now())
       ON CONFLICT (email) DO UPDATE SET user_name = $2, password = $4, is_verify = true, bio = NULL,
         allow_rating = true, allow_watchlist = true, allow_reviews = true, allow_watched = true, allow_interest = true
       RETURNING id`,
      [randomUUID(), name, email, passwordHash],
    );
    const id = rows[0].id;
    for (const table of ['Rating', 'Watchlist', 'Watched', 'Review', 'Avatar']) {
      await db.query(`DELETE FROM "${table}" WHERE user_id = $1`, [id]);
    }
    await db.query(
      `INSERT INTO "Account" (id, "userId", provider) SELECT $1, $2::text, 'Local'
       WHERE NOT EXISTS (SELECT 1 FROM "Account" WHERE "userId" = $2::text AND provider = 'Local')`,
      [randomUUID(), id],
    );
  }
  await db.end();
  console.log(`seeded ${users.length} verified users`);
})();
