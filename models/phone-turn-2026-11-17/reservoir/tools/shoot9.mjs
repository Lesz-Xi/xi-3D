// The four shells on three paints (one of each finish), three-quarter and back; the shell row's fit and keys.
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
const pick = (card, i) => page.evaluate((card, i) => { const c = [...document.querySelectorAll('.card')].find(c => c.querySelector('h3').textContent === card); c.querySelectorAll('.swatch')[i].click(); }, card, i);
const log = { shells: {} };
for (const [view, yaw, pitch] of [['tq', -142, 24], ['back', 180, 0]]) {
  await page.evaluate((y, p) => { window.__d.go(y, p, 0); window.__d.drawNow(); }, yaw, pitch);
  for (const [name, pi] of [['beige', 0], ['mist', 2], ['slate', 5], ['ink', 6]]) {
    await pick('Body', pi);
    for (let i = 0; i < 5; i++) {
      await page.evaluate(i => document.querySelectorAll('#d-cards .words button')[i].click(), i); await wait(180);
      await d.screenshot({ path: `${out}/${view}-${name}-${i}.png`, clip: await d.boundingBox().then(b => ({ x: b.width / 2 - 150, y: b.height / 2 - 330, width: 300, height: 660 })) });
      if (view === 'tq') log.shells[`${name}-${i}`] = await page.evaluate(() => { const f = window.__d.stage.mats.frame; return [f.metalness, f.roughness, f.clearcoat, f.clearcoatRoughness, f.sheen, f.specularIntensity].map(v => +v.toFixed(2)).join(' '); });
    }
  }
}
// the row: fits its card, and the arrow keys walk it
log.row = await page.evaluate(() => { const w = document.querySelector('#d-cards .words'), c = w.closest('.card').getBoundingClientRect(); return { fits: [...w.children].every(b => { const r = b.getBoundingClientRect(); return r.left >= c.left && r.right <= c.right; }), names: [...w.children].map(b => b.textContent), leftCards: Math.round(document.getElementById('d-cards').getBoundingClientRect().height) }; });
await page.evaluate(() => document.querySelectorAll('#d-cards .words button')[0].click()); await page.focus('#d-cards .words button[aria-checked="true"]');
await page.keyboard.press('ArrowDown'); const k1 = await page.evaluate(() => document.querySelector('#d-cards .words [aria-checked="true"]').textContent);
await page.keyboard.press('ArrowDown'); const k2 = await page.evaluate(() => document.querySelector('#d-cards .words [aria-checked="true"]').textContent);
log.keys = [k1, k2];
console.log(JSON.stringify({ errs, log }, null, 1));
await browser.close();
