// Renders compose3d.html frame by frame (30 fps) into /work/frames, serving
// /work (the recordings, three.js and the page) over a little local server.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const FPS = 30;
const ROOT = process.env.WORK ?? '/work';
const OUT = process.env.FRAMES ?? '/work/frames';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const srv = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
page.on('pageerror', (e) => console.log('PAGE ERROR', e.message));
await page.goto(`http://127.0.0.1:${srv.address().port}/compose3d.html`);
await page.waitForFunction('window.ready === true', null, { timeout: 120000 });
const total = await page.evaluate('window.TOTAL');
// The cuts, taps and keys, for the soundtrack.
fs.writeFileSync(path.join(ROOT, 'cues.json'), JSON.stringify(await page.evaluate('window.CUES'), null, 1));
const only = process.env.ONLY ? process.env.ONLY.split(',').map(Number) : null;
const times = only ?? Array.from({ length: Math.round(total * FPS) }, (_, i) => i / FPS);
for (let i = 0; i < times.length; i++) {
  await page.evaluate((t) => window.render(t), times[i]);
  await page.screenshot({ path: `${OUT}/${only ? 't' + times[i] : String(i).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 92 });
  if (i % 150 === 0) console.log('frame', i, '/', times.length);
}
await browser.close();
srv.close();
console.log('total', total.toFixed(1), 's');
