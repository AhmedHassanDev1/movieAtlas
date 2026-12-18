// Renders check frames: node stills.js <outDir> <frame> [frame...]   (bundles once)
const path = require('path');
const { bundle } = require('@remotion/bundler');
const { renderStill, selectComposition } = require('@remotion/renderer');

(async () => {
  const [out, ...frames] = process.argv.slice(2);
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src/index.tsx') });
  const composition = await selectComposition({ serveUrl, id: 'Demo' });
  for (const f of frames) {
    await renderStill({ serveUrl, composition, frame: Number(f), scale: 0.4, imageFormat: 'jpeg', output: path.join(out, `f${f.padStart(5, '0')}.jpg`) });
    console.log('frame', f);
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
