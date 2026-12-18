// Builds the architecture, auth and data-model diagrams (SVG for the README, PNG for deck and video).
// Run from the repository root:  node portfolio/scripts/diagrams.js
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, 'client/node_modules/@playwright/test'));
const out = path.join(root, 'portfolio/diagrams');
fs.mkdirSync(out, { recursive: true });

const C = { bg: '#0A0A0A', panel: '#141414', line: '#2E2E2E', red: '#E50914', text: '#FFFFFF', dim: '#B3B3B3' };
const font = [400, 700].map((w) => `@font-face{font-family:Inter;font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(
  path.join(root, `portfolio/video/node_modules/@fontsource/inter/files/inter-latin-${w}-normal.woff2`)).toString('base64')})}`).join('');

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const text = (x, y, s, size, color = C.text, weight = 400, anchor = 'start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${esc(s)}</text>`;
const box = (x, y, w, h, title, lines = [], accent = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="${C.panel}" stroke="${accent ? C.red : C.line}" stroke-width="${accent ? 2 : 1.5}"/>` +
  `<rect x="${x + 20}" y="${y + 22}" width="4" height="22" fill="${C.red}"/>` + text(x + 34, y + 40, title, 21, C.text, 700) +
  lines.map((l, i) => text(x + 20, y + 76 + i * 27, l, 16, C.dim)).join('');
const arrow = (pts, label, lx, ly, anchor = 'middle') =>
  `<polyline points="${pts}" fill="none" stroke="${C.red}" stroke-width="2" marker-end="url(#a)"/>` +
  (label ? text(lx, ly, label, 14, C.dim, 400, anchor) : '');
const svg = (h, title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="${h}" viewBox="0 0 1600 ${h}" font-family="Inter, Segoe UI, sans-serif" role="img" aria-label="${esc(title)}">
<style>${font}</style><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.red}"/></marker></defs>
<rect width="1600" height="${h}" fill="${C.bg}"/>${body}</svg>`;

const diagrams = {
  architecture: svg(900, 'System architecture', [
    box(40, 250, 250, 170, 'Browser', ['React 19, MUI', 'React Query', '7 languages, RTL']),
    box(400, 250, 330, 170, 'Next.js 16 web app', ['App Router, server rendering', 'Catalogue fetches cached 1 h', 'Proxies /api/* (same origin)'], true),
    box(840, 250, 340, 260, 'NestJS 11 API', ['Helmet, CORS, rate limiting', 'Guards: access, refresh, optional', 'Validation: whitelist DTOs', 'Auth, title, discover, search,', 'interaction and user modules', 'Scheduled jobs'], true),
    box(1300, 250, 260, 170, 'PostgreSQL', ['Neon', 'Prisma 7 ORM', 'Full-text search']),
    box(840, 60, 340, 110, 'Cache', ['Redis, or in-memory fallback']),
    box(400, 640, 260, 140, 'TMDB', ['Films, cast, videos,', 'images, reviews']),
    box(700, 640, 260, 140, 'Google OAuth 2.0', ['Passport strategy']),
    box(1000, 640, 260, 140, 'SMTP', ['Nodemailer:', 'verification codes']),
    box(1300, 640, 260, 140, 'Cloudinary', ['Avatar storage']),
    arrow('290,335 398,335', 'HTTPS', 344, 320),
    arrow('730,335 838,335', '/api/*', 784, 320),
    arrow('1180,335 1298,335', 'Prisma', 1240, 320),
    arrow('1010,250 1010,172', 'codes, logouts', 1025, 215, 'start'),
    arrow('530,640 530,560 880,560 880,512', 'ingestion every 6 h', 545, 545, 'start'),
    arrow('930,510 930,600 830,600 830,638'),
    arrow('1060,510 1060,600 1130,600 1130,638'),
    arrow('1140,510 1140,560 1430,560 1430,638'),
  ].join('')),

  authentication: svg(720, 'Authentication flow', [
    box(40, 60, 330, 170, '1. Email sign-up', ['Password hashed with bcrypt', '6-digit code from a secure RNG', 'Code expires after 10 minutes']),
    box(40, 290, 330, 140, 'Google sign-in', ['OAuth 2.0 via Passport', 'Account linked in the database']),
    box(520, 170, 360, 200, '2. Session issued', ['Access token: 15 minutes', 'Refresh token: 7 days', 'httpOnly, SameSite=Lax cookies', 'Both carry one session id'], true),
    box(1040, 60, 520, 200, '3. Every request', ['Guard verifies the JWT', 'and rejects revoked sessions', 'Public pages identify the viewer optionally,', 'so privacy settings apply to guests']),
    box(1040, 320, 520, 170, '4. Logout', ['Session id is revoked until the', 'longest token would have expired', 'Old cookies get 401']),
    box(40, 530, 1520, 140, 'Without Redis', ['Codes and revocations live in memory: one API instance, and a restart signs everyone out (tokens older than the process are refused).']),
    arrow('370,145 440,145 440,230 518,230'),
    arrow('370,360 440,360 440,300 518,300'),
    arrow('880,230 960,230 960,160 1038,160'),
    arrow('880,310 960,310 960,400 1038,400'),
  ].join('')),

  'data-model': svg(760, 'Data model', [
    box(620, 280, 360, 200, 'Title', ['TMDB id + media type (unique)', 'Metadata, popularity, rating', 'Poster and backdrop paths', 'Indexed for lists and search'], true),
    box(60, 40, 360, 140, 'Genre', ['TitleGenre join', 'UserInterest']),
    box(620, 40, 360, 140, 'Person', ['Credit: cast and crew']),
    box(1180, 40, 360, 140, 'Media', ['TitleVideo, TitleImage', 'WatchProvider, Collection']),
    box(60, 310, 360, 140, 'Discovery', ['DiscoverItem: list and rank', 'IngestionError log']),
    box(1180, 310, 360, 140, 'Reviews', ['Imported and local reviews', 'One table, source column']),
    box(620, 580, 360, 140, 'User', ['Account (Local, Google)', 'Avatar, privacy flags']),
    box(1180, 580, 360, 140, 'Interactions', ['Rating, Watchlist, Watched', 'User to Title']),
    arrow('420,110 540,110 540,330 618,330'),
    arrow('800,180 800,278'),
    arrow('1180,110 1060,110 1060,330 982,330'),
    arrow('420,380 618,380'),
    arrow('1180,380 982,380'),
    arrow('980,650 1178,650'),
    arrow('1360,580 1360,520 1060,520 1060,430 982,430'),
    arrow('800,580 800,482'),
  ].join('')),
};

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const page = await browser.newPage({ deviceScaleFactor: 2 });
  for (const [name, source] of Object.entries(diagrams)) {
    fs.writeFileSync(path.join(out, `${name}.svg`), source);
    const h = Number(source.match(/height="(\d+)"/)[1]);
    await page.setViewportSize({ width: 1600, height: h });
    await page.setContent(`<body style="margin:0">${source}</body>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log('wrote', name);
  }
  await browser.close();
})();
