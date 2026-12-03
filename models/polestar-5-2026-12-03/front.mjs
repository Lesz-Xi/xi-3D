// The Polestar 5's front end, its lines in space (research/precision-2026-12-03/PLAN.md › A6, the front first, as Chief
// chose on 3 December). Each line is read by eye at a few points in two pictures (seeds-front.json), moved onto the line
// itself by machine (kit/see.js › traceLine), and crossed in space through the cameras A5 solved (crossTraces). The front
// (03) and the top (06) look at the hood from directions at right angles, so they cross its lines well; a level line
// across the face cannot be crossed by two cameras at one height and waits for the face's own surface.
// Checks the crossing never sees: the car's left line against its right, mirrored; each line drawn into a third picture
// (02, the front three-quarter) against the line there; and A4's edge points that lie along it.
//   node front.mjs [sketch folder]        → front.json (numbers); pictures of the lines in <sketch>/front/
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { GW, GH, GALLERY, SKETCH0, grey, name3, galleryCameras } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, say = (s) => console.log(s);
const SKETCH = process.argv.slice(2).find((a) => !a.startsWith('--')) || SKETCH0;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), GC = galleryCameras(meas), SEEDS = JSON.parse(fs.readFileSync(path.join(here, 'seeds-front.json'), 'utf8')).lines;
if (GC.source !== 'edges') throw new Error('front.mjs wants the gallery cameras solved from the edges: run node cameras.mjs');
const cam = (id) => ({ ...GC.cameras[id], w: GC.cameras[id].w || [0, 0, 0] }), pics = {}, pic = (id) => (pics[id] ||= grey(path.join(SKETCH, 'gallery', GALLERY[id]), GW, GH));

// ---- each line: traced in both pictures, then crossed ----
const lines = {};
for (const [name, L] of Object.entries(SEEDS)) {
  const opts = { kind: L.kind, reach: 15, contrast: L.contrast ?? 10 }, tA = S.traceLine(pic('03'), GW, GH, L['03'], opts), tB = S.traceLine(pic('06'), GW, GH, L['06'], opts);
  const X = S.crossTraces(cam('03'), tA, cam('06'), tB, { maxGap: 12 }).sort((a, b) => a.b - b.b);
  lines[name] = { what: L.what, traced: { '03': tA.length, '06': tB.length }, points: X.map((p) => [...p.X.map((x) => +x.toFixed(1)), +p.px.toFixed(2)]), tA, tB };
  const px = X.map((p) => p.px).sort((a, b) => a - b);
  say(`${name}: traced ${tA.length} points in the front picture and ${tB.length} in the top; ${X.length} crossed, the two readings meeting within ${(px[px.length >> 1] ?? NaN).toFixed(2)} px at the median (${(px[Math.floor(px.length * 0.9)] ?? NaN).toFixed(2)} at the 90th in a hundred)`);
  if (X.length) { const xs = X.map((p) => p.X); say(`  from (${xs[0].map((x) => x.toFixed(0)).join(', ')}) to (${xs[xs.length - 1].map((x) => x.toFixed(0)).join(', ')}) mm`); }
}

// ---- an arbiter: each line crossed again between the front (03) and the front three-quarter (02), with no top camera.
// Lines running fore and aft are not along that pair's baseline, so they cross there too ----
const arb = {};
for (const [name, L] of Object.entries(SEEDS)) {
  if (!L['02']) continue; const opts = { kind: L.kind, reach: 15, contrast: L.contrast ?? 10 };
  const t2 = S.traceLine(pic('02'), GW, GH, L['02'], opts), X = S.crossTraces(cam('03'), lines[name].tA, cam('02'), t2, { maxGap: 12 }).map((p) => p.X);
  arb[name] = X; lines[name].t2 = t2;
}

// ---- check 1: the car's left against its right, mirrored ----
const dist = (p, Q) => { let m = Infinity; for (let i = 0; i + 1 < Q.length; i++) { const a = Q[i], b = Q[i + 1], d = M.sub(b, a), t = Math.max(0, Math.min(1, M.dot(M.sub(p, a), d) / (M.dot(d, d) || 1))); m = Math.min(m, M.norm(M.sub(p, M.add(a, M.mul(d, t))))); } return m; };
const rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1)), median = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
const mirror = {};
for (const [label, Lp, Rp] of [['front and top (03 × 06)', lines.hood_L.points.map((p) => p.slice(0, 3)), lines.hood_R.points.map((p) => p.slice(0, 3))], ['front and front three-quarter (03 × 02)', arb.hood_L || [], arb.hood_R || []]]) {
  // only where both lines have points: each left point against the nearest right point within 25 mm (a gap in one line
  // is not a difference between them)
  const R = Rp.map((p) => [p[0], p[1], -p[2]]), d = Lp.map((p) => { let m = Infinity; for (const q of R) m = Math.min(m, M.norm(M.sub(p, q))); return m; }).filter((x) => x < 25), comp = Lp.map((p) => { let best = null, bd = 25; for (const q of R) { const e = M.norm(M.sub(p, q)); if (e < bd) { bd = e; best = q; } } return best ? M.sub(p, best) : null; }).filter(Boolean);
  mirror[label] = { pairs: d.length, rms: +rms(d).toFixed(1), median: +median(d).toFixed(1), dy: +median(comp.map((c) => c[1])).toFixed(1), dz: +median(comp.map((c) => c[2])).toFixed(1) };
  say(`The hood's two lines, crossed by the ${label}, the right mirrored onto the left: ${d.length} points, ${mirror[label].rms} mm RMS (${mirror[label].median} median); the left higher by ${mirror[label].dy}, further out by ${mirror[label].dz}`); }
for (const [name, X] of Object.entries(arb)) { const Q = lines[name].points.map((p) => p.slice(0, 3)); if (!X.length || Q.length < 2) continue; const d = X.map((p) => dist(p, Q)).filter((x) => x < 60);
  say(`  ${name}, crossed by 03 × 02 (${X.length} points) against 03 × 06: ${rms(d).toFixed(1)} mm RMS apart (${median(d).toFixed(1)} median)`); mirror[name + ' arbiter'] = { points: X.length, rms: +rms(d).toFixed(1), median: +median(d).toFixed(1) }; }

// ---- check 2: each line drawn into the front three-quarter picture (02), against the line there ----
const third = {};
{ const c = cam('02'), g = pic('02');
  for (const [name, L] of Object.entries(lines)) {
    const P = L.points.map((p) => { const q = M.project(c, p.slice(0, 3)); return [q[0], q[1]]; }), off = [];
    if (P.length < 8) { third[name] = null; continue; }
    // each projected point, moved to the line across it in 02 (within 10 px): how far it had to move
    const snapped = S.traceLine(g, GW, GH, P.filter((_, i) => i % 4 === 0), { kind: SEEDS[name].kind, reach: 10, contrast: SEEDS[name].contrast ?? 10, passes: 1, step: 4 });
    for (const s of snapped) { let m = Infinity; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(s[0] - a[0] - t * dx, s[1] - a[1] - t * dy)); } off.push(m); }
    third[name] = off.length ? { found: off.length, of: Math.ceil(P.length / 4), median: +median(off).toFixed(2), rms: +rms(off).toFixed(2), mm: +(median(off) * M.norm(M.sub(c.C, L.points[L.points.length >> 1].slice(0, 3))) / c.f).toFixed(1) } : null;
    say(`  ${name} in the front three-quarter picture: ${third[name] ? `the line there lies ${third[name].median} px from where this one projects (median; ${third[name].mm} mm at the car), found along ${third[name].found} stretches` : 'not found there'}`);
  } }

// ---- check 3: A4's edge points along each line ----
const a4 = {};
{ const pts = []; for (let k = 0; k < 200; k++) { const f = path.join(SKETCH, 'edges', `frame-${name3(k)}.f32`); if (!fs.existsSync(f)) continue; const A = new Float32Array(fs.readFileSync(f).buffer.slice(0)); for (let i = 0; i < A.length; i += 10) pts.push([A[i + 3], A[i + 4], A[i + 5]]); }
  for (const [name, L] of Object.entries(lines)) { const Q = L.points.map((p) => p.slice(0, 3)); if (Q.length < 2) continue; const d = pts.map((p) => dist(p, Q)).filter((x) => x < 10);
    a4[name] = { within10: d.length, median: d.length ? +median(d).toFixed(1) : null }; say(`  ${name}: ${d.length} of A4's points lie within 10 mm of it (${a4[name].median ?? '–'} mm at the median)`); } }

// ---- the pictures: each trace and each crossed line drawn back into 03, 06 and 02 (they hold the maker's pictures, so
// they stay in the sketch folder) ----
const dir = path.join(SKETCH, 'front'); fs.mkdirSync(dir, { recursive: true });
for (const [id, crop] of [['03', '1700x700+1100+750'], ['06', '1100x1200+500+500'], ['02', '1800x900+1700+600']]) {
  const c = cam(id), mv = [];
  for (const [name, L] of Object.entries(lines)) {
    const tr = id === '03' ? L.tA : id === '06' ? L.tB : (L.t2 || []); for (const p of tr) mv.push(`fill rgb(0,120,255) circle ${p[0].toFixed(1)},${p[1].toFixed(1)} ${(p[0] + 1.2).toFixed(1)},${p[1].toFixed(1)}`);
    for (const p of L.points) { const q = M.project(c, p.slice(0, 3)); mv.push(`fill rgb(230,40,40) circle ${q[0].toFixed(1)},${q[1].toFixed(1)} ${(q[0] + 1.6).toFixed(1)},${q[1].toFixed(1)}`); }
  }
  const mvg = path.join(dir, '.d.mvg'); fs.writeFileSync(mvg, mv.join(' '));
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY[id]), '-colorspace', 'gray', '-colorspace', 'sRGB', '-draw', `@${mvg}`, '-crop', crop, '+repage', '-quality', '88', path.join(dir, `lines-${id}.jpg`)]); fs.unlinkSync(mvg);
}
say(`Pictures: ${dir} (blue: traced; red: the crossed line, drawn back)`);
fs.writeFileSync(path.join(here, 'front.json'), JSON.stringify({ about: 'front.mjs: the front end\'s lines in space, crossed between the front (03) and top (06) pictures through the cameras of cameras.json. Each point [x, y, z, px] in mm, the car\'s frame; px: how far its two readings lie from where it projects.', lines: Object.fromEntries(Object.entries(lines).map(([k, L]) => [k, { what: L.what, traced: L.traced, points: L.points }])), checks: { mirror, third, a4 } }, null, 1));
