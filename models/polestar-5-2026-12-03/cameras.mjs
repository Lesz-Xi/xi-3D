// The gallery's six cameras, solved again from the 360°'s edges in space (research/precision-2026-12-03/PLAN.md › A5).
// Phase 1 stood each gallery camera on 4–8 points read by eye. Here every edge point A4 placed (edges.mjs) that a gallery
// camera can see is matched, by machine, to the nearest edge in its picture that faces the same way, and the camera is
// solved that lays them on those edges (kit/see.js › fitCameras), from a quarter of the picture to the whole of it.
// The wheels are left out: their spokes turn between the 360° and the gallery.
// What it found, 3 December 2026 (research/precision-2026-12-03/PLAN.md › A5):
//  - The six pictures were not made with one lens. Front and rear, which see the car in depth, agree on f ≈ 7,110 px
//    each on its own; the rear three-quarter at that lens misses the outline by 65 mm, at its own lens by 11. So each
//    picture has its own lens (--lens each), held by the edges and the outline's depth together.
//  - A4's edges are all upright (level cameras place nothing else), so they hold a camera side to side far better than up
//    and down, and points along one curve share their errors. So the hand readings are anchors, at points solved from
//    the 360° alone, each weighing as 100 edge points at its own uncertainty (--anchor-weight): from 30 to 300 the edges
//    match as many points and the lenses agree within 2%; at 1,000 the two fight and the edges let go.
//  - The rims' lips (--rings on) were tried and are off: with them the front three-quarter's handles came out 16 px from
//    their readings, against 7 without. Why is not checked (a front wheel steered a little would do it).
//   node cameras.mjs [--lens each|fixed|shared] [--anchors readings|none] [--anchor-weight 100] [--rings off|on]
//                    [--from measured|cameras] [--only 01,02] [--out file] [--sheets] [--quick] [sketch folder]
// Writes cameras.json (the cameras, and the checks they pass: a second start, a third of the anchors' weight, half the car
// held out, the readings); --quick leaves the checks out. With --sheets, a picture of the matches for each camera in
// <sketch>/cameras/ (they hold the maker's pictures, so they stay there).
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import os from 'node:os';
import { GW, GH, GALLERY, GALLERY_NAMES, SKETCH0, grey, name3, wheelRings } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(lens|from|only|out|start|anchors|rings|anchor-weight)$/))[0] || SKETCH0;
const ANCHORS = opt('anchors', 'readings'), AW = +opt('anchor-weight', 100), RINGS = opt('rings', 'off') === 'on', LENS = opt('lens', 'each'), QUICK = args.includes('--quick'), FROM = opt('from', 'measured'), ONLY = opt('only', '01,02,03,04,05,06').split(','), OUT = opt('out', path.join(here, 'cameras.json')), SHEETS = args.includes('--sheets');
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), say = (s) => console.log(s), t0 = Date.now();

// ---- the carved envelope: every true point of the car lies on or inside it ----
const EJ = JSON.parse(fs.readFileSync(path.join(SKETCH, 'shape/envelope.json'), 'utf8')), OCC = fs.readFileSync(path.join(SKETCH, 'shape/envelope.bin')), [nx, ny, nz] = EJ.n, V = EJ.cell, O = EJ.origin;
if ((EJ.cameras || 'free') !== (meas.aim || 'free')) throw new Error('the envelope was carved through other cameras: run node carve.mjs');
const occ = (x, y, z) => { const i = Math.floor((x - O[0]) / V), j = Math.floor((y - O[1]) / V), k = Math.floor((z - O[2]) / V); return i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && OCC[(i * ny + j) * nz + k] === 1; };
const inBox = (x, y, z) => x >= O[0] && y >= O[1] && z >= O[2] && x <= O[0] + nx * V && y <= O[1] + ny * V && z <= O[2] + nz * V;
const nearEnvelope = (x, y, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let c = -r; c <= r; c++) if (occ(x + a * V, y + b * V, z + c * V)) return true; return false; };

// ---- 1. the points: A4's edges, the wheels left out, thinned to one a 4 mm cell, each with its tangent; a point more than
// two cells outside the envelope was placed off the car (an edge of the background a mask let in) and is left out ----
const NUM = 10, raw = [];
for (let k = 0; k < 200; k++) { const f = path.join(SKETCH, 'edges', `frame-${name3(k)}.f32`); if (!fs.existsSync(f)) throw new Error(`no edges for frame ${k}: run node edges.mjs`); const A = new Float32Array(fs.readFileSync(f).buffer.slice(0)); for (let i = 0; i < A.length; i += NUM) raw.push([A[i + 3], A[i + 4], A[i + 5], A[i]]); }
const WB = meas.fixed.WB, WCY = meas.fixed.WCY, wheel = (p) => Math.abs(p[2]) > 600 && [[-WB / 2, WCY.F], [WB / 2, WCY.R]].some(([x0, y0]) => Math.hypot(p[0] - x0, p[1] - y0) < 380);
const cells = new Map(); let off = 0; for (const p of raw) { if (wheel(p)) continue; if (!nearEnvelope(p[0], p[1], p[2], 2)) { off++; continue; } const key = `${Math.floor(p[0] / 4)},${Math.floor(p[1] / 4)},${Math.floor(p[2] / 4)}`; const c = cells.get(key); if (c) { c[0] += p[0]; c[1] += p[1]; c[2] += p[2]; c[3]++; c[4] |= 1 << (p[3] % 2); } else cells.set(key, [p[0], p[1], p[2], 1, 1 << (p[3] % 2)]); }
const P = [...cells.values()].map((c) => [c[0] / c[3], c[1] / c[3], c[2] / c[3], c[4]]);   // c[4]: from even frames (1), odd (2) or both (3)
const grid = new Map(), gk = (x, y, z) => `${Math.floor(x / 12)},${Math.floor(y / 12)},${Math.floor(z / 12)}`; P.forEach((p, i) => { const k = gk(p[0], p[1], p[2]); (grid.get(k) || grid.set(k, []).get(k)).push(i); });
const pts = [];   // [x, y, z, tx, ty, tz, parity]
for (const p of P) {
  const c = [p[0], p[1], p[2]].map((x) => Math.floor(x / 12)), nb = [];
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let e = -1; e <= 1; e++) for (const j of grid.get(`${c[0] + a},${c[1] + b},${c[2] + e}`) || []) { const q = P[j]; if (Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) <= 12) nb.push(q); }
  if (nb.length < 5) continue;
  const m = [0, 1, 2].map((i) => nb.reduce((s, q) => s + q[i], 0) / nb.length), Cv = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const q of nb) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) Cv[i][j] += (q[i] - m[i]) * (q[j] - m[j]);
  let v = [1, 0.3, 0.2]; for (let it = 0; it < 30; it++) { v = M.unit(Cv.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2])); }
  const l1 = Cv.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]).reduce((s, x, i) => s + x * v[i], 0), tr = Cv[0][0] + Cv[1][1] + Cv[2][2];
  if (tr <= 0 || l1 / tr < 0.8) continue;   // not along one line: a corner, a speck, a cluster
  pts.push([p[0], p[1], p[2], ...v, p[3]]);
}
say(`A4's ${raw.length} edge points; ${off} lie off the car (beyond the envelope) and are left out; the wheels left out and one kept a 4 mm cell, ${P.length}; along one line, with a tangent, ${pts.length}.`);
// the rims' outer lips: their spokes turn between pictures, but a circle does not, and a circle faces every way, so it
// holds a camera up and down as well as side to side (A4's edges are all upright). Each a circle a point a degree.
const rings = wheelRings(raw.map((p) => [p[0], p[1], p[2]]), meas);
if (RINGS) for (const w of rings) for (let a = 0; a < 360; a++) { const t = a * Math.PI / 180; pts.push([w.centre[0] + w.radius * Math.cos(t), w.centre[1] + w.radius * Math.sin(t), w.centre[2], -Math.sin(t), Math.cos(t), 0, 3]); }
if (RINGS) say(`The rims' lips: ${rings.map((w) => `${w.wheel} ${w.radius.toFixed(0)} mm`).join(', ')}; 360 points each.`);

// ---- anchors: the gallery's hand readings, at points solved from the 360° alone (solve.mjs --spin-only), so the gallery
// has no say in where they are. Each weighs by its reading's uncertainty (2 px, or 8 for one marked *) and its point's,
// projected; a wheel's centre is its rim's measured circle's. The lamps' (HL, TL) are left out, as in solve.mjs. ----
const spinFile = path.join(os.tmpdir(), `xi3d-spin-${process.pid}.json`);
execFileSync('node', [path.join(here, 'solve.mjs'), '--spin-only', `--out=${spinFile}`], { stdio: 'ignore' });
const SP = JSON.parse(fs.readFileSync(spinFile, 'utf8')).points; fs.rmSync(spinFile, { force: true }); fs.rmSync(spinFile.replace(/\.json$/, '') + '-report.txt', { force: true });
const READ = JSON.parse(fs.readFileSync(path.join(here, 'readings.json'), 'utf8')).readings;
function pointOf(name) { const [base, side] = name.split('_'), s = side === 'R' ? -1 : 1, v = (k, a) => SP[k][a].v, sg = (k, a) => SP[k][a].sigma ?? 10;
  // a wheel's centre: x and y its rim's measured circle's; z the hub's, as the 360° read it (the hub sits inboard of the lip)
  if (name.startsWith('WC_')) { const w = rings.find((r) => r.axle === name[3] && r.side === (name[4] === 'R' ? 'right' : 'left')), k = 'WC_' + name[3]; return w ? { X: [w.centre[0], w.centre[1], (name[4] === 'R' ? -1 : 1) * v(k, 'z')], sd: [2, 2, sg(k, 'z')] } : null; }
  if (base === 'MT') return { X: [v('MT', 'x'), v('MT', 'y'), s * meas.fixed.MIRRORS / 2], sd: [sg('MT', 'x'), sg('MT', 'y'), 3] };
  if (base === 'BR' && SP.BR) return { X: [v('BR', 'x'), v('BR', 'y'), 0], sd: [sg('BR', 'x'), sg('BR', 'y'), 3] };
  if (SP[base] && SP[base].z) return { X: [v(base, 'x'), v(base, 'y'), s * v(base, 'z')], sd: [sg(base, 'x'), sg(base, 'y'), sg(base, 'z')] };
  return null; }
function anchorsFor(id, cam) {
  if (ANCHORS === 'none') return null; const X = [], uv = [], sigma = [], names = [];
  for (const [name, r] of Object.entries(READ[id])) { if (/^(HL|TL)/.test(name)) continue; const p = pointOf(name); if (!p) continue;
    const q0 = M.project(cam, p.X); let s2 = (r[2] === '*' ? 8 : 2) ** 2;
    for (let a = 0; a < 3; a++) { const Y = p.X.slice(); Y[a] += p.sd[a]; const q = M.project(cam, Y); s2 += (q[0] - q0[0]) ** 2 + (q[1] - q0[1]) ** 2; }
    X.push(...p.X); uv.push(r[0], r[1]); sigma.push(Math.sqrt(s2)); names.push(name); }
  return X.length ? { X: Float64Array.from(X), uv: Float64Array.from(uv), sigma: Float64Array.from(sigma), names } : null; }

// ---- 2. which a camera can see: walk from the point toward it through the carved envelope ----
// a point on the car's surface may lie inside the envelope where the envelope fills a hollow: up to 150 mm of it is
// allowed before the way out; after that, any more of the envelope between it and the camera hides it
function visible(p, C) { const d = M.unit(M.sub(C, p)); let t = 0, out = false;
  for (; t < 6000; t += 6) { const x = p[0] + d[0] * t, y = p[1] + d[1] * t, z = p[2] + d[2] * t; if (!inBox(x, y, z)) return true; const o = occ(x, y, z);
    if (!out) { if (!o) out = true; else if (t > 150) return false; } else if (o) return false; }
  return true; }

// ---- 3. the pictures' edges, at a quarter, a half and the whole ----
const LEVELS = [[4, 10], [2, 6], [1, 4]];   // [shrink, reach in px at that size]
function mapsOf(id) {
  const file = path.join(SKETCH, 'gallery', GALLERY[id]);
  return LEVELS.map(([s]) => { const w = GW / s, h = GH / s, g = s === 1 ? grey(file, w, h) : execFileSync('magick', [file, '-colorspace', 'gray', '-filter', 'Box', '-resize', `${w}x${h}!`, '-depth', '8', 'gray:-'], { maxBuffer: w * h * 2 });
    return S.edgeMap(g, w, h, { sigma: s === 1 ? 1 : 0.8, min: 30 }); });
}

// ---- 4. the fit ----
const prior = FROM === 'cameras' && fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')).cameras : null;
const startOf = (id) => { const c = prior ? prior[id] : meas.cameras[id]; return { f: c.f, cx: c.cx, cy: c.cy, C: c.C.slice(), R0: c.R0, w: (c.w || [0, 0, 0]).slice() }; };
const views = ONLY.map((id) => {
  const cam = startOf(id), seen = pts.filter((p) => visible(p, cam.C));
  return { id, cam, seen, X: Float64Array.from(seen.flatMap((p) => p.slice(0, 3))), T: Float64Array.from(seen.flatMap((p) => p.slice(3, 6))), maps: mapsOf(id), anchors: anchorsFor(id, cam) };
});
say(`Points a camera can see: ${views.map((v) => `${v.id} ${v.seen.length}`).join(', ')} (${((Date.now() - t0) / 1000).toFixed(0)} s so far).`);
function solve(vs, lens, extra = {}) {
  let cams = vs.map((v) => v.cam), r = null; const trail = [], aw = extra.anchorWeight ?? AW;
  LEVELS.forEach(([scale, reach], li) => {
    r = S.fitCameras(vs.map((v, k) => ({ X: v.X, T: v.T, map: v.maps[li], cam: cams[k], scale, anchors: v.anchors })), { lens, reach, rounds: 40, ...extra, anchorWeight: aw });
    cams = r.cams; trail.push(r.views.map((x) => +x.rms.toFixed(2)));
  });
  return { ...r, trail };
}
const MAIN = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (MAIN) {
// ---- two starts: the hand-read cameras, and each moved along both valleys; each camera keeps the start that scores better
// (a start beyond the coarsest level's reach, about 40 px, can settle in a wrong basin, and its score says so) ----
// a second start, moved along both valleys: its lens 10% shorter and dollied in, then 150 mm to its right and
  //    turned back so the car's middle stays where it was. Far in its numbers, near on the picture.
  const second = (c) => { const R = M.rotationOf(c), ax = R[2], d = M.dot(M.sub([0, 700, 0], c.C), ax), T = M.add(c.C, M.mul(ax, d)), f = 0.9 * c.f, C1 = M.add(M.add(T, M.mul(M.sub(c.C, T), 0.9)), M.mul(R[0], 150));
    const a = M.unit(M.sub(T, c.C)), b = M.unit(M.sub(T, C1)), axis = M.cross(b, a), sn = M.norm(axis), ang = Math.atan2(sn, M.dot(a, b)), Rr = sn < 1e-12 ? R : (() => { const Q = M.rot(M.mul(axis, ang / sn)); return R.map((row) => [0, 1, 2].map((j) => row[0] * Q[0][j] + row[1] * Q[1][j] + row[2] * Q[2][j])); })();
    return { ...c, f, C: C1, R0: Rr, w: [0, 0, 0] }; };
// a solution's own score: every point the camera sees, min(r², 9) in px², one with no edge counting 9; and the readings'
// RMS over their uncertainty
const scoreOf = (v, st) => +(((st.res.reduce((a, [, e]) => a + Math.min(9, e * e), 0) + 9 * (v.X.length / 3 - st.res.length)) / (v.X.length / 3))).toFixed(3);
const readOf = (v, st) => v.anchors ? +Math.sqrt(st.anchors.reduce((a, d, j) => a + (d / v.anchors.sigma[j]) ** 2, 0) / st.anchors.length).toFixed(2) : null;
const A = solve(views, LENS), B = QUICK ? null : solve(views.map((v) => ({ ...v, cam: second(v.cam) })), LENS);
const pick = views.map((v, k) => (B && scoreOf(v, B.views[k]) < scoreOf(v, A.views[k]) ? 'second' : 'first'));
const fit = { cams: views.map((v, k) => (pick[k] === 'second' ? B : A).cams[k]), views: views.map((v, k) => (pick[k] === 'second' ? B : A).views[k]), trail: A.trail.map((t, li) => t.map((x, k) => (pick[k] === 'second' ? B.trail[li][k] : x))) };
say(`\nThe gallery's cameras, solved from A4's edges (lens: ${LENS}; ${((Date.now() - t0) / 1000).toFixed(0)} s):`);
say('  picture                     points  matched  rms px  median   moved (mm)  turned (′)   f');
views.forEach((v, k) => { const c = fit.cams[k], st = fit.views[k], R0 = M.rotationOf(v.cam), R1 = M.rotationOf(c);
  const ang = Math.acos(Math.min(1, (R0[0][0] * R1[0][0] + R0[0][1] * R1[0][1] + R0[0][2] * R1[0][2] + R0[1][0] * R1[1][0] + R0[1][1] * R1[1][1] + R0[1][2] * R1[1][2] + R0[2][0] * R1[2][0] + R0[2][1] * R1[2][1] + R0[2][2] * R1[2][2] - 1) / 2)) * 180 / Math.PI * 60;
  say(`  ${(v.id + ' ' + GALLERY_NAMES[v.id]).padEnd(26)} ${String(v.seen.length).padStart(6)}  ${String(st.used).padStart(7)}  ${st.rms.toFixed(2).padStart(6)}  ${st.median.toFixed(2).padStart(6)}  ${Math.hypot(...c.C.map((x, i) => x - v.cam.C[i])).toFixed(0).padStart(10)}  ${ang.toFixed(1).padStart(10)}  ${c.f.toFixed(0)}`); });
say(`  rms after each level (¼, ½, whole): ${fit.trail.map((t) => t.join('/')).join('  →  ')}`);

// ---- the checks. "The same camera" is judged over a grid filling the car's volume, not only the points it was fitted
// to, since a wrong lens or height shows where there are no points: the largest and the mean distance in px ----
const grid = []; for (let x = -2450; x <= 2550; x += 250) for (let y = 100; y <= 1400; y += 260) for (let z = -950; z <= 950; z += 380) grid.push([x, y, z]);
const apart = (a, b) => { let m = 0, s = 0; for (const p of grid) { const q = M.project(a, p), r = M.project(b, p), d = Math.hypot(q[0] - r[0], q[1] - r[1]); m = Math.max(m, d); s += d; } return { max: +m.toFixed(2), mean: +(s / grid.length).toFixed(2) }; };
const checks = {};
if (!QUICK) {
  // 2. the anchors at a third of their weight
  const L = solve(views, LENS, { anchorWeight: AW / 3 });
  // 3. half the car held out: blocks of 200 mm, every other one; the camera fitted on one half, scored on the other
  const half = (p, k) => (((Math.floor(p[0] / 200) + Math.floor(p[1] / 200) + Math.floor(p[2] / 200)) % 2) + 2) % 2 === k;   // % keeps a negative's sign
  const sub = (v, k) => { const keep = v.seen.filter((p) => half(p, k)); return { ...v, X: Float64Array.from(keep.flatMap((p) => p.slice(0, 3))), T: Float64Array.from(keep.flatMap((p) => p.slice(3, 6))) }; };
  const H0 = solve(views.map((v) => sub(v, 0)), LENS);
  const scoreOn = (v, cam) => { const r = S.fitCameras([{ X: v.X, T: v.T, map: v.maps[2], cam, scale: 1 }], { lens: 'fixed', reach: 4, rounds: 0 }); return r.views[0]; };
  say('\nChecks (px over the car\'s whole volume, largest and mean):');
  views.forEach((v, k) => {
    const s2 = apart(A.cams[k], B.cams[k]), s3 = apart(fit.cams[k], L.cams[k]), held = sub(v, 1), onHeld = scoreOn(held, H0.cams[k]), onAll = scoreOn(held, fit.cams[k]);
    checks[v.id] = { secondStart: { ...apart(v.cam, second(v.cam)), after: s2, f: +B.cams[k].f.toFixed(0), score: scoreOf(v, B.views[k]), readings: readOf(v, B.views[k]), first: { score: scoreOf(v, A.views[k]), readings: readOf(v, A.views[k]), f: +A.cams[k].f.toFixed(0) }, kept: pick[k] }, thirdWeight: { ...s3, f: +L.cams[k].f.toFixed(0) }, heldOut: { points: held.X.length / 3, rms: +onHeld.rms.toFixed(3), used: onHeld.used, rmsAll: +onAll.rms.toFixed(3), usedAll: onAll.used } };
    const c = checks[v.id];
    say(`  ${v.id}: a second start (${c.secondStart.max.toFixed(0)} px from the first, its lens 10% shorter) lands ${s2.max} px away at most (${s2.mean} mean; its lens ${c.secondStart.f}; scores ${c.secondStart.first.score} / ${c.secondStart.score}, readings ${c.secondStart.first.readings} / ${c.secondStart.readings} σ, first / second; kept the ${pick[k]}); at a third of the anchors' weight, ${s3.max} (${s3.mean}); half the car held out: the other half on its edges ${onHeld.rms.toFixed(2)} px RMS (${onHeld.used} points), against ${onAll.rms.toFixed(2)} (${onAll.used}) from all of it`);
  });
}
// 4. the readings: where each camera puts each anchor's point, against where it was read (px, and over its uncertainty)
const readingsOff = Object.fromEntries(views.map((v, k) => [v.id, v.anchors ? v.anchors.names.map((n, j) => [n, +fit.views[k].anchors[j].toFixed(1), +(fit.views[k].anchors[j] / v.anchors.sigma[j]).toFixed(2)]) : []]));
{ const all = Object.values(readingsOff).flat(), rmsS = Math.sqrt(all.reduce((a, r) => a + r[2] * r[2], 0) / (all.length || 1));
  say(`The hand readings: ${all.length}, at points solved from the 360° alone; off by ${all.map((r) => r[1]).sort((a, b) => a - b)[all.length >> 1]} px at the median, ${rmsS.toFixed(2)} of their own uncertainty (RMS).`);
  for (const v of views) say(`  ${v.id}: ${readingsOff[v.id].map(([n, px]) => `${n} ${px}`).join('  ')}`); }
const result = { about: 'cameras.mjs: the gallery\'s six cameras solved from A4\'s edges in space (kit/see.js › fitCameras). Cameras as measure.js has them, in the car\'s frame, mm; f in px.', when: new Date().toISOString().slice(0, 10), lens: LENS, from: FROM, orbit: meas.orbit, points: pts.length,
  cameras: Object.fromEntries(views.map((v, k) => { const c = fit.cams[k]; return [v.id, { f: c.f, cx: c.cx, cy: c.cy, C: c.C, R0: c.R0, w: c.w, R: M.rotationOf(c) }]; })),
  anchors: ANCHORS, anchorWeight: AW, rings: RINGS,
  fit: Object.fromEntries(views.map((v, k) => [v.id, { seen: v.seen.length, used: fit.views[k].used, rms: +fit.views[k].rms.toFixed(3), median: +fit.views[k].median.toFixed(3), levels: fit.trail.map((t) => t[k]), readings: readingsOff[v.id] }])),
  checks };
fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
say(`Written: ${OUT}`);

// ---- the sheets: each picture with its points through the new camera (green: on an edge within 1.5 px; amber: further;
// red: no edge found facing its way) and through the old one (grey) ----
if (SHEETS) {
  const dir = path.join(SKETCH, 'cameras'); fs.mkdirSync(dir, { recursive: true });
  views.forEach((v, k) => {
    const cam = fit.cams[k], old = v.cam, res = new Map(fit.views[k].res.map(([i, r]) => [i, r])), dot = (q, col, r = 2.2) => `fill ${col} circle ${q[0].toFixed(1)},${q[1].toFixed(1)} ${(q[0] + r).toFixed(1)},${q[1].toFixed(1)}`, draw = [];
    let x0 = GW, x1 = 0, y0 = GH, y1 = 0;
    v.seen.forEach((p, i) => { const q = M.project(cam, p), o = M.project(old, p); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
      draw.push(dot(o, 'rgba(90,90,90,0.55)', 1.6)); const r = res.get(i); draw.push(dot(q, r === undefined ? 'rgb(225,40,40)' : Math.abs(r) <= 1.5 ? 'rgb(20,170,60)' : 'rgb(235,150,20)')); });
    // the hand readings: a blue ring where it was read, a blue line to where this camera puts its point
    if (v.anchors) for (let j = 0; j < v.anchors.sigma.length; j++) { const A = v.anchors, q = M.project(cam, [A.X[3 * j], A.X[3 * j + 1], A.X[3 * j + 2]]), u = A.uv[2 * j], w = A.uv[2 * j + 1];
      draw.push(`fill none stroke rgb(0,110,255) stroke-width 3 circle ${u},${w} ${u + 14},${w}`, `stroke rgb(0,110,255) stroke-width 3 line ${u},${w} ${q[0].toFixed(1)},${q[1].toFixed(1)}`, `fill rgb(0,110,255) stroke none circle ${q[0].toFixed(1)},${q[1].toFixed(1)} ${(q[0] + 5).toFixed(1)},${q[1].toFixed(1)}`); }
    const mvg = path.join(dir, '.draw.mvg'), pad = 120, cx0 = Math.max(0, Math.floor(x0 - pad)), cy0 = Math.max(0, Math.floor(y0 - pad)), cw = Math.min(GW, Math.ceil(x1 + pad)) - cx0, ch = Math.min(GH, Math.ceil(y1 + pad)) - cy0; fs.writeFileSync(mvg, draw.join(' '));
    const st = fit.views[k];
    execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY[v.id]), '-colorspace', 'gray', '-colorspace', 'sRGB', '-draw', `@${mvg}`, '-crop', `${cw}x${ch}+${cx0}+${cy0}`, '+repage', '-gravity', 'south', '-background', '#ffffff', '-splice', '0x44', '-font', path.join(here, '../../kit/fonts/switzer-regular.woff2'), '-pointsize', '26', '-fill', '#111111', '-annotate', '+0+10', `gallery ${v.id} ${GALLERY_NAMES[v.id]}  ·  ${st.used} of ${v.seen.length} points on an edge, ${st.rms.toFixed(2)} px RMS  ·  green within 1.5 px, amber further, red none found; grey: the old camera; blue: a hand reading and where this camera puts its point`, '-quality', '88', path.join(dir, `sheet-${v.id}.jpg`)]);
    fs.unlinkSync(mvg);
  });
  say(`Sheets: ${dir}`);
}
}
export { pts, views, solve, visible, mapsOf, LEVELS, anchorsFor, rings };
