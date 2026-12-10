// The Polestar 5's cowl, its lines in space (research/construction-2026-12-10/PLAN.md › Phase 1, at the cowl and the
// A-pillar's foot first, as Chief chose on 10 December). As front.mjs: each line read by eye at a few points in the front
// (03) and top (06) pictures (seeds-cowl.json), moved onto the line by machine (kit/see.js › traceEdge for a step,
// traceLine for a thin line) and crossed in space through the cameras A5 solved (crossTraces). The two look at the
// cowl from directions at right angles, so they cross its lines well.
// Checks the crossing never sees:
//   - the car's left line against its right, mirrored;
//   - each line drawn into a third picture (02, the front three-quarter) against the line there;
//   - A4's edge points from the 360° that lie along it;
//   - how far it lies off our own surface (side.json and nose.json joined, at the limit): what Phase 2 must close.
//   node cowl.mjs [sketch folder]        → cowl.json (numbers); pictures of the lines in <sketch>/cowl/
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { GW, GH, GALLERY, SKETCH0, grey, name3, galleryCameras } from './views.mjs';
import { join } from './joined.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const SKETCH = process.argv.slice(2).find((a) => !a.startsWith('--')) || SKETCH0;
const rd = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const meas = rd('measured.json'), GC = galleryCameras(meas), SEEDS = rd('seeds-cowl.json').lines;
if (GC.source !== 'edges') throw new Error('cowl.mjs wants the gallery cameras solved from the edges: run node cameras.mjs');
const cam = (id) => ({ ...GC.cameras[id], w: GC.cameras[id].w || [0, 0, 0] }), pics = {}, maps = {};
const pic = (id) => (pics[id] ||= grey(path.join(SKETCH, 'gallery', GALLERY[id]), GW, GH));
const mapOf = (id) => (maps[id] ||= S.edgeMap(pic(id), GW, GH, { sigma: 1.2, min: 24 }));
const trace = (L, id, seeds, opts = {}) => (L.tracer === 'edge'
  ? S.traceEdge(mapOf(id), seeds, { reach: opts.reach ?? L.reach ?? 12, maxAngle: 35, ambig: 1.5, ...opts })
  : S.traceLine(pic(id), GW, GH, seeds, { kind: L.kind ?? 'dark', reach: opts.reach ?? L.reach ?? 15, contrast: L.contrast ?? 10, ...opts }));
const rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1)), median = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
const dist = (p, Q) => { let m = Infinity; for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1], d = M.sub(b, a), t = Math.max(0, Math.min(1, M.dot(M.sub(p, a), d) / (M.dot(d, d) || 1))); m = Math.min(m, M.norm(M.sub(p, M.add(a, M.mul(d, t))))); } return m; };

// ---- each line: traced in both pictures, then crossed ----
const lines = {};
for (const [name, L] of Object.entries(SEEDS)) {
  const [a, b] = L.pair || ['03', '06'], tA = trace(L, a, L[a]), tB = trace(L, b, L[b]);
  const X = S.crossTraces(cam(a), tA, cam(b), tB, { maxGap: 12 }).sort((p, q) => p.b - q.b);
  lines[name] = { what: L.what, pair: [a, b], traced: { [a]: tA.length, [b]: tB.length }, points: X.map((p) => [...p.X.map((x) => +x.toFixed(1)), +p.px.toFixed(2)]), traces: { [a]: tA, [b]: tB } };
  const px = X.map((p) => p.px);
  say(`${name}: traced ${tA.length} points in ${a} and ${tB.length} in ${b}; ${X.length} crossed, the two readings meeting within ${(median(px) ?? NaN).toFixed(2)} px at the median (${(px.slice().sort((a, b) => a - b)[Math.floor(px.length * 0.9)] ?? NaN).toFixed(2)} at the 90th in a hundred)`);
  if (X.length) { const xs = X.map((p) => p.X); say(`  from (${xs[0].map((x) => x.toFixed(0)).join(', ')}) to (${xs[xs.length - 1].map((x) => x.toFixed(0)).join(', ')}) mm`); }
}

// ---- check 1: the car's left against its right, mirrored (a_glass_L against a_glass_R; ws_base against itself) ----
const mirror = {};
const mirrorCheck = (label, Lp, Rp) => {
  const R = Rp.map((p) => [p[0], p[1], -p[2]]), d = [], comp = [];
  for (const p of Lp) { let best = null, bd = 25; for (const q of R) { const e = M.norm(M.sub(p, q)); if (e < bd) { bd = e; best = q; } } if (best) { d.push(bd); comp.push(M.sub(p, best)); } }
  mirror[label] = { pairs: d.length, rms: +rms(d).toFixed(1), median: d.length ? +median(d).toFixed(1) : null, dy: d.length ? +median(comp.map((c) => c[1])).toFixed(1) : null, dz: d.length ? +median(comp.map((c) => c[2])).toFixed(1) : null };
  say(`${label}, the right mirrored onto the left: ${d.length} points, ${mirror[label].rms} mm RMS (${mirror[label].median} median); the left higher by ${mirror[label].dy}, further out by ${mirror[label].dz}`);
};
const P3 = (n) => (lines[n]?.points || []).map((p) => p.slice(0, 3));
if (lines.a_glass_L && lines.a_glass_R) mirrorCheck('The A-pillar glass edges', P3('a_glass_L'), P3('a_glass_R'));
if (lines.ws_base) mirrorCheck('The windscreen\'s base, its left half against its right', P3('ws_base').filter((p) => p[2] > 0), P3('ws_base').filter((p) => p[2] < 0));

// ---- check 2: each line drawn into a third picture, against the line there: the front three-quarter (02), or the front
// (03) for a line crossed with 02 ----
const third = {};
{ for (const [name, L] of Object.entries(lines)) {
    const id3 = L.pair.includes('02') ? '03' : '02', c = cam(id3);
    const P = L.points.map((p) => { const q = M.project(c, p.slice(0, 3)); return [q[0], q[1]]; }), off = [];
    if (P.length < 8) { third[name] = null; continue; }
    const snapped = trace(SEEDS[name], id3, P.filter((_, i) => i % 4 === 0), { reach: 10, passes: 1, step: 4 });
    for (const s of snapped) { let m = Infinity; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(s[0] - a[0] - t * dx, s[1] - a[1] - t * dy)); } off.push(m); }
    L.traces[id3 + '·check'] = snapped;
    third[name] = off.length ? { picture: id3, points: off.length, median: +median(off).toFixed(2), rms: +rms(off).toFixed(2), mm: +(median(off) * M.norm(M.sub(c.C, L.points[L.points.length >> 1].slice(0, 3))) / c.f).toFixed(1) } : null;
    say(`  ${name} in ${id3}: ${third[name] ? `the line there lies ${third[name].median} px from where this one projects (median; ${third[name].mm} mm at the car), at ${third[name].points} points` : 'not found there'}`);
  } }

// ---- check 3: A4's edge points along each line ----
const a4 = {};
{ const pts = []; for (let k = 0; k < 200; k++) { const f = path.join(SKETCH, 'edges', `frame-${name3(k)}.f32`); if (!fs.existsSync(f)) continue; const A = new Float32Array(fs.readFileSync(f).buffer.slice(0)); for (let i = 0; i < A.length; i += 10) pts.push([A[i + 3], A[i + 4], A[i + 5]]); }
  for (const [name, L] of Object.entries(lines)) { const Q = L.points.map((p) => p.slice(0, 3)); if (Q.length < 2) continue; const d = pts.map((p) => dist(p, Q)).filter((x) => x < 10);
    a4[name] = { within10: d.length, median: d.length ? +median(d).toFixed(1) : null }; say(`  ${name}: ${d.length} of A4's points lie within 10 mm of it (${a4[name].median ?? '–'} mm at the median)`); } }

// ---- check 4: how far each line lies off our own surface (the joined cage at its limit, level 4), along the surface's
// normal: + outside, − inside. A line on the car's skin should lie on ours; what it doesn't is Phase 2's to close ----
const skin = {};
{ const J = join(rd('nose.json'), rd('side.json'));
  const c = SD.cage({ points: J.points, faces: J.faces, creases: J.creases.map(([a, b]) => [a, b, Infinity]), corners: J.corners || [], mirror: 'z' });
  const Mh = SD.mesh(SD.limit(c, 4), J.points), n = Mh.pos.length / 3, CELL = 25, G = new Map(), key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`;
  for (let i = 0; i < n; i++) { const k = key(Mh.pos[3 * i], Mh.pos[3 * i + 1], Mh.pos[3 * i + 2]); (G.get(k) || G.set(k, []).get(k)).push(i); }
  const nearest = (p) => { let b = -1, bd = Infinity; const cx = Math.floor(p[0] / CELL), cy = Math.floor(p[1] / CELL), cz = Math.floor(p[2] / CELL);
    for (let r = 1; r <= 4 && b < 0; r++) for (let a = -r; a <= r; a++) for (let e = -r; e <= r; e++) for (let f = -r; f <= r; f++) for (const i of G.get(`${cx + a},${cy + e},${cz + f}`) || []) { const d = Math.hypot(Mh.pos[3 * i] - p[0], Mh.pos[3 * i + 1] - p[1], Mh.pos[3 * i + 2] - p[2]); if (d < bd) { bd = d; b = i; } }
    return b; };
  for (const [name, L] of Object.entries(lines)) {
    const off = []; for (const p of L.points) { const i = nearest(p); if (i < 0) continue; const v = [Mh.pos[3 * i], Mh.pos[3 * i + 1], Mh.pos[3 * i + 2]], nv = [Mh.nrm[3 * i], Mh.nrm[3 * i + 1], Mh.nrm[3 * i + 2]]; off.push(M.dot(M.sub(p.slice(0, 3), v), nv)); }
    if (!off.length) continue; const a = off.map(Math.abs).sort((x, y) => x - y);
    skin[name] = { points: off.length, median: +median(off).toFixed(1), absMedian: +a[a.length >> 1].toFixed(1), abs90: +a[Math.floor(a.length * 0.9)].toFixed(1), absMax: +a.at(-1).toFixed(1) };
    say(`  ${name} against our surface: ${skin[name].median} mm along its normal at the median (|${skin[name].absMedian}| median, |${skin[name].abs90}| at the 90th in a hundred, |${skin[name].absMax}| at most)`);
  } }

// ---- the pictures: traces and crossed lines drawn on 03, 06 and 02, and the crossed lines on our own renders (02, 03,
// 06), where our glass's edge can be read against theirs (theirs: the maker's pictures, so with the sketch) ----
const dir = path.join(SKETCH, 'cowl'); fs.mkdirSync(dir, { recursive: true });
const draw = (src, id, crop, out, scale = 1, withTraces = true) => {
  const c = cam(id), mv = [];
  for (const [, L] of Object.entries(lines)) {
    if (withTraces) { const tr = L.traces[id] || L.traces[id + '·check'] || []; for (const p of tr) mv.push(`fill rgb(0,120,255) circle ${(p[0] * scale).toFixed(1)},${(p[1] * scale).toFixed(1)} ${(p[0] * scale + 1.2).toFixed(1)},${(p[1] * scale).toFixed(1)}`); }
    for (const p of L.points) { const q = M.project(c, p.slice(0, 3)); mv.push(`fill rgb(230,40,40) circle ${(q[0] * scale).toFixed(1)},${(q[1] * scale).toFixed(1)} ${(q[0] * scale + 1.4).toFixed(1)},${(q[1] * scale).toFixed(1)}`); }
  }
  const mvg = path.join(dir, '.d.mvg'); fs.writeFileSync(mvg, mv.join(' '));
  execFileSync('magick', [src, '-background', '#f0f0f0', '-flatten', '-colorspace', 'gray', '-colorspace', 'sRGB', '-draw', `@${mvg}`, '-crop', crop, '+repage', '-quality', '88', out]); fs.unlinkSync(mvg);
};
for (const [id, crop] of [['03', '1700x420+1100+560'], ['06', '700x1000+1150+600'], ['02', '1300x700+1000+500']]) draw(path.join(SKETCH, 'gallery', GALLERY[id]), id, crop, path.join(dir, `lines-${id}.jpg`));
for (const [id, crop] of [['03', '850x210+550+280'], ['06', '350x500+575+300'], ['02', '650x350+500+250']]) {
  const r = path.join(SKETCH, 'blender', 'renders', `render-${id}.png`); if (fs.existsSync(r)) draw(r, id, crop, path.join(dir, `ours-${id}.jpg`), 0.5, false); }
say(`Pictures: ${dir} (blue: traced; red: the crossed line, drawn back; ours-0N: the crossed line over our render)`);
fs.writeFileSync(path.join(here, 'cowl.json'), JSON.stringify({ about: 'cowl.mjs: the cowl\'s lines in space, crossed between two pictures (pair: the front 03 and top 06 unless it names others) through the cameras of cameras.json. Each point [x, y, z, px] in mm, the car\'s frame (X back, Y up, Z left); px: how far its two readings lie from where it projects. checks.skin: how far each lies off our surface along its normal (+ outside).', lines: Object.fromEntries(Object.entries(lines).map(([k, L]) => [k, { what: L.what, pair: L.pair, traced: L.traced, points: L.points }])), checks: { mirror, third, a4, skin } }, null, 1));
say('Wrote cowl.json');
