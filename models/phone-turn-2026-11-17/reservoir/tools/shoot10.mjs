// Titanium under the lamp: back view, the pointer carried from the panel up onto the plateau.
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
await page.goto('file://' + page_, { waitUntil: 'load' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const d = await page.$('.stack:has(#d-svg)'); await d.scrollIntoView(); await wait(500);
await page.evaluate(() => { window.__d.go(180, 0, 0); window.__d.drawNow(); document.querySelectorAll('#d-cards .words button')[4].click(); }); await wait(200);
const b = await d.boundingBox(), clip = { x: b.width / 2 - 170, y: b.height / 2 - 330, width: 340, height: 660 };
let n = 0;
for (const pi of [0, 5, 6]) {
  await page.evaluate(i => [...document.querySelectorAll('.card')].find(c => c.querySelector('h3').textContent === 'Body').querySelectorAll('.swatch')[i].click(), pi);
  for (const [dx, dy] of [[-30, 60], [-40, -150], [60, -210]]) { await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy); await wait(250); await d.screenshot({ path: `${out}/ti-${n++}.png`, clip }); }
}
const frame = await page.evaluate(() => { const f = window.__d.stage.mats.frame; return { metal: f.metalness, rough: f.roughness, env: f.envMapIntensity, colour: '#' + f.color.getHexString() }; });
console.log(JSON.stringify({ errs, frame }));
await browser.close();
