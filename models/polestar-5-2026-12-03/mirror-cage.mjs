// The left mirror as parts, a cage each, for kit/subd.js and the Blender sketch (research/precision-2026-12-03/PLAN.md:
// lines first, then the mirrors; Chief's choice, 4 December). The right mirror is its reflection in the centre plane.
//
// Why read outlines: mirror.mjs carved from every picture's outline and from dark pixels, and could not part the housing
// from the empty wedge beside the leaning glass (every outline, and the dark window, hold that wedge too). So the
// housing's outline was read by eye in four gallery pictures (seeds-mirror.json), and here:
//
//   the housing   a cell of space is kept when it falls inside all four read outlines through their solved cameras
//                 (cameras.json), and in front of the glass's plane (read in the top picture). Its sections across
//                 the housing's own depth (normal to the glass) are rings of 12; the cage is those rings, the glass one
//                 flat face behind a creased rim, and the nose one face, solved so that the limit surface passes through
//                 every ring's section exactly (subd.js's stencils: A·P = T).
//   the neck      a short oval stem, its box read in the side and front pictures
//   the camera bar  a rounded bar from the window's base back under the housing, its ends and height read in the side
//                 picture, its outer end in the front; its width is EST
//
//   the light strip  a thin chrome blade on the housing, through its ends read in the front and side pictures
//
// node mirror-cage.mjs → mirror.json (points, faces, creases, parts: mm, the car's frame, the left mirror)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { GW, GH, galleryCamera, SKETCH0 } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), KIT = path.join(here, '../../kit');
for (const f of ['subd.js', 'measure.js', 'compare.js']) (0, eval)(fs.readFileSync(path.join(KIT, f), 'utf8'));
const SD = globalThis.XI3D_SUBD, M = globalThis.XI3D_MEASURE, CMP = globalThis.XI3D_COMPARE;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const seeds = JSON.parse(fs.readFileSync(path.join(here, 'seeds-mirror.json'), 'utf8'));
const body = JSON.parse(fs.readFileSync(path.join(SKETCH0, 'mirror/body-z.json'), 'utf8'));
const LEVELS = 3, RING = 12, CELL = 1.5;
const cams = Object.fromEntries(['01', '02', '03', '06'].map((id) => [id, galleryCamera(meas, id)]));

// ---- the pinhole, both ways ----
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a) => mul(a, 1 / Math.hypot(...a));
const minOf = (L, f = (x) => x) => { let m = Infinity; for (const x of L) m = Math.min(m, f(x)); return m; };
const maxOf = (L, f = (x) => x) => { let m = -Infinity; for (const x of L) m = Math.max(m, f(x)); return m; };
function project(c, P) { const d = sub(P, c.C), r = c.R.map((row) => dot(row, d)); return [c.cx + c.f * r[0] / r[2], c.cy + c.f * r[1] / r[2], r[2]]; }
function onPlane(c, u, v, n, d) {
  const r = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1], dir = [0, 1, 2].map((j) => c.R[0][j] * r[0] + c.R[1][j] * r[1] + c.R[2][j] * r[2]);
  const t = (d - dot(n, c.C)) / dot(n, dir); return add(c.C, mul(dir, t));
}
function inPoly(poly, u, v) { let inside = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) inside = !inside; } return inside; }

// ---- the glass's plane, from its edge in the top picture, met at the housing's middle height ----
const YMID = 1054;
const G0 = onPlane(cams['06'], ...seeds.glassEdge['06'][0], [0, 1, 0], YMID), G1 = onPlane(cams['06'], ...seeds.glassEdge['06'][1], [0, 1, 0], YMID);
const g = unit([G1[0] - G0[0], 0, G1[2] - G0[2]]);                 // along the glass, level, inboard → out
let n = [g[2], 0, -g[0]]; if (n[0] < 0) n = mul(n, -1);            // the glass's normal, to the rear (+X)
const a = mul(n, -1);                                              // the housing's depth: from the glass forward
const O = [G0[0], 0, G0[2]];                                       // the frame's origin on the glass's plane, at Y 0
const frameOf = (P) => ({ s: dot(sub(P, O), a), t: dot(sub(P, O), g), y: P[1] });
const fromFrame = (s, t, y) => add(add(add(O, mul(a, s)), mul(g, t)), [0, y, 0]);

// ---- the housing's hull from the four read outlines ----
const X0 = -660, X1 = -380, Y0 = 960, Y1 = 1140, Z0 = 820, Z1 = 1060;
const nx = Math.round((X1 - X0) / CELL), ny = Math.round((Y1 - Y0) / CELL), nz = Math.round((Z1 - Z0) / CELL);
const hull = [];   // [s, t, y] of each kept cell
const order = ['03', '06', '01', '02'];
for (let i = 0; i < nx; i++) { const x = X0 + (i + 0.5) * CELL;
  for (let j = 0; j < ny; j++) { const y = Y0 + (j + 0.5) * CELL;
    for (let k = 0; k < nz; k++) { const z = Z0 + (k + 0.5) * CELL, P = [x, y, z], f = frameOf(P);
      if (f.s < 0) continue;                                       // behind the glass
      let ok = true; for (const id of order) { const p = project(cams[id], P); if (!inPoly(seeds.housing[id], p[0], p[1])) { ok = false; break; } }
      if (ok) hull.push([f.s, f.t, f.y]); } } }
if (hull.length < 1000) throw new Error(`the housing's hull has only ${hull.length} cells: the readings or the cameras are off`);
const sMax = maxOf(hull, (h) => h[0]);

// ---- its sections, as rings of RING targets round each section's middle ----
function section(s0, half = CELL) {
  const pts = hull.filter((h) => Math.abs(h[0] - s0) <= half).map((h) => [h[1], h[2]]);
  if (pts.length < 20) throw new Error(`the section at s ${s0.toFixed(1)} has ${pts.length} cells`);
  const tA = minOf(pts, (p) => p[0]), yA = minOf(pts, (p) => p[1]);
  const W = Math.ceil((maxOf(pts, (p) => p[0]) - tA) / CELL) + 3, Hh = Math.ceil((maxOf(pts, (p) => p[1]) - yA) / CELL) + 3;
  const grid = new Uint8Array(W * Hh); for (const [t, y] of pts) grid[Math.round((y - yA) / CELL + 1) * W + Math.round((t - tA) / CELL + 1)] = 1;
  const filled = (t, y) => { const i = Math.round((t - tA) / CELL + 1), j = Math.round((y - yA) / CELL + 1); return i >= 0 && j >= 0 && i < W && j < Hh && grid[j * W + i] === 1; };
  const ct = pts.reduce((q, p) => q + p[0], 0) / pts.length, cy = pts.reduce((q, p) => q + p[1], 0) / pts.length;
  return Array.from({ length: RING }, (_, j) => {
    const th = (2 * Math.PI * j) / RING, dt = Math.cos(th), dy = Math.sin(th);
    let r = 0; while (filled(ct + (r + 0.5) * dt, cy + (r + 0.5) * dy)) r += 0.5;
    return fromFrame(s0, ct + r * dt + CELL / 2 * dt, cy + r * dy + CELL / 2 * dy);   // to the cells' outer face
  });
}

// ---- a tube of rings, closed by one face at each end, solved so its limit passes through every ring's targets ----
function tube(rings, { creaseFirst = false, part, endParts = [part, part] }) {
  const pts = rings.flat(), R = rings.length, k = rings[0].length, faces = [], parts = [], creases = [];
  for (let r = 0; r < R - 1; r++) for (let j = 0; j < k; j++) { const j1 = (j + 1) % k; faces.push([r * k + j, r * k + j1, (r + 1) * k + j1, (r + 1) * k + j]); parts.push(part); }
  faces.push(Array.from({ length: k }, (_, j) => k - 1 - j)); parts.push(endParts[0]);          // the first ring's face
  faces.push(Array.from({ length: k }, (_, j) => (R - 1) * k + j)); parts.push(endParts[1]);    // the last ring's face
  if (creaseFirst) for (let j = 0; j < k; j++) creases.push([j, (j + 1) % k]);
  // the faces turn one way; if that way is inward, turn them all
  const cage0 = SD.cage({ points: pts, faces, creases: creases.map(([p, q]) => [p, q, Infinity]) }), m0 = SD.mesh(SD.limit(cage0, 2), pts);
  let vol = 0; for (let i = 0; i < m0.idx.length; i += 3) { const A = [0, 1, 2].map((q) => m0.pos[3 * m0.idx[i] + q]), B = [0, 1, 2].map((q) => m0.pos[3 * m0.idx[i + 1] + q]), C = [0, 1, 2].map((q) => m0.pos[3 * m0.idx[i + 2] + q]);
    vol += dot(A, [B[1] * C[2] - B[2] * C[1], B[2] * C[0] - B[0] * C[2], B[0] * C[1] - B[1] * C[0]]) / 6; }
  if (vol < 0) faces.forEach((f) => f.reverse());
  const cage = SD.cage({ points: pts, faces, creases: creases.map(([p, q]) => [p, q, Infinity]) }), L1 = SD.limit(cage, 1);
  const N = pts.length, A = L1.rows.slice(0, N).map(({ w }) => { const row = new Array(N).fill(0); for (const [i, x] of w) row[i] = x; return row; });
  const P = Array.from({ length: N }, () => [0, 0, 0]);
  for (let q = 0; q < 3; q++) { const x = M.solveLinear(A.map((r) => r.slice()), pts.map((p) => p[q])); if (!x) throw new Error(`${part}: its stencils are singular`); x.forEach((v, i) => (P[i][q] = v)); }
  const back = SD.positions(SD.limit(SD.cage({ points: P, faces, creases: creases.map(([p, q]) => [p, q, Infinity]) }), 1), P);
  let worst = 0; for (let i = 0; i < N; i++) worst = Math.max(worst, Math.hypot(back[3 * i] - pts[i][0], back[3 * i + 1] - pts[i][1], back[3 * i + 2] - pts[i][2]));
  return { points: P, faces, creases, parts, worst };
}

// ---- the housing: rings from the glass (s 0, its rim creased) to the nose ----
const FRACTIONS = [0, 0.05, 0.18, 0.36, 0.55, 0.72, 0.86, 0.95];
const housing = tube(FRACTIONS.map((q) => section(q * sMax, q === 0 ? CELL * 0.75 : CELL)), { creaseFirst: true, part: 'housing', endParts: ['glass', 'housing'] });

// ---- the neck: an oval stem between the bar and the housing ----
const ZG = 925;                                                     // a first guess at the stem's |Z|, refined once
let nX = [onPlane(cams['01'], seeds.neck['01'][0][0], 953, [0, 0, 1], ZG)[0], onPlane(cams['01'], seeds.neck['01'][1][0], 953, [0, 0, 1], ZG)[0]];
const nZ = [onPlane(cams['03'], seeds.neck['03'][0][0], 791, [1, 0, 0], (nX[0] + nX[1]) / 2)[2], onPlane(cams['03'], seeds.neck['03'][1][0], 791, [1, 0, 0], (nX[0] + nX[1]) / 2)[2]];
nX = [onPlane(cams['01'], seeds.neck['01'][0][0], 953, [0, 0, 1], (nZ[0] + nZ[1]) / 2)[0], onPlane(cams['01'], seeds.neck['01'][1][0], 953, [0, 0, 1], (nZ[0] + nZ[1]) / 2)[0]];
const housingBottom = minOf(hull, (h) => h[2]);

// ---- the camera bar: from the side picture its ends and height, from the front its outer end ----
const BW = 42;                                                      // EST: its width, across its length
const bz = 960;                                                     // the plane the side picture's readings are met on
const sideAt = (u, v) => onPlane(cams['01'], u, v, [0, 0, 1], bz);
const b = seeds.bar, rearX = sideAt(b['01'].rear, (b['01'].top + b['01'].bottom) / 2)[0], frontX = sideAt(b['01'].front, (b['01'].top + b['01'].bottom) / 2)[0];
const barTop = sideAt(1560, b['01'].top)[1], barBottom = sideAt(1560, b['01'].bottom)[1], barY = (barTop + barBottom) / 2, BH = barTop - barBottom;
const outerZ = onPlane(cams['03'], b['03'].outer, (b['03'].top + b['03'].bottom) / 2, [1, 0, 0], rearX + 20)[2];
const bodyAt = (x, y) => { const i = Math.round((x - body.x0) / body.step), j = Math.round((y - body.y0) / body.step); return body.L[j] && body.L[j][i] != null ? body.L[j][i] : null; };
const frontZ = (bodyAt(frontX, barY) ?? 840) + BW / 2 - 10;          // its front end sunk 10 mm into the body
const barRear = [rearX - BW / 2, barY, outerZ - BW / 2], barFront = [frontX, barY, frontZ];

// rounded-rectangle rings (a superellipse of power 4) round an axis
function ringRound(centre, along, w, h, k = 8) {
  const ax = unit(along), up = [0, 1, 0], side = unit([ax[1] * up[2] - ax[2] * up[1], ax[2] * up[0] - ax[0] * up[2], ax[0] * up[1] - ax[1] * up[0]]);
  const upp = unit([side[1] * ax[2] - side[2] * ax[1], side[2] * ax[0] - side[0] * ax[2], side[0] * ax[1] - side[1] * ax[0]]);
  return Array.from({ length: k }, (_, j) => { const th = (2 * Math.PI * (j + 0.5)) / k, c = Math.cos(th), s = Math.sin(th), e = 0.5;
    return add(centre, add(mul(side, (w / 2) * Math.sign(c) * Math.abs(c) ** e), mul(upp, (h / 2) * Math.sign(s) * Math.abs(s) ** e))); });
}
const lerp = (p, q, t) => add(p, mul(sub(q, p), t));
const barAxis = sub(barRear, barFront);
const bar = tube([0, 0.06, 0.5, 0.94, 1].map((t, i, all) => ringRound(lerp(barFront, barRear, t), barAxis, BW * (i === 0 || i === all.length - 1 ? 0.8 : 1), BH * (i === 0 || i === all.length - 1 ? 0.8 : 1))), { part: 'bar' });
const neckC = [(nX[0] + nX[1]) / 2, 0, (nZ[0] + nZ[1]) / 2], NW = Math.abs(nZ[1] - nZ[0]), ND = Math.abs(nX[1] - nX[0]);
const neckRing = (y, q = 1) => ringRound([neckC[0], y, neckC[2]], [0, 1, 0.0001], ND * q, NW * q).map((p) => p);
// a stem's rings lie level; ringRound takes "along" as the axis, so the stem's axis is up
function stemRing(y, q) { return Array.from({ length: 8 }, (_, j) => { const th = (2 * Math.PI * (j + 0.5)) / 8, c = Math.cos(th), s = Math.sin(th);
  return [neckC[0] + (ND / 2) * q * Math.sign(c) * Math.abs(c) ** 0.5, y, neckC[2] + (NW / 2) * q * Math.sign(s) * Math.abs(s) ** 0.5]; }); }
const neck = tube([stemRing(barTop - 6, 0.9), stemRing(barTop, 1), stemRing(housingBottom + 4, 1), stemRing(housingBottom + 10, 0.9)], { part: 'neck' });

// ---- the light strip: a thin chrome blade round the housing's front and outer side ----
// Its ends, read in the front and side pictures, are met on the housing's own surface (each pixel's ray, its first hit
// on the limit surface); the plane through them slices the housing, and the blade follows that slice from the inner end
// round the nose and down the outer side to the tip, standing a little proud as the photographs show.
const Hlim = SD.mesh(SD.limit(SD.cage({ points: housing.points, faces: housing.faces, creases: housing.creases.map(([p, q]) => [p, q, Infinity]) }), LEVELS), housing.points);
const tri = (i) => [0, 1, 2].map((q) => [0, 1, 2].map((r) => Hlim.pos[3 * Hlim.idx[i + q] + r]));
function rayHit(id, u, v) {
  const c = cams[id], r = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1], d = unit([0, 1, 2].map((j) => c.R[0][j] * r[0] + c.R[1][j] * r[1] + c.R[2][j] * r[2]));
  let best = Infinity, near = null, nearD = Infinity;
  for (let i = 0; i < Hlim.idx.length; i += 3) {
    const [A, B, C] = tri(i), e1 = sub(B, A), e2 = sub(C, A), p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = dot(e1, p);
    if (Math.abs(det) > 1e-12) { const s = sub(c.C, A), uu = dot(s, p) / det, q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], vv = dot(d, q) / det, t = dot(e2, q) / det;
      if (uu >= 0 && vv >= 0 && uu + vv <= 1 && t > 0 && t < best) best = t; }
    const m = mul(add(add(A, B), C), 1 / 3), w = sub(m, c.C), along = dot(w, d), off = Math.hypot(...sub(w, mul(d, along)));
    if (off < nearD) { nearD = off; near = add(c.C, mul(d, along)); }
  }
  return Number.isFinite(best) ? { P: add(c.C, mul(d, best)), hit: true } : { P: near, hit: false, missedBy: nearD };
}
const stripEnds = { innerFront: rayHit('03', ...seeds.strip['03'][0]), tip: rayHit('03', ...seeds.strip['03'][1]), sideFront: rayHit('01', ...seeds.strip['01'][0]), sideRear: rayHit('01', ...seeds.strip['01'][1]) };
// the plane: the four ends fall in two pairs (the front's, and the tip's), so they fix a line, not a plane; the strip
// runs nearly level, so the plane is the most level one through that line
const pairMid = (a2, b2) => mul(add(a2.P, b2.P), 0.5);
const P1 = pairMid(stripEnds.innerFront, stripEnds.sideFront), P2 = pairMid(stripEnds.tip, stripEnds.sideRear), Sc = mul(add(P1, P2), 0.5);
const Lx = unit(sub(P2, P1)), hx = unit([Lx[1] * 0 - Lx[2] * 1, Lx[2] * 0 - Lx[0] * 0, Lx[0] * 1 - Lx[1] * 0]);
let sn = unit([Lx[1] * hx[2] - Lx[2] * hx[1], Lx[2] * hx[0] - Lx[0] * hx[2], Lx[0] * hx[1] - Lx[1] * hx[0]]); if (sn[1] < 0) sn = mul(sn, -1);
// slice the housing's surface by that plane: segments, then chained into one loop
const segs = [];
for (let i = 0; i < Hlim.idx.length; i += 3) { const T = tri(i), h = T.map((p) => dot(sub(p, Sc), sn)), cut = [];
  for (const [a2, b2] of [[0, 1], [1, 2], [2, 0]]) if ((h[a2] > 0) !== (h[b2] > 0)) cut.push(add(T[a2], mul(sub(T[b2], T[a2]), h[a2] / (h[a2] - h[b2]))));
  if (cut.length === 2) segs.push(cut); }
const loop = [segs[0][0], segs[0][1]], used = new Set([0]);
for (let guard = 0; guard < segs.length; guard++) { const end = loop[loop.length - 1]; let found = -1, flip = false, bd = 0.05;
  for (let k = 0; k < segs.length; k++) { if (used.has(k)) continue; const d0 = Math.hypot(...sub(segs[k][0], end)), d1 = Math.hypot(...sub(segs[k][1], end)); if (d0 < bd) { bd = d0; found = k; flip = false; } if (d1 < bd) { bd = d1; found = k; flip = true; } }
  if (found < 0) break; used.add(found); loop.push(flip ? segs[found][0] : segs[found][1]); }
// the arc from the inner end to the tip over the housing's front (the other runs along the glass's rim)
const nearest = (P) => { let bi = 0, bd = Infinity; loop.forEach((q, i) => { const d = Math.hypot(...sub(q, P)); if (d < bd) { bd = d; bi = i; } }); return bi; };
const iA = nearest(stripEnds.innerFront.P), iB = nearest(stripEnds.tip.P), L0 = loop.length;
const walk = (from, to, step) => { const out = []; for (let i = from; ; i = (i + step + L0) % L0) { out.push(loop[i]); if (i === to || out.length > L0) break; } return out; };
const forward = (L) => L.reduce((q, p) => q + frameOf(p).s, 0) / L.length;   // mean depth in front of the glass
let arc = walk(iA, iB, 1); { const other = walk(iA, iB, -1); if (forward(other) > forward(arc)) arc = other; }
// resampled every ~6 mm; the blade's middle 1.5 mm outside the surface, a 3.5 mm high, 3 mm deep oval
const rs = [arc[0]]; let acc = 0; for (let i = 1; i < arc.length; i++) { acc += Math.hypot(...sub(arc[i], arc[i - 1])); if (acc >= 6) { rs.push(arc[i]); acc = 0; } }
if (Math.hypot(...sub(rs[rs.length - 1], arc[arc.length - 1])) > 2) rs.push(arc[arc.length - 1]);
const hullMid = fromFrame(sMax / 2, 0, YMID);
const stripRings = rs.map((p, i) => { const tan = unit(sub(rs[Math.min(i + 1, rs.length - 1)], rs[Math.max(i - 1, 0)]));
  let out = sub(p, hullMid); out = unit(sub(out, mul(sn, dot(out, sn)))); out = unit(sub(out, mul(tan, dot(out, tan))));
  const up = unit([tan[1] * out[2] - tan[2] * out[1], tan[2] * out[0] - tan[0] * out[2], tan[0] * out[1] - tan[1] * out[0]]), c0 = add(p, mul(out, 1.5)), endq = i === 0 || i === rs.length - 1 ? 0.6 : 1;
  return Array.from({ length: 6 }, (_, j) => { const th = (2 * Math.PI * (j + 0.5)) / 6; return add(c0, add(mul(up, 1.75 * endq * Math.cos(th)), mul(out, 1.5 * endq * Math.sin(th)))); }); });
const strip = tube(stripRings, { part: 'strip' });

// ---- one cage of four pieces ----
const pieces = [housing, neck, bar, strip], points = [], faces = [], creases = [], parts = [];
for (const p of pieces) { const off = points.length; points.push(...p.points); p.faces.forEach((f) => faces.push(f.map((i) => i + off))); p.creases.forEach(([i, j]) => creases.push([i + off, j + off])); parts.push(...p.parts); }

// ---- the outlines it makes, against the read ones (the housing alone: what the readings are of) ----
const H = housing, Lh = SD.limit(SD.cage({ points: H.points, faces: H.faces, creases: H.creases.map(([p, q]) => [p, q, Infinity]) }), LEVELS), mh = SD.mesh(Lh, H.points);
const scores = {};
for (const id of order) {
  const model = CMP.silhouette([{ pos: Float32Array.from(mh.pos), idx: mh.idx }], cams[id], GW, GH), read = new Uint8Array(GW * GH);
  const poly = seeds.housing[id], us = poly.map((p) => p[0]), vs = poly.map((p) => p[1]);
  for (let v = Math.floor(Math.min(...vs)); v <= Math.ceil(Math.max(...vs)); v++) for (let u = Math.floor(Math.min(...us)); u <= Math.ceil(Math.max(...us)); u++) if (inPoly(poly, u + 0.5, v + 0.5)) read[v * GW + u] = 255;
  const s = CMP.score(model, read, GW, GH), mm = project(cams[id], fromFrame(sMax / 2, 0, YMID))[2] / cams[id].f;
  scores[id] = { meanPx: +s.mean.toFixed(2), p95Px: +s.p95.toFixed(1), meanMm: +(s.mean * mm).toFixed(1), iou: +s.iou.toFixed(3) };
}

const ext = (k) => { const L = Array.from(mh.pos).filter((_, i) => i % 3 === k); return [minOf(L), maxOf(L)].map((x) => +x.toFixed(1)); };
const out = { about: 'mirror-cage.mjs: the left mirror (housing, neck, camera bar) as a cage for kit/subd.js, mm, the car\'s frame; the right mirror is its reflection in z = 0. The housing from four outlines read by eye (seeds-mirror.json) through the solved cameras; see the script.',
  levels: LEVELS, points: points.map((p) => p.map((x) => +x.toFixed(2))), faces, creases, parts,
  glass: { origin: O.map((x) => +x.toFixed(1)), along: g.map((x) => +x.toFixed(4)), normal: n.map((x) => +x.toFixed(4)) },
  housing: { cells: hull.length, depth: +sMax.toFixed(1), extents: { x: ext(0), y: ext(1), z: ext(2) }, solved: +housing.worst.toExponential(2) },
  neck: { x: nX.map((x) => +x.toFixed(1)), z: nZ.map((x) => +x.toFixed(1)), y: [+(barTop - 6).toFixed(1), +(housingBottom + 10).toFixed(1)] },
  bar: { front: barFront.map((x) => +x.toFixed(1)), rear: barRear.map((x) => +x.toFixed(1)), height: +BH.toFixed(1), width: [BW, 'EST'] },
  strip: { ends: Object.fromEntries(Object.entries(stripEnds).map(([k, e]) => [k, { at: e.P.map((x) => +x.toFixed(1)), onTheHousing: e.hit, ...(e.hit ? {} : { missedBy: +e.missedBy.toFixed(1) }) }])),
    length: +rs.reduce((q, p, i) => q + (i ? Math.hypot(...sub(p, rs[i - 1])) : 0), 0).toFixed(1), rings: rs.length, plane: sn.map((x) => +x.toFixed(4)) },
  outlines: scores };
fs.writeFileSync(path.join(here, 'mirror.json'), JSON.stringify(out));
const { points: _p, faces: _f, creases: _c, parts: _q, ...rest } = out;
console.log(JSON.stringify(rest, null, 1));
