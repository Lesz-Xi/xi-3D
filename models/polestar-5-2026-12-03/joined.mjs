// The front end and the body behind it as one cage (5 December, the gallery's ledger #3, Chief's choice: one surface).
// nose.json and side.json were fitted as two cages meeting at a seam (behind the front wheel; under the windscreen, at
// its base), each subdivided with the seam as its border, so each turned its own way there: a fold down the fender and
// the front end's edge standing up to 13 mm over the body by the cowl. Here the body's first column (side.json's points
// 0–22, the seam, held equal to nose.json's last column) becomes the front end's own last column, and the two subdivide
// as one surface, smooth across the seam. nose.mjs fits the front end on this surface (the body's points held).
//   import { join } from './joined.mjs'   join(nose, side) → { points, faces, creases, corners, parts, levels, sideAt, noseN }
//   node joined.mjs                       how far the joined surface lies from the two, by distance from the seam
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
/** One cage from the two. sideAt[k]: the joined index of side.json's point k. */
export function join(nose, side) {
  const NV = nose.rows.NV, NU = nose.rows.NU, base = (nose.rows.NI + 1) * (nose.rows.NJ + 1), noseN = nose.points.length;
  if (side.rows.NV !== NV) throw new Error('joined.mjs: the two cages have different rows round the section');
  const seamOf = (v) => base + (NU - 1) * (NV + 1) + v;   // nose.mjs numbers its tube's columns 1…NU after the face's points
  const sideAt = side.points.map((_, k) => (k <= NV ? seamOf(k) : noseN + k - (NV + 1)));
  let gap = 0; for (let v = 0; v <= NV; v++) { const a = side.points[v], b = nose.points[seamOf(v)]; gap = Math.max(gap, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])); }
  const points = [...nose.points, ...side.points.slice(NV + 1)].map((p) => p.slice());
  const faces = [...nose.faces, ...side.faces.map((f) => f.map((k) => sideAt[k]))];
  const creases = [...nose.creases.map(([a, b]) => [a, b]), ...side.creases.map(([a, b]) => [sideAt[a], sideAt[b]])];
  const corners = [...new Set([...(nose.corners || []), ...(side.corners || []).map((k) => sideAt[k])])];
  const parts = [...nose.parts, ...side.parts];
  if (nose.levels !== side.levels) throw new Error('joined.mjs: the two cages are subdivided to different levels');
  return { points, faces, creases, corners, parts, levels: nose.levels, sideAt, noseN, nFacesNose: nose.faces.length, seamGap: gap };
}
// ---- run: the joined surface against the two ----
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  (0, eval)(fs.readFileSync(path.join(here, '../../kit/subd.js'), 'utf8')); const SD = globalThis.XI3D_SUBD;
  const rd = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), nose = rd('nose.json'), side = rd('side.json'), J = join(nose, side);
  const ev = (spec) => { const c = SD.cage({ points: spec.points, faces: spec.faces, creases: spec.creases.map(([a, b]) => [a, b, Infinity]), corners: spec.corners || [], mirror: 'z' }); return SD.positions(SD.limit(c, spec.levels), spec.points); };
  const Pj = ev(J), Pn = ev(nose), Ps = ev(side);
  // a grid of the joined surface's vertices, then each separate vertex's nearest joined vertex
  const G = new Map(), cell = 20, keyOf = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  for (let i = 0; i < Pj.length; i += 3) { const k = keyOf(Pj[i], Pj[i + 1], Pj[i + 2]); (G.get(k) || G.set(k, []).get(k)).push(i); }
  const near = (x, y, z) => { let b = Infinity; const cx = Math.floor(x / cell), cy = Math.floor(y / cell), cz = Math.floor(z / cell);
    for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (let d = -1; d <= 1; d++) for (const i of G.get(`${cx + a},${cy + c},${cz + d}`) || []) b = Math.min(b, Math.hypot(Pj[i] - x, Pj[i + 1] - y, Pj[i + 2] - z)); return b; };
  const bands = [[0, 30], [30, 100], [100, 250], [250, 600], [600, 1e9]], acc = bands.map(() => []);
  for (const [P, sgn] of [[Pn, -1], [Ps, 1]]) for (let i = 0; i < P.length; i += 3) { if (P[i + 2] < 0) continue; const d = Math.abs(P[i] - nose.seamX); const b = bands.findIndex(([lo, hi]) => d >= lo && d < hi); const e = near(P[i], P[i + 1], P[i + 2]); if (Number.isFinite(e)) acc[b].push(e); }
  console.log(`joined: ${J.points.length} points (${nose.points.length} + ${side.points.length} − ${nose.rows.NV + 1} shared), ${J.faces.length} faces; the seam's points apart by at most ${J.seamGap.toFixed(2)} mm`);
  console.log('the two surfaces against the joined one (each vertex to the joined surface\'s nearest vertex at level ' + J.levels + ', so a floor of ~half its spacing):');
  bands.forEach(([lo, hi], b) => { const a = acc[b].sort((x, y) => x - y); if (!a.length) return; console.log(`  ${lo}–${hi === 1e9 ? '…' : hi} mm along the car from the seam: ${a.length} vertices, median ${a[a.length >> 1].toFixed(1)}, 95th ${a[Math.floor(a.length * 0.95)].toFixed(1)}, max ${a.at(-1).toFixed(1)} mm`); });
}
