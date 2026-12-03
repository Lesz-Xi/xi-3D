// A closer look: every line opened in turn, the keys, the steps, what it changes elsewhere, and reduced motion.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const log = {}; const errs = [];
for (const reduce of [false, true]) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errs.push('pageerror: ' + e.message));
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
  await page.goto('file://' + page_, { waitUntil: 'load' }); await wait(700);
  const h = await page.$('#h-stack'); const pose = () => page.evaluate(() => ({ yaw: +window.__h.cur.yaw.toFixed(1), pitch: +window.__h.cur.pitch.toFixed(1), zoom: +Math.exp(window.__h.cur.z).toFixed(2), open: window.__h.open(), anim: !!window.__h.state.anim }));
  if (reduce) {
    await page.click('.lookrow:nth-of-type(4) > button'); await wait(60); log.reducedMark = await pose();
    await page.keyboard.press('Escape'); await wait(60); log.reducedEsc = await pose();
    await page.close(); continue;
  }
  await h.screenshot({ path: `${out}/h-0-rest.png` }); log.rest = await pose();
  const names = await page.$$eval('.lookrow > button', bs => bs.map(b => b.textContent));
  for (let i = 0; i < names.length; i++) {
    await page.click(`.lookrow:nth-of-type(${i + 1}) > button`); await wait(1500);
    log[names[i]] = await pose(); await h.screenshot({ path: `${out}/h-${i + 1}-${names[i].toLowerCase()}.png` });
  }
  // the lamp, on the mark
  await page.click('.lookrow:nth-of-type(4) > button'); await wait(1500); const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width * 0.63 - 70, b.y + b.height / 2 - 60); await wait(500); await h.screenshot({ path: `${out}/h-mark-lamp.png` });
  // steps and keys
  await page.click('.looknav button:nth-child(2)'); await wait(1300); log.stepDown = await pose();
  await page.click('.looknav button:nth-child(1)'); await page.click('.looknav button:nth-child(1)'); await wait(1300); log.stepUpTwice = await pose();
  log.nav = await page.$$eval('.looknav button', bs => bs.map(b => b.disabled));
  // a choice here is the page's choice
  await page.click('.lookrow:nth-of-type(1) > button'); await wait(300); await page.click('.lookrow.open .swatch:nth-child(7)'); await wait(200);
  await page.click('.lookrow:nth-of-type(2) > button'); await wait(300); await page.evaluate(() => document.querySelectorAll('.lookrow.open .words button')[4].click());
  await page.click('.lookrow:nth-of-type(3) > button'); await wait(300); await page.click('.lookrow.open .swatch:nth-child(8)'); await wait(1400);
  log.carried = await page.evaluate(() => ({ ground: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(), body: [...document.querySelectorAll('#d-cards .picked')].map(p => p.textContent), shell: document.querySelector('#d-cards .words [aria-checked="true"]').textContent, here: [...document.querySelectorAll('.lookrow .picked')].map(p => p.textContent), inert: [...document.querySelectorAll('.more')].map(m => m.inert) }));
  await h.screenshot({ path: `${out}/h-ink-titanium-turned.png` });
  await page.keyboard.press('Escape'); await wait(1400); log.esc = await pose(); await h.screenshot({ path: `${out}/h-ink-rest.png` });
  log.fits = await page.evaluate(() => { const l = document.getElementById('h-list').getBoundingClientRect(), s = document.getElementById('h-stack').getBoundingClientRect(); return { list: Math.round(l.height), stack: Math.round(s.height), inside: l.top >= s.top && l.bottom <= s.bottom }; });
  await page.close();
}
console.log(JSON.stringify({ errs, log }, null, 1));
await browser.close();
