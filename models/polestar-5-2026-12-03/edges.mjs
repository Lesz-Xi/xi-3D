// The Polestar 5's edges in space (research/precision-2026-12-03/PLAN.md › A4). In each frame of the 360°, the edges
// inside the car's outline are followed into its six neighbours (±3.6°, ±7.2°, ±10.8°) within the depth the carved
// envelope allows, and kept where the neighbours agree (kit/see.js › placeEdges).
// The points are made from the maker's pictures, so they stay with the pictures: <sketch>/edges/frame-XXX.f32, one file
// a frame, each point ten numbers (frame, u, v, x, y, z, score, how many neighbours agreed, gx, gy). Only numbers come
// back here: edges.json (how many, and how they hold against phase 1's points and against the car's own mirror image).
// The report also draws the points from the side, from above and from the front (<sketch>/edges/cloud-*.png).
//   node edges.mjs [--frames 0-199 | 0,25,50] [--envelope envelope] [--report] [sketch folder]
// Frames already placed are kept; --report only gathers them. Several runs over different frames may go at once.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { W, H, SKETCH0, spinCamera, ensureMasks, grey, name3, wheelRings } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/see.js'), 'utf8'));
const S = globalThis.XI3D_SEE, args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(frames|envelope)$/))[0] || SKETCH0;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), OUT = path.join(SKETCH, 'edges'), REPORT = args.includes('--report');
const FRAMES = (() => { const f = opt('frames', '0-199'); if (f.includes('-')) { const [a, b] = f.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); } return f.split(',').map(Number); })();
const NEIGHBOURS = [-6, -4, -2, 2, 4, 6], NUM = 10, file = (k) => path.join(OUT, `frame-${name3(k)}.f32`);
fs.mkdirSync(OUT, { recursive: true });

// ---- the depth worth searching: from where the ray meets the envelope to 600 mm past it ----
const EJ = JSON.parse(fs.readFileSync(path.join(SKETCH, 'shape', opt('envelope', 'envelope') + '.json'), 'utf8')), OCC = fs.readFileSync(path.join(SKETCH, 'shape', opt('envelope', 'envelope') + '.bin'));
if ((EJ.cameras || 'free') !== (meas.aim || 'free')) { console.log(`The envelope was carved through other cameras (aim: ${EJ.cameras || 'free'}, now ${meas.aim || 'free'}); carve it again: node carve.mjs`); process.exit(1); }
const [nx, ny, nz] = EJ.n, V = EJ.cell, O = EJ.origin, MAXD = [nx, ny, nz].map((n, a) => O[a] + n * V);
function range(C, d) {
  let t0 = 0, t1 = Infinity;   // the ray's stretch inside the envelope's box
  for (let a = 0; a < 3; a++) { if (Math.abs(d[a]) < 1e-12) { if (C[a] < O[a] || C[a] > MAXD[a]) return null; continue; } const ta = (O[a] - C[a]) / d[a], tb = (MAXD[a] - C[a]) / d[a]; t0 = Math.max(t0, Math.min(ta, tb)); t1 = Math.min(t1, Math.max(ta, tb)); }
  for (let t = t0; t < t1; t += V / 3) { const i = Math.floor((C[0] + d[0] * t - O[0]) / V), j = Math.floor((C[1] + d[1] * t - O[1]) / V), k = Math.floor((C[2] + d[2] * t - O[2]) / V);
    if (i >= 0 && j >= 0 && k >= 0 && i < nx && j < ny && k < nz && OCC[(i * ny + j) * nz + k]) return [t - 40, t + 600]; }
  return null;
}

// ---- each frame ----
if (!REPORT) {
  const todo = FRAMES.filter((k) => !fs.existsSync(file(k))), cache = new Map(), greyOf = (k) => { k = ((k % 200) + 200) % 200; if (!cache.has(k)) cache.set(k, grey(path.join(SKETCH, 'spin', `spin-${name3(k)}.jpg`), W, H)); return cache.get(k); };
  const masks = ensureMasks(SKETCH, todo.map((k) => ({ kind: 'spin', k }))), t0 = Date.now(); let total = 0;
  todo.forEach((k, n) => {
    const ref = { grey: greyOf(k), cam: spinCamera(meas.orbit, k), mask: grey(masks[n], W, H) }, others = NEIGHBOURS.map((d) => ({ grey: greyOf(k + d), cam: spinCamera(meas.orbit, k + d) }));
    const r = S.placeEdges(ref, others, W, H, { range }), A = new Float32Array(r.points.length * NUM);
    r.points.forEach((p, i) => A.set([k, p.u, p.v, ...p.X, p.score, p.agree, p.gx, p.gy], i * NUM));
    fs.writeFileSync(file(k), Buffer.from(A.buffer)); total += r.points.length;
    const next = todo[n + 1];   // keep only the pictures the next frame needs
    if (next !== undefined) { const need = new Set([0, ...NEIGHBOURS].map((d) => (((next + d) % 200) + 200) % 200)); for (const d of [...cache.keys()]) if (!need.has(d)) cache.delete(d); }
    console.log(`  frame ${name3(k)}: ${r.points.length} of ${r.edges} edges placed (${((Date.now() - t0) / 1000 / (n + 1)).toFixed(1)} s a frame)`);
  });
  if (todo.length) console.log(`Placed ${total} edge points in ${todo.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
}

// ---- the report: every placed frame, held against phase 1 and against the car's mirror image ----
const have = Array.from({ length: 200 }, (_, k) => k).filter((k) => fs.existsSync(file(k)));
if (!have.length) process.exit(0);
const pts = []; for (const k of have) { const A = new Float32Array(fs.readFileSync(file(k)).buffer.slice(0)); for (let i = 0; i < A.length; i += NUM) pts.push(A.subarray(i, i + NUM)); }
const X = (p) => [p[3], p[4], p[5]], say = (s) => console.log(s);
// a grid of 10 mm cells, to find a point's neighbours fast
const grid = new Map(), key = (x, y, z) => `${Math.floor(x / 10)},${Math.floor(y / 10)},${Math.floor(z / 10)}`;
for (const p of pts) { const g = key(p[3], p[4], p[5]); (grid.get(g) || grid.set(g, []).get(g)).push(p); }
const near = (q, r) => { const out = []; const c = q.map((x) => Math.floor(x / 10)), n = Math.ceil(r / 10);
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let e = -n; e <= n; e++) { const L = grid.get(`${c[0] + a},${c[1] + b},${c[2] + e}`); if (L) for (const p of L) { const d = Math.hypot(p[3] - q[0], p[4] - q[1], p[5] - q[2]); if (d <= r) out.push(d); } }
  return out.sort((a, b) => a - b); };
const median = (A) => { const s = Float64Array.from(A).sort(); return s.length ? s[s.length >> 1] : NaN; };
say(`\nEdges in space: ${pts.length} points from ${have.length} frames of the 360° (median ${median(have.map((k) => fs.statSync(file(k)).size / 4 / NUM)).toFixed(0)} a frame).`);
// 1. phase 1's points, measured another way (by eye, in several pictures): how near the edge points come to each
const P1 = meas.points, checks = [], sides = [['left', 1], ['right', -1]];
for (const [nameP, label] of [['DHF', 'front door handle, front end'], ['DHR', 'rear door handle, rear end'], ['QW', 'side glass, rear tip']]) for (const [side, s] of sides) {
  const p = P1[nameP], q = [p.x.v, p.y.v, s * p.z.v], sg = Math.max(p.x.sigma, p.y.sigma, p.z.sigma), d = near(q, 60);
  checks.push({ what: `${label}, ${side}`, sigma: +sg.toFixed(1), nearest: d.length ? +d[0].toFixed(1) : null, fifth: d.length >= 5 ? +d[4].toFixed(1) : null, within: d.length });
}
say('Phase 1\'s points (measured by eye in several pictures) against the edge points: the nearest, and the fifth nearest (mm)');
for (const c of checks) say(`  ${c.what.padEnd(36)} ± ${String(c.sigma).padStart(4)}   nearest ${String(c.nearest).padStart(5)}   fifth ${String(c.fifth).padStart(5)}   (${c.within} within 60)`);
// the side glass's lower edge, traced in three pictures and crossed in space (curves.json): how near each of its points comes
const belt = fs.existsSync(path.join(here, 'curves.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'curves.json'), 'utf8')).belt : [];
const beltNear = belt.map((b) => { const d = near([b.X, b.Y, b.Z], 40); return d.length ? d[0] : null; }).filter((d) => d !== null);
if (belt.length) say(`  the side glass's lower edge, ${belt.length} points (phase 1): ${beltNear.length} have an edge point within 40 mm; the nearest lie ${median(beltNear).toFixed(1)} mm off at the median (that line runs level, so A4 places only its ends and corners)`);
// 2. the car against its mirror image. First its centre plane, from left points and their mirrored partners on the right;
// then each left point mirrored about that plane against the nearest right point. Beside it, the scatter it cannot go
// below: the same side against itself, its even frames against its odd ones.
const left = pts.filter((p) => p[5] > 80), right = pts.filter((p) => p[5] < -80), rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1));
const nearestIn = (g, q, r) => { const c = q.map((x) => Math.floor(x / 10)), n = Math.ceil(r / 10); let best = null, bd = r;
  for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (let e = -n; e <= n; e++) { const L = g.get(`${c[0] + a},${c[1] + b},${c[2] + e}`); if (L) for (const s2 of L) { const d = Math.hypot(s2[3] - q[0], s2[4] - q[1], s2[5] - q[2]); if (d <= bd) { bd = d; best = s2; } } }
  return best ? { p: best, d: bd } : null; };
const gridOf = (P) => { const g = new Map(); for (const p of P) { const k = key(p[3], p[4], p[5]); (g.get(k) || g.set(k, []).get(k)).push(p); } return g; };
const gRight = gridOf(right), zoff = [];
for (const p of left.filter((_, i) => i % 5 === 0)) { const m = nearestIn(gRight, [p[3], p[4], -p[5]], 25); if (m) zoff.push((p[5] + m.p[5]) / 2); }
const centre = median(zoff), mirror = [];
for (const p of left) { const m = nearestIn(gRight, [p[3], p[4], 2 * centre - p[5]], 25); if (m) mirror.push(m.d); }
const gOdd = gridOf(left.filter((p) => p[0] % 2 === 1)), itself = [];
for (const p of left.filter((p) => p[0] % 2 === 0)) { const m = nearestIn(gOdd, [p[3], p[4], p[5]], 25); if (m) itself.push(m.d); }
say(`The car against its mirror image: its centre plane lies at z = ${centre.toFixed(1)} mm in the car's frame. Mirrored about it, ${mirror.length} of ${left.length} points on its left have a point within 25 mm on its right, ${rms(mirror).toFixed(1)} mm off (RMS), ${median(mirror).toFixed(1)} at the median; the left against itself (even frames against odd), ${rms(itself).toFixed(1)} and ${median(itself).toFixed(1)}.`);
// 3. the wheels: each rim's outer lip is a ring of edge points; a circle fitted to it should sit on the wheel's centre as
// the published wheelbase puts it (and the tyre sizes, with a loaded tyre's 6 mm, EST, for its height)
const wheels = wheelRings(pts.map((p) => [p[3], p[4], p[5]]), meas).map((w) => ({ wheel: w.wheel, points: w.points, radius: +w.radius.toFixed(1), along: +w.along.toFixed(1), up: +w.up.toFixed(1), x: w.centre[0] }));
const wb = (side) => { const f = wheels.find((w) => w.wheel === 'front ' + side), b = wheels.find((w) => w.wheel === 'rear ' + side); return f && b ? b.x - f.x : NaN; };
say(`The wheels: each rim's outer lip a ring of edge points, its circle against the wheel's centre (published wheelbase ${meas.fixed.WB}):`);
for (const w of wheels) say(`  ${w.wheel.padEnd(12)} ${String(w.points).padStart(5)} points, radius ${w.radius}; its centre ${w.along} along and ${w.up} up from the wheel's`);
say(`  the wheelbase they give: ${wb('left').toFixed(1)} on the left, ${wb('right').toFixed(1)} on the right`);
const summary = { about: 'edges.mjs: the 360°\'s edges placed in space by their neighbours (kit/see.js › placeEdges). The points stay with the pictures (<sketch>/edges/); these are only their numbers. mm, the car\'s frame.', frames: have.length, points: pts.length, cameras: meas.aim || 'free', phase1: checks, belt: belt.length ? { points: belt.length, withEdge: beltNear.length, median: +median(beltNear).toFixed(1) } : null, wheels: wheels.map(({ x, ...w }) => w), wheelbase: { left: +wb('left').toFixed(1), right: +wb('right').toFixed(1), published: meas.fixed.WB }, mirror: { centre: +centre.toFixed(1), left: left.length, paired: mirror.length, rms: +rms(mirror).toFixed(2), median: +median(mirror).toFixed(2), itselfRms: +rms(itself).toFixed(2), itselfMedian: +median(itself).toFixed(2) } };
fs.writeFileSync(path.join(here, 'edges.json'), JSON.stringify(summary, null, 1));

// ---- the points drawn: from the car's left, from above, from the front; 4 mm a pixel, each pixel the point nearest the
// eye, coloured by how near (blue far, red near) ----
const draw = (name, a, b, c, A, B, Cn, flipB) => { const px = 4, w = Math.round((A[1] - A[0]) / px), h = Math.round((B[1] - B[0]) / px), rgb = Buffer.alloc(w * h * 3, 255), zb = new Float32Array(w * h).fill(-Infinity);
  for (const p of pts) { const i = Math.floor((p[a] - A[0]) / px), jj = Math.floor((p[b] - B[0]) / px), j = flipB ? h - 1 - jj : jj, d = Math.sign(Cn[1] - Cn[0]) * p[c]; if (i < 0 || j < 0 || i >= w || j >= h || d <= zb[j * w + i]) continue;
    zb[j * w + i] = d; const t = Math.max(0, Math.min(1, (p[c] - Cn[0]) / (Cn[1] - Cn[0]))); rgb.set([Math.round(40 + 200 * t), 60, Math.round(220 - 180 * t)], (j * w + i) * 3); }
  const raw = path.join(OUT, '.cloud.rgb'); fs.writeFileSync(raw, rgb); execFileSync('magick', ['-size', `${w}x${h}`, '-depth', '8', `rgb:${raw}`, path.join(OUT, `cloud-${name}.png`)]); fs.unlinkSync(raw); };
draw('side', 3, 4, 5, [-2700, 2700], [-50, 1550], [-1100, 1100], true);   // from the left: x along, y up, nearer is +z
draw('top', 3, 5, 4, [-2700, 2700], [-1150, 1150], [0, 1500], true);     // from above: x along, z across (left at the top), nearer is +y
draw('front', 5, 4, 3, [-1150, 1150], [-50, 1550], [2700, -2700], true); // from the front (−x): z across, y up, nearer is −x
say(`Pictures of the points: ${OUT}/cloud-side.png, cloud-top.png, cloud-front.png`);
