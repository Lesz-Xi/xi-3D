// The Polestar 5's face, its level lines on its own surface (research/precision-2026-12-03/PLAN.md: lines first, then
// the mirrors, then the face's lines; Chief's order, 4 December). The face's lines run level across the car, so no two
// of the cameras at one height can cross them in space (front.mjs); the plan left them for the face's own surface,
// which the front end's cage (nose.json) now is. So each line is read by eye at a few points in the front picture
// (seeds-face.json), moved onto the line itself by machine (kit/see.js › traceLine, or traceEdge for a step), and each
// traced pixel's ray from the solved camera (cameras.json) is met on the cage's limit surface (kit/subd.js).
//
// Checks the placing never sees:
//   the front three-quarter (02): each line drawn into it and moved onto the line there (within 10 px); how far it had
//     to move is how far off the line is, chiefly in depth, which is what the face's surface could have wrong
//   the car's left half against its right, mirrored
//
// Into the model (face.json, for the Blender sketch): each line as a thin seam laid on the face (a tube of rings 1.6 mm
// round, standing 1 mm proud; its cage is the rings themselves, not solved, as a seam needs no more), and the lower
// intake as a dark panel: the face's own surface inside the intake's top and the splitter's line, 0.8 mm proud. On the
// car the intake is an opening set back; a panel on the face is a sketch of it, not its depth.
//
//   node face.mjs [sketch folder]   → face.json (numbers and the seams' cage and panel); pictures in <sketch>/face/
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { GW, GH, GALLERY, SKETCH0, grey, galleryCameras } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const SKETCH = process.argv.slice(2).find((a) => !a.startsWith('--')) || SKETCH0;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), GC = galleryCameras(meas);
if (GC.source !== 'edges') throw new Error('face.mjs wants the gallery cameras solved from the edges: run node cameras.mjs');
const SEEDS = JSON.parse(fs.readFileSync(path.join(here, 'seeds-face.json'), 'utf8')).lines;
const cam = (id) => ({ ...GC.cameras[id], w: GC.cameras[id].w || [0, 0, 0] }), pics = {}, pic = (id) => (pics[id] ||= grey(path.join(SKETCH, 'gallery', GALLERY[id]), GW, GH));
const maps = {}, mapOf = (id) => (maps[id] ||= S.edgeMap(pic(id), GW, GH, { sigma: 1.2, min: 24 }));
const GRAZE = Math.sin(15 * Math.PI / 180);   // a ray within 15° of the face's plane
const rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1)), median = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };

// ---- the face: the front end's cage, evaluated by subd.js, both halves ----
const nose = JSON.parse(fs.readFileSync(path.join(here, 'nose.json'), 'utf8'));
const NC = SD.cage({ points: nose.points, faces: nose.faces, creases: nose.creases.map(([a, b]) => [a, b, Infinity]), mirror: 'z' });
const face = SD.mesh(SD.limit(NC, nose.levels), nose.points), FP = face.pos, FI = face.idx, nTri = FI.length / 3;
const V = (i) => [FP[3 * i], FP[3 * i + 1], FP[3 * i + 2]];
// a grid of the face's triangles as the front camera sees them, so each ray tests only the few under its pixel
const C03 = cam('03'), BIN = 16, nbx = Math.ceil(GW / BIN), nby = Math.ceil(GH / BIN), bins = Array.from({ length: nbx * nby }, () => []);
const proj = Array.from({ length: FP.length / 3 }, (_, i) => M.project(C03, V(i)));
for (let t = 0; t < nTri; t++) {
  const q = [proj[FI[3 * t]], proj[FI[3 * t + 1]], proj[FI[3 * t + 2]]]; if (q.some((p) => p[2] <= 0)) continue;
  const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]) / BIN)), x1 = Math.min(nbx - 1, Math.floor(Math.max(q[0][0], q[1][0], q[2][0]) / BIN));
  const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]) / BIN)), y1 = Math.min(nby - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1]) / BIN));
  for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) bins[by * nbx + bx].push(t);
}
const Rt = M.rotationOf(C03);
/** The first point of the face a pixel's ray from the front camera meets: { P, n (the face's normal there, toward the camera), tri }, or null. */
function onFace(u, v) {
  const b = bins[Math.floor(v / BIN) * nbx + Math.floor(u / BIN)]; if (!b || !b.length) return null;
  const r = [(u - C03.cx) / C03.f, (v - C03.cy) / C03.f, 1], d = M.unit([0, 1, 2].map((j) => Rt[0][j] * r[0] + Rt[1][j] * r[1] + Rt[2][j] * r[2])), O = C03.C;
  let best = Infinity, bt = -1;
  for (const t of b) {
    const A = V(FI[3 * t]), B = V(FI[3 * t + 1]), Cc = V(FI[3 * t + 2]), e1 = M.sub(B, A), e2 = M.sub(Cc, A), p = M.cross(d, e2), det = M.dot(e1, p);
    if (Math.abs(det) < 1e-12) continue; const s = M.sub(O, A), uu = M.dot(s, p) / det; if (uu < 0 || uu > 1) continue;
    const q = M.cross(s, e1), vv = M.dot(d, q) / det; if (vv < 0 || uu + vv > 1) continue; const tt = M.dot(e2, q) / det; if (tt > 0 && tt < best) { best = tt; bt = t; }
  }
  if (bt < 0) return null;
  const A = V(FI[3 * bt]), B = V(FI[3 * bt + 1]), Cc = V(FI[3 * bt + 2]); let n = M.unit(M.cross(M.sub(B, A), M.sub(Cc, A))); if (M.dot(n, d) > 0) n = M.mul(n, -1);
  return { P: M.add(O, M.mul(d, best)), n, tri: bt };
}

// ---- each line: traced in the front picture, its pixels met on the face ----
const trace = (id, L, seeds, opts = {}) => (L.tracer === 'edge'
  ? S.traceEdge(mapOf(id), seeds, { reach: opts.reach ?? L.reach ?? 12, maxAngle: 35, ambig: 1.5, ...opts })
  : S.traceLine(pic(id), GW, GH, seeds, { kind: L.kind, reach: opts.reach ?? L.reach ?? 15, contrast: L.contrast ?? 8, ...opts }));
const lines = {};
for (const [name, L] of Object.entries(SEEDS)) {
  const t = trace('03', L, L['03']), hits = t.map(([u, v]) => onFace(u, v));
  // where the camera sees the face nearly edge-on (as the splitter wraps round the bumper's corners), a pixel's ray
  // grazes it and its depth is not known: those points are left out, and counted
  const pts = [], normals = [], uv = []; let grazing = 0;
  hits.forEach((h, i) => { if (!h) return; const d = M.unit(M.sub(h.P, C03.C)); if (Math.abs(M.dot(h.n, d)) < GRAZE) { grazing++; return; } pts.push(h.P); normals.push(h.n); uv.push(t[i]); });
  lines[name] = { what: L.what, traced: t.length, onFace: pts.length, grazing, pts, normals, uv };
  say(`${name}: traced ${t.length} points in the front picture; ${pts.length} met on the face (${grazing} left out, seen within 15° of edge-on)` + (pts.length ? `, from (${pts[0].map((x) => x.toFixed(0)).join(', ')}) to (${pts[pts.length - 1].map((x) => x.toFixed(0)).join(', ')}) mm` : ''));
}

// ---- check 1: each line drawn into the front three-quarter (02), moved onto the line there ----
const third = {};
{ const c = cam('02');
  for (const [name, L] of Object.entries(lines)) {
    if (L.pts.length < 8) { third[name] = null; continue; }
    const P = L.pts.map((p) => M.project(c, p)), seeds = P.filter((_, i) => i % 4 === 0).map((p) => [p[0], p[1]]);
    const snapped = trace('02', SEEDS[name], seeds, { reach: 10, passes: 1, step: 4 }), off = [], mm = [];
    for (const s of snapped) { let m = Infinity, at = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], tt = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), e = Math.hypot(s[0] - a[0] - tt * dx, s[1] - a[1] - tt * dy); if (e < m) { m = e; at = i; } }
      off.push(m); mm.push(m * P[at][2] / c.f); }
    L.check02 = { P, snapped };
    // coverage: the share of the drawn line (every 4 px along it) with a point found on the line there within 4 px
    const along = []; for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 4)); for (let k = 0; k < n; k++) along.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / n]); }
    const covered = along.filter((a) => snapped.some((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) <= 4)).length;
    third[name] = { coverage: +(covered / (along.length || 1)).toFixed(2), medianPx: +median(off).toFixed(2), rmsPx: +rms(off).toFixed(2), medianMm: +median(mm).toFixed(1) };
    say(`  ${name} in the front three-quarter: the line found there along ${Math.round(100 * third[name].coverage)}% of it, ${third[name].medianPx} px off at the median (${third[name].medianMm} mm), ${third[name].rmsPx} px RMS`);
  } }

// ---- check 2: the left half against the right, mirrored: each left point's distance to the right's line itself (its
//      segments between neighbours within 15 mm, so a gap in one trace is not read as a difference) ----
const mirror = {};
for (const [name, L] of Object.entries(lines)) {
  const left = L.pts.filter((p) => p[2] > 20), right = L.pts.filter((p) => p[2] < -20).map((p) => [p[0], p[1], -p[2]]);
  if (left.length < 5 || right.length < 5) { mirror[name] = null; continue; }
  const segs = []; for (let i = 1; i < right.length; i++) if (M.norm(M.sub(right[i], right[i - 1])) < 15) segs.push([right[i - 1], right[i]]);
  const d = [], comp = [];
  for (const p of left) { let bd = Infinity, bq = null;
    for (const [a, b] of segs) { const ab = M.sub(b, a), t = M.dot(M.sub(p, a), ab) / (M.dot(ab, ab) || 1); if (t < 0 || t > 1) continue; const q = M.add(a, M.mul(ab, t)), e = M.norm(M.sub(p, q)); if (e < bd) { bd = e; bq = q; } }
    if (bd < 25) { d.push(bd); comp.push(M.sub(p, bq)); } }
  mirror[name] = { pairs: d.length, rms: +rms(d).toFixed(1), median: +median(d).toFixed(1), dx: +median(comp.map((c) => c[0])).toFixed(1), dy: +median(comp.map((c) => c[1])).toFixed(1), dz: +median(comp.map((c) => c[2])).toFixed(1) };
  say(`  ${name}, left against right mirrored: ${d.length} points on the other's line, ${mirror[name].rms} mm RMS (${mirror[name].median} median); the left further back by ${mirror[name].dx}, higher by ${mirror[name].dy}, further out by ${mirror[name].dz}`);
}

// ---- into the model: seams along the lines, and the intake as a dark panel on the face ----
const seams = { points: [], faces: [], parts: [] };
for (const [name, L] of Object.entries(lines)) {
  if (L.pts.length < 4) continue;
  // resampled every 8 mm along the line, each with the face's normal there
  const rs = [0]; let acc = 0; for (let i = 1; i < L.pts.length; i++) { acc += M.norm(M.sub(L.pts[i], L.pts[i - 1])); if (acc >= 8) { rs.push(i); acc = 0; } }
  if (rs[rs.length - 1] !== L.pts.length - 1) rs.push(L.pts.length - 1);
  const off = seams.points.length, k = 6, R = 1.6, LIFT = 1.0;
  rs.forEach((i, r) => {
    const P = L.pts[i], n = L.normals[i], tan = M.unit(M.sub(L.pts[rs[Math.min(r + 1, rs.length - 1)]], L.pts[rs[Math.max(r - 1, 0)]]));
    const up = M.unit(M.sub(n, M.mul(tan, M.dot(n, tan)))), side = M.unit(M.cross(tan, up)), c0 = M.add(P, M.mul(up, LIFT)), q = r === 0 || r === rs.length - 1 ? 0.6 : 1;
    for (let j = 0; j < k; j++) { const th = (2 * Math.PI * (j + 0.5)) / k; seams.points.push(M.add(c0, M.add(M.mul(up, R * q * Math.sin(th)), M.mul(side, R * q * Math.cos(th))))); }
  });
  const nR = rs.length;
  for (let r = 0; r < nR - 1; r++) for (let j = 0; j < k; j++) { const j1 = (j + 1) % k; seams.faces.push([off + r * k + j, off + r * k + j1, off + (r + 1) * k + j1, off + (r + 1) * k + j]); seams.parts.push(name); }
  seams.faces.push(Array.from({ length: k }, (_, j) => off + k - 1 - j)); seams.parts.push(name);
  seams.faces.push(Array.from({ length: k }, (_, j) => off + (nR - 1) * k + j)); seams.parts.push(name);
}
// the intake: a grid on the face between the intake's top (its traced curve, level and turning down at its ends) and
// the splitter's line under it, every grid point a pixel's ray met on the face, lifted 0.8 mm; its border is the two
// measured curves, not the face's triangles
let panel = null;
{ const top = lines.intake_top.uv, low = lines.splitter_top.uv.slice().sort((a, b) => a[0] - b[0]);
  if (top.length > 10 && low.length > 10) {
    const lowAt = (u) => { let i = 0; while (i < low.length - 2 && low[i + 1][0] < u) i++; const [a, b] = [low[i], low[i + 1]], t = Math.max(0, Math.min(1, (u - a[0]) / (b[0] - a[0] || 1))); return a[1] + (b[1] - a[1]) * t; };
    // the top curve resampled every ~6 px of its length; ROWS rows down to the splitter's line
    const cum = [0]; for (let i = 1; i < top.length; i++) cum.push(cum[i - 1] + Math.hypot(top[i][0] - top[i - 1][0], top[i][1] - top[i - 1][1]));
    const COLS = Math.max(8, Math.round(cum[cum.length - 1] / 6)), ROWS = 10, at = (L) => { let i = 0; while (i < cum.length - 2 && cum[i + 1] < L) i++; const t = (L - cum[i]) / (cum[i + 1] - cum[i] || 1); return [top[i][0] + (top[i + 1][0] - top[i][0]) * t, top[i][1] + (top[i + 1][1] - top[i][1]) * t]; };
    const grid = [];   // grid[c][r] = [x, y, z] or null
    for (let c = 0; c <= COLS; c++) { const [u, v0] = at((cum[cum.length - 1] * c) / COLS), v1 = Math.max(v0, lowAt(u)), col = [];
      for (let r = 0; r <= ROWS; r++) { const h = onFace(u, v0 + ((v1 - v0) * r) / ROWS); col.push(h ? M.add(h.P, M.mul(h.n, 0.8)) : null); }
      grid.push(col); }
    const pos = [], idx = [], id = new Map(), vid = (c, r) => { const k = c * (ROWS + 1) + r; if (!id.has(k)) { id.set(k, pos.length / 3); pos.push(...grid[c][r].map((x) => +x.toFixed(2))); } return id.get(k); };
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
      const q = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]]; if (q.some(([a, b]) => !grid[a][b])) continue;
      // a quad whose rows have pinched to nothing (where the top curve meets the splitter's line) is left out
      const P = q.map(([a, b]) => grid[a][b]); if (M.norm(M.sub(P[0], P[3])) < 0.3 && M.norm(M.sub(P[1], P[2])) < 0.3) continue;
      const [a, b, cc, d] = q.map(([x, y]) => vid(x, y)), A = P[0], n = M.cross(M.sub(P[1], A), M.sub(P[2], A));
      if (M.dot(n, M.sub(C03.C, A)) >= 0) idx.push(a, b, cc, a, cc, d); else idx.push(a, cc, b, a, d, cc);
    }
    panel = { what: 'the lower intake, as a dark panel on the face between its measured top and the splitter\'s line (its depth not modelled)', pos, idx, columns: COLS, rows: ROWS, triangles: idx.length / 3 };
    say(`The intake's panel: a grid of ${COLS} × ${ROWS} on the face, ${idx.length / 3} triangles.`);
  } }

// ---- pictures: each line over the front picture, and drawn into the front three-quarter with where it moved to ----
const out = path.join(SKETCH, 'face'); fs.mkdirSync(out, { recursive: true });
const COL = { band_top: '#ff3b1f', band_bottom: '#ff8a1f', intake_top: '#1f8bff', splitter_top: '#19c37d' };
{ const draw = []; for (const [name, L] of Object.entries(lines)) { if (L.uv.length > 1) draw.push(`stroke '${COL[name]}' stroke-width 2 fill none polyline ${L.uv.map(([u, v]) => `${u.toFixed(1)},${v.toFixed(1)}`).join(' ')}`); }
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY['03']), '-draw', draw.join(' '), '-crop', '2000x620+920+1150', '+repage', '-quality', '90', path.join(out, 'lines-03.jpg')]); }
{ const draw = []; for (const [name, L] of Object.entries(lines)) { if (!L.check02) continue; draw.push(`stroke '${COL[name]}' stroke-width 2 fill none polyline ${L.check02.P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}`);
    for (const s of L.check02.snapped) draw.push(`stroke none fill '#ffffff' circle ${s[0].toFixed(1)},${s[1].toFixed(1)} ${(s[0] + 2).toFixed(1)},${s[1].toFixed(1)}`); }
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY['02']), '-draw', draw.join(' '), '-crop', '2300x900+1500+900', '+repage', '-quality', '90', path.join(out, 'lines-02.jpg')]); }

const result = { about: 'face.mjs: the face\'s level lines (seeds-face.json traced in the front picture, each pixel\'s ray met on the front end\'s cage), checked in the front three-quarter and left against right; and, for the Blender sketch, seams along them and the intake as a dark panel. mm, the car\'s frame.',
  lines: Object.fromEntries(Object.entries(lines).map(([k, L]) => [k, { what: L.what, traced: L.traced, onFace: L.onFace, grazingLeftOut: L.grazing, points: L.pts.map((p) => p.map((x) => +x.toFixed(1))) }])),
  checks: { frontThreeQuarter: third, leftAgainstRight: mirror },
  seams: { about: 'a tube of 6-point rings, 1.6 mm round, 1 mm proud of the face, along each line (its cage is the rings themselves)', levels: 2, points: seams.points.map((p) => p.map((x) => +x.toFixed(2))), faces: seams.faces, parts: seams.parts },
  panel };
fs.writeFileSync(path.join(here, 'face.json'), JSON.stringify(result));
say(`face.json written; pictures in ${out}`);
