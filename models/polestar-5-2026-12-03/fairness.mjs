// How fair the joined surface is (the gallery's audit, 5 December: the zebra render showed the body bumpy in every view,
// stripes closing into islands over the hood, the doors and the fender). A fair surface's curvature changes slowly; a
// bump is curvature that turns over within a few cage spacings. So, on the joined surface's limit mesh (level 4), each
// vertex's curvature along the normal (the umbrella Laplacian over its neighbours, 1/m), and its *variation*: the
// curvature less its neighbours' mean, RMS over a region. Creases are left out (|κ| over 8 /m: a crease's own curvature).
// The regions are boxes in the car's frame (mm: X back, Y up, Z left), the left half.
//   node fairness.mjs [nose.json side.json]     → one line per region: vertices, curvature RMS, ripple RMS (1/m)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { join } from './joined.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/subd.js'), 'utf8')); const SD = globalThis.XI3D_SUBD;
const [nf = 'nose.json', sf = 'side.json'] = process.argv.slice(2);
const rd = (f) => JSON.parse(fs.readFileSync(path.resolve(here, f), 'utf8'));
const nose = rd(nf), side = rd(sf), J = join(nose, side);
const c = SD.cage({ points: J.points, faces: J.faces, creases: J.creases.map(([a, b]) => [a, b, Infinity]), corners: J.corners || [], mirror: 'z' });
const L = SD.limit(c, 4), M = SD.mesh(L, J.points);
const n = M.pos.length / 3, nb = Array.from({ length: n }, () => new Set());
for (let t = 0; t < M.idx.length; t += 3) { const [a, b, d] = [M.idx[t], M.idx[t + 1], M.idx[t + 2]]; nb[a].add(b).add(d); nb[b].add(a).add(d); nb[d].add(a).add(b); }
const P = (i) => [M.pos[3 * i], M.pos[3 * i + 1], M.pos[3 * i + 2]], N = (i) => [M.nrm[3 * i], M.nrm[3 * i + 1], M.nrm[3 * i + 2]];
const k = new Float64Array(n).fill(NaN);
for (let i = 0; i < n; i++) { if (nb[i].size < 3) continue; const p = P(i), q = N(i); let cx = 0, cy = 0, cz = 0, e2 = 0;
  for (const j of nb[i]) { const r = P(j); cx += r[0]; cy += r[1]; cz += r[2]; e2 += (r[0] - p[0]) ** 2 + (r[1] - p[1]) ** 2 + (r[2] - p[2]) ** 2; }
  const m = nb[i].size; cx /= m; cy /= m; cz /= m; e2 /= m;
  k[i] = (4 * ((cx - p[0]) * q[0] + (cy - p[1]) * q[1] + (cz - p[2]) * q[2]) / e2) * 1000; }   // 1/m
const REGIONS = {
  'hood': (x, y, z) => x < nose.windscreenBaseX - 60 && x > -2350 && y > 760 && z < 650,
  'fender': (x, y, z) => x < -1250 && x > -2300 && y > 420 && y < 850 && z > 750,
  'doors': (x, y, z) => x > -1100 && x < 1550 && y > 420 && y < 900 && z > 750,
  'haunch': (x, y, z) => x > 1550 && x < 2500 && y > 450 && y < 950 && z > 700,
  'face': (x, y, z) => x < -2300 && y > 250 && y < 760,
  'deck': (x, y, z) => x > 1900 && y > 850 && z < 700,
  'roof': (x, y, z) => x > -300 && x < 1300 && y > 1300 && z < 560,   // the crown (5 December: a spine on the centre line)
};
// the ripple: each vertex's curvature less the mean within R mm of it (a bump of 100–300 mm is a turn of curvature at
// that scale; a fair panel's curvature changes over a metre or more)
const R = +(process.env.FAIR_R || 400), CELL = 100, grid = new Map(), key = (x, y, z) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)},${Math.floor(z / CELL)}`;
const ok = (i) => Number.isFinite(k[i]) && Math.abs(k[i]) <= 8 && M.pos[3 * i + 2] >= 0;
for (let i = 0; i < n; i++) if (ok(i)) { const [x, y, z] = P(i), kk = key(x, y, z); (grid.get(kk) || grid.set(kk, []).get(kk)).push(i); }
const local = (i) => { const [x, y, z] = P(i), cx = Math.floor(x / CELL), cy = Math.floor(y / CELL), cz = Math.floor(z / CELL), r = Math.ceil(R / CELL); let s = 0, m = 0;
  for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) for (let d = -r; d <= r; d++) for (const j of grid.get(`${cx + a},${cy + b},${cz + d}`) || []) { const q = P(j); if ((q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 <= R * R) { s += k[j]; m++; } }
  return s / m; };
const out = {};
const rms = (a) => Math.sqrt(a.reduce((x, y) => x + y * y, 0) / (a.length || 1));
for (const [name, inR] of Object.entries(REGIONS)) { const kk = [], rp = [];
  for (let i = 0; i < n; i += 3) { if (!ok(i)) continue; const [x, y, z] = P(i); if (!inR(x, y, z)) continue; kk.push(k[i]); rp.push(k[i] - local(i)); }
  out[name] = { n: kk.length, curvature: +rms(kk).toFixed(3), ripple: +rms(rp).toFixed(3) };
  console.log(`${name.padEnd(7)} ${String(kk.length).padStart(6)} vertices   curvature ${rms(kk).toFixed(3)} /m RMS   ripple ${rms(rp).toFixed(3)} /m RMS`); }
const all = Object.values(out); console.log(`all     ripple ${(Math.sqrt(all.reduce((s, r) => s + r.ripple ** 2 * r.n, 0) / all.reduce((s, r) => s + r.n, 0))).toFixed(3)} /m RMS (weighted by vertices)`);
if (process.env.FAIR_JSON) fs.writeFileSync(process.env.FAIR_JSON, JSON.stringify(out));
