// Phase 1 · a line of the car in space: the side glass's lower edge (the belt), on the car's left.
// Traced in two pictures whose solved cameras look at it from crossing directions: the side picture (01), where the belt
// is the black seal's lower edge under the glass, and the top picture (06), where it is the glass's outer edge against
// the paint. Each traced point is a ray; a ray from each picture that pass closest are the same point of the belt, and
// it is found where they cross (kit/measure.js › triangulate). Numbers only: the pictures are read, never kept.
// node curves.mjs [sketch folder]      → curves.json, and the belt set against the first sketch's
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { galleryCameras } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE;
const ARGS = process.argv.slice(2), SKETCH = ARGS.find((a) => !a.startsWith('--')) || path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
const CAMS = (ARGS.find((a) => a.startsWith('--cameras=')) || '').slice(10) || undefined;   // edges (cameras.json, A5) once solved, else hand (phase 1)
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const W = 3840, H = 2160, DARK = 60;
const gray = (file) => execFileSync('magick', [path.join(SKETCH, 'gallery', file), '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 });
const GC = galleryCameras(meas, CAMS); console.log(`The gallery's cameras: ${GC.source === 'hand' ? 'phase 1\'s, stood on points read by eye' : 'solved from A4\'s edges (cameras.json)'}.`);
const cam = (k) => { const c = GC.cameras[k]; return { ...c, w: c.w || [0, 0, 0] }; };
const ray = (c, u, v) => { const R = M.rotationOf(c), q = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1]; return { o: c.C, d: M.unit([0, 1, 2].map((j) => R[0][j] * q[0] + R[1][j] * q[1] + R[2][j] * q[2])) }; };
const gap = (a, b) => { const n = M.cross(a.d, b.d), l = M.norm(n); return l < 1e-9 ? Infinity : Math.abs(M.dot(M.sub(b.o, a.o), n)) / l; };

// the side picture: in each column along the side glass, the lowest dark pixel in the belt's band (the seal's lower edge)
const side = gray('01-exterior-0.jpg'), A = [];
for (let u = 1680; u <= 2860; u += 8) {
  let low = -1; for (let v = 860; v <= 1010; v++) if (side[v * W + u] < DARK) low = v;
  if (low > 0) A.push([u, low + 0.5]);
}
// the top picture: in each column, rising from the car's left edge, the first dark pixel (the glass's outer edge)
const top = gray('06-exterior-5.jpg'), B = [];
// (rising from the ground: first the dark rim of the car's outline, then at least 12 px of paint, then the first run of 2
// dark pixels: the glass's outer edge, which is a thin sliver toward the back)
for (let u = 1500; u <= 2860; u += 8) {
  let v = 1700, run = 0, paint = 0;
  while (v > 1300 && run < 3) { run = top[v * W + u] < 70 ? run + 1 : 0; v--; }
  while (v > 1300 && paint < 12) { paint = top[v * W + u] > 150 ? paint + 1 : 0; v--; }
  run = 0; while (v > 1300 && run < 2) { run = top[v * W + u] < DARK ? run + 1 : 0; v--; }
  if (v > 1300) B.push([u, v + 2.5]);
}
const cS = cam('01'), cT = cam('06'), rA = A.map(([u, v]) => ray(cS, u, v)), belt = [];
for (const [u, v] of B) {
  const rb = ray(cT, u, v); let best = -1, bd = Infinity;
  rA.forEach((ra, i) => { const g = gap(ra, rb); if (g < bd) { bd = g; best = i; } });
  if (best < 0 || bd > 15) continue;   // no ray from the side picture passes within 15 mm: not the same line
  const t = M.triangulate([cS, cT], [A[best], [u, v]]);
  belt.push({ X: t.X[0], Y: t.X[1], Z: t.X[2], px: t.rms });
}
belt.sort((a, b) => a.X - b.X);
// past X ≈ 1,050 the side glass leans in too far to show outside the paint from above, and what the top picture shows
// there is the roof's glass, about 540 mm out: those crossings are not the belt, and are left out (the rear part wants
// the 360°'s rear three-quarter frames, where the glass faces the camera)
for (let i = belt.length - 1; i >= 0; i--) if (belt[i].X > 1050) belt.splice(i, 1);
fs.writeFileSync(path.join(here, 'curves.json'), JSON.stringify({ about: 'curves.mjs, 2026-12-03: the side glass\'s lower edge on the car\'s left, in mm; px is how far its two readings sit from the crossing point, in pixels.', belt }, null, 1));

// against the first sketch's belt: its height (BELT) and its half-width (PLAN − INSET)
const F = await import(path.join(SKETCH, 'figures.mjs'));
const interp = (T) => (x) => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const [a, b] = [T[i - 1], T[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return T[T.length - 1][1]; };
const bH = interp(F.BELT), bW = (x) => interp(F.PLAN)(x) - interp(F.INSET)(x);
console.log(`The belt, measured: ${belt.length} points from X ${belt[0].X.toFixed(0)} to ${belt[belt.length - 1].X.toFixed(0)}; the two readings of each meet within ${(belt.reduce((s, p) => s + p.px, 0) / belt.length).toFixed(2)} px on average.`);
console.log('     X   height: measured  sketch   Δ    out from the centre: measured  sketch   Δ');
const dh = [], dz = [];
for (const p of belt.filter((_, i) => i % Math.max(1, Math.floor(belt.length / 14)) === 0)) {
  const h = bH(p.X), z = bW(p.X); dh.push(h - p.Y); dz.push(z - p.Z);
  console.log(`${p.X.toFixed(0).padStart(6)} ${p.Y.toFixed(0).padStart(17)} ${h.toFixed(0).padStart(7)} ${(h - p.Y).toFixed(0).padStart(4)} ${p.Z.toFixed(0).padStart(29)} ${z.toFixed(0).padStart(7)} ${(z - p.Z).toFixed(0).padStart(4)}`);
}
const rms = (L) => Math.sqrt(L.reduce((s, x) => s + x * x, 0) / L.length);
console.log(`The sketch's belt is off by ${rms(dh).toFixed(0)} mm RMS in height and ${rms(dz).toFixed(0)} mm RMS in how far out it lies.`);
