// The check: open the pen in headless Chrome (Metal, so WebGL is real), hold it to its figures, try every view.
// node verify.mjs [folder for screenshots]       (puppeteer-core from xi-3D's node_modules; npm install once in xi-3D)
// The pen is ours, so there is no maker's sheet: section 4 holds the model to what the page claims about it, written
// here as numbers, and measured from the model's own points where they stand.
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
const near = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;
// share of a canvas's pixels that the model drew, and that are ink
const look = (sel = '#gl') => page.evaluate((sel) => { const c = document.querySelector(sel), g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
  let drawn = 0, ink = 0, n = 0; for (let i = 0; i < px.length; i += 16) { n++; if (px[i + 3] > 200) { drawn++; if (px[i] + px[i + 1] + px[i + 2] < 150) ink++; } } return { drawn: +(drawn / n).toFixed(4), ink: +(ink / n).toFixed(4) }; }, sel);

// ───── 1. It builds ─────
const m = await page.evaluate(() => window.__m.stage.measure());
ok('every part has triangles, every point is finite', m.triangles > 0 && m.finite, { triangles: m.triangles });
ok('every figure names its source', await page.evaluate(() => MODEL.F.list.every(f => Object.keys(XI3D.SOURCES).includes(f.source))), await page.evaluate(() => MODEL.F.list.length + ' figures'));

// ───── 2. Every view draws, rendered and drawn ─────
const views = await page.evaluate(() => MODEL.VIEWS.map(v => v.key));
for (const key of views) {
  await page.click(`#views button[data-key="${key}"]`); await wait(250);
  const r = await look(); ok(`view "${key}" draws the model`, r.drawn > 0.004, r); await page.screenshot({ path: path.join(shots, key + '.png') });
}
await page.click(`#views button[data-key="front"]`); await page.click('#modes button[data-key="drawing"]'); await wait(250);
// a pen is a thin thing on a wide page: its whole line is about a thousandth of the frame (the starter's threshold was a building's)
const d = await look(); ok('the drawing has its outline and edges in ink', d.ink > 0.0008, d); await page.screenshot({ path: path.join(shots, 'drawing.png') });
// the outline is the model's own: with it switched off, a turned form loses most of its ink
const bare = await page.evaluate(() => { const p = window.__m.pen; p.hull.children.forEach(c => { c.visible = false; }); window.__m.redraw(); return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))); });
const d2 = await look(); ok('without its outline a turned form loses its sides', d2.ink < d.ink * 0.75, { withOutline: d.ink, without: d2.ink });
await page.evaluate(() => { window.__m.pen.hull.children.forEach(c => { c.visible = true; }); window.__m.redraw(); });
await page.click('#modes button[data-key="render"]');

// ───── 3. The file ─────
const o = await page.evaluate(() => { const t = window.__m.obj(); return { v: (t.match(/^v /gm) || []).length, f: (t.match(/^f /gm) || []).length, o: (t.match(/^o /gm) || []).length, nan: /NaN|Infinity/.test(t) }; });
ok('the OBJ holds the pen, one object a part', o.v > 1000 && o.f > 1000 && o.o === 9 && !o.nan, o);

// ───── 4. The figures: what the page claims, measured from the model's points where they stand ─────
const E = await page.evaluate(() => MODEL.EXPECT);
const G = await page.evaluate(() => {
  const M = MODEL, T = THREE, s = window.__m.stage, pen = window.__m.pen;
  const boxes = (pose) => { pen.setDesk(false); pen.place(pose); const out = {}; for (const c of s.root.children) { const b = new T.Box3().setFromObject(c); out[c.name] = { min: b.min.toArray(), max: b.max.toArray() }; } return out; };
  const on = boxes(M.pose({ cap: 'on' })), posted = boxes(M.pose({ cap: 'posted' })), apart = boxes(M.pose({ apart: 1 }));
  // the nib's edge: the width across its tip, for each of the three nibs
  const edges = M.F.NIBS.map((w) => { pen.setNib(w); const g = s.root.children.find(c => c.name === 'nib').geometry.attributes.position, tipY = M.Y(0); let lo = 1e9, hi = -1e9; for (let i = 0; i < g.count; i++) if (Math.abs(g.getY(i) - tipY) < 1e-4) { lo = Math.min(lo, g.getX(i)); hi = Math.max(hi, g.getX(i)); } return +(hi - lo).toFixed(3); });
  pen.setNib(1.1);
  // a ray across the capped pen at the band's middle meets the band first, on both sides
  pen.place(M.pose({ cap: 'on' })); s.scene.updateMatrixWorld(true);
  const ray = new T.Raycaster(), hit = (o, d) => { ray.set(new T.Vector3(...o), new T.Vector3(...d).normalize()); return ray.intersectObjects(s.root.children, false)[0]; };
  const yb = M.Y((M.F.BAND[0] + M.F.BAND[1]) / 2), a = hit([-40, yb, 0], [1, 0, 0]), b = hit([40, yb, 0], [-1, 0, 0]);
  // uncapped, a ray straight down the nib's slit passes through the plate: the slit is a true gap
  pen.place(M.pose({ cap: 'off' })); s.scene.updateMatrixWorld(true);
  const slit = hit([0, M.Y(5), 20], [0, 0, -1]), plate = hit([1.2, M.Y(9), 20], [0, 0, -1]), hole = hit([0, M.Y(M.F.NIB_HOLE[0]), 20], [0, 0, -1]);
  pen.place(M.pose({ cap: 'on' }));
  return { on, posted, apart, edges, band: a && b ? { part: [a.object.name, b.object.name], across: +(b.point.x - a.point.x).toFixed(3) } : null,
    slit: slit ? slit.object.name : 'nothing', plate: plate ? plate.object.name : 'nothing', hole: hole ? hole.object.name : 'nothing',
    mass: M.mass(), seat: +M.radiusAt(M.P.barrelOut, M.F.POST_SEAT).toFixed(3), bore: M.F.CAP_BORE, threadCrest: Math.max(...M.P.barrelOut.filter(p => p[0] < 53).map(p => p[1])), names: M.NAMES.length };
});
const Yof = (b, k) => b[k][1];
ok(`capped: ${E.capped} mm, the cap's top to the barrel's end`, near(Yof(G.on.cap, 'max') - Yof(G.on.barrel, 'min'), E.capped), +(Yof(G.on.cap, 'max') - Yof(G.on.barrel, 'min')).toFixed(3));
ok(`uncapped: ${E.uncapped} mm, the nib's tip to the barrel's end`, near(Yof(G.on.nib, 'max') - Yof(G.on.barrel, 'min'), E.uncapped), +(Yof(G.on.nib, 'max') - Yof(G.on.barrel, 'min')).toFixed(3));
ok(`posted: ${E.posted} mm, the nib's tip to the cap's top`, near(Yof(G.posted.nib, 'max') - Yof(G.posted.cap, 'min'), E.posted), +(Yof(G.posted.nib, 'max') - Yof(G.posted.cap, 'min')).toFixed(3));
ok('posted, the cap stops where the barrel fills its bore', near(G.seat, G.bore, 0.01), { barrelAtSeat: G.seat, bore: G.bore });
ok('the cap\'s bore clears the barrel\'s threads', G.threadCrest < G.bore, { crest: G.threadCrest, bore: G.bore });
ok(`widest: ${E.widest} mm, across the steel band`, G.band && G.band.part.every(p => p === 'band') && near(G.band.across, E.widest), G.band);
ok('capped, the cap\'s lip meets the barrel\'s shoulder: no gap', near(Yof(G.on.cap, 'min'), Yof(G.on.barrel, 'max') - 5, 0.01), { capLip: +Yof(G.on.cap, 'min').toFixed(3), barrelMouth: +Yof(G.on.barrel, 'max').toFixed(3) });
ok(`the nib's edge: ${E.nibs.join(', ')} mm`, G.edges.every((w, i) => near(w, E.nibs[i], 0.03)), G.edges);
ok('the slit and the breather hole are true gaps; beside them the plate is steel', G.slit !== 'nib' && G.hole !== 'nib' && G.plate === 'nib', { slit: G.slit, hole: G.hole, beside: G.plate });
ok(`it weighs ${E.mass} g (its parts' volumes times their densities, ±0.5)`, near(G.mass.total, E.mass, 0.5), G.mass);
ok(`${E.parts} parts, each named`, G.names === E.parts, G.names);
// apart: along the axis no part overlaps the next (the nib rides over the feed and the clip over the cap, lifted off them)
const order = ['cap', 'feed', 'section', 'knob', 'barrel'], spans = order.map(k => [-G.apart[k].max[1], -G.apart[k].min[1]]);
ok('apart, the parts stand clear of each other along the axis', spans.every((sp, i) => !i || sp[0] > spans[i - 1][1] + 2), spans.map(sp => sp.map(v => +v.toFixed(1))));
ok('apart, the nib and the clip are lifted off what they sit on', G.apart.nib.min[2] > G.apart.feed.max[2] && G.apart.clip.max[2] > G.apart.cap.max[2] + 8, { nibAboveFeed: +(G.apart.nib.min[2] - G.apart.feed.max[2]).toFixed(2) });

// ───── 5. The sheet: every frame draws, the names stand clear, nothing leaves its frame ─────
await page.goto(pathToFileURL(path.join(here, 'sheet.html')).href); await page.waitForFunction('document.documentElement.classList.contains("ready")', { timeout: 15000 }); await wait(600);
const S = await page.evaluate(() => {
  const T = THREE, out = {};
  for (const m of window.__sheet.made) {
    const c = m.canvas, g = c.getContext('webgl2'), w = c.width, h = c.height, px = new Uint8Array(4 * w * h); g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, px);
    let drawn = 0, edge = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = 4 * (y * w + x); if (px[i + 3] > 200) { drawn++; if (x < 2 || y < 2 || x > w - 3 || y > h - 3) edge++; } }
    // the model's box, on the page: inside the frame?
    const b = new T.Box3(); m.pen.stage.root.updateMatrixWorld(true); for (const k of m.pen.stage.root.children) b.expandByObject(k);
    let inside = true; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { const p = m.pen.stage.onPage([x, y, z]); if (p[0] < 0 || p[1] < 0 || p[0] > c.clientWidth || p[1] > c.clientHeight) inside = false; }
    out[m.f.id] = { drawn: +(drawn / (w * h)).toFixed(4), atEdge: edge, inside };
  }
  // the names: none overlaps another, and none lies over the drawing's ink
  const names = [...document.querySelectorAll('#apart .name')].map(e => e.getBoundingClientRect());
  let clash = 0; names.forEach((a, i) => names.forEach((b, j) => { if (j > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) clash++; }));
  const m = window.__sheet.made.find(x => x.f.id === 'apart'), c = m.canvas, g = c.getContext('webgl2'), r = c.getBoundingClientRect(), k = c.width / r.width; let over = 0;
  for (const n of names) { const w = Math.round(n.width * k), h = Math.round(n.height * k), x = Math.round((n.left - r.left) * k), y = Math.round((r.bottom - n.bottom) * k), px = new Uint8Array(4 * w * h); g.readPixels(x, y, w, h, g.RGBA, g.UNSIGNED_BYTE, px); for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 200 && px[i] + px[i + 1] + px[i + 2] < 150) over++; }
  return { frames: out, names: names.length, clash, over };
});
for (const [id, f] of Object.entries(S.frames)) ok(`sheet "${id}" draws`, f.drawn > 0.004, f);
ok('the desk is whole inside its frame, in both views', S.frames.desk.inside && S.frames.plan.inside && S.frames.desk.atEdge === 0 && S.frames.plan.atEdge === 0, { desk: S.frames.desk, plan: S.frames.plan });
ok('the parts apart are whole inside their frame', S.frames.apart.inside && S.frames.apart.atEdge === 0, S.frames.apart);
ok('seven names; none overlaps another, none lies over the drawing', S.names === 7 && S.clash === 0 && S.over === 0, { names: S.names, clash: S.clash, inkUnderNames: S.over });
await page.screenshot({ path: path.join(shots, 'sheet.png'), fullPage: true });

ok('no console errors', errors.length === 0, errors.slice(0, 4));
console.log(`\n${pass} passed, ${fail} failed. Screenshots in ${shots}`);
await browser.close(); process.exit(fail ? 1 : 0);
