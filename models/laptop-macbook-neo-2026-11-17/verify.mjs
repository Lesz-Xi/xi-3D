// The check: the model's own measures against Apple's figures, the lid on its hinge, every view, no console errors.
// node verify.mjs <folder for screenshots>
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const require = createRequire('/Users/lesz/Developer/xi-3D/'); const puppeteer = require('puppeteer-core');
const here = path.dirname(new URL(import.meta.url).pathname), shots = process.argv[2] || path.join(here, 'shots'); fs.mkdirSync(shots, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });
const errors = []; page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto(pathToFileURL(path.join(here, 'index.html')).href); await page.waitForFunction('window.__m');
let fail = 0; const ok = (name, pass, got) => { console.log((pass ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); if (!pass) fail++; };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const m = await page.evaluate(() => window.__m.stage.measure());
ok('closed, across: 297.55', near(m.closed[0], 297.55, 0.02), m.closed[0]);
ok('closed, front to back: 206.39', near(m.closed[2], 206.39, 0.02), m.closed[2]);
ok('height without feet: 12.75', near(m.withoutFeet, 12.75, 0.01), m.withoutFeet);
ok('height with feet: 14.70', near(m.withFeet, 14.70, 0.01), m.withFeet);
ok('display to base gap: 0.56', near(m.gap, 0.56, 0.02), m.gap);
ok('hinge axis: 2.94 in, 7.95 down', near(m.hinge[0], 2.94, 0.005) && near(m.hinge[1], 7.95, 0.005), m.hinge);
ok('lit area: 279.28 × 174.67', near(m.screen[0], 279.28, 0.02) && near(m.screen[1], 174.67, 0.02), m.screen);
ok('78 keys', m.keys === 78, m.keys);
ok('the lid opens past 110° without meeting the base or the table', m.limit[1] >= 110, m.limit);
ok('at 110° nothing is under the table', m.open110.lowest > -1.95, m.open110);
const parts = await page.evaluate(() => { const s = window.__m.stage, f = g => g.children.map(c => ({ tris: c.geometry.index.count / 3, bad: Array.from(c.geometry.attributes.position.array).some(v => !Number.isFinite(v)) })); return { base: f(s.base), lid: f(s.lid) }; });
ok('every part has triangles and finite points', [...parts.base, ...parts.lid].every(p => p.tris > 0 && !p.bad), { base: parts.base.length, lid: parts.lid.length, tris: [...parts.base, ...parts.lid].reduce((a, p) => a + p.tris, 0) });
// each view, drawn
for (const key of ['closed', 'open', 'side', 'under', 'mark']) {
  await page.click(`#views button[data-key="${key}"]`); await new Promise(r => setTimeout(r, 350));
  await page.screenshot({ path: path.join(shots, key + '.png') });
  const lit = await page.evaluate(() => { const c = document.getElementById('gl'), g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h), m = window.__m;
    m.stage.open(m.view.lid); m.stage.draw(m.frame(), c.clientWidth, c.clientHeight, [0, 60, 70]); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px); let n = 0; for (let i = 3; i < px.length; i += 16) if (px[i] > 200) n++; return +(n / (w * h / 4)).toFixed(3); });
  ok('view "' + key + '" draws the laptop', lit > 0.01, lit);
}
// the lid by hand, a night paint, the file
await page.evaluate(() => { const i = document.getElementById('lid'); i.value = 64; i.dispatchEvent(new Event('input')); }); await new Promise(r => setTimeout(r, 200));
ok('the slider moves the lid', await page.evaluate(() => Math.abs(window.__m.stage.angle - 64) < 0.01));
await page.click('#views button[data-key="open"]'); await page.click('#paints button[data-key="ink"]'); await new Promise(r => setTimeout(r, 700)); await page.screenshot({ path: path.join(shots, 'open-ink.png') });
await page.click('#paints button[data-key="chalk"]'); await new Promise(r => setTimeout(r, 700)); await page.screenshot({ path: path.join(shots, 'open-chalk.png') });
const o = await page.evaluate(() => { const t = window.__m.obj(); return { v: (t.match(/^v /gm) || []).length, f: (t.match(/^f /gm) || []).length, o: (t.match(/^o /gm) || []).length, nan: /NaN/.test(t) }; });
ok('the OBJ holds the model', o.v > 1000 && o.f > 1000 && !o.nan, o);
// the display: Alcove, live, on the glass
const wait = ms => new Promise(r => setTimeout(r, ms));
const shown = () => page.evaluate(() => getComputedStyle(window.__m.screenEl).visibility === 'visible');
const toPage = (x, y) => page.evaluate((x, y) => { const m = new DOMMatrix(getComputedStyle(window.__m.screenEl).transform); const p = m.transformPoint(new DOMPoint(x, y)); return [p.x, p.y]; }, x, y);
await page.click('#paints button[data-key="titanium"]'); await page.click('#views button[data-key="closed"]'); await wait(300);
ok('closed: no page shown', !(await shown()));
await page.click('#views button[data-key="open"]'); await wait(2500);
const alcove = () => page.frames().find(f => /alcove/.test(f.url()));
ok('open: Alcove is on the display', (await shown()) && !!alcove(), alcove() && alcove().url().split('/').pop());
const inner = await alcove().evaluate(() => [innerWidth, innerHeight, document.title]);
ok('the page sees a display 1204 × 753', inner[0] === 1204 && inner[1] === 753, inner);
const q = await page.evaluate(() => { const s = window.__m.stage.screenOnPage(), r = window.__m.screenEl.getBoundingClientRect(); return { s, box: [r.left, r.top, r.right, r.bottom] }; });
const inside = await page.evaluate(() => { const m = window.__m, c = document.getElementById('gl'), g = c.getContext('webgl2'), s = m.stage.screenOnPage(), d = c.width / c.clientWidth, px = new Uint8Array(4); m.stage.open(m.view.lid); m.stage.draw(m.frame(), c.clientWidth, c.clientHeight, [900, 900, 70]);
  const at = (i, j) => { const x = s.tl[0] + (s.tr[0] - s.tl[0]) * i + (s.bl[0] - s.tl[0]) * j, y = s.tl[1] + (s.tr[1] - s.tl[1]) * i + (s.bl[1] - s.tl[1]) * j; g.readPixels(Math.round(x * d), Math.round(c.height - y * d), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return px[0] + px[1] + px[2]; };
  return [at(0.02, 0.5), at(0.98, 0.5), at(0.5, 0.03), at(0.5, 0.97), at(0.5, 0.5)]; });
ok('every edge of the page lies on black glass', inside.every(v => v < 60), inside);
await page.screenshot({ path: path.join(shots, 'alcove-open.png') });
const mid = await toPage(602, 376); await page.mouse.move(mid[0], mid[1]); await page.mouse.wheel({ deltaY: 700 }); await wait(1500);
const y1 = await alcove().evaluate(() => Math.round(scrollY)); ok('the wheel scrolls the page', y1 > 100, y1);
await page.screenshot({ path: path.join(shots, 'alcove-scrolled.png') });
await alcove().evaluate(() => scrollTo(0, 0)); await wait(1200);
const link = await alcove().evaluate(() => { const a = [...document.querySelectorAll('a[href]')].find(a => /plans/.test(a.getAttribute('href')) && a.getBoundingClientRect().width > 0 && a.getBoundingClientRect().top > 0 && a.getBoundingClientRect().bottom < innerHeight); if (!a) return null; const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, a.textContent.trim()]; });
if (link) { const p = await toPage(link[0], link[1]); await page.mouse.click(p[0], p[1]); await wait(2000); ok('a click on "' + link[2] + '", through the glass, opens its page', /plans/.test(alcove() ? alcove().url() : ''), alcove() && alcove().url().split('/').pop()); }
else ok('a link to click was found on the page', false);
await page.evaluate(() => { const m = window.__m; m.view.yaw = -62; m.view.pitch = 34; m.redraw(); }); await wait(300); ok('turned far, the page stays on the glass', await shown()); await page.screenshot({ path: path.join(shots, 'alcove-turned.png') });
await page.click('#views button[data-key="mark"]'); await wait(300); ok('from behind: no page', !(await shown()));
await page.click('#views button[data-key="under"]'); await wait(300); ok('from under: no page', !(await shown()));
await page.click('#views button[data-key="open"]'); await wait(300); await page.click('#page'); await wait(200); ok('the display can be turned off', !(await shown())); await page.click('#page');
ok('no console errors', errors.length === 0, errors.slice(0, 4));
console.log(JSON.stringify(m)); await browser.close(); process.exit(fail ? 1 : 0);
