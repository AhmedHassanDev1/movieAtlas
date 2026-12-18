// Turns raw captures into the README/deck images in portfolio/screenshots.
// Run from the repository root after capture.js:  node portfolio/scripts/compose.js
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../..');
const { chromium } = require(path.join(root, 'client/node_modules/@playwright/test'));
const shots = path.join(root, 'portfolio/video/public/shots');
const out = path.join(root, 'portfolio/screenshots');
fs.mkdirSync(out, { recursive: true });

const data = (file) => `data:image/${file.endsWith('png') ? 'png' : 'jpeg'};base64,${fs.readFileSync(file).toString('base64')}`;
const img = (name) => data(path.join(shots, `${name}.jpg`));
const logo = data(path.join(root, 'client/public/Movie_Logo.png'));
const page = (body) => `<body style="margin:0;background:#0A0A0A;overflow:hidden;font-family:Inter,'Segoe UI',sans-serif;color:#fff">${body}</body>`;
const frame = (src, style) => `<img src="${src}" style="position:absolute;border-radius:14px;border:1px solid #2e2e2e;box-shadow:0 30px 80px #000c;${style}">`;

// name -> source capture, all resized to 1600x900
const desktop = { home: 'home', discover: 'discover', details: 'title', search: 'search', genre: 'genre', rating: 'rate-8',
  reviews: 'review-done', watchlist: 'watchlist', profile: 'profile', privacy: 'privacy-1', arabic: 'arabic', login: 'login' };

(async () => {
  const browser = await chromium.launch({ channel: 'msedge' });
  const p = await browser.newPage();
  const render = async (name, width, height, body, scale = 1) => {
    const ctxPage = scale === 1 ? p : await browser.newPage({ deviceScaleFactor: scale });
    await ctxPage.setViewportSize({ width, height });
    await ctxPage.setContent(page(body), { waitUntil: 'load' });
    await ctxPage.screenshot({ path: path.join(out, `${name}.jpg`), type: 'jpeg', quality: 86 });
    if (ctxPage !== p) await ctxPage.close();
    console.log('wrote', name);
  };
  for (const [name, source] of Object.entries(desktop)) {
    await render(name, 1600, 900, `<img src="${img(source)}" style="width:1600px;height:900px;display:block">`);
  }
  await render('hero', 1600, 800,
    frame(img('home-signed-in'), 'width:860px;left:820px;top:80px;transform:perspective(1800px) rotateY(-14deg)') +
    frame(img('title'), 'width:760px;left:660px;top:330px;transform:perspective(1800px) rotateY(-14deg)') +
    `<div style="position:absolute;inset:0;background:linear-gradient(90deg,#0A0A0A 34%,#0A0A0A00 58%)"></div>
     <div style="position:absolute;left:80px;top:190px"><img src="${logo}" style="width:300px">
     <div style="font-size:74px;font-weight:800;line-height:1.05;letter-spacing:-2px;margin-top:36px">Find the film.<br>Keep the<br>memory.</div>
     <div style="width:64px;height:6px;background:#E50914;margin:34px 0 22px"></div>
     <div style="font-size:24px;color:#B3B3B3">Full-stack movie discovery<br>Next.js · NestJS · PostgreSQL</div></div>`);
  await render('mobile', 1600, 1000, ['m-home', 'm-title', 'm-watchlist', 'm-profile']
    .map((n, i) => frame(img(n), `width:340px;left:${75 + i * 370}px;top:${i % 2 ? 190 : 75}px;border-radius:34px;border:8px solid #1d1d1d`)).join(''));
  await browser.close();
})();
