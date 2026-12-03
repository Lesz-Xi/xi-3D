// The comparison's own check: node kit/compare.test.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, 'compare.js'), 'utf8')); (0, eval)(fs.readFileSync(path.join(here, 'measure.js'), 'utf8'));
const C = globalThis.XI3D_COMPARE, M = globalThis.XI3D_MEASURE; let pass = 0, fail = 0;
const ok = (name, cond, got) => { cond ? pass++ : fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${got === undefined ? '' : ' (' + got + ')'}`); };
const W = 400, H = 300, cam0 = { f: 2000, cx: W / 2, cy: H / 2, C: [0, 0, 10000], R0: M.lookAt([0, 0, 10000], [0, 0, 0]), w: [0, 0, 0] }, cam = { ...cam0, R: M.rotationOf(cam0) };
const square = (s, z, colour) => ({ pos: new Float32Array([-s, -s, z, s, -s, z, s, s, z, -s, s, z]), idx: [0, 1, 2, 0, 2, 3], nrm: new Float32Array([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1]), colour });
const area = (m) => m.reduce((a, x) => a + x, 0);
// a square 1,000 mm across, 10 m from a lens of 2,000 px, is 200 px across
const sq = C.silhouette([square(500, 0)], cam, W, H); ok('a square 1,000 mm across at 10 m draws 200 × 200 px', area(sq) === 40000, area(sq));
// the kit's own projection agrees with measure.js
{ const X = [312, -140, 95], a = C.project(new Float32Array(X), cam), b = M.project(cam0, X); ok('projection agrees with measure.js', Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-3, Math.hypot(a[0] - b[0], a[1] - b[1]).toExponential(1)); }
// distance: 3-4-5
{ const m = new Uint8Array(W * H); m[10 * W + 10] = 1; const D = C.distance(m, W, H); ok('distance to one mark, 3 across and 4 down, is 5', Math.abs(D[14 * W + 13] - 5) < 1e-4, D[14 * W + 13]); }
// a mask against itself, and against itself moved 3 px
const rect = (x0) => { const m = new Uint8Array(W * H); for (let j = 100; j < 160; j++) for (let i = x0; i < x0 + 100; i++) m[j * W + i] = 1; return m; };
{ const s = C.score(rect(150), rect(150), W, H); ok('a mask against itself: all of it shared, no distance', s.iou === 1 && s.mean === 0 && s.worst === 0); }
{ const s = C.score(rect(153), rect(150), W, H); ok('moved 3 px: the worst distance is 3', Math.abs(s.worst - 3) < 1e-4, s.worst); ok('moved 3 px: 3% over and 3% under', Math.abs(s.over - 0.03) < 1e-9 && Math.abs(s.under - 0.03) < 1e-9, `${s.over}, ${s.under}`); ok('moved 3 px: the mean lies between 0 and 3', s.mean > 0.5 && s.mean < 3, s.mean.toFixed(2)); }
// a hole is filled, and the outline is then the outer one only
{ const m = rect(150); for (let j = 120; j < 140; j++) for (let i = 180; i < 220; i++) m[j * W + i] = 0; const s = C.solid(m, W, H); ok('a hole in a mask is filled', area(s) === 6000, area(s)); ok('with a hole, it still scores as the whole', C.score(m, rect(150), W, H).worst === 0); }
// the nearer of two squares is the one seen
{ const r = C.shade([square(500, 0, [1, 0, 0]), square(200, 800, [0, 0, 1])], cam, W, H), p = (150 * W + 200) * 3, q = (150 * W + 120) * 3; ok('the nearer square is seen in front', r.rgb[p + 2] > r.rgb[p] && r.rgb[q] > r.rgb[q + 2], `${[...r.rgb.slice(p, p + 3)]} / ${[...r.rgb.slice(q, q + 3)]}`); ok('what is shaded is what the silhouette marks', area(r.mask) === area(C.silhouette([square(500, 0), square(200, 800)], cam, W, H))); }
// a zone set apart: the same pair, with the moved side left out, has no distance left
{ const apart = new Uint8Array(W * H); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (i < 160 || i > 245) apart[j * W + i] = 1; const s = C.score(rect(153), rect(150), W, H, apart); ok('with the moved ends set apart, the rest lies on itself', s.clear && s.clear.worst === 0 && s.worst === 3, s.clear && s.clear.worst); }
// a box, seen square on, covers its face
{ const b = C.silhouette([C.box([-500, -500, -300], [500, 500, 0])], cam, W, H); ok('a box 1,000 mm across draws its near face, 200 × 200 px', area(b) === 40000, area(b)); }
// nothing behind the camera is drawn
ok('a square behind the camera draws nothing', area(C.silhouette([square(500, 20000)], cam, W, H)) === 0);
// the same twice
{ const a = C.score(rect(153), sq, W, H), b = C.score(rect(153), sq, W, H); ok('the same pair scored twice gives the same numbers', a.mean === b.mean && a.iou === b.iou && a.p95 === b.p95); }
// the frame round a mask
{ const f = C.frame([rect(150)], W, H, 10); ok('the frame round a mask, with its margin', f.join() === '140,90,120,80', f.join()); }
console.log(`${pass} of ${pass + fail}`); process.exit(fail ? 1 : 0);
