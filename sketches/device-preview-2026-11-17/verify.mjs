// The check: the page as the fitting room, with the template live on the laptop and the phone, in day and night.
// node verify.mjs [folder for screenshots]
// It serves the Lab's folder on 127.0.0.1 for the run (as a site would serve it), then opens the page once more from files.
import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import path from 'node:path'; import fs from 'node:fs'; import http from 'node:http';
const require = createRequire('/Users/lesz/Developer/xi-3D/'); const puppeteer = require('puppeteer-core');
const here = path.dirname(new URL(import.meta.url).pathname), lab = path.resolve(here, '../..'), shots = process.argv[2] || path.join(here, 'shots'); fs.mkdirSync(shots, { recursive: true });
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json' };
const server = http.createServer((q, r) => { const p = path.join(lab, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!p.startsWith(lab) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
await new Promise(d => server.listen(0, '127.0.0.1', d)); const base = `http://127.0.0.1:${server.address().port}/docs/device-preview-2026-11-17/index.html`;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
let fail = 0; const ok = (name, pass, got) => { console.log((pass ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); if (!pass) fail++; };
const wait = ms => new Promise(r => setTimeout(r, ms));

async function open(url, { w = 1440, h = 900, reduce = false } = {}) {
  const page = await browser.newPage(); await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 });
  const errors = []; page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e)));
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.goto(url); await page.waitForFunction('window.__dp', { timeout: 15000 }); return { page, errors };
}
const frameOf = (page, which) => page.frames().find(f => f.name() === '' && f.parentFrame() && /alcove/.test(f.url()) && f._which !== 'x' && true) && page.frames().filter(f => /alcove/.test(f.url()));
const alcove = async (page, which) => { const h = await page.$('#' + which + '-frame'); return h.contentFrame(); };
const shown = (page, which) => page.evaluate(w => getComputedStyle(document.getElementById(w + '-screen')).visibility === 'visible' && +getComputedStyle(document.getElementById(w + '-screen')).opacity > 0.9 && getComputedStyle(document.querySelector('.rig[data-dev="' + (w === 'laptop' ? 'desktop' : 'mobile') + '"]')).opacity > 0.9, which);
const toPage = (page, which, x, y) => page.evaluate((w, x, y) => { const el = document.getElementById(w + '-screen'), m = new DOMMatrix(getComputedStyle(el).transform), r = el.offsetParent.getBoundingClientRect(), p = m.transformPoint(new DOMPoint(x, y)); return [p.x + r.left, p.y + r.top]; }, which, x, y);
const pick = async (page, d) => { await page.evaluate(() => scrollTo(0, 0)); await wait(400); await page.click('.pv-dev[data-device="' + d + '"]'); await wait(200); await page.evaluate(() => document.getElementById('dev').scrollIntoView({ block: 'center' })); };
const stageOnScreen = page => page.evaluate(() => { const r = document.getElementById('dev').getBoundingClientRect(); return r.top; });

// ───── served, as a site would serve it ─────
{
  const { page, errors } = await open(base);
  ok('the page reads the shelf: Alcove', /^(Alcove)+$/.test(await page.$eval('#pv-name', e => e.textContent.trim())) && (await page.title()).includes('Alcove'));   // the store's reveal keeps a hidden copy of the name beside its lines
  ok('its links: open it alone, and its /system page', await page.evaluate(() => /alcove-standalone\.html$/.test(document.getElementById('pv-raw').href) && /alcove-system-standalone\.html$/.test(document.getElementById('pv-system').href) && !document.getElementById('pv-system').hidden));
  await page.evaluate(() => document.getElementById('dev').scrollIntoView({ block: 'center' })); await wait(300);
  ok('before the lid opens, no page is shown', !(await shown(page, 'laptop')));
  await page.screenshot({ path: path.join(shots, 'desktop-opening.png') });
  await wait(3200);
  ok('the lid opens, and Alcove is on the laptop', (await shown(page, 'laptop')) && Math.abs(await page.evaluate(() => window.__dp.st.lid) - 108) < 0.01);
  const lf = await alcove(page, 'laptop'); await lf.waitForSelector('body'); await wait(800);
  ok('the laptop\'s page sees 1204 × 753', JSON.stringify(await lf.evaluate(() => [innerWidth, innerHeight])) === '[1204,753]', await lf.evaluate(() => [innerWidth, innerHeight]));
  ok('Alcove opens in the page\'s exposure: day', (await lf.evaluate(() => document.documentElement.dataset.exposure)) === 'day');
  const edges = await page.evaluate(() => { const d = window.__dp, c = document.getElementById('gl-laptop'), g = c.getContext('webgl2'), px = new Uint8Array(4), k = c.width / c.clientWidth; d.st.raf = 0;
    const st = d.st; d.laptop.open(st.lid); const f = st.fit; d.laptop.draw({ yaw: -16, pitch: 12, target: f.target, half: f.half }, st.w, st.h, [9999, 9999, 9999]); const q = d.laptop.screenOnPage();
    const at = (i, j) => { const x = q.tl[0] + (q.tr[0] - q.tl[0]) * i + (q.bl[0] - q.tl[0]) * j, y = q.tl[1] + (q.tr[1] - q.tl[1]) * i + (q.bl[1] - q.tl[1]) * j; g.readPixels(Math.round(x * k), Math.round(c.height - y * k), 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); return px[0] + px[1] + px[2]; };
    const out = [at(0.02, 0.5), at(0.98, 0.5), at(0.5, 0.04), at(0.5, 0.97)]; d.ask(); return out; });
  ok('every edge of the page lies on the display\'s black glass', edges.every(v => v < 70), edges);
  await page.screenshot({ path: path.join(shots, 'desktop-day.png') });
  const mid = await toPage(page, 'laptop', 602, 420); await page.mouse.move(mid[0], mid[1]); await page.mouse.wheel({ deltaY: 700 }); await wait(1500);
  const y1 = await lf.evaluate(() => Math.round(scrollY)); ok('the wheel over the display scrolls the template, not the page', y1 > 100, y1);
  await lf.evaluate(() => scrollTo(0, 0)); await wait(1000);
  const link = await lf.evaluate(() => { const a = [...document.querySelectorAll('a[href]')].find(a => /plans/.test(a.getAttribute('href')) && a.getBoundingClientRect().width > 0 && a.getBoundingClientRect().top > 0 && a.getBoundingClientRect().bottom < innerHeight); if (!a) return null; const r = a.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2, a.textContent.trim()]; });
  if (link) { const p = await toPage(page, 'laptop', link[0], link[1]); await page.mouse.click(p[0], p[1]); await wait(2200); const u = (await alcove(page, 'laptop')).url(); ok('a click on "' + link[2] + '", through the glass, opens it', /plans/.test(u), u.split('/').pop()); }
  else ok('a link to click on the display', false);
  // a drag off the screen turns it; let go, and it comes back
  const r = await page.$eval('#dev', e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; });
  await page.mouse.move(r[0] + 60, r[1] + r[3] - 60); await page.mouse.down(); await page.mouse.move(r[0] + 360, r[1] + r[3] - 120, { steps: 8 });
  const turned = await page.evaluate(() => ({ ...window.__dp.st.turn })); await page.screenshot({ path: path.join(shots, 'desktop-turned.png') }); await page.mouse.up(); await wait(1300);
  const rest = await page.evaluate(() => ({ ...window.__dp.st.turn }));
  ok('a drag turns the laptop, and it comes back to face you', Math.abs(turned.yaw) > 60 && Math.abs(rest.yaw) < 0.01 && Math.abs(rest.pitch) < 0.01, { turned, rest });
  // night
  const dayBody = await page.evaluate(() => window.__dp.laptop.mats.body.color.getHexString());
  await page.click('#expo'); await wait(1200);
  const nightBody = await page.evaluate(() => window.__dp.laptop.mats.body.color.getHexString());
  ok('night: the page turns, and the laptop with it', (await page.evaluate(() => document.documentElement.dataset.theme)) === 'dark' && dayBody !== nightBody, [dayBody, nightBody]);
  ok('night: Alcove turns with it, by its own switch', (await (await alcove(page, 'laptop')).evaluate(() => document.documentElement.dataset.exposure)) === 'night');
  await page.screenshot({ path: path.join(shots, 'desktop-night.png') });
  // the phone
  await pick(page, 'mobile'); await wait(1600);
  ok('Phone: the phone takes the stage, with Alcove on it', (await shown(page, 'phone')) && !(await shown(page, 'laptop')));
  const pf = await alcove(page, 'phone'); await pf.waitForSelector('body'); await wait(800);
  ok('the phone\'s page sees 402 × 809, below its strip', JSON.stringify(await pf.evaluate(() => [innerWidth, innerHeight])) === '[402,809]', await pf.evaluate(() => [innerWidth, innerHeight]));
  ok('the phone\'s Alcove is night, and its strip takes its night ground', (await pf.evaluate(() => document.documentElement.dataset.exposure)) === 'night' && (await page.$eval('#phone-strip', e => getComputedStyle(e).backgroundColor)) === 'rgb(37, 33, 29)', await page.$eval('#phone-strip', e => getComputedStyle(e).backgroundColor));
  await page.screenshot({ path: path.join(shots, 'phone-night.png') });
  const pm = await toPage(page, 'phone', 201, 500); await page.mouse.move(pm[0], pm[1]); await page.mouse.wheel({ deltaY: 600 }); await wait(1500);
  const py = await pf.evaluate(() => Math.round(scrollY)); ok('the wheel scrolls the phone\'s template', py > 100, py);
  await page.click('#expo'); await wait(1200);
  ok('day again: the phone\'s Alcove and its strip follow', (await pf.evaluate(() => document.documentElement.dataset.exposure)) === 'day' && (await page.$eval('#phone-strip', e => getComputedStyle(e).backgroundColor)) === 'rgb(236, 230, 220)');
  await pf.evaluate(() => scrollTo(0, 0)); await wait(900); await page.screenshot({ path: path.join(shots, 'phone-day.png') });
  await pick(page, 'desktop'); await wait(900);
  ok('Desktop again: the laptop takes the stage back', (await shown(page, 'laptop')) && !(await shown(page, 'phone')));
  ok('no console errors (served)', errors.length === 0, errors.slice(0, 4));
  await page.close();
}
// ───── reduced motion: the lid is open at once ─────
{
  const { page, errors } = await open(base, { reduce: true }); await page.evaluate(() => document.getElementById('dev').scrollIntoView({ block: 'center' })); await wait(1200);
  ok('reduced motion: the lid is open at once, the page on it', (await page.evaluate(() => window.__dp.st.lid)) === 108 && (await shown(page, 'laptop')));
  ok('no console errors (reduced motion)', errors.length === 0, errors.slice(0, 4)); await page.close();
}
// ───── a phone's width ─────
{
  const { page, errors } = await open(base, { w: 390, h: 844 }); await page.evaluate(() => document.getElementById('dev').scrollIntoView({ block: 'center' })); await wait(3600);
  const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  ok('at 390 wide: no sideways scroll, and the laptop opens with its page', over <= 0 && (await shown(page, 'laptop')), over);
  await page.screenshot({ path: path.join(shots, 'narrow.png') });
  ok('no console errors (390 wide)', errors.length === 0, errors.slice(0, 4)); await page.close();
}
// ───── from files, as a double-click opens it ─────
{
  const { page, errors } = await open(pathToFileURL(path.join(here, 'index.html')).href); await page.evaluate(() => document.getElementById('dev').scrollIntoView({ block: 'center' })); await wait(3600);
  ok('from files: the laptop opens with Alcove on it', await shown(page, 'laptop'));
  const reach = await page.evaluate(() => { try { return !!document.getElementById('laptop-frame').contentDocument; } catch (e) { return false; } });
  await page.click('#expo'); await wait(2500);
  const shot = path.join(shots, 'files-night.png'); await page.screenshot({ path: shot });
  console.log('NOTE from files the page ' + (reach ? 'can' : 'cannot') + ' reach the template; see files-night.png for whether Alcove followed to night');
  ok('no console errors (from files)', errors.length === 0, errors.slice(0, 4)); await page.close();
}
await browser.close(); server.close(); process.exit(fail ? 1 : 0);
