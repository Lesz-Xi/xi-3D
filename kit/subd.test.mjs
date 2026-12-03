// The subdivision surface's own check (kit/subd.js): node kit/subd.test.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['subd', 'surface', 'measure']) (0, eval)(fs.readFileSync(path.join(here, `${k}.js`), 'utf8'));
const D = globalThis.XI3D_SUBD, B = globalThis.XI3D_SURFACE, M = globalThis.XI3D_MEASURE; let pass = 0, fail = 0;
const ok = (name, cond, got) => { cond ? pass++ : fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${got === undefined ? '' : ' (' + got + ')'}`); };
const at3 = (X, v) => [X[3 * v], X[3 * v + 1], X[3 * v + 2]];

// 1. a regular grid: away from its border, the same uniform bicubic B-spline surface.js makes
{ const nu = 10, nv = 9, P = [], faces = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) P.push([100 * i + 7 * Math.sin(1.3 * j + i), 100 * j + 5 * Math.cos(0.7 * i + j), 40 * Math.sin(0.5 * i) * Math.cos(0.4 * j) + 3 * ((i * j) % 5)]);
  for (let i = 0; i + 1 < nu; i++) for (let j = 0; j + 1 < nv; j++) faces.push([i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1]);
  const L = D.limit(D.cage({ points: P, faces }), 3), X = D.positions(L, P), IJ = D.positions(L, P.map((_, k) => [Math.floor(k / nv), k % nv, 0]));
  const S = { nu, nv, Ku: B.knots(nu), Kv: B.knots(nv), P };
  let worst = 0, n = 0;
  for (let v = 0; v < L.rows.length; v++) { const [i, j] = at3(IJ, v); if (i < 3 || i > nu - 4 || j < 3 || j > nv - 4) continue; const q = B.at(S, (i - 1) / (nu - 3), (j - 1) / (nv - 3)), p = at3(X, v); worst = Math.max(worst, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); n++; }
  ok('a regular grid, away from its border, is surface.js\'s B-spline surface to a millionth', n > 100 && worst < 1e-6, `${worst.toExponential(1)} mm at worst over ${n} points`);
  ok('three levels make 64 quads of each cage face', L.faces.length === faces.length * 64, L.faces.length); }

// a cube of side 200 about the origin
const cubeP = []; for (const x of [-100, 100]) for (const y of [-100, 100]) for (const z of [-100, 100]) cubeP.push([x, y, z]);
const ci = (x, y, z) => (x > 0 ? 4 : 0) + (y > 0 ? 2 : 0) + (z > 0 ? 1 : 0);
const cubeF = [[ci(0, 0, 0), ci(0, 0, 1), ci(0, 1, 1), ci(0, 1, 0)], [ci(1, 0, 0), ci(1, 1, 0), ci(1, 1, 1), ci(1, 0, 1)], [ci(0, 0, 0), ci(1, 0, 0), ci(1, 0, 1), ci(0, 0, 1)], [ci(0, 1, 0), ci(0, 1, 1), ci(1, 1, 1), ci(1, 1, 0)], [ci(0, 0, 0), ci(0, 1, 0), ci(1, 1, 0), ci(1, 0, 0)], [ci(0, 0, 1), ci(1, 0, 1), ci(1, 1, 1), ci(0, 1, 1)]];
const cubeE = []; { const seen = new Set(); for (const f of cubeF) f.forEach((a, i) => { const b = f[(i + 1) % 4], k = Math.min(a, b) + ',' + Math.max(a, b); if (!seen.has(k)) { seen.add(k); cubeE.push([a, b]); } }); }
// 2. every edge sharp: a cube stays a cube
{ const L = D.limit(D.cage({ points: cubeP, faces: cubeF, creases: cubeE.map(([a, b]) => [a, b, Infinity]) }), 3), X = D.positions(L, cubeP);
  let off = 0; for (let v = 0; v < L.rows.length; v++) { const p = at3(X, v); off = Math.max(off, Math.min(...p.map((c) => Math.abs(Math.abs(c) - 100)))); }
  const corners = [0, 1, 2, 3, 4, 5, 6, 7].every((v) => Math.hypot(...at3(X, v).map((c, k) => c - cubeP[v][k])) < 1e-9);
  ok('a cube with every edge sharp stays a cube: every point on a face', off < 1e-9, `${off.toExponential(1)} mm off at worst`); ok('…and its corners where they were', corners); }
// 3. one edge softened by degrees: its middle moves from the smooth cube's toward the sharp edge's, in order
{ const e = cubeE.find(([a, b]) => cubeP[a][0] === 100 && cubeP[b][0] === 100 && cubeP[a][1] === 100 && cubeP[b][1] === 100);   // the edge x = y = 100
  const others = cubeE.filter((x) => x !== e).map(([a, b]) => [a, b, Infinity]), mid = (s) => { const L = D.limit(D.cage({ points: cubeP, faces: cubeF, creases: [...others, [e[0], e[1], s]] }), 4), X = D.positions(L, cubeP);
    let best = Infinity; for (let v = 0; v < L.rows.length; v++) { const p = at3(X, v); if (Math.abs(p[2]) < 1e-9 && p[0] > 0 && p[1] > 0) best = Math.min(best, Math.hypot(100 - p[0], 100 - p[1])); } return best; };
  const d = [0, 0.5, 1, 2, Infinity].map(mid);
  ok('an edge of half sharpness lies between smooth and sharp, and sharper lies nearer: 0, ½, 1, 2, ∞', d[0] > d[1] && d[1] > d[2] && d[2] > d[3] && d[4] < 1e-9, d.map((x) => x.toFixed(2)).join(' > ') + ' mm from the edge'); }

// 4. affine: every row's weights sum to one, and a moved cage moves its surface exactly
{ const L = D.limit(D.cage({ points: cubeP, faces: cubeF }), 3), sums = L.rows.map(({ w }) => [...w.values()].reduce((a, x) => a + x, 0));
  ok('each point of the surface is a mix of the cage\'s points whose weights sum to one', sums.every((s) => Math.abs(s - 1) < 1e-12), `${Math.max(...sums.map((s) => Math.abs(s - 1))).toExponential(1)} at worst`);
  const T = cubeP.map((p) => [p[0] + 31, p[1] - 7, p[2] + 12]), A = D.positions(L, cubeP), Bp = D.positions(L, T); let e = 0; for (let i = 0; i < A.length; i += 3) e = Math.max(e, Math.abs(Bp[i] - A[i] - 31), Math.abs(Bp[i + 1] - A[i + 1] + 7), Math.abs(Bp[i + 2] - A[i + 2] - 12));
  ok('a moved cage moves its surface by as much', e < 1e-9, e.toExponential(1)); }

// 5. where three or five faces meet, the limit stencil is where subdivision goes: a vertex's limit at level 1 against
//    the same vertex refined eight times more
const deep = (c, v, levels) => { let lv = { V: Array.from({ length: c.full.n }, (_, i) => new Map([[i, 1]])), faces: c.full.faces, sharp: c.full.sharp, corners: c.full.corners }; for (let l = 0; l < levels; l++) lv = D.refine(lv); let p = [0, 0, 0]; for (const [i, w] of lv.V[v]) for (let k = 0; k < 3; k++) p[k] += w * c.points[i][k]; return p; };
for (const val of [3, 5]) {
  // a fan of `val` quads round a centre, its rim out of plane so the surface curves
  const P = [[0, 40, 0]], F = []; for (let i = 0; i < val; i++) { const a = 2 * Math.PI * i / val, b = a + Math.PI / val; P.push([100 * Math.cos(a), 10 * Math.sin(3 * a), 100 * Math.sin(a)], [170 * Math.cos(b), -20 + 15 * Math.cos(2 * b), 170 * Math.sin(b)]); }
  for (let i = 0; i < val; i++) F.push([0, 1 + 2 * ((i + 1) % val), 2 + 2 * i, 1 + 2 * i]);
  const c = D.cage({ points: P, faces: F }), L = D.limit(c, 1), X = D.positions(L, P), lim = at3(X, 0), far = deep(c, 0, 9), e = Math.hypot(lim[0] - far[0], lim[1] - far[1], lim[2] - far[2]);
  ok(`where ${val} faces meet, the limit stencil is where nine levels of subdivision go`, e < 1e-3, `${e.toExponential(1)} mm apart`);
}

// 6. a half mirrored: the whole is symmetric, the points on the plane stay on it, and it is smooth across
{ // half a dome: a 5 × 3 grid at z ≥ 0, its first column on the plane z = 0
  const P = [], F = [], nx = 5, nz = 3; for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) P.push([100 * i, 60 * Math.sin(Math.PI * i / (nx - 1)) * (1 - 0.3 * k), 90 * k]);
  for (let i = 0; i + 1 < nx; i++) for (let k = 0; k + 1 < nz; k++) F.push([i * nz + k, i * nz + k + 1, (i + 1) * nz + k + 1, (i + 1) * nz + k]);
  const c = D.cage({ points: P, faces: F, mirror: 'z' }), L = D.limit(c, 3), X = D.positions(L, P);
  const key = (p) => `${p[0].toFixed(6)},${p[1].toFixed(6)},${Math.abs(p[2]).toFixed(6)}`, count = new Map(); for (let v = 0; v < L.rows.length; v++) { const p = at3(X, v); if (Math.abs(p[2]) < 1e-9) continue; const k = key(p) + (p[2] > 0 ? '+' : '-'); count.set(k, (count.get(k) || 0) + 1); }
  const sym = [...count.keys()].every((k) => count.get(k) === count.get(k.endsWith('+') ? k.slice(0, -1) + '-' : k.slice(0, -1) + '+'));
  ok('a half mirrored in z = 0: the whole is its own mirror image', sym && c.plane.length === nx, `${count.size} points off the plane, ${c.plane.length} cage points on it`);
  const m = D.mesh(L, P); let nzMax = 0, onPlane = 0; for (let i = 0; i < m.pos.length / 3; i++) if (Math.abs(m.pos[3 * i + 2]) < 1e-9 && m.pos[3 * i] > 1 && m.pos[3 * i] < 399) { onPlane++; nzMax = Math.max(nzMax, Math.abs(m.nrm[3 * i + 2])); }
  ok('…smooth across the plane: there its normals lie in the plane', onPlane > 10 && nzMax < 1e-6, `${nzMax.toExponential(1)} at most over ${onPlane} points`);
  const zs = D.design(L); let planeZ = 0; for (let v = 0; v < L.rows.length; v++) { const p = at3(X, v); if (Math.abs(p[2]) < 1e-9) planeZ = Math.max(planeZ, ...zs[v].wz.map((x, k) => (c.plane.includes(zs[v].idx[k]) ? 0 : Math.abs(x)))); }
  ok('…and a point on the plane draws nothing of z from the cage\'s points off it', planeZ < 1e-12, planeZ.toExponential(1)); }

// 7. fitting is linear: the cage that made a surface is found again from the surface's points, by least squares
{ const nu = 6, nv = 5, P = [], faces = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) P.push([80 * i + 9 * Math.sin(i * j), 70 * j, 30 * Math.cos(i + 0.5 * j)]);
  for (let i = 0; i + 1 < nu; i++) for (let j = 0; j + 1 < nv; j++) faces.push([i * nv + j, (i + 1) * nv + j, (i + 1) * nv + j + 1, i * nv + j + 1]);
  const L = D.limit(D.cage({ points: P, faces, creases: [[2 * nv + 1, 2 * nv + 2, Infinity], [2 * nv + 2, 2 * nv + 3, Infinity]] }), 2), X = D.positions(L, P), rows = D.design(L), n = P.length;
  const fitAxis = (k, key) => { const A = Array.from({ length: n }, () => new Array(n).fill(0)), b = new Array(n).fill(0);
    rows.forEach((r, v) => { const w = r[key]; for (let a = 0; a < r.idx.length; a++) { b[r.idx[a]] += w[a] * X[3 * v + k]; for (let c2 = 0; c2 < r.idx.length; c2++) A[r.idx[a]][r.idx[c2]] += w[a] * w[c2]; } });
    return M.solveLinear(A, b); };
  const fx = fitAxis(0, 'w'), fy = fitAxis(1, 'w'), fz = fitAxis(2, 'wz'); let e = 0; for (let i = 0; i < n; i++) e = Math.max(e, Math.abs(fx[i] - P[i][0]), Math.abs(fy[i] - P[i][1]), Math.abs(fz[i] - P[i][2]));
  ok('a cage is found again from its surface by linear least squares, creases and all', e < 1e-6, `${e.toExponential(1)} mm at worst`); }

// 8. what it refuses, and says why
const refuses = (f) => { try { f(); return null; } catch (e) { return e.message; } };
{ const m1 = refuses(() => D.cage({ points: cubeP, faces: [...cubeF, [0, 1, 9]] })); ok('a face naming a point the cage hasn\'t is refused', !!m1 && /hasn't/.test(m1), m1);
  const m2 = refuses(() => D.cage({ points: cubeP, faces: cubeF.map((f, i) => (i === 2 ? f.slice().reverse() : f)) })); ok('a face turned the other way round is refused', !!m2 && /same way/.test(m2), m2);
  const m3 = refuses(() => D.cage({ points: cubeP, faces: cubeF, creases: [[0, 7, 1]] })); ok('a crease that is no edge of the cage is refused', !!m3 && /not an edge/.test(m3), m3);
  const m4 = refuses(() => D.limit(D.cage({ points: cubeP, faces: cubeF, creases: [[cubeE[0][0], cubeE[0][1], 2.5]] }), 2)); ok('too few levels for a crease\'s sharpness is refused', !!m4 && /needs 3 levels/.test(m4), m4);
  const m5 = refuses(() => D.cage({ points: [[0, 0, 0], [1, 0, -1], [1, 1, 0]], faces: [[0, 1, 2]], mirror: 'z' })); ok('a mirrored cage with a point on the far side is refused', !!m5 && /mirrored side/.test(m5), m5); }

// 9. the same cage twice: the same surface
{ const a = D.mesh(D.limit(D.cage({ points: cubeP, faces: cubeF, creases: [[cubeE[3][0], cubeE[3][1], 1.5]] }), 3), cubeP), b = D.mesh(D.limit(D.cage({ points: cubeP, faces: cubeF, creases: [[cubeE[3][0], cubeE[3][1], 1.5]] }), 3), cubeP);
  ok('the same cage twice: the same mesh', a.pos.length === b.pos.length && a.pos.every((x, i) => x === b.pos[i]) && a.idx.every((x, i) => x === b.idx[i])); }
console.log(`\n${pass} of ${pass + fail}${fail ? ' — FAILED' : ''}`); process.exit(fail ? 1 : 0);
