// Turn's check: open the page (or its standalone) in headless Chrome, look at every chapter on a wide screen and a
// phone, and try what a hand would: the closer look's lines, a choice carried everywhere, the lamp, the address.
// node verify.mjs [page.html] [out dir]    (puppeteer-core from the Lab's node_modules; Chrome with Metal for WebGL)
import { createRequire } from 'node:module';
import path from 'node:path';
const require = createRequire('/Users/lesz/Developer/xi-3D/');
const puppeteer = require('puppeteer-core');
const here = path.dirname(new URL(import.meta.url).pathname);
const page_ = path.resolve(process.argv[2] || path.join(here, 'index.html')), out = process.argv[3] || '/tmp';
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const errs = [], log = {}, failed = [];
const expect = (ok, what) => { if (!ok) failed.push(what); };
const open = async (w, h, reduce, hash = '') => {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(`${w}: ${m.type()}: ${m.text()}`); });
  page.on('pageerror', e => errs.push(`${w}: pageerror: ${e.message}`));
  page.on('requestfailed', r => errs.push(`${w}: request failed: ${r.url().slice(0, 120)}`));
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  const t0 = Date.now(); await page.goto('file://' + page_ + hash, { waitUntil: 'load' }); log[`load${w}`] = Date.now() - t0;
  await wait(900); return page;
};

// 1. wide: every chapter, at rest
let page = await open(1440, 900, false);
for (const [i, sel] of ['#top', '#look', '#drawing', 'section:has(#turn)', '#light', 'section:has(#d-stage)', '#mark', '#yours', '.foot'].entries()) {
  await page.$eval(sel, e => e.scrollIntoView({ block: 'start' })); await wait(1300);
  await page.screenshot({ path: `${out}/w-${String(i).padStart(2, '0')}.png` });
}
log.wide = await page.evaluate(() => ({
  hscroll: document.documentElement.scrollWidth > innerWidth,
  statements: document.querySelectorAll('.st').length, revealed: document.querySelectorAll('.st.in').length,
  sizes: [...new Set([...document.querySelectorAll('body *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).fontSize))].sort(),
  weights: [...new Set([...document.querySelectorAll('body *')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).fontWeight))],
  current: document.querySelector('.chapters a[aria-current]')?.textContent,
}));
expect(!log.wide.hscroll, 'no sideways scroll at 1440');
expect(log.wide.revealed === log.wide.statements, 'every statement read in after scrolling past');
expect(log.wide.current === 'Yours', 'the bar underlines Yours at the end');

// 2. the closer look: each line, its pose, a choice carried everywhere
await page.$eval('#look', e => e.scrollIntoView({ block: 'start' })); await wait(600);
const names = await page.$$eval('.row > button', bs => bs.map(b => b.textContent));
for (let i = 0; i < names.length; i++) {
  await page.click(`.row:nth-child(${i + 1}) > button`); await wait(1350);
  log['look-' + names[i]] = await page.evaluate(() => ({ open: window.__look.open(), anim: !!window.__look.state.anim, lines: !document.getElementById('look-svg').classList.contains('off') }));
  if (i === 3 || i === 5) await page.screenshot({ path: `${out}/look-${names[i].toLowerCase()}.png` });
}
await page.keyboard.press('Escape'); await wait(1300); log.lookEsc = await page.evaluate(() => window.__look.open());
expect(log.lookEsc === -1, 'Esc closes the open line');
await page.click('.row:nth-child(1) > button'); await wait(300); await page.click('.row.open .swatch:nth-child(7)'); await wait(150);
await page.click('.row:nth-child(2) > button'); await wait(300); await page.evaluate(() => [...document.querySelectorAll('.row.open .words-pick button')].find(b => b.textContent === 'Titanium').click());
await page.click('.row:nth-child(3) > button'); await wait(300); await page.evaluate(() => document.querySelectorAll('.row.open .swatch')[7].click()); await wait(1400);
await page.screenshot({ path: `${out}/look-ink-titanium-turned.png` });
log.carried = await page.evaluate(() => ({ hash: location.hash, film: getComputedStyle(document.documentElement).getPropertyValue('--film').trim(), sentence: document.getElementById('yours-sentence').textContent, dLead: document.querySelector('#d-words .lead').textContent }));
expect(log.carried.hash === '#ink.titanium.turned.hairline', 'the choice is written into the address');
expect(log.carried.sentence === 'Titanium, with a turned back and a hairline of light, shown on Ink.', 'Yours names the phone chosen in the closer look');

// 3. the lamp: off, the mark's own light, both off
await page.$eval('#d-stage', e => e.scrollIntoView({ block: 'center' })); await wait(500);
const lampState = () => page.evaluate(() => ({ lamp: +window.__d.stage.lamp.intensity.toFixed(1), markGain: window.__d.stage.mark.uniforms.uGain.value, e: window.__e.state.gain, disabled: window.__d.range.disabled, lead: document.querySelector('#d-words .lead').textContent }));
log.lampOn = await lampState();
await page.click('#d-words .flip:nth-of-type(1)'); await wait(400); log.lampOff = await lampState();
await page.click('#d-words .flip:nth-of-type(2)'); await wait(400); log.bothOff = await lampState();
await page.click('#d-words .flip:nth-of-type(1)'); await page.click('#d-words .flip:nth-of-type(2)'); await wait(300); log.bothOn = await lampState();
expect(log.lampOff.lamp === 0 && log.lampOff.markGain > 0, 'lamp off: the mark keeps its light');
expect(log.bothOff.markGain === 0 && log.bothOff.disabled, 'both off: dark, and the slider stills');
// the lamp on the close mark
await page.$eval('#e-plate', e => e.scrollIntoView({ block: 'center' })); await wait(500);
const eb = await (await page.$('#e-gl')).boundingBox(); await page.mouse.move(eb.x + eb.width * 0.42, eb.y + eb.height * 0.4); await wait(700);
await page.screenshot({ path: `${out}/mark-lamp.png`, clip: { x: eb.x, y: eb.y, width: eb.width, height: eb.height } });
await page.close();

// 4. an address opens its phone; Copy link's receipt
page = await open(1440, 900, false, '#slate.ceramic.flax.spectrum');
log.fromAddress = await page.evaluate(() => document.getElementById('yours-sentence').textContent);
expect(log.fromAddress === 'Slate matte in ceramic, with a flax back and a faint spectrum of light.', 'an address opens its phone');
await page.$eval('#yours', e => e.scrollIntoView({ block: 'center' })); await wait(400); await page.click('#copy-link'); await wait(300);
log.receipt = await page.$eval('#copy-receipt', e => e.textContent);
expect(/^(Copied\.|Not copied)/.test(log.receipt), 'Copy link says what happened');
await page.close();

// 5. a phone, and reduced motion
page = await open(390, 844, true);
for (const [i, sel] of ['#top', '#look', '#drawing', '#light', '#mark', '#yours'].entries()) { await page.$eval(sel, e => e.scrollIntoView({ block: 'start' })); await wait(700); await page.screenshot({ path: `${out}/p-${i}.png` }); }
log.phone = await page.evaluate(() => ({ hscroll: document.documentElement.scrollWidth > innerWidth, plainStatements: [...document.querySelectorAll('.st')].every(s => !s.querySelector('.ln')) }));
expect(!log.phone.hscroll, 'no sideways scroll on a phone');
expect(log.phone.plainStatements, 'reduced motion: statements stay plain text');
await page.click('.row:nth-child(4) > button'); await wait(80); log.reducedPose = await page.evaluate(() => ({ anim: !!window.__look.state.anim, zoom: +Math.exp(window.__look.cur.z).toFixed(2) }));
expect(!log.reducedPose.anim && log.reducedPose.zoom === 4, 'reduced motion: the phone goes straight to its pose');
await page.close();

expect(errs.length === 0, 'no console errors');
console.log(JSON.stringify({ failed, errs, log }, null, 1));
await browser.close();
process.exit(failed.length ? 1 : 0);
