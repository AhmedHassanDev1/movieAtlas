// Builds ../out/Movie-Atlas-Presentation.pptx (all text and diagrams editable).
// Run from portfolio/presentation:  npm install && node build-deck.js && powershell -File export-pdf.ps1
const fs = require('fs');
const path = require('path');
const PptxGenJS = require('pptxgenjs');

const here = __dirname;
const img = (p) => path.join(here, '..', p);
const screen = (name) => img(`screenshots/${name}.jpg`);
const phone = (name) => img(`video/public/shots/${name}.jpg`);
const logo = path.join(here, '../../client/public/Movie_Logo.png');

const BG = '0A0A0A', PANEL = '151515', LINE = '303030', RED = 'E50914', WHITE = 'FFFFFF', DIM = 'B3B3B3';
const pres = new PptxGenJS();
pres.layout = 'LAYOUT_WIDE';
pres.author = 'Ahmed Hassan';
pres.title = 'Movie Atlas: software engineering case study';
pres.theme = { headFontFace: 'Segoe UI', bodyFontFace: 'Segoe UI' };

const title = (x, y, w, h, fontSize) => ({ placeholder: { options: { name: 'title', type: 'title', x, y, w, h, fontSize, bold: true, color: WHITE, align: 'left', valign: 'top', margin: 0, fontFace: '+mj-lt' }, text: '' } });
const marker = (x, y) => ({ rect: { x, y, w: 0.07, h: 0.3, fill: { color: RED } } });
pres.defineSlideMaster({ title: 'TOP', background: { color: BG }, objects: [marker(0.6, 0.47), title(0.6, 0.85, 12.1, 0.75, 34)], slideNumber: { x: 12.35, y: 7.02, w: 0.6, h: 0.3, color: '777777', fontSize: 10 } });
pres.defineSlideMaster({ title: 'SIDE', background: { color: BG }, objects: [marker(0.6, 1.17), title(0.6, 1.6, 3.7, 2.1, 34)], slideNumber: { x: 12.35, y: 7.02, w: 0.6, h: 0.3, color: '777777', fontSize: 10 } });
pres.defineSlideMaster({ title: 'HERO', background: { color: BG }, objects: [title(0.8, 2.55, 6.2, 2.1, 48)] });

const text = (s, value, x, y, w, h, o = {}) => s.addText(value, { x, y, w, h, isTextBox: true, margin: 0, fontSize: 16, color: DIM, valign: 'top', ...o });
function slide(master, kicker, heading, notes) {
  const s = pres.addSlide({ masterName: master });
  if (master !== 'HERO') text(s, kicker.toUpperCase(), 0.8, master === 'TOP' ? 0.47 : 1.17, master === 'TOP' ? 9 : 3.9, 0.3, { fontSize: 12, bold: true, charSpacing: 4, valign: 'middle' });
  s.addText(heading, { placeholder: 'title' });
  s.addNotes(notes);
  return s;
}
const picture = (s, file, x, y, w, alt, ratio = 16 / 9) => s.addImage({ path: file, x, y, w, h: w / ratio, altText: alt, shadow: { type: 'outer', color: '000000', blur: 18, offset: 6, angle: 90, opacity: 0.6 } });
const phoneShot = (s, name, x, y, w) => picture(s, phone(name), x, y, w, `${name.slice(2)} screen on a phone`, 390 / 844);
const card = (s, x, y, w, h, head, body, accent) => {
  s.addShape(pres.ShapeType.roundRect, { x, y, w, h, rectRadius: 0.08, fill: { color: PANEL }, line: { color: accent ? RED : LINE, width: accent ? 1.75 : 1 } });
  text(s, head, x + 0.22, y + 0.2, w - 0.44, 0.4, { fontSize: 17, bold: true, color: WHITE });
  if (body) text(s, body, x + 0.22, y + 0.68, w - 0.44, h - 0.78, { fontSize: 14, lineSpacingMultiple: 1.05 });
};
const link = (s, x1, y1, x2, y2) => s.addShape(pres.ShapeType.line, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1, line: { color: RED, width: 1.75, endArrowType: 'triangle' } });

let s;
// 1 Cover
s = slide('HERO', '', 'Find the film.\nKeep the memory.', 'Movie Atlas is a full-stack movie discovery app. I built the web client, the API and the data layer.');
s.addImage({ path: logo, x: 0.8, y: 1.5, w: 3.2, h: 3.2 * 65 / 404, altText: 'Movie Atlas logo' });
text(s, 'A software engineering case study\nAhmed Hassan', 0.8, 5.2, 5, 0.9, { fontSize: 18, lineSpacingMultiple: 1.2 });
picture(s, screen('home'), 7.8, 0.7, 7.4, 'Home page with trending films');
picture(s, screen('details'), 7.2, 3.55, 6.2, 'Interstellar detail page');

// 2 Overview
s = slide('SIDE', 'Product overview', 'Pick a film, keep the memory', 'The product has two halves: discovery over a TMDB catalogue, and a personal library that the user controls.');
picture(s, screen('discover'), 4.8, 1.2, 8.0, 'Genre rails on the home page');
text(s, 'Browse and search a catalogue ingested from TMDB, keep a watchlist, rate and review, and choose what others can see.', 0.6, 4.1, 3.6, 1.6);
text(s, 'Web app + REST API + PostgreSQL', 0.6, 5.9, 3.6, 0.4, { fontSize: 14, bold: true, color: WHITE });

// 3 Core experience
s = slide('TOP', 'Core user experience', 'Discover, decide, remember', 'This is the main journey: find something, open it, then keep or rate it.');
[['genre', 'Discover', 'Rails, genre pages and full-text search'], ['details', 'Decide', 'Cast, trailers, images, reviews and similar films'], ['watchlist', 'Remember', 'Watchlist, watched marks, ratings and reviews']].forEach(([name, head, body], i) => {
  const x = 0.6 + i * 4.11;
  picture(s, screen(name), x, 2.2 + i * 0.25, 3.9, `${head}: ${name} screen`);
  text(s, head, x, 4.9, 3.9, 0.45, { fontSize: 22, bold: true, color: WHITE });
  text(s, body, x, 5.45, 3.7, 0.8);
});

// 4 Feature showcase
s = slide('TOP', 'Feature showcase', 'The library is personal, the controls are real', 'Ratings are out of ten. Reviews written here sit next to imported ones. Privacy switches are enforced by the API.');
[['rating', 'Ten-point ratings'], ['reviews', 'Written reviews'], ['profile', 'Public profile'], ['privacy', 'Privacy switches']].forEach(([name, label], i) => {
  const x = 0.6 + (i % 2) * 6.2, y = 1.8 + Math.floor(i / 2) * 2.72;
  picture(s, screen(name), x, y, 4.1, label);
  text(s, label, x + 4.3, y + 0.1, 1.7, 0.8, { fontSize: 16, bold: true, color: WHITE });
});

// 5 Responsive
s = slide('SIDE', 'Responsive design', 'The same product on a phone', 'Layouts adapt to narrow screens. The interface ships in seven languages; Arabic flips the layout to right to left.');
['m-home', 'm-title', 'm-watchlist', 'm-arabic'].forEach((n, i) => phoneShot(s, n, 4.75 + i * 2.07, i % 2 ? 1.6 : 0.8, 1.92));
text(s, 'Seven languages, including Arabic with a right-to-left layout.\n\nTested on an emulated phone, not on physical devices.', 0.6, 4.1, 3.6, 2.2);

// 6 Architecture
s = slide('TOP', 'System architecture', 'Three tiers, one public origin', 'The browser only talks to Next.js, which forwards /api to NestJS. That keeps cookies first-party. Only the API touches data and third parties.');
card(s, 0.6, 2.3, 2.2, 1.6, 'Browser', 'React 19\nMaterial UI');
card(s, 3.5, 2.3, 2.7, 1.6, 'Next.js 16', 'Server rendering\n/api/* proxy', true);
card(s, 6.9, 2.3, 2.7, 1.6, 'NestJS 11', 'REST modules\nguards, jobs', true);
card(s, 10.3, 2.3, 2.4, 1.6, 'PostgreSQL', 'Neon\nPrisma 7');
link(s, 2.8, 3.1, 3.5, 3.1); link(s, 6.2, 3.1, 6.9, 3.1); link(s, 9.6, 3.1, 10.3, 3.1);
[['TMDB', 'Catalogue ingestion, every 6 hours'], ['Cache', 'Redis, or in-memory fallback'], ['Google OAuth', 'Social sign-in'], ['SMTP', 'Verification codes'], ['Cloudinary', 'Avatar storage']].forEach(([h, b], i) => {
  const x = 0.6 + i * 2.45;
  card(s, x, 5.1, 2.3, 1.45, h, b);
  link(s, 8.25, 3.9, x + 1.15, 5.1);
});

// 7 Backend
s = slide('TOP', 'Backend and API engineering', 'A modular API over a relational model', 'Six feature modules. Every request passes global guards, a validation pipe and an exception filter.');
['auth', 'title', 'discover', 'search', 'user', 'interests'].forEach((m, i) => {
  const x = 0.6 + i * 2.05;
  s.addText(`/api/${m}`, { shape: pres.ShapeType.roundRect, x, y: 1.95, w: 1.9, h: 0.6, rectRadius: 0.08, fill: { color: PANEL }, line: { color: LINE }, fontSize: 14, bold: true, color: WHITE, align: 'center', valign: 'middle' });
});
card(s, 0.6, 2.95, 3.9, 3.1, 'Request pipeline', 'Helmet and CORS\nRate limiting\nSession guards\nWhitelist validation\nException filter\nSerialised DTO responses');
card(s, 4.72, 2.95, 3.9, 3.1, 'Data', 'PostgreSQL with Prisma migrations\n\nTitles linked to genres, people, videos, images and watch providers\n\nUser interactions stored separately from catalogue data');
card(s, 8.84, 2.95, 3.9, 3.1, 'Background work', 'Scheduled TMDB ingestion\n\nManual sync behind an admin key\n\nIngestion errors are recorded\n\nPeriodic cleanup job');

// 8 Security
s = slide('TOP', 'Authentication, security and privacy', 'Sessions that can be ended, privacy the API enforces', 'Logout is the interesting part: the session id is revoked server side, so copied cookies stop working.');
[['Sign in', 'Email with a 6-digit code, or Google OAuth 2.0. Passwords hashed with bcrypt.'],
  ['Session', 'Access token 15 min and refresh token 7 days, in httpOnly cookies.'],
  ['Logout', 'The session id is revoked, so an old cookie gets 401.'],
  ['Privacy', 'Guests cannot read hidden ratings or watchlists, even by calling the API.']].forEach(([h, b], i) => {
  card(s, 0.6 + i * 3.08, 2.1, 2.85, 2.4, h, b, i === 2);
  if (i) link(s, 0.6 + i * 3.08 - 0.23, 3.3, 0.6 + i * 3.08, 3.3);
});
text(s, 'Also in place', 0.6, 5.0, 3, 0.4, { fontSize: 18, bold: true, color: WHITE });
text(s, 'Rate limits on authentication endpoints  •  Unknown request fields rejected  •  Secrets kept in git-ignored env files  •  Swagger disabled in production', 0.6, 5.5, 12, 0.8);

// 9 Testing
s = slide('TOP', 'Testing and quality assurance', 'Checked at three levels', 'These are the results recorded at local closure on 18 December 2026. Two small layout fixes were made after the end-to-end run.');
[['93', 'API unit tests passed', 'Jest: auth, guards, services and controllers'], ['8', 'web unit tests passed', 'Vitest'], ['41', 'end-to-end tests passed', 'Playwright on desktop and emulated mobile in Edge; 5 skipped']].forEach(([n, label, body], i) => {
  const x = 0.6 + i * 4.11;
  text(s, n, x, 1.9, 3.8, 1.5, { fontSize: 96, bold: true, color: RED });
  text(s, label, x, 3.5, 3.8, 0.45, { fontSize: 20, bold: true, color: WHITE });
  text(s, body, x, 4.05, 3.6, 0.9);
});
text(s, 'Not yet covered: Firefox, Safari, physical devices, screen readers. Two layout fixes landed after the end-to-end run.', 0.6, 5.8, 12, 0.5, { fontSize: 14 });

// 10 Challenges
s = slide('TOP', 'Engineering challenges', 'Problems that shaped the design', 'Pick one or two of these to discuss in depth.');
s.addTable([
  [{ text: 'Problem' }, { text: 'What I did' }, { text: 'Trade-off' }].map((c) => ({ ...c, options: { bold: true, color: WHITE, fill: { color: '2A0C0E' } } })),
  ['Clearing cookies does not end a session', 'Revocable session id; tokens older than the process are refused without Redis', 'A restart signs everyone out'],
  ['Public pages must still respect privacy', 'Optional-auth guard identifies the viewer without rejecting guests', 'One more guard to reason about'],
  ['Full-text search misses "the" and partial words', 'tsvector ranking combined with an escaped ILIKE match', 'No typo tolerance'],
  ['Web and API origins make cookies third-party', 'Next.js proxies /api/* so cookies are first-party', 'API traffic passes through the web server'],
], { x: 0.6, y: 1.9, w: 12.1, colW: [3.7, 5.3, 3.1], rowH: 0.72, fontSize: 14, color: DIM, fill: { color: PANEL }, border: { type: 'solid', color: LINE, pt: 1 }, valign: 'middle', margin: 0.1 });

// 11 Status
s = slide('TOP', 'Project status', 'Ready as a local demo, deployment next', 'Be explicit: there is no public deployment at the moment.');
[['Done', 'Runs locally end to end\nGoogle sign-in and email verification\nUnit and end-to-end tests\nDocumentation, demo film, this deck'],
  ['Next: deployment', 'Host the web app and the API\nApply migrations to production\nUse an email path the host allows\nSmoke test the public URL'],
  ['Later', 'Redis for more than one API instance\nTV ingestion\nReview deletion in the interface\nCross-browser and accessibility passes']].forEach(([h, b], i) => card(s, 0.6 + i * 4.11, 2.1, 3.9, 3.0, h, b, i === 1));

// 12 Close
s = slide('HERO', '', 'Thank you.\nQuestions?', 'Offer a live walkthrough: it runs locally.');
s.addImage({ path: logo, x: 0.8, y: 1.5, w: 3.2, h: 3.2 * 65 / 404, altText: 'Movie Atlas logo' });
text(s, 'github.com/AhmedHassanDev1/movieAtlas', 0.8, 5.0, 6, 0.4, { fontSize: 18, color: WHITE, hyperlink: { url: 'https://github.com/AhmedHassanDev1/movieAtlas' } });
text(s, 'This product uses the TMDB API but is not endorsed or certified by TMDB. Film artwork belongs to its owners.', 0.8, 6.7, 8, 0.4, { fontSize: 11 });
['m-title', 'm-profile'].forEach((n, i) => phoneShot(s, n, 8.2 + i * 2.35, i ? 1.55 : 0.9, 2.15));

fs.mkdirSync(path.join(here, '../out'), { recursive: true });
pres.writeFile({ fileName: path.join(here, '../out/Movie-Atlas-Presentation.pptx') }).then((f) => console.log('wrote', f));
