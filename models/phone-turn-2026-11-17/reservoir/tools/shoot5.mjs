// The integrated phone: paints, light styles, brightness, the lamp. Screenshots, errors, and what the cards did.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);   // stills: the lamp where it is put
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
await page.goto('file://' + page_, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const wait = ms => new Promise(r => setTimeout(r, ms));
const D = '.stack:has(#d-svg)', h = await page.$(D); await h.scrollIntoView(); await wait(500);
const pick = async name => { await page.click(`.cards .swatch[aria-label="${name}"]`); await wait(200); };
const shot = async name => { await h.screenshot({ path: `${out}/${name}.png` }); };
const log = {};
await page.evaluate(() => { window.__d.go(180, 0); window.__d.drawNow(); }); await wait(150);
const b = await h.boundingBox();
// carry the lamp to a point left of and below the mark, as seen on the back
const lampAt = async (dx, dy) => { await page.mouse.move(b.x + b.width / 2 + dx, b.y + b.height / 2 + dy); await wait(150); };
await lampAt(-55, 95); await shot('i-beige-back');
for (const n of ['Chalk', 'Mist', 'Lichen', 'Haze matte', 'Slate matte', 'Ink']) { await pick(n); await lampAt(-55, 95); await shot('i-' + n.split(' ')[0].toLowerCase() + '-back'); log[n] = await page.evaluate(() => [getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(), document.documentElement.dataset.ink, document.querySelector('#d-cards .card .picked').textContent]); }
await pick('With bloom'); await lampAt(-55, 95); await shot('i-ink-bloom');
await pick('With a faint spectrum'); await lampAt(-55, 95); await shot('i-ink-spectrum');
// brightness
const set = async v => { await page.evaluate(v => { const i = document.querySelector('.dial input'); i.value = v; i.dispatchEvent(new Event('input', { bubbles: true })); }, v); await wait(150); };
await set(0); await lampAt(-55, 95); await shot('i-ink-dark'); log.gain0 = await page.evaluate(() => window.__d.stage.lamp.intensity);
await set(2); await lampAt(-55, 95); await shot('i-ink-bright'); log.gain2 = await page.evaluate(() => window.__d.stage.lamp.intensity);
await set(1);
await pick('Haze matte'); await pick('Hairline');
await page.evaluate(() => { window.__d.go(-142, 24); window.__d.drawNow(); }); await wait(150); await page.mouse.move(5, 5); await wait(200); await shot('i-haze-34');
// registration still holds, with the mark and the lamp in
await page.evaluate(() => { window.__d.go(180, 0); window.__d.drawNow(); }); await wait(100);
log.registration = await page.evaluate(() => { const b = window.__d.bounds(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of document.querySelectorAll('#d-svg .hull')) { const r = p.getBBox(); if (!r.width) continue; x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.width); y1 = Math.max(y1, r.y + r.height); } return [b[0] - x0, b[1] - y0, b[2] - x1, b[3] - y1].map(v => +v.toFixed(2)); });
const c = await page.$('#c-stack'); await c.scrollIntoView(); await wait(300); await c.screenshot({ path: `${out}/i-sheet-haze.png` });
const a = await page.$('#sheet'); await a.scrollIntoView(); await wait(200); await a.screenshot({ path: `${out}/i-flat-haze.png` });
console.log(JSON.stringify({ errs, log }, null, 1));
await browser.close();
