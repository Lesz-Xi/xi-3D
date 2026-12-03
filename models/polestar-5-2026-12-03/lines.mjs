// Phase 1 · the car's lines: its profile and its plan, read off the side and top pictures through their solved cameras
// (measured.json), and set against the first sketch's model (its TOP and PLAN tables).
// The profile is where the side picture's outline meets the car's centre plane (z = 0); the plan is where the top
// picture's outline meets a level plane at the shoulder (y = 680, EST), so a point there is good to a few millimetres
// for each 100 mm the true widest point stands off that height. Numbers only: the pictures are read, never kept.
// node lines.mjs [sketch folder]          → lines.json, lines.svg, and the comparison printed
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { galleryCameras } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE;
const ARGS = process.argv.slice(2), SKETCH = ARGS.find((a) => !a.startsWith('--')) || path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
const CAMS = (ARGS.find((a) => a.startsWith('--cameras=')) || '').slice(10) || undefined;   // edges (cameras.json, A5) once solved, else hand (phase 1)
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const W = 3840, H = 2160, BG = 240, FUZZ = 3;   // a grey this close to the ground's still counts as car: silver paint is pale
const gray = (file) => execFileSync('magick', [path.join(SKETCH, 'gallery', file), '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 });
/** The ray through a picture's pixel, and where it meets a plane n·X = d. */
function onPlane(cam, u, v, n, d) {
  const R = cam.R, c = [(u - cam.cx) / cam.f, (v - cam.cy) / cam.f, 1];
  const dir = [0, 1, 2].map((j) => R[0][j] * c[0] + R[1][j] * c[1] + R[2][j] * c[2]);   // Rᵀ·c
  const t = (d - M.dot(n, cam.C)) / M.dot(n, dir);
  return M.add(cam.C, M.mul(dir, t));
}
const isCar = (px) => Math.abs(px - BG) > FUZZ;
// the profile: the outline's top in the side picture, column by column
const GC = galleryCameras(meas, CAMS); console.log(`The gallery's cameras: ${GC.source === 'hand' ? 'phase 1\'s, stood on points read by eye' : 'solved from A4\'s edges (cameras.json)'}.`);
const side = gray('01-exterior-0.jpg'), camS = GC.cameras['01'], profile = [];
for (let u = 560; u <= 3300; u += 6) {
  let v = 0; while (v < H && !isCar(side[v * W + u])) v++;
  if (v >= H - 1) continue;
  const X = onPlane(camS, u, v, [0, 0, 1], 0); profile.push([X[0], X[1]]);
}
// the plan: the outline's top edge in the top picture (the car's right, −Z), column by column
const top = gray('06-exterior-5.jpg'), camT = GC.cameras['06'], plan = [];
for (let u = 560; u <= 3300; u += 6) {
  let v = 0; while (v < H && !isCar(top[v * W + u])) v++;
  if (v >= H / 2) continue;
  const X = onPlane(camT, u, v, [0, 1, 0], 680); plan.push([X[0], -X[2]]);
}
fs.writeFileSync(path.join(here, 'lines.json'), JSON.stringify({ about: 'lines.mjs, 2026-12-03: the profile [X, height] on the centre plane, and the plan [X, half-width] at the shoulder, in mm.', profile, plan }, null, 1));

// against the first sketch's model
const sketchFig = await import(path.join(SKETCH, 'figures.mjs'));
const interp = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
const sorted = (L) => L.slice().sort((a, b) => a[0] - b[0]);
const mProf = interp(sorted(profile)), mPlan = interp(sorted(plan)), tTop = interp(sketchFig.TOP), tPlan = interp(sketchFig.PLAN);
const ends = (L) => [Math.min(...L.map((p) => p[0])), Math.max(...L.map((p) => p[0]))];
const [pf, pr] = ends(profile), [qf, qr] = ends(plan);
console.log(`Profile, measured: ${profile.length} points from X ${pf.toFixed(0)} to ${pr.toFixed(0)} (${(pr - pf).toFixed(0)} mm long; published 5,087). Plan: ${plan.length} points, ${(qr - qf).toFixed(0)} mm long.`);
console.log('    X     height: measured  sketch    Δ     half-width: measured  sketch    Δ');
const rows = [], dP = [], dW = [];
for (let X = -2400; X <= 2550; X += 250) {
  const a = mProf(X), b = tTop(X), c = mPlan(X), d = tPlan(X); dP.push(b - a); dW.push(d - c);
  rows.push(`${String(X).padStart(6)}   ${a.toFixed(0).padStart(14)}  ${b.toFixed(0).padStart(6)}  ${(b - a).toFixed(0).padStart(5)}   ${c.toFixed(0).padStart(18)}  ${d.toFixed(0).padStart(6)}  ${(d - c).toFixed(0).padStart(5)}`);
}
console.log(rows.join('\n'));
const rms = (L) => Math.sqrt(L.reduce((s, x) => s + x * x, 0) / L.length), worst = (L) => Math.max(...L.map(Math.abs));
console.log(`The sketch's profile is off by ${rms(dP).toFixed(0)} mm RMS (worst ${worst(dP).toFixed(0)}); its plan by ${rms(dW).toFixed(0)} mm RMS (worst ${worst(dW).toFixed(0)}).`);

// the lines drawn: the measured profile and plan in ink, the sketch's in grey, the measured points as rings (1 px = 4 mm)
const S = 0.25, X0 = 2700, svg = [], pts = meas.points;
const P = (x, y, oy) => `${((x + X0) * S).toFixed(1)},${(oy - y * S).toFixed(1)}`;
const poly = (L, oy, col, w) => `<polyline fill="none" stroke="${col}" stroke-width="${w}" points="${L.map(([x, y]) => P(x, y, oy)).join(' ')}"/>`;
const within = (L) => sorted(L).filter(([x]) => x >= -2462 && x <= 2625);
const sk = (fn, a, b) => { const L = []; for (let x = a; x <= b; x += 20) L.push([x, fn(x)]); return L; };
svg.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${5600 * S}" height="${(1600 + 1300) * S + 80}" font-family="Arial" font-size="13">`, '<rect width="100%" height="100%" fill="#fff"/>');
const oy1 = 1550 * S + 30, oy2 = oy1 + 1250 * S + 50;
svg.push(`<text x="10" y="18">Profile on the centre plane: measured (ink) and the first sketch (grey). Rings: points measured in space.</text>`);
svg.push(`<line x1="0" x2="${5600 * S}" y1="${oy1}" y2="${oy1}" stroke="#ccc"/>`, poly(sk(tTop, -2462, 2625), oy1, '#aaa', 2), poly(within(profile), oy1, '#111', 1.5));
const ring = (x, y, oy) => `<circle cx="${((x + X0) * S).toFixed(1)}" cy="${(oy - y * S).toFixed(1)}" r="4" fill="none" stroke="#c00" stroke-width="1.5"/>`;
for (const k of Object.keys(pts)) if (pts[k].x && pts[k].y) svg.push(ring(pts[k].x.v, pts[k].y.v, oy1));
svg.push(`<text x="10" y="${oy1 + 30}">Plan, half-width at the shoulder: measured (ink) and the first sketch (grey). Rings: points measured in space.</text>`);
svg.push(`<line x1="0" x2="${5600 * S}" y1="${oy2}" y2="${oy2}" stroke="#ccc"/>`, poly(sk(tPlan, -2462, 2625), oy2, '#aaa', 2), poly(within(plan), oy2, '#111', 1.5));
for (const k of Object.keys(pts)) if (pts[k].x && pts[k].z) svg.push(ring(pts[k].x.v, pts[k].z.v, oy2));
svg.push('</svg>');
fs.writeFileSync(path.join(here, 'lines.svg'), svg.join('\n'));
