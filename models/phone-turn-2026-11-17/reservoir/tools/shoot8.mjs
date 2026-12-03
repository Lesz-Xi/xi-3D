// Interiors, shells, the mark's own light, and the two new frames.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out, mode = 'all'] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
const t0 = Date.now(); await page.goto('file://' + page_, { waitUntil: 'load' }); const loadMs = Date.now() - t0;
const wait = ms => new Promise(r => setTimeout(r, ms));
const log = { loadMs };
const d = await page.$('.stack:has(#d-svg)'); await d.scrollIntoView(); await wait(500);
await page.evaluate(() => { window.__d.go(180, 0, 0); window.__d.drawNow(); }); await wait(300);
const pick = (card, i) => page.evaluate((card, i) => { const c = [...document.querySelectorAll('.card')].find(c => c.querySelector('h3').textContent === card); c.querySelectorAll('.swatch')[i].click(); return c.querySelector('.picked').textContent; }, card, i);
const b = await d.boundingBox(); await page.mouse.move(b.x + b.width / 2 - 40, b.y + b.height / 2 + 30); await wait(300);
log.cards = await page.evaluate(() => { const fr = document.querySelector('.stack:has(#d-svg)').getBoundingClientRect(); return [...document.querySelectorAll('.cards')].map(c => { const r = c.getBoundingClientRect(); return { h: Math.round(r.height), fits: r.bottom <= fr.bottom, frame: Math.round(fr.height) }; }); });
log.words = await page.evaluate(() => { const w = document.querySelector('#d-cards .words').getBoundingClientRect(); return { h: Math.round(w.height) }; });
if (mode === 'all') {
  await pick('Body', 5);
  for (let i = 0; i < 9; i++) { const name = await pick('Interior', i); await wait(250); await d.screenshot({ path: `${out}/d-slate-${i}-${name}.png`, clip: undefined }); }
  await pick('Body', 0); await pick('Interior', 3); await wait(200); await d.screenshot({ path: `${out}/d-beige-flax.png` });
  // shells, three-quarter, on Mist
  await pick('Body', 2); await pick('Interior', 0); await page.evaluate(() => { window.__d.go(-142, 24, 0); window.__d.drawNow(); }); await page.mouse.move(5, 5); await wait(300);
  for (let i = 0; i < 3; i++) { await page.evaluate(i => document.querySelectorAll('#d-cards .words button')[i].click(), i); await wait(250); await d.screenshot({ path: `${out}/d-shell-${i}.png` }); }
  log.shell = await page.evaluate(() => { const f = window.__d.stage.mats.frame; return { metal: f.metalness, rough: f.roughness, sheen: f.sheen, checked: [...document.querySelectorAll('#d-cards .words button')].map(b => b.getAttribute('aria-checked')) }; });
}
// the mark's own light
await page.evaluate(() => { document.querySelectorAll('#d-cards .words button')[0].click(); window.__d.go(180, 0, 0); window.__d.drawNow(); }); await pick('Body', 5); await pick('Interior', 0); await page.mouse.move(5, 5); await wait(400);
const read = () => page.evaluate(() => { const s = window.__d.stage, sw = [...document.querySelectorAll('.lampswitch')]; return { lamp: sw[0].getAttribute('aria-pressed'), mark: sw[1].getAttribute('aria-pressed'), sliderDisabled: document.querySelector('.dial input').disabled, lampPower: +s.lamp.intensity.toFixed(1), markGain: s.mark.uniforms.uGain.value, studyGain: window.__e.state.gain, ownW: +window.__d.own.w.toFixed(2), markLamp: [+s.mark.uniforms.uLamp.value.x.toFixed(2), +s.mark.uniforms.uLamp.value.y.toFixed(2)] }; });
log.bothOn = await read();
await page.click('.lampswitch'); await wait(1200); log.lampOff_a = await read(); await d.screenshot({ path: `${out}/d-lampoff-mark-a.png` });
await wait(1500); log.lampOff_b = await read(); await d.screenshot({ path: `${out}/d-lampoff-mark-b.png` });
await page.evaluate(() => document.querySelectorAll('.lampswitch')[1].click()); await wait(700); log.bothOff = await read();
await page.evaluate(() => document.querySelectorAll('.lampswitch')[1].click()); await wait(700); log.markOnly = await read();
await page.click('.lampswitch'); await wait(500);
// F and G
const f = await page.$('#f-sheet'); await f.scrollIntoView(); await wait(500); await pick('Body', 0); await wait(300); await f.screenshot({ path: `${out}/f-beige.png` });
await page.evaluate(() => document.querySelectorAll('#f-sheet .pick')[4].click()); await wait(300);
log.pickedFromSheet = await page.evaluate(() => ({ card: [...document.querySelectorAll('.card')].find(c => c.querySelector('h3').textContent === 'Interior').querySelector('.picked').textContent, tile: document.querySelector('#g-tiles .tile[aria-checked="true"]').textContent, inner: window.__d.stage.inner.key }));
await pick('Body', 6); await wait(300); await f.screenshot({ path: `${out}/f-ink.png` });
const g = await page.$('#g-tiles'); await g.scrollIntoView(); await wait(500); await pick('Body', 0); await wait(300); await g.screenshot({ path: `${out}/g-rest.png` });
const gb = await g.boundingBox(); await page.mouse.move(gb.x + gb.width / 18 * 15 + 30, gb.y + 60); await wait(600); await g.screenshot({ path: `${out}/g-lamp.png` });
await page.screenshot({ path: `${out}/page-bottom.png` });
console.log(JSON.stringify({ errs, log }, null, 1));
await browser.close();
