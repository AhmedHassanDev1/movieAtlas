// Captures every portfolio screenshot and interaction frame from the running demo (web :3200, API :8200).
// Creates a temporary fictional account, and removes it with everything it wrote when done.
// Run from the repository root:  node portfolio/scripts/capture.js [desktop|mobile]
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const root = path.resolve(__dirname, '../..');
const dep = (pkg, name) => require(path.join(root, pkg, 'node_modules', name));
const { chromium } = dep('client', '@playwright/test');
const { Client } = dep('server', 'pg');
const bcrypt = dep('server', 'bcrypt');
dep('server', 'dotenv').config({ path: path.join(root, 'server/.env'), quiet: true });

const BASE = process.env.DEMO_URL || 'http://localhost:3200';
const OUT = path.join(root, 'portfolio/video/public/shots');
const pick = process.argv[2];
const email = `alex.rivera.${pick || 'all'}@example.test`;
const password = 'Demo-' + crypto.randomBytes(12).toString('hex');
const failed = [];
fs.mkdirSync(OUT, { recursive: true });

async function settle(page, ms = 700) {
  await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
  await page.waitForFunction(() => [...document.images]
    .filter((i) => i.getBoundingClientRect().top < innerHeight && i.getBoundingClientRect().bottom > 0)
    .every((i) => i.complete && i.naturalWidth > 0), null, { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(ms);
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: 'jpeg', quality: 92 });
async function open(page, url, name) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await settle(page);
  if (name) await shot(page, name);
}
const only = process.env.ONLY?.split(',');
async function step(name, fn) {
  if (only && !only.includes(name)) return;
  try { await fn(); console.log('ok  ', name); } catch (e) { failed.push(name); console.log('FAIL', name, e.message.split('\n')[0]); }
}
const toText = (page, text) => page.getByText(text, { exact: true }).first()
  .evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 100));

async function cleanup(db) {
  const id = (await db.query('select id from "User" where email=$1', [email])).rows[0]?.id;
  if (!id) return;
  for (const t of ['Review', 'Rating', 'Watchlist', 'Watched', 'UserInterest', 'Avatar']) {
    await db.query(`delete from "${t}" where user_id=$1`, [id]).catch((e) => console.log('cleanup', t, e.message));
  }
  await db.query('delete from "Account" where "userId"=$1', [id]);
  await db.query('delete from "User" where id=$1', [id]);
}

(async () => {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  await cleanup(db);
  const userId = crypto.randomUUID();
  await db.query('insert into "User"(id,user_name,email,password,bio,is_verify,updated_at) values($1,$2,$3,$4,$5,true,now())',
    [userId, 'Alex Rivera', email, await bcrypt.hash(password, 10), 'Science fiction, slow burns and long end credits.']);
  await db.query('insert into "Account"(id,"userId",provider) values($1,$2,\'Local\')', [crypto.randomUUID(), userId]);
  const title = async (name) => (await db.query('select id from "Title" where title=$1', [name])).rows[0].id;
  const hero = await title('Interstellar');
  const genre = (await db.query('select g.id from "Genre" g join "TitleGenre" t on t.genre_id=g.tmdb_id group by g.id, g.name order by (g.name=\'Science Fiction\') desc, count(*) desc limit 1')).rows[0]?.id;

  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const session = async (opts) => {
      const ctx = await browser.newContext({ colorScheme: 'dark', locale: 'en-US', ...opts });
      const r = await ctx.request.post(`${BASE}/api/auth/login`, { data: { email, password } });
      if (!r.ok()) throw new Error('login ' + r.status());
      return ctx;
    };

    if (pick !== 'mobile') {
      const guest = await (await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5, colorScheme: 'dark' })).newPage();
      await step('home', async () => { await open(guest, '/en', 'home'); });
      await step('login', async () => { await open(guest, '/en/login', 'login'); });

      const ctx = await session({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1.5 });
      const api = async (method, url, data) => {
        const r = await ctx.request.fetch(BASE + '/api' + url, { method, data });
        if (!r.ok()) throw new Error(`${method} ${url} ${r.status()}`);
      };
      for (const [n, v] of [['The Dark Knight', 9], ['Dune', 8], ['Spirited Away', 9], ['The Godfather', 10], ['Project Hail Mary', 8]]) {
        await api('PUT', `/title/${await title(n)}/rating`, { value: v });
      }
      for (const n of ['The Dark Knight', 'Dune', 'Spirited Away', 'The Shawshank Redemption', 'The Green Mile', '12 Angry Men', 'Home Alone']) {
        await api('PUT', `/title/${await title(n)}/watchlist`);
      }
      // A partial rerun skips the interaction steps, so write their results here.
      if (only && !only.includes('watchlist-add')) {
        await api('PUT', `/title/${hero}/rating`, { value: 9 });
        await api('PUT', `/title/${hero}/watchlist`);
        await api('PUT', `/title/${hero}/review`, { content: 'Huge in scale, and still a story about a father keeping a promise.' });
      }
      const page = await ctx.newPage();

      await step('home-signed-in', async () => {
        await open(page, '/en', 'home-signed-in');
        await page.mouse.wheel(0, 950); await page.waitForTimeout(800); await settle(page, 1500); await shot(page, 'discover');
      });
      await step('title', async () => {
        await open(page, `/en/title/${hero}`, 'title');
        await toText(page, 'Cast'); await settle(page, 1500); await shot(page, 'title-cast');
        await page.evaluate(() => scrollTo(0, 0)); await settle(page);
      });
      await step('watchlist-add', async () => {
        await shot(page, 'watch-0');
        await page.getByRole('button', { name: /add to watch ?list/i }).first().click();
        await page.getByRole('button', { name: /in your watch ?list/i }).first().waitFor();
        await page.mouse.move(5, 500); await page.waitForTimeout(4500); await shot(page, 'watch-1');
      });
      await step('rating', async () => {
        await page.getByRole('button', { name: /^(rate|your rate.*)$/i }).or(page.locator('button:has([data-testid="StarBorderIcon"])')).first().click();
        const stars = page.getByRole('dialog').locator('.MuiRating-root').first();
        await stars.waitFor(); await page.waitForTimeout(600); await shot(page, 'rate-0');
        const box = await stars.boundingBox();
        for (let i = 1; i <= 9; i++) {
          await page.mouse.move(box.x + (box.width * (i - 0.5)) / 10, box.y + box.height / 2);
          await page.waitForTimeout(120); await shot(page, `rate-${i}`);
        }
        await page.mouse.click(box.x + box.width * 0.85, box.y + box.height / 2);
        await page.getByRole('dialog').getByRole('button', { name: /^rate$/i }).click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        await page.waitForTimeout(1200); await shot(page, 'rate-done');
      });
      await step('review', async () => {
        const write = page.getByRole('button', { name: /write a review/i });
        await write.evaluate((el) => window.scrollTo(0, el.getBoundingClientRect().top + scrollY - 260));
        await settle(page); await write.click();
        const box = page.getByRole('dialog').locator('textarea').first();
        await box.waitFor(); await box.click(); await page.waitForTimeout(500);
        const text = 'Huge in scale, and still a story about a father keeping a promise.';
        let n = 0;
        for (let i = 0; i <= text.length; i += 5) {
          await box.fill(text.slice(0, Math.min(i + 5, text.length)));
          await shot(page, `review-${String(n++).padStart(2, '0')}`);
        }
        await page.getByRole('dialog').getByRole('button', { name: /submit/i }).click();
        await page.getByRole('dialog').waitFor({ state: 'hidden' });
        await settle(page, 2000); await shot(page, 'review-done');
      });
      await step('search', async () => {
        await open(page, '/en');
        const input = page.getByPlaceholder(/search movies/i).first();
        await input.click();
        let n = 0;
        for (const ch of 'dune') {
          await input.press(ch); await page.waitForTimeout(900);
          await shot(page, `search-type-${n++}`);
        }
        await open(page, '/en/search?q=dune', 'search');
      });
      await step('genre', async () => { await open(page, `/en/interest/${genre}`, 'genre'); });
      await step('profile', async () => { await open(page, `/en/user/${userId}`, 'profile'); });
      await step('watchlist', async () => { await open(page, `/en/user/${userId}/watchlist`, 'watchlist'); });
      await step('privacy', async () => {
        await open(page, '/en/editeprofile', 'privacy-0');
        await page.getByRole('switch').or(page.getByRole('checkbox')).first().click();
        await page.waitForTimeout(1800); await shot(page, 'privacy-1');
      });
      await step('arabic', async () => { await open(page, '/ar', 'arabic'); });
    }

    if (pick !== 'desktop') {
      const m = await session({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
      for (const [n, v] of [['The Dark Knight', 9], ['Dune', 8], ['Spirited Away', 9], ['The Godfather', 10]]) {
        await m.request.put(`${BASE}/api/title/${await title(n)}/rating`, { data: { value: v } });
        await m.request.put(`${BASE}/api/title/${await title(n)}/watchlist`);
      }
      const page = await m.newPage();
      for (const [name, url] of [['home', '/en'], ['title', `/en/title/${hero}`], ['search', '/en/search?q=dune'],
        ['watchlist', `/en/user/${userId}/watchlist`], ['profile', `/en/user/${userId}`], ['arabic', '/ar']]) {
        await step('m-' + name, async () => {
          await open(page, url, 'm-' + name);
        });
      }
    }
  } finally {
    await browser.close();
    await cleanup(db);
    console.log('demo accounts left:', (await db.query('select count(*)::int n from "User" where email=$1', [email])).rows[0].n);
    await db.end();
  }
  console.log(failed.length ? 'FAILED: ' + failed.join(', ') : 'ALL CAPTURED');
})().catch((e) => { console.error(e.message); process.exit(1); });
