// Phase 2 · the body as a fitted control cage (kit/surface.js): a bicubic B-spline over 30 rows along the car and 18
// points round its half-section, mirrored, closed at the nose and the tail on the centre plane. It starts from the first
// sketch's loft and is solved, by linear least squares, to what phase 1 measured: the profile, the plan, the side
// glass's lower edge and the points on the body, plus the published height and clearances; kept fair in between.
// Writes body.json (the cage, for the sketch) and prints how close it comes to each measurement.
// node body.mjs [sketch folder]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'surface']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, SF = globalThis.XI3D_SURFACE;
const SKETCH = process.argv[2] || path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
const car = await import(path.join(SKETCH, 'car.mjs')), F = await import(path.join(SKETCH, 'figures.mjs'));
const read = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8'));
const lines = read('lines.json'), curves = read('curves.json'), meas = read('measured.json');
const interp = (T) => { const L = T.slice().sort((a, b) => a[0] - b[0]); return (x) => { if (x <= L[0][0]) return L[0][1]; for (let i = 1; i < L.length; i++) if (x <= L[i][0]) { const [a, b] = [L[i - 1], L[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return L[L.length - 1][1]; }; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ---- the cage: rows along the car (denser at the ends, so the nose and tail can turn), points round the half-section ----
// three rows close together at the windscreen's base let the surface fold there, as the hood meets the glass
const XS = [-2462, -2456, -2440, -2405, -2340, -2240, -2110, -1960, -1770, -1527, -1290, -1080, -1030, -1000, -970, -790, -520, -240, 40, 320, 600, 880, 1160, 1420, 1650, 1870, 2080, 2280, 2440, 2540, 2595, 2617, 2625];
const nu = XS.length, nv = 22, N = nu * nv;
const S = { nu, nv, Ku: SF.knots(nu), Kv: SF.knots(nv), P: [] };
// each control point starts on the first sketch's section at its row, spaced evenly by arc length from the underside's
// middle to the crown; the named lines (sill, cladding, belt, the side glass's top, rail) are where the loft's segments
// change, carried to the surface's v by the control points' Greville abscissae
const greville = Array.from({ length: nv }, (_, j) => (S.Kv[j + 1] + S.Kv[j + 2] + S.Kv[j + 3]) / 3);
const named = { sill: [], clad: [], belt: [], glassTop: [], rail: [] }, SEGSTART = { sill: 3, clad: 4, belt: 5, glassTop: 6, rail: 7 };
for (let i = 0; i < nu; i++) {
  const X = XS[i], Pts = car.section(X, true).P, L = [0];
  for (let k = 1; k < Pts.length; k++) L.push(L[k - 1] + Math.hypot(Pts[k].y - Pts[k - 1].y, Pts[k].z - Pts[k - 1].z));
  const total = L[L.length - 1], at = (d) => { let k = 1; while (k < L.length - 1 && L[k] < d) k++; const t = (d - L[k - 1]) / ((L[k] - L[k - 1]) || 1); return [Pts[k - 1].y + t * (Pts[k].y - Pts[k - 1].y), Pts[k - 1].z + t * (Pts[k].z - Pts[k - 1].z)]; };
  for (let j = 0; j < nv; j++) { const [w, h] = at(total * j / (nv - 1)); S.P.push([X, h, i === 0 || i === nu - 1 ? 0 : w]); }
  if (X > -700 && X < 1700) for (const [name, seg] of Object.entries(SEGSTART)) { const k = Pts.findIndex((p) => p.seg === seg); named[name].push(L[k] / total); }
}
const avg = (L) => L.reduce((a, b) => a + b, 0) / L.length, vAt = (frac) => { const x = frac * (nv - 1), j = Math.floor(x); return greville[j] + (greville[Math.min(nv - 1, j + 1)] - greville[j]) * (x - j); };
const V = Object.fromEntries(Object.entries(named).map(([k, L]) => [k, vAt(avg(L))]));
const P0 = S.P.map((p) => p.slice());

// ---- what the cage is fitted to ----
const prof = interp(lines.profile.filter(([x]) => x > -2462 && x < 2625)), plan = interp(lines.plan.filter(([x]) => x > -2462 && x < 2625));
const bottom = interp(F.BOTTOM), HEIGHT = 1419;
// the outline's roof is its near shoulder, not its centre: about 14 mm high at the peak (phase 1); taken off where the
// roof is, and the published height held at the peak instead
const roofBias = (X) => 14 * smooth(-700, -100, X) * (1 - smooth(1500, 1900, X));
// the belt's points, every third, leaving out any more than 25 mm off the median of its eight neighbours (a mis-trace)
const med = (L) => L.slice().sort((a, b) => a - b)[L.length >> 1];
const beltOk = curves.belt.filter((p, i, B) => { const nb = B.slice(Math.max(0, i - 4), i + 5).filter((q) => q !== p); return Math.abs(p.Y - med(nb.map((q) => q.Y))) < 25 && Math.abs(p.Z - med(nb.map((q) => q.Z))) < 25; });
const belt = beltOk.filter((_, i) => i % 3 === 0).map((p) => [p.X, p.Y, p.Z]).concat([[meas.points.QW.x.v, meas.points.QW.y.v, meas.points.QW.z.v]]);
const handles = ['DHF', 'DHR'].map((k) => [meas.points[k].x.v, meas.points[k].y.v, meas.points[k].z.v]);
const uOf = (X) => SF.uOfX(S, X);

// ---- the least squares: unknowns are every control point's height (y) and how far out it lies (z); X stays its row's ----
const n = 2 * N, iy = (k) => k, iz = (k) => N + k;
function solve(eqs) {
  const A = Array.from({ length: n }, () => new Float64Array(n)), b = new Float64Array(n);
  for (const { terms, rhs, w } of eqs) {
    for (const [a, ca] of terms) { b[a] += w * w * ca * rhs; for (const [c, cc] of terms) A[a][c] += w * w * ca * cc; }
  }
  const x = M.solveLinear(A.map((r) => Array.from(r)), Array.from(b));
  for (let k = 0; k < N; k++) { S.P[k][1] = x[iy(k)]; S.P[k][2] = x[iz(k)]; }
}
const lin = (u, v, which) => SF.weights(S.Ku, S.Kv, nv, u, v).map(([k, c]) => [which === 'y' ? iy(k) : iz(k), c]);
const argmaxZ = (u, lo, hi) => { let best = lo, bz = -Infinity; for (let v = lo; v <= hi; v += 0.004) { const z = SF.at(S, u, v)[2]; if (z > bz) { bz = z; best = v; } } return best; };
const nearestY = (u, Y, lo, hi) => { let best = lo, bd = Infinity; for (let v = lo; v <= hi; v += 0.002) { const d = Math.abs(SF.at(S, u, v)[1] - Y); if (d < bd) { bd = d; best = v; } } return best; };
const W = { profile: 1, peak: 6, plan: 1, belt: 2, handle: 2.5, bottom: 0.4, closed: 60, tangent: 20, fairU: 0.9, fairV: 0.5, stay: 0.03 };

function equations() {
  const E = [];
  for (let X = -2420; X <= 2560; X += 40) E.push({ terms: lin(uOf(X), 1, 'y'), rhs: prof(X) - roofBias(X), w: W.profile, kind: 'profile', X });
  E.push({ terms: lin(uOf(450), 1, 'y'), rhs: HEIGHT, w: W.peak, kind: 'peak', X: 450 });
  for (let X = -2420; X <= 2590; X += 40) {
    if (X > -720 && X < -260) continue;   // the mirror stands out of the plan there
    const u = uOf(X); E.push({ terms: lin(u, argmaxZ(u, 0.12, 0.85), 'z'), rhs: plan(X), w: W.plan, kind: 'plan', X });
  }
  for (const [X, Y, Z] of belt) { const u = uOf(X); E.push({ terms: lin(u, V.belt, 'y'), rhs: Y, w: W.belt, kind: 'belt-y', X }, { terms: lin(u, V.belt, 'z'), rhs: Z, w: W.belt, kind: 'belt-z', X }); }
  for (const [X, Y, Z] of handles) { const u = uOf(X), v = nearestY(u, Y, V.clad, V.belt); E.push({ terms: lin(u, v, 'z'), rhs: Z, w: W.handle, kind: 'handle', X }); }
  for (let X = -2300; X <= 2500; X += 100) E.push({ terms: lin(uOf(X), 0, 'y'), rhs: bottom(X), w: W.bottom, kind: 'bottom', X });
  // the cage's own shape: on the centre plane at the underside's middle, the crown and the two ends; level across it
  for (let i = 0; i < nu; i++) {
    E.push({ terms: [[iz(i * nv), 1]], rhs: 0, w: W.closed }, { terms: [[iz(i * nv + nv - 1), 1]], rhs: 0, w: W.closed });
    E.push({ terms: [[iy(i * nv + 1), 1], [iy(i * nv), -1]], rhs: 0, w: W.tangent }, { terms: [[iy(i * nv + nv - 2), 1], [iy(i * nv + nv - 1), -1]], rhs: 0, w: W.tangent });
  }
  for (let j = 0; j < nv; j++) for (const i of [0, nu - 1]) E.push({ terms: [[iz(i * nv + j), 1]], rhs: 0, w: W.closed });
  // fair: the control net's second differences small along the car and round it
  for (let i = 1; i < nu - 1; i++) for (let j = 0; j < nv; j++) {
    for (const f of [iy, iz]) E.push({ terms: [[f((i - 1) * nv + j), 1], [f(i * nv + j), -2], [f((i + 1) * nv + j), 1]], rhs: 0, w: W.fairU });   // knots are even in u: the net's own second difference
  }
  for (let i = 0; i < nu; i++) for (let j = 1; j < nv - 1; j++) for (const f of [iy, iz]) E.push({ terms: [[f(i * nv + j - 1), 1], [f(i * nv + j), -2], [f(i * nv + j + 1), 1]], rhs: 0, w: W.fairV });
  for (let k = 0; k < N; k++) E.push({ terms: [[iy(k), 1]], rhs: P0[k][1], w: W.stay }, { terms: [[iz(k), 1]], rhs: P0[k][2], w: W.stay });
  return E;
}
const t0 = Date.now();
for (let it = 0; it < 6; it++) solve(equations());   // the plan's widest point and the handles' place are found again each time

// ---- then the six photographs' own outlines, through their solved cameras ----
// For each picture: the car's outline read row by row (its left and right edges) and column by column (its top), above
// the tyres and away from the mirrors. The cage is sampled densely; for each row (or column) of the picture, the sample
// that the camera puts furthest out along it is the model's outline there, and it is pulled, by a linear step through
// the camera's own derivative, onto the photograph's outline. Repeated, so the model's outline settles on the photograph's.
const GW = 3840, GH = 2160, DS = 2, BG = 240, FUZZ = 3;
function outline(file) {   // read at half size: rows' left and right edges, columns' tops, in full-size pixels
  const w = GW / DS, h = GH / DS, g = execFileSync('magick', [path.join(SKETCH, 'gallery', file), '-resize', `${w}x${h}!`, '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: w * h * 2 });
  const car = (x, y) => Math.abs(g[y * w + x] - BG) > FUZZ;
  const rows = [], cols = [];
  for (let y = 2; y < h - 2; y += 2) { let a = 0; while (a < w && !car(a, y)) a++; let b = w - 1; while (b >= 0 && !car(b, y)) b--; if (a < b) rows.push([y * DS, a * DS, b * DS]); }
  for (let x = 2; x < w - 2; x += 2) { let y = 0; while (y < h && !car(x, y)) y++; if (y < h) cols.push([x * DS, y * DS]); }
  return { rows, cols };
}
const VIEWS = ['01', '02', '03', '04', '05', '06'], FILES = { '01': '01-exterior-0.jpg', '02': '02-exterior-1.jpg', '03': '03-exterior-2.jpg', '04': '04-exterior-3.jpg', '05': '05-exterior-4.jpg', '06': '06-exterior-5.jpg' };
const OUT = Object.fromEntries(VIEWS.map((k) => [k, outline(FILES[k])]));
const CAMS = Object.fromEntries(VIEWS.map((k) => [k, { ...meas.cameras[k], w: meas.cameras[k].w || [0, 0, 0] }]));
// the samples: u along, v round, both sides; their weights fixed once
const US = Array.from({ length: 241 }, (_, i) => i / 240), VS = Array.from({ length: 49 }, (_, j) => j / 48);
const SAMPLES = []; for (const u of US) for (const v of VS) for (const sd of [1, -1]) if (!(sd < 0 && (v === 0 || v === 1))) SAMPLES.push({ u, v, sd, w: SF.weights(S.Ku, S.Kv, nv, u, v) });
const mirrorAt = [meas.points.MT.x.v, meas.points.MT.y.v, (2063 / 2)];
function silhouetteEquations() {
  const E = [];
  const pos = SAMPLES.map((q) => { const p = SF.at(S, q.u, q.v); return [p[0], p[1], q.sd * p[2]]; });
  for (const k of VIEWS) {
    const cam = CAMS[k], R = M.rotationOf(cam), proj = pos.map((P) => M.project(cam, P));
    const mm = (P) => M.mmPerPx(cam, P), nearMirror = (P) => Math.abs(P[0] - mirrorAt[0]) < 260 && P[1] > 880 && Math.abs(Math.abs(P[2]) - 900) < 260;
    // d(image)/d(height, out) at a point: the camera's derivative, for the point's Y and its Z (its side's sign)
    const jac = (P, sd) => { const c = M.rotationOf(cam), q = [0, 1, 2].map((r) => c[r][0] * (P[0] - cam.C[0]) + c[r][1] * (P[1] - cam.C[1]) + c[r][2] * (P[2] - cam.C[2]));
      const du = (r) => cam.f * (c[0][r] * q[2] - c[2][r] * q[0]) / (q[2] * q[2]), dv = (r) => cam.f * (c[1][r] * q[2] - c[2][r] * q[1]) / (q[2] * q[2]);
      return { u: [du(1), sd * du(2)], v: [dv(1), sd * dv(2)], uX: du(0), vX: dv(0) }; };
    const add = (i, which, target, weight) => {
      const P = pos[i], q = SAMPLES[i], JJ = jac(P, q.sd), J = JJ[which], jx = which === 'u' ? JJ.uX : JJ.vX, cur = proj[i][which === 'u' ? 0 : 1], scale = 1 / Math.hypot(J[0], J[1]) || 0;
      // only where the cage can move this outline: rows stay at their X, so an outline that is mostly about X (a nose,
      // a tail, seen side-on) is left to the rows' own places; and only a near match (60 px), never a far one
      if (Math.hypot(J[0], J[1]) < 0.6 * Math.hypot(J[0], J[1], jx) || Math.abs(target - cur) > 60) return;
      // J·(Y, Z) = J·(Y, Z)now + (target − now), in mm: divided by the derivative's size
      const terms = []; for (const [kk, c] of q.w) { terms.push([iy(kk), c * J[0] * scale], [iz(kk), c * J[1] * scale]); }
      E.push({ terms, rhs: (J[0] * P[1] + J[1] * Math.abs(P[2]) * 1 + (target - cur)) * scale - 0, w: weight, kind: 'outline-' + k });
    };
    // the photographs' mirrors and wheels are not the body: a target that falls on one (as this camera sees them) is left out
    const things = [];
    for (const sd of [1, -1]) {
      things.push({ c: M.project(cam, [mirrorAt[0] + 40, mirrorAt[1], sd * (mirrorAt[2] - 60)]), r: 230 / M.mmPerPx(cam, [mirrorAt[0], mirrorAt[1], sd * mirrorAt[2]]) });
      for (const [x, z, R] of [[-1527, 940, 380], [1527, 978, 380]]) things.push({ c: M.project(cam, [x, 365, sd * z]), r: (R + 60) / M.mmPerPx(cam, [x, 365, sd * z]) });
    }
    const onThing = (u, v) => things.some((t) => Math.hypot(u - t.c[0], v - t.c[1]) < t.r);
    const rowsOf = new Map(), colsOf = new Map();
    proj.forEach((p, i) => { const r = Math.round(p[1] / 8), c = Math.round(p[0] / 8); (rowsOf.get(r) || rowsOf.set(r, []).get(r)).push(i); (colsOf.get(c) || colsOf.set(c, []).get(c)).push(i); });
    for (const [y, a, b] of OUT[k].rows.filter((_, n) => n % 3 === 0)) {
      const band = rowsOf.get(Math.round(y / 8)); if (!band) continue;
      let L = -1, Rr = -1; for (const i of band) { if (pos[i][1] < (k === '01' || k === '06' ? 300 : 780)) continue; /* above the tyres, and the ground's shadow */ if (L < 0 || proj[i][0] < proj[L][0]) L = i; if (Rr < 0 || proj[i][0] > proj[Rr][0]) Rr = i; }
      for (const [i, t] of [[L, a], [Rr, b]]) if (i >= 0 && !nearMirror(pos[i]) && !onThing(t, y) && Math.abs(proj[i][0] - t) < 250) add(i, 'u', t, 0.6);
    }
    for (const [x, t] of OUT[k].cols.filter((_, n) => n % 3 === 0)) {
      const band = colsOf.get(Math.round(x / 8)); if (!band) continue;
      let T = -1; for (const i of band) if (T < 0 || proj[i][1] < proj[T][1]) T = i;
      if (T >= 0 && !nearMirror(pos[T]) && !onThing(x, t) && Math.abs(proj[T][1] - t) < 250) add(T, 'v', t, 0.6);
    }
  }
  return E;
}
const KEEP = new Set(['peak', 'belt-y', 'belt-z', 'handle', 'bottom']);
// each step is a linearisation: held near where the cage is, so it settles instead of leaping
const damp = () => S.P.flatMap((p, k) => [{ terms: [[iy(k), 1]], rhs: p[1], w: 0.25 }, { terms: [[iz(k), 1]], rhs: p[2], w: 0.25 }]);
for (let it = 0; it < 12; it++) solve(equations().filter((e) => !e.kind || KEEP.has(e.kind)).concat(silhouetteEquations(), damp()));
// ---- how close it comes ----
const E = equations().concat(silhouetteEquations()), byKind = {};
for (const e of E.filter((x) => x.kind)) { const got = e.terms.reduce((a, [k, c]) => a + c * (k < N ? S.P[k][1] : S.P[k - N][2]), 0); (byKind[e.kind] = byKind[e.kind] || []).push(got - e.rhs); }
console.log(`Fitted a cage of ${nu} × ${nv} control points (mirrored) in ${Date.now() - t0} ms. Off its measurements, in mm:`);
for (const [k, L] of Object.entries(byKind)) console.log(`  ${k.padEnd(8)} ${L.length.toString().padStart(4)} targets: RMS ${Math.sqrt(L.reduce((a, x) => a + x * x, 0) / L.length).toFixed(1).padStart(5)}, worst ${Math.max(...L.map(Math.abs)).toFixed(1).padStart(5)}`);
let peak = -Infinity; for (let u = 0; u <= 1; u += 0.002) peak = Math.max(peak, SF.at(S, u, 1)[1]);
console.log(`  height at the crown's peak: ${peak.toFixed(1)} mm (published 1,419); length ${(SF.at(S, 1, 0.5)[0] - SF.at(S, 0, 0.5)[0]).toFixed(0)} mm (5,087)`);
const worst = (k) => E.filter((e) => e.kind === k).map((e) => [e.X, e.terms.reduce((a, [q, c]) => a + c * (q < N ? S.P[q][1] : S.P[q - N][2]), 0) - e.rhs]).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 6).map(([x, d]) => `${x}: ${d.toFixed(0)}`).join(', ');
for (const k of ['profile', 'plan', 'belt-y', 'bottom']) console.log(`  worst ${k}: ${worst(k)}`);
console.log('  named lines at v:', Object.entries(V).map(([k, v]) => `${k} ${v.toFixed(3)}`).join(', '));
const out = { about: 'body.mjs, 2026-12-03: the Polestar 5\'s body as a bicubic B-spline cage, fitted to phase 1\'s measurements (mm, the car\'s frame). Evaluate with kit/surface.js; mirror Z for the right side.', nu, nv, XS, Ku: S.Ku, Kv: S.Kv, P: S.P.map((p) => p.map((x) => +x.toFixed(2))), v: V };
fs.writeFileSync(path.join(here, 'body.json'), JSON.stringify(out));
fs.writeFileSync(path.join(SKETCH, 'body.json'), JSON.stringify(out));
