// The wheel's face, measured (5 December, Chief's word: the wheels, thoroughly). The maker's two close-ups (gallery 07,
// the front left wheel in the car's side; 08, the same face closer, on black) are both shot head-on: each picture's lip
// (the last bright-to-dark step outward on rays from the hub) fits an ellipse whose axes agree to 0.3% and 0.2%. Round
// that centre the face is read in polar terms and folded by its symmetry (four quarters and their mirror images: the
// median of eight samples a cell), and the silver's edges are taken across each radius where the fold crosses a
// luminance (100 inside r 0.65, where the legs' inner facets are darker; 120 beyond). The two pictures' edges agree to
// 0.3° from r 0.65 to the lip; inside it the pocket of 08 is full of reflections, so 07 alone is taken there. The black
// spokes' rods, windows and slot are read from profiles across the diagonals (the same eight-fold median).
// Writes wheel.json's face; wheel-fit.mjs adds its depth, the centres and the brakes.   node wheel-face.mjs
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), SK = path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
const load = (file) => { const [W, H] = execFileSync('magick', ['identify', '-format', '%w %h', file]).toString().split(' ').map(Number);
  return { W, H, g: execFileSync('magick', [file, '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 }) }; };
const at = (P, x, y) => { const X = Math.round(x), Y = Math.round(y); return X < 0 || Y < 0 || X >= P.W || Y >= P.H ? null : P.g[Y * P.W + X]; };
function fitEllipse(pts) {   // x² + Bxy + Cy² + Dx + Ey + F = 0, least squares
  const N = Array.from({ length: 5 }, () => new Array(5).fill(0)), b = new Array(5).fill(0);
  for (const [x, y] of pts) { const r = [x * y, y * y, x, y, 1]; for (let i = 0; i < 5; i++) { b[i] -= r[i] * x * x; for (let j = 0; j < 5; j++) N[i][j] += r[i] * r[j]; } }
  for (let i = 0; i < 5; i++) { let p = i; for (let k = i + 1; k < 5; k++) if (Math.abs(N[k][i]) > Math.abs(N[p][i])) p = k; [N[i], N[p]] = [N[p], N[i]]; [b[i], b[p]] = [b[p], b[i]];
    for (let k = i + 1; k < 5; k++) { const f = N[k][i] / N[i][i]; for (let j = i; j < 5; j++) N[k][j] -= f * N[i][j]; b[k] -= f * b[i]; } }
  const q = new Array(5); for (let i = 4; i >= 0; i--) { let s = b[i]; for (let j = i + 1; j < 5; j++) s -= N[i][j] * q[j]; q[i] = s / N[i][i]; }
  const [B, C, D, E, F] = q, den = B * B - 4 * C, x0 = (2 * C * D - B * E) / den, y0 = (2 * E - B * D) / den;
  const num = 2 * (E * E + C * D * D - B * D * E + den * F), rt = Math.sqrt((1 - C) ** 2 + B * B), a1 = -Math.sqrt(num * (1 + C + rt)) / den, a2 = -Math.sqrt(num * (1 + C - rt)) / den;
  return { x0, y0, a: Math.max(a1, a2), b: Math.min(a1, a2) };
}
function lip(P, cx, cy, rMin, rMax) {
  let e;
  for (let it = 0; it < 4; it++) { let pts = [];
    for (let d = 0; d < 360; d++) { const c = Math.cos(d * Math.PI / 180), s = Math.sin(d * Math.PI / 180); let best = null;
      for (let r = rMin; r < rMax; r += 0.5) { const i = at(P, cx + c * r, cy + s * r), o = at(P, cx + c * (r + 4), cy + s * (r + 4)); if (i !== null && o !== null && i - o > 70) best = r + 2; }
      if (best) pts.push([cx + c * best, cy + s * best]); }
    e = fitEllipse(pts); const res = pts.map(([x, y]) => Math.hypot(x - e.x0, y - e.y0) - (e.a + e.b) / 2), med = [...res].sort((a, b) => a - b)[res.length >> 1];
    pts = pts.filter((_, i) => Math.abs(res[i] - med) < 6); e = fitEllipse(pts); e.rays = pts.length; cx = e.x0; cy = e.y0; }
  return e;
}
const fold = (P, e, r, a) => { const s = []; const rL = (e.a + e.b) / 2;
  for (let q = 0; q < 4; q++) for (const m of [1, -1]) { const t = (q * 90 + m * a) * Math.PI / 180, v = at(P, e.x0 + r * rL * Math.cos(t), e.y0 - r * rL * Math.sin(t)); if (v !== null) s.push(v); }
  s.sort((x, y) => x - y); return s.length ? s[s.length >> 1] : null; };
function silverEdges(P, e, r, T) {   // the first silver run's [inner, outer] angle from the spoke's axis, 0–45°
  const L = []; for (let a = 0; a <= 45; a += 0.25) L.push(fold(P, e, r, a)); const cr = [];
  for (let i = 1; i < L.length; i++) { const x = L[i - 1] - T, y = L[i] - T; if ((x < 0) !== (y < 0)) cr.push([((i - 1) + x / (x - y)) * 0.25, y > 0 ? 'up' : 'down']); }
  if (L[0] >= T) cr.unshift([0, 'up']);
  const up = cr.find((c) => c[1] === 'up'); if (!up) return null; const down = cr.find((c) => c[1] === 'down' && c[0] > up[0]); return down ? [up[0], down[0]] : null;
}
const pics = { '07': { file: '07-wheel-0.jpg', guess: [1874, 1217, 420, 600] }, '08': { file: '08-wheel-1.jpg', guess: [1962, 1196, 1400, 1700] } };
for (const k in pics) { const p = pics[k]; p.P = load(path.join(SK, 'gallery', p.file)); p.e = lip(p.P, ...p.guess); }
const R = [], OUT = [], IN = [];
const median = (xs) => { xs = xs.filter((x) => x !== null && Number.isFinite(x)).sort((a, b) => a - b); return xs.length ? xs[xs.length >> 1] : null; };
for (let r = 0.30; r <= 0.96 + 1e-9; r += 0.015) {
  const T = r < 0.65 ? 100 : 120, e7 = silverEdges(pics['07'].P, pics['07'].e, r, T), e8 = silverEdges(pics['08'].P, pics['08'].e, r, T);
  const o = r < 0.65 ? [e7 && e7[1]] : [e7 && e7[1], e8 && e8[1]], i = r < 0.65 ? [e7 && e7[0]] : [e7 && e7[0], e8 && e8[0]];
  const om = o.filter((x) => x !== null), im = i.filter((x) => x !== null);
  R.push(+r.toFixed(3)); OUT.push(+(om.reduce((a, x) => a + x, 0) / om.length).toFixed(2)); IN.push(+(im.reduce((a, x) => a + x, 0) / im.length).toFixed(2));
}
// a running median of three, then the pocket's inner edge held at 0 inside its apex (where both pictures read one stem)
const run = (xs) => xs.map((x, i) => median([xs[i - 1] ?? x, x, xs[i + 1] ?? x]));
const out = run(OUT), inn = run(IN).map((x, i) => (R[i] < 0.485 ? 0 : x));
// to the ring: the last two rows' slope carried on (the fold's ring row reads the ring itself)
for (const k of [out, inn]) k.push(+(k.at(-1) + (k.at(-1) - k.at(-2)) * (0.975 - R.at(-1)) / (R.at(-1) - R.at(-2))).toFixed(2)); R.push(0.975);
const lipMm = 289;   // wheel-fit.mjs checks it: the side picture's lip against its solved camera
const face = {
  about: 'wheel-face.mjs: the face, in lip radii and degrees from a silver spoke\'s axis (0) to a black spoke\'s (45); its depth is wheel-fit.mjs\'s',
  pictures: Object.fromEntries(Object.entries(pics).map(([k, p]) => [k, { centre: [+p.e.x0.toFixed(1), +p.e.y0.toFixed(1)], lip: +((p.e.a + p.e.b) / 2).toFixed(1), aspect: +(p.e.b / p.e.a).toFixed(4), rays: p.e.rays }])),
  lipR: lipMm,
  spoke: { r: R, out, in: inn },
  apex: 0.485,              // where the stem forks round its pocket (both pictures)
  hub: 0.27,                // the cap's edge, a fine ring in 08
  ring: [0.975, 0.995],     // the lip's silver ring
  gap: 4.3,                 // the black spokes' ends cross the ring, ±4.3° about the diagonal (the fold at r 0.98)
  frame: 0.012,             // the black border inside each window (lip radii; ~3.5 mm, read across the diagonals)
  rod: [0.0525, 0.0625],    // the two rods' inner and outer edges from the diagonal (lip radii)
  slot: [0.36, 0.89],       // the slot between the rods, along the diagonal
  window: { chamfer: [[0.36, 0.0625], [0.50, 0.25]], end: 0.89 },   // the outer windows' hub end (s, t) and rim end (s)
  pocket: [0.50, 0.95],     // the window inside each silver spoke's fork
  barrel: 0.885,            // the barrel inside the face (lip radii), dark
};
const J = fs.existsSync(path.join(here, 'wheel.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'wheel.json'), 'utf8')) : {};
J.about = 'The wheels, measured: wheel-face.mjs (the face from the close-ups), wheel-fit.mjs (its depth, the centres, the brakes).';
J.when = new Date().toISOString().slice(0, 10);
J.face = { ...face, depth: J.face?.depth || { silver: [[0.27, -52], [0.45, -40], [0.65, -24], [0.85, -9], [0.975, 0]], black: 10, rod: 4, hub: -46, dome: 6, wall: 22, roll: 8 } };
fs.writeFileSync(path.join(here, 'wheel.json'), JSON.stringify(J, null, 1));
console.log(JSON.stringify(face.pictures));
R.forEach((r, i) => console.log(r.toFixed(3), out[i].toFixed(2), inn[i].toFixed(2)));
