// The check: open the model in headless Chrome (Metal, so WebGL is real), hold it to its figures, try every view.
// node verify.mjs [folder for screenshots]       (puppeteer-core from xi-3D's node_modules; npm install once in xi-3D)
// Sections 1–3 work for any model. Section 4 holds this model to its published figures: rewrite it for each model.
import { createRequire } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../package.json')); const puppeteer = require('puppeteer-core');
const shots = path.resolve(process.argv[2] || path.join(here, 'shots')); fs.mkdirSync(shots, { recursive: true });
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });
const errors = []; page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); }); page.on('pageerror', e => errors.push(String(e))); page.on('requestfailed', r => errors.push('failed to load ' + r.url()));
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.goto(pathToFileURL(path.join(here, 'index.html')).href); await page.waitForFunction('window.__m', { timeout: 15000 });
const wait = ms => new Promise(r => setTimeout(r, ms));
let fail = 0, pass = 0; const ok = (name, good, got) => { console.log((good ? 'PASS ' : 'FAIL ') + name + (got !== undefined ? '  ' + JSON.stringify(got) : '')); good ? pass++ : fail++; };
const near = (a, b, tol = 0.005) => Math.abs(a - b) <= tol;
// share of the frame's pixels that are not the page's ground (the model drew), and that are ink (lines drew)
const look = () => page.evaluate(() => { const m = window.__m, c = document.getElementById('gl'); m.stage.draw(m.frame(), c.clientWidth, c.clientHeight, [0, 0, 1, 0]);
  const g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
  let drawn = 0, ink = 0, n = 0; for (let i = 0; i < px.length; i += 16) { n++; if (px[i + 3] > 200) { drawn++; if (px[i] + px[i + 1] + px[i + 2] < 120) ink++; } } return { drawn: +(drawn / n).toFixed(3), ink: +(ink / n).toFixed(4) }; });

// ───── 1. It builds ─────
const m = await page.evaluate(() => window.__m.stage.measure());
ok('every part has triangles, every point is finite', m.triangles > 0 && m.finite, { triangles: m.triangles });
ok('every figure names its source', await page.evaluate(() => MODEL.F.list.every(f => Object.keys(XI3D.SOURCES).includes(f.source))), await page.evaluate(() => MODEL.F.list.length + ' figures'));

// ───── 2. Every view draws, rendered and drawn ─────
const views = await page.evaluate(() => MODEL.VIEWS.map(v => v.key));
for (const key of views) {
  await page.click(`#views button[data-key="${key}"]`); await wait(150);
  const r = await look(); ok(`view "${key}" draws the model`, r.drawn > 0.02, r); await page.screenshot({ path: path.join(shots, key + '.png') });
}
await page.click(`#views button[data-key="${views[0]}"]`); await page.click('#modes button[data-key="drawing"]'); await wait(150);
const d = await look(); ok('the drawing draws its edges in ink', d.ink > 0.002, d); await page.screenshot({ path: path.join(shots, 'drawing.png') });
await page.click('#modes button[data-key="render"]');

// ───── 3. The file ─────
const o = await page.evaluate(() => { const t = window.__m.obj(); return { v: (t.match(/^v /gm) || []).length, f: (t.match(/^f /gm) || []).length, o: (t.match(/^o /gm) || []).length, nan: /NaN|Infinity/.test(t) }; });
ok('the OBJ holds the model', o.v > 100 && o.f > 100 && !o.nan, o);

// ───── 4. The figures: this model's own (rewrite for each model) ─────
const E = await page.evaluate(() => MODEL.EXPECT);
ok(`roof: top at ${E.roofTop}, underside at ${E.roofUnderside}`, near(m.parts.roof.max[1], E.roofTop) && near(m.parts.roof.min[1], E.roofUnderside), [m.parts.roof.max[1], m.parts.roof.min[1]]);
ok(`roof reaches ${+E.roofSouthEdge.toFixed(3)} south of the north grid line`, near(m.parts.roof.max[2], E.roofSouthEdge), m.parts.roof.max[2]);
ok(`footprint east–west: ${E.footprintX}`, near(m.parts.slab.max[0] - m.parts.slab.min[0], E.footprintX), +(m.parts.slab.max[0] - m.parts.slab.min[0]).toFixed(4));
const geo = await page.evaluate((E) => {
  const s = window.__m.stage, T = THREE, ray = new T.Raycaster(), hits = (o, dir) => { ray.set(new T.Vector3(...o), new T.Vector3(...dir).normalize()); return ray.intersectObjects(s.root.children, false); };
  const columns = s.root.children.filter(c => c.name === 'column').length;
  // the first floor: a ray down through the middle of a bay lands on its top at the first floor's level
  const floor = hits([3, 5, 3], [0, -1, 0]).find(h => h.object.name === 'slab'), floorAt = floor ? +floor.point.y.toFixed(4) : null;
  // the north windows are true holes: a ray from the north at sill + 0.5, through each bay's middle, meets glass before any wall
  const through = []; for (const y of [1.4, 3.6 + 1.4]) for (const x of [3, 9, 15]) { const h = hits([x, y, -20], [0, 0, 1]); through.push(h.length && h[0].object.name === 'glass'); }
  // and between windows the wall is solid
  const solid = hits([6, 1.4, -20], [0, 0, 1])[0];
  return { columns, floorAt, windows: through.filter(Boolean).length, wallBetween: solid && solid.object.name };
}, E);
ok(`${E.columns} columns`, geo.columns === E.columns, geo.columns);
ok(`the first floor's top is at ${E.firstFloor}`, geo.floorAt !== null && near(geo.floorAt, E.firstFloor), geo.floorAt);
ok(`${E.northWindows} north windows, each a true opening`, geo.windows === E.northWindows, geo.windows);
ok('between the windows the north wall is solid', geo.wallBetween === 'wall', geo.wallBetween);

// the sun: the formula against known positions, then the shadow moving across the model
const sun = await page.evaluate(() => ({ equator: XI3D.sun(0, XI3D.dayOf(3, 20), 12).altitude, london: XI3D.sun(51.5, XI3D.dayOf(6, 21), 12).altitude, morning: XI3D.sun(0, XI3D.dayOf(3, 20), 7).azimuth, below: XI3D.sun(14.6, XI3D.dayOf(6, 21), 3).altitude }));
ok('the sun: equinox noon at the equator is overhead (±1°)', near(sun.equator, 90, 1), +sun.equator.toFixed(2));
ok('the sun: midsummer noon in London stands 62° up (±1°)', near(sun.london, 61.9, 1), +sun.london.toFixed(2));
ok('the sun: equinox morning rises in the east (±2°)', near(sun.morning, 90, 2), +sun.morning.toFixed(2));
ok('the sun: at 03:00 it is below the horizon', sun.below < 0, +sun.below.toFixed(1));
const lit = async (hour) => { await page.evaluate(h => { const el = document.getElementById('hour'); el.value = h; el.dispatchEvent(new Event('input')); }, hour); await wait(100);
  return page.evaluate(() => { const m = window.__m, c = document.getElementById('gl'); m.stage.draw({ ...m.frame(), yaw: 0, pitch: 89.9 }, c.clientWidth, c.clientHeight); const g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px); const out = []; for (let i = 0; i < px.length; i += 4 * 7) out.push(px[i] + px[i + 1] + px[i + 2]); return out; }); };   // the brightness of every seventh pixel
await page.click('#views button[data-key="axo"]'); await wait(100);
const a = await lit(8), b = await lit(16), moved = a.filter((v, i) => Math.abs(v - b[i]) > 60).length / a.length;
ok('the shadows move between 08:00 and 16:00', moved > 0.02, +moved.toFixed(3));
await page.evaluate(() => { const el = document.getElementById('hour'); el.value = 10; el.dispatchEvent(new Event('input')); }); await wait(100);
await page.screenshot({ path: path.join(shots, 'sun-10h.png') });

// the plan cut hides the roof: painted red for the test, then looked at from above, with and without the cut
const red = async (cut) => page.evaluate((cut) => { const m = window.__m, s = m.stage, r = s.mats.roof, keep = [r.color.getHex(), r.emissive.getHex()]; r.color.set(0); r.emissive.set(0xff0000);
  s.cut(cut ? { axis: 'y', at: 1.2, keep: -1 } : null); const c = document.getElementById('gl'); s.draw({ ...m.frame(), yaw: 0, pitch: 89.9 }, c.clientWidth, c.clientHeight);
  const g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px); let n = 0; for (let i = 0; i < px.length; i += 16) if (px[i] > 180 && px[i + 1] < 90 && px[i + 2] < 90) n++;
  r.color.set(keep[0]); r.emissive.set(keep[1]); s.cut(null); return n; }, cut);
const before = await red(false), after = await red(true);
ok('a plan cut at 1.2 takes the roof away', before > 1000 && after === 0, { before, after });

ok('no console errors', errors.length === 0, errors.slice(0, 4));
console.log(`\n${pass} passed, ${fail} failed. Screenshots in ${shots}`);
await browser.close(); process.exit(fail ? 1 : 0);
