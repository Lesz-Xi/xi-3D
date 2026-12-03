// Titanium with its two interiors, the lamp carried to three places; then the sheet and the close row in Titanium.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
const t0 = Date.now(); await page.goto('file://' + page_, { waitUntil: 'load' }); const loadMs = Date.now() - t0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const d = await page.$('.stack:has(#d-svg)'); await d.scrollIntoView(); await wait(500);
const pick = (card, i) => page.evaluate((card, i) => [...document.querySelectorAll('.card')].find(c => c.querySelector('h3').textContent === card).querySelectorAll('.swatch')[i].click(), card, i);
await page.evaluate(() => { window.__d.go(180, 0, 0); window.__d.drawNow(); document.querySelectorAll('#d-cards .words button')[4].click(); }); await pick('Body', 6); await wait(200);
const b = await d.boundingBox(), clip = { x: b.width / 2 - 170, y: b.height / 2 - 330, width: 340, height: 660 };
for (const [name, ii] of [['turned', 7], ['carbon', 8]]) {
  await pick('Interior', ii); let n = 0;
  for (const [dx, dy] of [[-45, 40], [50, 150], [40, -20]]) { await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy); await wait(250); await d.screenshot({ path: `${out}/ti-${name}-${n++}.png`, clip }); }
}
const mats = await page.evaluate(() => { const m = window.__d.stage.panel.material; return { aniso: m.anisotropy, hasMap: !!m.anisotropyMap, clear: m.clearcoat, rough: m.roughness }; });
const f = await page.$('#f-sheet'); await f.scrollIntoView(); await wait(500); await f.screenshot({ path: `${out}/f-ti.png` });
const g = await page.$('#g-tiles'); await g.scrollIntoView(); await wait(500); const gb = await g.boundingBox();
await page.mouse.move(gb.x + gb.width / 18 * 15 + 20, gb.y + 40); await wait(600); await g.screenshot({ path: `${out}/g-ti.png` });
console.log(JSON.stringify({ errs, loadMs, mats }));
await browser.close();
