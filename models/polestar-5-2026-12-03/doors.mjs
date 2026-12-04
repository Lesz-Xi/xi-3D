// The black blade along the lower doors, its top edge on the side's own surface (research/precision-2026-12-03/PLAN.md:
// lines first; Chief's order, 4 December: the side as one piece, then its sculpted line). The edge runs along the car,
// so the side picture (01) sees it square and the 360°'s level cameras cannot place it (A4): it is read by eye at a few
// points (seeds-doors.json), moved onto the edge by machine (kit/see.js › traceEdge: dark below, light above), and each
// traced pixel's ray from the solved camera (cameras.json) is met on the side's limit surface (side.json, kit/subd.js),
// as face.mjs places the face's lines on the front end.
//
// The check the placing never sees: the rear three-quarter (04), which sees the same side from behind: the line drawn
// into it and moved onto the edge there (within 10 px). Its view is oblique to the side, so a line at the wrong depth or
// height shows there as a line that misses.
//   node doors.mjs [sketch folder]   → doors.json (numbers); pictures in <sketch>/doors/
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { GW, GH, GALLERY, SKETCH0, grey, galleryCameras } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const SKETCH = process.argv.slice(2).find((a) => !a.startsWith('--')) || SKETCH0;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), GC = galleryCameras(meas);
if (GC.source !== 'edges') throw new Error('doors.mjs wants the gallery cameras solved from the edges: run node cameras.mjs');
const SEEDS = JSON.parse(fs.readFileSync(path.join(here, 'seeds-doors.json'), 'utf8'));
const cam = (id) => ({ ...GC.cameras[id], w: GC.cameras[id].w || [0, 0, 0] }), pics = {}, pic = (id) => (pics[id] ||= grey(path.join(SKETCH, 'gallery', GALLERY[id]), GW, GH));
const maps = {}, mapOf = (id) => (maps[id] ||= S.edgeMap(pic(id), GW, GH, { sigma: 1.2, min: 24 }));
const rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1)), median = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
const GRAZE = Math.sin(15 * Math.PI / 180);

// ---- the side's surface, both halves, binned as a camera sees it ----
const side = JSON.parse(fs.readFileSync(path.join(here, 'side.json'), 'utf8'));
const SC = SD.cage({ points: side.points, faces: side.faces, creases: side.creases.map(([a, b]) => [a, b, Infinity]), corners: side.corners || [], mirror: 'z' });
const surf = SD.mesh(SD.limit(SC, side.levels), side.points), FP = surf.pos, FI = surf.idx, nTri = FI.length / 3;
const V = (i) => [FP[3 * i], FP[3 * i + 1], FP[3 * i + 2]];
function caster(c) {
  const BIN = 16, nbx = Math.ceil(GW / BIN), nby = Math.ceil(GH / BIN), bins = Array.from({ length: nbx * nby }, () => []);
  const proj = Array.from({ length: FP.length / 3 }, (_, i) => M.project(c, V(i)));
  for (let t = 0; t < nTri; t++) { const q = [proj[FI[3 * t]], proj[FI[3 * t + 1]], proj[FI[3 * t + 2]]]; if (q.some((p) => p[2] <= 0)) continue;
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]) / BIN)), x1 = Math.min(nbx - 1, Math.floor(Math.max(q[0][0], q[1][0], q[2][0]) / BIN));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]) / BIN)), y1 = Math.min(nby - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1]) / BIN));
    for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) bins[by * nbx + bx].push(t); }
  const Rt = M.rotationOf(c);
  return (u, v) => {
    const b = bins[Math.floor(v / BIN) * nbx + Math.floor(u / BIN)]; if (!b || !b.length) return null;
    const r = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1], d = M.unit([0, 1, 2].map((j) => Rt[0][j] * r[0] + Rt[1][j] * r[1] + Rt[2][j] * r[2])), O = c.C;
    let best = Infinity, bt = -1;
    for (const t of b) { const A = V(FI[3 * t]), B = V(FI[3 * t + 1]), Cc = V(FI[3 * t + 2]), e1 = M.sub(B, A), e2 = M.sub(Cc, A), p = M.cross(d, e2), det = M.dot(e1, p);
      if (Math.abs(det) < 1e-12) continue; const s = M.sub(O, A), uu = M.dot(s, p) / det; if (uu < 0 || uu > 1) continue;
      const q = M.cross(s, e1), vv = M.dot(d, q) / det; if (vv < 0 || uu + vv > 1) continue; const tt = M.dot(e2, q) / det; if (tt > 0 && tt < best) { best = tt; bt = t; } }
    if (bt < 0) return null;
    const A = V(FI[3 * bt]), B = V(FI[3 * bt + 1]), Cc = V(FI[3 * bt + 2]); let n = M.unit(M.cross(M.sub(B, A), M.sub(Cc, A))); if (M.dot(n, d) > 0) n = M.mul(n, -1);
    return { P: M.add(O, M.mul(d, best)), n, d };
  };
}

// ---- the blade's top edge: traced in the side picture, met on the side ----
const C01 = cam('01'), on01 = caster(C01);
const t01 = S.traceEdge(mapOf('01'), SEEDS.blade_top['01'], { reach: 10, maxAngle: 35, ambig: 1.5 });
const pts = [], uv = []; let grazing = 0, missed = 0;
for (const q of t01) { const h = on01(q[0], q[1]); if (!h) { missed++; continue; } if (Math.abs(M.dot(h.n, h.d)) < GRAZE) { grazing++; continue; } pts.push(h.P); uv.push(q); }
say(`The blade's top edge: traced ${t01.length} points in the side picture; ${pts.length} met on the side (${grazing} seen within 15° of edge-on, ${missed} missing it)` + (pts.length ? `, from (${pts[0].map((x) => x.toFixed(0)).join(', ')}) to (${pts[pts.length - 1].map((x) => x.toFixed(0)).join(', ')}) mm` : ''));

// ---- the check: drawn into the rear three-quarter (04), moved onto the edge there ----
let check = null;
if (pts.length >= 8) {
  const c = cam('04'), P = pts.map((p) => M.project(c, p)), seeds = P.filter((_, i) => i % 4 === 0).map((p) => [p[0], p[1]]);
  const snapped = S.traceEdge(mapOf('04'), seeds, { reach: 10, passes: 1, step: 4, maxAngle: 35, ambig: 1.5 }), off = [], mm = [];
  for (const s of snapped) { let m = Infinity, at = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], tt = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), e = Math.hypot(s[0] - a[0] - tt * dx, s[1] - a[1] - tt * dy); if (e < m) { m = e; at = i; } }
    off.push(m); mm.push(m * P[at][2] / c.f); }
  const along = []; for (let i = 1; i < P.length; i++) { const n = Math.max(1, Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 4)); for (let k = 0; k < n; k++) along.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / n]); }
  const covered = along.filter((a) => snapped.some((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) <= 4)).length;
  check = { coverage: +(covered / (along.length || 1)).toFixed(2), medianPx: +median(off).toFixed(2), rmsPx: +rms(off).toFixed(2), medianMm: +median(mm).toFixed(1), P, snapped };
  say(`  in the rear three-quarter (never used to place it): the edge found there along ${Math.round(100 * check.coverage)}% of it, ${check.medianPx} px off at the median (${check.medianMm} mm), ${check.rmsPx} px RMS`);
}

// ---- pictures ----
const out = path.join(SKETCH, 'doors'); fs.mkdirSync(out, { recursive: true });
if (uv.length > 1) execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY['01']), '-draw', `stroke '#ff3b1f' stroke-width 2 fill none polyline ${uv.map(([u, v]) => `${u.toFixed(1)},${v.toFixed(1)}`).join(' ')}`, '-crop', '1300x260+1250+1180', '+repage', '-quality', '90', path.join(out, 'blade-01.jpg')]);
if (check) { const d = [`stroke '#ff3b1f' stroke-width 2 fill none polyline ${check.P.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ')}`, ...check.snapped.map((s) => `stroke none fill '#19c37d' circle ${s[0].toFixed(1)},${s[1].toFixed(1)} ${(s[0] + 2).toFixed(1)},${s[1].toFixed(1)}`)];
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY['04']), '-draw', d.join(' '), '-crop', '1200x420+750+1100', '+repage', '-quality', '90', path.join(out, 'blade-04.jpg')]); }

fs.writeFileSync(path.join(here, 'doors.json'), JSON.stringify({ about: 'doors.mjs: the black blade\'s top edge along the lower doors (seeds-doors.json traced in the side picture, each pixel\'s ray met on side.json\'s surface), checked in the rear three-quarter. mm, the car\'s frame, the left side.',
  line: pts.map((p) => p.map((x) => +x.toFixed(1))), traced: t01.length, grazingLeftOut: grazing, missed, check: check && { coverage: check.coverage, medianPx: check.medianPx, rmsPx: check.rmsPx, medianMm: check.medianMm } }));
say(`doors.json written; pictures in ${out}`);
