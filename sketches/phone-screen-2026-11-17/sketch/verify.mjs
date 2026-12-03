// Is it possible? Two phones: Alcove under the island (as it was), and Alcove below a safe strip. On each: the page
// loads at a phone's width, scrolls under the wheel, follows a click, goes with the glass and steps out when it turns away.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi-3D/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const errs = [], log = {}, failed = [];
const expect = (ok, what) => { if (!ok) failed.push(what); };
const wait = ms => new Promise(r => setTimeout(r, ms));
for (const scheme of ['light', 'dark']) {
  const page = await browser.newPage();
  page.on('console', m => { if (m.type() === 'error') errs.push(scheme + ' console: ' + m.text()); });
  page.on('pageerror', e => errs.push(scheme + ' pageerror: ' + e.message));
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 2 });
  await page.goto('file://' + page_, { waitUntil: 'load' }); await wait(2600);
  const frames = () => page.frames().filter(f => /alcove/.test(f.url()));
  const L = log[scheme] = { frames: frames().length };
  expect(frames().length === 2, scheme + ': Alcove loads on both phones');
  const geom = i => page.evaluate(i => { const p = window.__s.phones[i], m = new DOMMatrix(getComputedStyle(p.screen).transform), r = p.stageEl.getBoundingClientRect(); return { vis: getComputedStyle(p.screen).visibility, m: [m.a, m.b, m.c, m.d, m.e + r.left, m.f + r.top] }; }, i);
  const fr = i => frames().find(f => f.parentFrame() && f.name() === '' && f._id !== undefined) && frames()[i];
  L.vp = await Promise.all(frames().map(f => f.evaluate(() => [innerWidth, innerHeight])));
  expect(L.vp.every(v => v[0] === 402), scheme + ': each page sees a 402 px viewport');
  L.strip = await page.evaluate(() => window.__s.STRIP);
  await page.screenshot({ path: `${out}/${scheme}-1-facing.png` });
  if (scheme === 'dark') { await page.close(); continue; }
  // on the second phone (the strip): wheel, then a click mapped through the strip
  const g = await geom(1), [a, b, c, d, e, f] = g.m, at = (u, v) => [a * u + c * v + e, b * u + d * v + f];
  const f1 = frames()[1];
  await page.mouse.move(...at(201, 600)); for (let i = 0; i < 6; i++) { await page.mouse.wheel({ deltaY: 220 }); await wait(120); }
  await wait(1500); L.scrollY = await f1.evaluate(() => Math.round(scrollY));
  expect(L.scrollY > 200, 'the wheel scrolls the page below the strip');
  const t = await f1.evaluate(() => { const l = [...document.querySelectorAll('a[href]')].find(x => /plans/i.test(x.getAttribute('href')) && x.getBoundingClientRect().height > 0); l.scrollIntoView({ block: 'center' }); return l.getAttribute('href'); });
  await wait(1400);
  const pt = await f1.evaluate(h => { const r = [...document.querySelectorAll('a[href]')].find(x => x.getAttribute('href') === h && x.getBoundingClientRect().height > 0).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, t);
  await page.mouse.click(...at(pt[0], pt[1] + L.strip)); await wait(2500);
  L.afterClick = frames()[1].url().split('/').pop();
  expect(/plans/.test(L.afterClick), 'a click on the glass follows the link, through the strip');
  await page.screenshot({ path: `${out}/${scheme}-2-clicked.png` });
  for (const [name, y, p] of [['far', -58, 10], ['back', 180, 0]]) { await page.evaluate((y, p) => window.__s.phones.forEach(ph => ph.go(y, p, 0)), y, p); await wait(400); L[name] = [(await geom(0)).vis, (await geom(1)).vis]; await page.screenshot({ path: `${out}/${scheme}-3-${name}.png` }); }
  expect(L.far.every(v => v === 'visible') && L.back.every(v => v === 'hidden'), 'the pages go with the glass and step out when it turns away');
  await page.close();
}
expect(errs.length === 0, 'no errors in the page');
console.log(JSON.stringify({ failed, errs, log }, null, 1));
await browser.close();
