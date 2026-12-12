// The Polestar 5's front end as parts with creases (research/precision-2026-12-03/PLAN.md › C2–C3, the front first, as
// Chief chose on 3 December): the hood, the fenders, the face and the underside, one cage of four-sided faces for the
// car's left half (kit/subd.js), mirrored, fitted by linear least squares, again and again as the surface moves:
//   · the hood's outline (its leading edge and its shut line, one crease) held to the lines front.mjs measured;
//   · the outline in the 360°'s 200 frames, as the carved envelope holds it (G2: kept with the pictures), where the
//     envelope can be the surface (a side, the face); over the hood, which no level camera sees edge-on, it only
//     keeps the surface from standing outside it;
//   · the seam: where it meets the rest of the body (the first sketch's loft, behind the front wheel and under the
//     windscreen), the loft's own section;
//   · the wheel arch's lip on the arch figure's circle, each column at its own place round it (a nearest point would let
//     them slide and fold), flared out to the body's widest; the well inside it;
//   · the chin at the splitter's height the front picture's outline gives; the underside at the published clearance;
//   · held to the published length: the face's middle at the car's front end, at the bumper's height;
//   · bounded by the published figures: nothing ahead of the car's front end, nothing wider than the body;
//   · kept fair in between (second differences of the cage), each column of the tube near its own station along the car,
//     and exactly symmetric.
// Writes nose.json (the cage and the hood's outline as a line: numbers, ours) and prints how close each kind of
// measurement comes. car.mjs (the sketch) takes it with useNose; compare.mjs scores it as --subject nose.
//   node nose.mjs [--iters n] [--levels n] [sketch folder]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { SKETCH0, galleryCamera } from './views.mjs'; import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(iters|levels|fair|panel|order|hood)$/))[0] || SKETCH0;
const ITERS = +opt('iters', 16), LEVELS = +opt('levels', 3);
const car = await import(pathToFileURL(path.join(SKETCH, 'car.mjs')).href), FIGS = await import(pathToFileURL(path.join(SKETCH, 'figures.mjs')).href);
const front = JSON.parse(fs.readFileSync(path.join(here, 'front.json'), 'utf8')).lines;
// the windscreen's base as measured (cowl.json › ws_base, 10 December: research/construction-2026-12-10/PLAN.md › Phase 2,
// the cowl first, Chief's choice D3; the default since Chief kept it, --no-ws to leave it out): crossed between the front
// and top pictures, it lay 14-25 mm above our surface either side of the centre (|z| 450-680), where the seam and the cowl
// were held to the first loft's section.
// Both halves folded onto the left (the cage's half), every third point.
const WS_BASE = !args.includes('--no-ws') && fs.existsSync(path.join(here, 'cowl.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'cowl.json'), 'utf8')).lines.ws_base.points.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1], Math.abs(p[2])]) : null;
// The seam with a corner (PLAN construction-2026-12-10 › What their top picture shows, 12 December): rows
// 0-17 on the loft's section at SEAM_X as before (row 17 the hood line, the crest, which carries on past the windscreen as
// the A-pillar's outer edge); row 18 at the windscreen's corner, the mean of the measured base's two ends (24 mm apart,
// the right's mirrored); rows 19-22 along the measured base to the centre plane. So the glass's edge is one line: the
// base, its corner, then the body's row 18 up the pillar. Rows 18-22 run from the face back to their own seam point, and
// nose.json says so (cornerSeam) for side.mjs. The default since Chief kept it (12 December); --no-ws-corner leaves it out.
const WS_CORNER = !!WS_BASE && !args.includes('--no-ws-corner');
const WS_CORNER_PT = WS_CORNER ? (() => { const B = JSON.parse(fs.readFileSync(path.join(here, 'cowl.json'), 'utf8')).lines.ws_base.points;
  const l = B.reduce((m, p) => (p[2] > m[2] ? p : m)), r = B.reduce((m, p) => (p[2] < m[2] ? p : m)); return [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] - r[2]) / 2]; })() : null;
const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a)), lerp = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- the figures the front end keeps ----
const SEAM_X = -1080;                                    // behind the front arch (it ends at −1,112): the loft from here back
const WS_X = FIGS.v('WS_BASE_X');                        // the windscreen's base on the centreline; the hood reaches it
const AX = car.AXLES[0], ARCH = { x: AX.x, y: AX.R, r: FIGS.v('ARCH_R') }, Y_WELL = AX.track / 2 - AX.tw / 2 - 25;
const zb = car.pchip(FIGS.BOTTOM);                       // the underside on the centreline (side view and published clearance)

// ---- 1. the envelope, as a smooth field: 1 inside, 0 outside, blurred over about a cell so its surface lies between cells ----
function envelopeField() {
  const J = JSON.parse(fs.readFileSync(path.join(SKETCH, 'shape/envelope.json'), 'utf8')), occ = fs.readFileSync(path.join(SKETCH, 'shape/envelope.bin'));
  const [nx, ny, nz] = J.n, V = J.cell, [X0, Y0, Z0] = J.origin, N = nx * ny * nz;
  let A = new Float32Array(N); for (let i = 0; i < N; i++) A[i] = occ[i] ? 1 : 0;
  const K = [1 / 16, 4 / 16, 6 / 16, 4 / 16, 1 / 16], strides = [ny * nz, nz, 1], dims = [nx, ny, nz];
  for (let ax = 0; ax < 3; ax++) { const B = new Float32Array(N), s = strides[ax], d = dims[ax];
    for (let i = 0; i < N; i++) { const c = Math.floor(i / s) % d; let acc = 0; for (let k = -2; k <= 2; k++) { const cc = c + k; if (cc >= 0 && cc < d) acc += K[k + 2] * A[i + k * s]; } B[i] = acc; } A = B; }
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 0 : A[(i * ny + j) * nz + k]);
  const f = (x, y, z) => { const gx = (x - X0) / V - 0.5, gy = (y - Y0) / V - 0.5, gz = (z - Z0) / V - 0.5, i = Math.floor(gx), j = Math.floor(gy), k = Math.floor(gz), a = gx - i, b = gy - j, c = gz - k;
    let s = 0; for (let di = 0; di < 2; di++) for (let dj = 0; dj < 2; dj++) for (let dk = 0; dk < 2; dk++) s += (di ? a : 1 - a) * (dj ? b : 1 - b) * (dk ? c : 1 - c) * at(i + di, j + dj, k + dk); return s; };
  // how far along n from p the surface lies (the 0.5 level): outward if p is inside, inward if outside; null if beyond reach
  f.offset = (p, n, reach = 120, step = 3) => {
    const g = (t) => f(p[0] + t * n[0], p[1] + t * n[1], p[2] + t * n[2]) - 0.5, g0 = g(0), dir = g0 > 0 ? 1 : -1;
    let tPrev = 0, gPrev = g0;
    for (let t = step; t <= reach; t += step) { const gt = g(dir * t); if ((gt > 0) !== (gPrev > 0)) { const tt = tPrev + (t - tPrev) * gPrev / (gPrev - gt); return dir * tt; } tPrev = t; gPrev = gt; }
    return null; };
  return f;
}

// ---- 2. the cage: a tube from the face back to the seam, round the half-section, and the face closing its front ----
// The tube: columns u = 0…NU from the face back to the seam; rows v = 0…22 round the half-section from the bottom on the
// centre plane: the underside (0–6), its turn into the side (6–8: the bumper's lower corner, over the wheel the well),
// the side (8–14), the fender's top (14–17) and the hood (17–22, to the centre plane). Its first column is the face's
// outline: the face is a grid, i = 0…8 across from the centre plane and j = 0…6 up, whose bottom row is the chin (the
// tube's rows 0–8), whose outer column the front corner (8–14) and whose top row the hood's leading edge and the fender's
// front (14–22). Row 8 is the side's lower edge, over the wheel the arch's lip; row 17 the hood's shut line.
const NU = 16, NV = 22, NI = 8, NJ = 6, V_LIP = 8, V_SIDE = 14, V_HOOD = 17, I_HOOD = NV - V_HOOD;   // the hood's leading edge: face columns 0…5
const pts = [], T = [], Fc = [];
const newPoint = (p) => (pts.push(p), pts.length - 1);
for (let i = 0; i <= NI; i++) { Fc.push([]); for (let j = 0; j <= NJ; j++) Fc[i].push(newPoint([0, 0, 0])); }
const faceOfV = (v) => (v <= V_LIP ? Fc[v][0] : v <= V_SIDE ? Fc[NI][v - V_LIP] : Fc[NV - v][NJ]);
for (let u = 0; u <= NU; u++) { T.push([]); for (let v = 0; v <= NV; v++) T[u].push(u === 0 ? faceOfV(v) : newPoint([0, 0, 0])); }
const faces = [], tags = [];
for (let u = 0; u < NU; u++) for (let v = 0; v < NV; v++) { faces.push([T[u][v], T[u + 1][v], T[u + 1][v + 1], T[u][v + 1]]); tags.push({ part: v < V_LIP ? 'underside' : v < V_HOOD ? 'fender' : 'hood', u, v }); }
for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { faces.push([Fc[i][j], Fc[i + 1][j], Fc[i + 1][j + 1], Fc[i][j + 1]]); tags.push({ part: 'face', i, j }); }
const creases = [], creaseRows = { outline: [], lip: [] };   // the hood's outline: leading edge then shut line, one crease
for (let i = 0; i < I_HOOD; i++) { creases.push([Fc[i][NJ], Fc[i + 1][NJ], Infinity]); creaseRows.outline.push(Fc[i][NJ]); }
for (let u = 0; u < NU; u++) { creases.push([T[u][V_HOOD], T[u + 1][V_HOOD], Infinity]); creaseRows.outline.push(T[u][V_HOOD]); }
creaseRows.outline.push(T[NU][V_HOOD]);
for (let i = 0; i < NI; i++) { creases.push([Fc[i][0], Fc[i + 1][0], Infinity]); creaseRows.lip.push(Fc[i][0]); }   // the chin, round the corner into the lip
for (let u = 0; u < NU; u++) { creases.push([T[u][V_LIP], T[u + 1][V_LIP], Infinity]); creaseRows.lip.push(T[u][V_LIP]); }
creaseRows.lip.push(T[NU][V_LIP]);
const plane = new Set([...T.map((r) => r[0]), ...T.map((r) => r[NV]), ...Fc[0]]);

// ---- 3. where the cage starts: the loft's sections for the tube, the measured hood front for the face's top ----
const mirrorZ = (p) => [p[0], p[1], Math.abs(p[2])];
const HL = front.hood_R.points.map((p) => mirrorZ(p.slice(0, 3))).sort((a, b) => a[0] - b[0]);   // the shut line, front to back (the right's, mirrored: PLAN › A6)
const HF = front.hood_front.points.map((p) => p.slice(0, 3)).filter((p) => p[2] >= 0).sort((a, b) => a[2] - b[2]);   // the leading edge, centre outward
const HFm = front.hood_front.points.map((p) => p.slice(0, 3)).filter((p) => p[2] < 0).map(mirrorZ).sort((a, b) => a[2] - b[2]);
const hlAt = (X) => { if (X <= HL[0][0]) return HL[0]; if (X >= HL[HL.length - 1][0]) { const a = HL[HL.length - 25], b = HL[HL.length - 1], t = (X - b[0]) / (b[0] - a[0]); return [X, b[1] + t * (b[1] - a[1]) * 0.3, b[2] + t * (b[2] - a[2])]; }
  for (let k = 1; k < HL.length; k++) if (HL[k][0] >= X) { const a = HL[k - 1], b = HL[k], t = (X - a[0]) / ((b[0] - a[0]) || 1); return [X, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } };
const hfAt = (z) => { for (let k = 1; k < HF.length; k++) if (HF[k][2] >= z) { const a = HF[k - 1], b = HF[k], t = (z - a[2]) / ((b[2] - a[2]) || 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), z]; } return HF[HF.length - 1]; };
/** A point of the loft's half-section at X, by a fractional index into its points (from the bottom on the centre plane). */
function loftAt(X, idx) { const P = car.section(X).P, k = clamp(Math.floor(idx), 0, P.length - 2), t = clamp(idx - k, 0, 1); return [X, lerp(P[k].z, P[k + 1].z, t), lerp(P[k].y, P[k + 1].y, t)]; }
/** The loft's section at X as the tube's rows see it: the fractional index for each row v. */
function rowIndex(X) {
  const P = car.section(X).P, SEG = car.SEGS, start = []; let n = 0; for (const s of SEG) { start.push(n); n += s; }
  const hz = hlAt(X)[2]; let ih = start[5]; for (let k = start[5]; k < P.length; k++) if (P[k].y <= hz) { ih = k; break; }   // where the hood's line meets the top
  const e0 = start[1] - 1, e2 = start[3] - 1, e4 = start[5] - 1, last = P.length - 1;
  return (v) => (v <= 6 ? (v / 6) * e0 : v <= 8 ? lerp(e0, e2, (v - 6) / 2) : v <= 14 ? lerp(e2, e4, (v - 8) / 6) : v <= 17 ? lerp(e4, ih, (v - 14) / 3) : lerp(ih, last, (v - 17) / 5));
}
// the face's outline, as first guessed (the fit moves it): its top from the measured leading edge, then out past the
// lamp to the upper corner; its outer column down the front corner; its bottom the chin on the side view's lip
const UP = [-2255, 650, 800], LOW = [-2300, 215, 790], CHIN = [-2448, 195, 0];
for (let i = 0; i <= I_HOOD; i++) pts[Fc[i][NJ]] = i === I_HOOD ? [-2330, 655, 440] : hfAt(390 * i / I_HOOD);
for (let i = I_HOOD + 1; i <= NI; i++) { const t = (i - I_HOOD) / (NI - I_HOOD); pts[Fc[i][NJ]] = [lerp(-2330, UP[0], t), lerp(655, UP[1], t), lerp(440, UP[2], t)]; }
for (let j = 0; j < NJ; j++) { const t = j / NJ; pts[Fc[NI][j]] = [lerp(LOW[0], UP[0], t) - 60 * Math.sin(Math.PI * t), lerp(LOW[1], UP[1], t), lerp(LOW[2], UP[2], t) + 40 * Math.sin(Math.PI * t)]; }
for (let i = 0; i < NI; i++) { const t = i / NI; pts[Fc[i][0]] = [lerp(CHIN[0], LOW[0], t * t), lerp(CHIN[1], LOW[1], t), lerp(CHIN[2], LOW[2], t)]; }
for (let j = 1; j < NJ; j++) pts[Fc[0][j]] = [-2462, lerp(CHIN[1], pts[Fc[0][NJ]][1], j / NJ), 0];
for (let i = 1; i < NI; i++) for (let j = 1; j < NJ; j++) {   // a Coons patch over the outline, bulged forward in the middle
  const s = i / NI, t = j / NJ, B = (a, b, c, d) => a * (1 - t) + b * t + c * (1 - s) + d * s;
  const L = pts[Fc[0][j]], R = pts[Fc[NI][j]], D = pts[Fc[i][0]], U = pts[Fc[i][NJ]], c00 = pts[Fc[0][0]], c10 = pts[Fc[NI][0]], c01 = pts[Fc[0][NJ]], c11 = pts[Fc[NI][NJ]];
  pts[Fc[i][j]] = [0, 1, 2].map((k) => B(D[k], U[k], L[k], R[k]) - ((1 - s) * (1 - t) * c00[k] + s * (1 - t) * c10[k] + (1 - s) * t * c01[k] + s * t * c11[k]));
}
// the seam (section 4) is laid first, so that with its corner rows 18-22 can run back to their own seam point
const SEAM = seamPolyline();
const cum = [0]; for (let k = 1; k < SEAM.line.length; k++) cum.push(cum[k - 1] + len(sub(SEAM.line[k], SEAM.line[k - 1])));
const seamAt = (v) => {   // the seam's point for a fractional row v: by length, between the anchors
  let a = 0; while (a < SEAM.anchors.length - 2 && SEAM.anchors[a + 1][0] < v) a++;
  const [v0, k0] = SEAM.anchors[a], [v1, k1] = SEAM.anchors[a + 1], s = lerp(cum[k0], cum[k1], clamp((v - v0) / (v1 - v0), 0, 1));
  let k = 1; while (k < cum.length - 1 && cum[k] < s) k++; const t = (s - cum[k - 1]) / ((cum[k] - cum[k - 1]) || 1); return [0, 1, 2].map((c) => lerp(SEAM.line[k - 1][c], SEAM.line[k][c], t)); };
// the tube: each row v from its face point back to the seam, through the loft's sections
for (let u = 1; u <= NU; u++) for (let v = 0; v <= NV; v++) {
  const f = pts[T[0][v]], Xs = WS_CORNER && v >= 18 ? seamAt(v)[0] : v >= 21 ? WS_X : SEAM_X, X = lerp(f[0], Xs, u / NU), p = loftAt(X, rowIndex(X)(v));
  const w = u === 1 ? 0.5 : 0; pts[T[u][v]] = [X, lerp(p[1], f[1], w), lerp(p[2], f[2], w)];
}
for (const k of plane) pts[k][2] = 0;

// ---- 4. the targets that don't move: the seam (the loft's section at the seam, and the windscreen's base forward of it) ----
function seamPolyline() {
  const P = car.section(SEAM_X).P, SEG = car.SEGS, start = []; let n = 0; for (const s of SEG) { start.push(n); n += s; }
  const at = (k) => [SEAM_X, P[k].z, P[k].y], line = [];
  if (WS_CORNER) {   // up the section to the hood line, then the windscreen's corner, then the base inward to the centre plane
    const hz = hlAt(SEAM_X)[2]; let ih = start[5]; for (let k = start[5]; k < start[9]; k++) if (P[k].y <= hz) { ih = k; break; }
    for (let k = 0; k <= ih; k++) line.push(at(k));
    const iC = line.length; line.push(WS_CORNER_PT.slice());
    for (const p of WS_BASE.filter((q) => q[2] < WS_CORNER_PT[2] - 1).sort((p, q) => q[2] - p[2])) line.push(p.slice());
    const c = WS_BASE.reduce((m, p) => (p[2] < m[2] ? p : m)); line.push([c[0], c[1], 0]);
    return { line, anchors: [[0, 0], [6, start[1] - 1], [8, start[3] - 1], [14, start[5] - 1], [17, ih], [18, iC], [22, line.length - 1]] };
  }
  for (let k = 0; k < start[9]; k++) line.push(at(k));           // from the bottom on the centre plane up to the glass's edge
  if (WS_BASE) {   // then the windscreen's base, forward, as measured (cowl.json; the first loft's with --no-ws), from beside the seam to the centre plane
    const fwd = WS_BASE.filter((p) => p[0] < SEAM_X - 5).sort((p, q) => q[2] - p[2]);
    for (const p of fwd) line.push([p[0], p[1], p[2]]);
    const c = WS_BASE.reduce((m, p) => (p[2] < m[2] ? p : m)); line.push([c[0], c[1], 0]);
  } else {
    for (let X = SEAM_X - 5; X > WS_X; X -= 5) { const Q = car.section(X).P, q = Q[start[9] - 1]; if (q.y < 0.5) break; line.push([X, q.z, q.y]); }   // then the windscreen's base, forward
    line.push([WS_X, car.section(WS_X).P[start[9]].z, 0]);
  }
  // anchors: rows 6, 8, 14 and 17 of the tube on this line
  const hz = hlAt(SEAM_X)[2]; let ih = start[5]; for (let k = start[5]; k < start[9]; k++) if (P[k].y <= hz) { ih = k; break; }
  return { line, anchors: [[0, 0], [6, start[1] - 1], [8, start[3] - 1], [14, start[5] - 1], [17, ih], [22, line.length - 1]] };
}
for (let v = 0; v <= NV; v++) pts[T[NU][v]] = seamAt(v);

// ---- 5. the surface as weights over the cage, and what each of its points belongs to ----
// Where side.json exists the surface is the joined one (5 December, the gallery's ledger #3, Chief's choice: one
// surface): this cage's points, then the body's beyond its first column (which is this cage's seam), held as they are;
// the two subdivide as one, and this fit moves only its own points. joined.mjs makes the same cage.
const SIDE_J = process.env.NO_JOIN ? null : (fs.existsSync(path.join(here, 'side.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'side.json'), 'utf8')) : null);
const nOwn = pts.length, sideAt = SIDE_J ? SIDE_J.points.map((_, k) => (k <= NV ? T[NU][k] : nOwn + k - (NV + 1))) : [];
const FIXED = SIDE_J ? SIDE_J.points.slice(NV + 1).map((p) => p.slice()) : [];
const jFaces = SIDE_J ? [...faces, ...SIDE_J.faces.map((f) => f.map((k) => sideAt[k]))] : faces;
const jCreases = SIDE_J ? [...creases, ...SIDE_J.creases.map(([a, b]) => [sideAt[a], sideAt[b], Infinity])] : creases;
const jCorners = SIDE_J ? (SIDE_J.corners || []).map((k) => sideAt[k]) : [];
const C = SD.cage({ points: [...pts, ...FIXED], faces: jFaces, creases: jCreases, corners: jCorners, mirror: 'z' }), L = SD.limit(C, LEVELS), D = SD.design(L);
const nLimit = L.rows.length, per = Math.pow(4, LEVELS - 1), vTag = new Array(nLimit).fill(null);
{ let off = 0; C.full.faces.forEach((f, fi) => { const g = fi % jFaces.length, tg = g < faces.length ? tags[g] : null, k = f.length * per; for (let q = off; q < off + k; q++) for (const vv of L.faces[q]) if (!vTag[vv] && tg) vTag[vv] = tg; off += k; }); }
// the limit vertices on a crease or the seam: those whose weights lie only on that row's cage points
const supportIn = (a, S) => { for (const i of D[a].idx) if (!S.has(i)) return false; return true; };
const rowSet = (row) => new Set(row), outlineSet = rowSet(creaseRows.outline), lipSet = rowSet(creaseRows.lip), seamSet = new Set(T[NU]);
const onOutline = [], onLip = [], onSeam = [];
for (let a = 0; a < nLimit; a++) { if (supportIn(a, outlineSet)) onOutline.push(a); else if (supportIn(a, lipSet)) onLip.push(a); if (supportIn(a, seamSet)) onSeam.push(a); }
// a seam vertex's row: its weights' mean row
const rowOfCage = new Map(); T[NU].forEach((k, v) => rowOfCage.set(k, v));
const seamRow = (a) => { let s = 0, w = 0; D[a].idx.forEach((i, n) => { s += D[a].w[n] * rowOfCage.get(i); w += D[a].w[n]; }); return s / w; };
// a lip vertex's place along the lip: the chin's points from the centre (−8) to the corner (0), then the tube's columns
const lipOfCage = new Map(); for (let i = 0; i <= NI; i++) lipOfCage.set(Fc[i][0], i - NI); for (let u = 0; u <= NU; u++) lipOfCage.set(T[u][V_LIP], u);
const lipParam = (a) => { let s = 0, w = 0; D[a].idx.forEach((i, n) => { s += D[a].w[n] * lipOfCage.get(i); w += D[a].w[n]; }); return s / w; };
const X0 = pts.map((p) => p[0]);   // where each cage point started along the car (the tube's columns are stations)

// ---- 6. the fit ----
const nP = pts.length, ux = (k) => 3 * k, uy = (k) => 3 * k + 1, uz = (k) => (plane.has(k) ? -1 : 3 * k + 2), NUNK = 3 * nP;
let P = pts.map((p) => p.slice());
const where = () => SD.positions(L, [...P, ...FIXED]);
function normals(X) {
  const N = new Float64Array(X.length);
  for (const f of L.faces) { const p = f.map((v) => [X[3 * v], X[3 * v + 1], X[3 * v + 2]]), n = cross(sub(p[2], p[0]), sub(p[3], p[1])); for (const v of f) { N[3 * v] += n[0]; N[3 * v + 1] += n[1]; N[3 * v + 2] += n[2]; } }
  for (let v = 0; v < X.length / 3; v++) { const l = Math.hypot(N[3 * v], N[3 * v + 1], N[3 * v + 2]) || 1; N[3 * v] /= l; N[3 * v + 1] /= l; N[3 * v + 2] /= l; }
  return N;
}
/** The nearest point of a polyline to p, with the line's direction there; `end` when it is one of the line's two ends. */
function nearestOn(line, p) {
  let best = null;
  for (let k = 0; k + 1 < line.length; k++) { const a = line[k], d = sub(line[k + 1], a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1), 0, 1), q = [a[0] + t * d[0], a[1] + t * d[1], a[2] + t * d[2]], e = len(sub(p, q));
    if (!best || e < best.e) best = { q, e, dir: unit(d), end: (k === 0 && t === 0) || (k === line.length - 2 && t === 1) }; }
  return best;
}
const field = envelopeField();
// where the envelope's surface is the tyre's, not the body's: on its tread or its outer face (the fender's lip, flared
// beyond the tyre, is the body's)
const TYRE = { x: AX.x, y: AX.R, r: AX.R, z0: AX.track / 2 - AX.tw / 2, z1: AX.track / 2 + AX.tw / 2 };
const onTyre = (q) => Math.hypot(q[0] - TYRE.x, q[1] - TYRE.y) < TYRE.r + 70 && Math.abs(q[2]) < TYRE.z1 + 35;   // with the hull's bridge round it
// the published figures bound it: the length's front end (the front overhang, SCALED) and the body narrower than the car
// with its mirrors folded; the fender's flare at the body's widest (W_BODY, SCALED)
const X_FRONT = car.XF, Z_MAX = FIGS.v('W_BODY') / 2 + 3;
// The top picture's outline along the fender's last stretch (ledger #3, stage 2): the carved hull, an upper bound by
// construction, stands ~20 mm outside it there; the outline (1.9 mm a pixel, the best-held camera) is the better reading.
// A surface point's pull out to the hull is weak wherever that hull point lies outside the outline, and over X −1,430 …
// the seam every point above 300 mm is held inside it (one-sided, projected through 06's solved camera).
const TOP = (() => { if (!globalThis.XI3D_MEASURE) (0, eval)(fs.readFileSync(path.join(here, '../../kit/measure.js'), 'utf8'));
  const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), c = galleryCamera(meas, '06'), cam = { ...c, R0: c.R, w: [0, 0, 0] };
  const W = 3840, H = 2160, m = execFileSync('magick', [path.join(SKETCH, 'masks-sharp', 'gallery-06.png'), '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 });
  const hi = new Int32Array(W).fill(-1); for (let x = 0; x < W; x++) for (let y = H - 1; y >= 0; y--) if (m[y * W + x] >= 128) { hi[x] = y; break; }
  const proj = (p) => globalThis.XI3D_MEASURE.project(cam, p);
  /** how far outside the outline a point (left half) projects, px (≤ 0 inside), and that per mm outward */
  const outside = (p) => { const q = proj(p), u = Math.round(q[0]); if (u < 0 || u >= W || hi[u] < 0) return null; return { px: q[1] - (hi[u] + 0.5), dv: proj([p[0], p[1], p[2] + 1])[1] - q[1] }; };
  return { outside }; })();
const TOP_X = [-1430, SEAM_X], inTop = (tg, p) => SIDE_J && tg.part !== 'hood' && p[1] > 300 && p[0] > TOP_X[0] && p[0] < TOP_X[1] + 30 && p[2] > 0;   // any part: by the arch's rear end the widest points are the lip's and the well's turn
const ORDER_GAP = 12;   // mm between the rows over the lip, the least (f5)
const LOW_SURE = 260;   // below this a mask is least sure (the splitter in its own shadow, the floor): the envelope isn't asked there
// the chin and the bumper's lower edge, to the arch: the envelope's half-width at 225 mm (sure enough at the sections, where
// many frames see it edge-on), at the side view's lip height on the centre line
// at the splitter's height the front picture's outline gives (its lowest row met at the chin's station: 172–175 across the
// face, 4 December), rising toward the arch
const CHIN_LINE = [[-2448, 182, 0], [-2446, 182, 120], [-2432, 183, 300], [-2400, 185, 470], [-2350, 188, 600], [-2300, 192, 665], [-2200, 200, 760], [-2100, 208, 850], [-2000, 216, 920], [-1955, 225, 945]];
// under the splitter the underside can be no lower than that outline allows (met at 2,354 its ray stands at 160); the side
// view's table (130 there) is its shadow; behind the face it comes down to the published clearance by the wheel
const underAt = (X) => Math.max(zb(X), lerp(165, zb(X), clamp((X + 2150) / 200, 0, 1)));
/** The chin's half-width at X, along the bumper's side (the chin line's points behind its corner). */
const chinHalfWidth = (X) => { const S = CHIN_LINE.filter((p) => p[0] >= -2300); if (X <= S[0][0]) return S[0][2]; for (let k = 1; k < S.length; k++) if (S[k][0] >= X) return lerp(S[k - 1][2], S[k][2], (X - S[k - 1][0]) / (S[k][0] - S[k - 1][0])); return S[S.length - 1][2]; };
/** The arch's outline in side view, from the bumper's lower edge up its front end, over the wheel on the arch's circle and
    down its rear end to the sill: the point at a fraction of its length. The lip's columns are spread along it by their
    place (lipParam), so they keep their order and never slide round it. */
const ARCH_FRONT = CHIN_LINE[CHIN_LINE.length - 1][1], ARCH_REAR = 190;
const LIP_Z = FIGS.v('W_BODY') / 2 - 12;   // the lip flares over the tyre (its face 979.5 out): the plan's widest, less a lip's roll
const ARCH_LEN = [ARCH.y - ARCH_FRONT, Math.PI * ARCH.r, ARCH.y - ARCH_REAR];
function archAt(f) {
  let s = f * (ARCH_LEN[0] + ARCH_LEN[1] + ARCH_LEN[2]);
  if (s <= ARCH_LEN[0]) return [ARCH.x - ARCH.r, ARCH_FRONT + s]; s -= ARCH_LEN[0];
  if (s <= ARCH_LEN[1]) { const th = Math.PI - s / ARCH.r; return [ARCH.x + ARCH.r * Math.cos(th), ARCH.y + ARCH.r * Math.sin(th)]; } s -= ARCH_LEN[1];
  return [ARCH.x + ARCH.r, ARCH.y - s];
}
// the lip's columns over the arch: where the tube's lip row started at the arch's two ends
const uAt = (X) => NU * (X - X0[T[0][V_LIP]]) / (SEAM_X - X0[T[0][V_LIP]]);
const S_ARCH = [uAt(ARCH.x - ARCH.r), uAt(ARCH.x + ARCH.r)];
function solve(weights) {
  const X = where(), Nm = normals(X), A = new Float64Array(NUNK * NUNK), b = new Float64Array(NUNK), stats = {};
  const stat = (k, r) => { (stats[k] ||= []).push(r); };
  // a row: Σ over the surface vertex a's weights of (cx·x + cy·y + cz·z) = rhs
  const addVertexRow = (a, c, rhs, w) => { const d = D[a], cols = [], vals = [];
    d.idx.forEach((i, n) => { if (i >= nOwn) { const q = FIXED[i - nOwn]; rhs -= c[0] * d.w[n] * q[0] + c[1] * d.w[n] * q[1] + c[2] * d.wz[n] * q[2]; return; }   // the body's points: held
      if (c[0]) { cols.push(ux(i)); vals.push(c[0] * d.w[n]); } if (c[1]) { cols.push(uy(i)); vals.push(c[1] * d.w[n]); } if (c[2] && uz(i) >= 0) { cols.push(uz(i)); vals.push(c[2] * d.wz[n]); } });
    if (cols.length) addRow(cols, vals, rhs, w); };
  const addRow = (cols, vals, rhs, w) => { const w2 = w * w; for (let p = 0; p < cols.length; p++) { const cp = cols[p], vp = vals[p] * w2; b[cp] += vp * rhs; for (let q = 0; q < cols.length; q++) A[cp * NUNK + cols[q]] += vp * vals[q]; } };
  const pos = (a) => [X[3 * a], X[3 * a + 1], X[3 * a + 2]], nrm = (a) => [Nm[3 * a], Nm[3 * a + 1], Nm[3 * a + 2]];
  // (a) the envelope, along each vertex's normal
  for (let a = 0; a < nLimit; a++) {
    const tg = vTag[a], p = pos(a); if (!tg || p[2] < -0.5 || tg.part === 'underside' || p[1] < LOW_SURE) continue;
    const n = nrm(a), t = field.offset(p, n); if (t === null) continue;
    if (onTyre([p[0] + t * n[0], p[1] + t * n[1], p[2] + t * n[2]])) continue;   // the envelope's surface there is the tyre's
    const loose = tg.part === 'hood' ? tg.v < NV - 1 : tg.part === 'fender' && (tg.v >= V_HOOD - 1 || (SIDE2 && tg.u >= NU - 3 && tg.v > V_LIP && tg.v < V_SIDE));   // over the hood and by its shut line the envelope stands above the car; and by the seam (5 December), where the top picture's outline is 20 mm inside it and the body's line holds the side (f3)
    let hullOut = false; if (t > 0 && inTop(tg, p)) { const o = TOP.outside([p[0] + t * n[0], p[1] + t * n[1], p[2] + t * n[2]]); hullOut = !!o && o.px > 0; }
    const w = t < 0 ? weights.env : (loose || hullOut) ? weights.env * weights.loose : weights.env;
    stat(loose ? 'envelope, hood and fender top' : 'envelope, sides and face', t);
    addVertexRow(a, n, dot(n, p) + t, w);
  }
  // (b) the hood's outline: leading edge and shut line, wherever they were measured (not past either end)
  for (const a of onOutline) {
    const p = pos(a), cand = [nearestOn(HF, p), nearestOn(HFm, p), nearestOn(HL, p)].filter((c) => !c.end).sort((c1, c2) => c1.e - c2.e)[0];
    if (!cand || cand.e > 80) continue; stat('hood outline', cand.e);
    const e1 = unit(cross(cand.dir, Math.abs(cand.dir[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(cand.dir, e1);
    for (const e of [e1, e2]) addVertexRow(a, e, dot(e, cand.q), weights.line);
  }
  // the windscreen's base as measured (cowl.json; --no-ws leaves it out): the surface through each of its points, along the nearest limit vertex's
  // normal (within 40 mm: a point nearer the other cage is that cage's to hold)
  if (WS_BASE) for (const q of WS_BASE) { let a = -1, bd = 1600; for (let i = 0; i < nLimit; i++) { if (!vTag[i]) continue; const d = (X[3 * i] - q[0]) ** 2 + (X[3 * i + 1] - q[1]) ** 2 + (X[3 * i + 2] - q[2]) ** 2; if (d < bd) { bd = d; a = i; } }
    if (a < 0) continue; const n = nrm(a); stat('the windscreen\'s base, measured', dot(n, sub(q, pos(a)))); addVertexRow(a, n, dot(n, q), weights.line); }
  // (c) the seam: each of its vertices to its place on the loft's section, by length between the anchors
  for (const a of onSeam) { const q = seamAt(seamRow(a)), p = pos(a); if (p[2] < -0.5) continue; stat('seam', len(sub(p, q))); for (const e of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) addVertexRow(a, e, dot(e, q), weights.seam); }
  // (d) the chin, round the corner and back along the bumper's lower edge; then the arch's lip, on the arch's outline
  for (const a of onLip) {
    const p = pos(a); if (p[2] < -0.5) continue;
    const sp = lipParam(a);
    if (sp > S_ARCH[1]) continue;   // the sill, behind the arch, to the seam: the seam and fairness hold it
    if (sp >= S_ARCH[0]) { const q = archAt((sp - S_ARCH[0]) / (S_ARCH[1] - S_ARCH[0])); stat('arch lip', Math.hypot(p[0] - q[0], p[1] - q[1])); addVertexRow(a, [1, 0, 0], q[0], weights.arch); addVertexRow(a, [0, 1, 0], q[1], weights.arch);
      addVertexRow(a, [0, 0, 1], LIP_Z, weights.arch / 2); stat('arch lip, out', p[2] - LIP_Z); continue; }
    const ch = nearestOn(CHIN_LINE, p);
    if (ch.e < 150 && !(ch.end && p[0] > CHIN_LINE[CHIN_LINE.length - 1][0])) { stat('chin', ch.e); const e1 = unit(cross(ch.dir, [0, 1, 0])), e2 = cross(ch.dir, e1); for (const e of [e1, e2]) addVertexRow(a, e, dot(e, ch.q), weights.chin); }
  }
  // (d2) the bounds: nothing ahead of the car's front end or wider than its body (held only where a point would pass them)
  for (let a = 0; a < nLimit; a++) { const p = pos(a); if (p[2] < -0.5) continue;
    if (p[0] < X_FRONT) { stat('past the front', X_FRONT - p[0]); addVertexRow(a, [1, 0, 0], X_FRONT, weights.bound); }
    if (p[2] > Z_MAX) { stat('past the body\'s width', p[2] - Z_MAX); addVertexRow(a, [0, 0, 1], Z_MAX, weights.bound); } }
  // (d3) the published length: the face's middle at the car's front end, on the centre plane at the bumper's height (where
  //      the envelope's front end is: Y 430–480), as side.mjs holds the rear end (4 December, when the overhang became 957)
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || tg.part !== 'face' || Math.abs(p[2]) > 0.5 || p[1] < 430 || p[1] > 480) continue;
    stat('the front end (published length)', p[0] - X_FRONT); addVertexRow(a, [1, 0, 0], X_FRONT, weights.published); }
  // (e) the underside: at the side view's height, from the lip back
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || tg.part !== 'underside' || tg.v >= 6 || p[2] < -0.5) continue; const y = underAt(p[0]); stat('underside', p[1] - y); addVertexRow(a, [0, 1, 0], y, weights.under); }
  // (e2) the well: over the wheel the underside's edge (row 6) stays at the well's inner face and row 7 is the top of the
  // well's wall, so the turn from the underside to the arch's lip (rows 6–8) is the well, inside the wheel's arch; ahead
  // of the arch, the underside's edge keeps 80 mm inside the chin
  for (let u = 1; u <= NU; u++) { const k6 = T[u][6], k7 = T[u][7], X = X0[k6], dx = X - ARCH.x;
    if (Math.abs(dx) < ARCH.r) { const yA = ARCH.y + Math.sqrt(ARCH.r * ARCH.r - dx * dx); addRow([uz(k6)], [1], Y_WELL, weights.well); addRow([uz(k7)], [1], Y_WELL, weights.well); addRow([uy(k7)], [1], yA - 30, weights.well); stat('well', P[k6][2] - Y_WELL); }
    else if (X < ARCH.x && X > -2250) { const zc = chinHalfWidth(X) - 80; addRow([uz(k6)], [1], zc, weights.well); stat('well', P[k6][2] - zc); } }
  // (f) fair: second differences of the cage, along its rows and columns, never across a crease
  const triples = [];
  for (let u = 1; u < NU; u++) for (let v = 0; v <= NV; v++) triples.push([T[u - 1][v], T[u][v], T[u + 1][v], false, v > V_HOOD ? 'hood' : v > V_LIP]);   // along the car; a panel above the lip, the hood above its shut line
  for (let u = 1; u <= NU; u++) for (let v = 1; v < NV; v++) if (v !== V_LIP && v !== V_HOOD) triples.push([T[u][v - 1], T[u][v], T[u][v + 1], false, v > V_HOOD ? 'hood' : v > V_LIP + 1]);   // round the section; a panel where no triple reaches the lip
  for (let u = 1; u <= NU; u++) { triples.push([T[u][1], T[u][0], T[u][1], true]); triples.push([T[u][NV - 1], T[u][NV], T[u][NV - 1], true]); }
  for (let i = 1; i < NI; i++) for (let j = 0; j <= NJ; j++) triples.push([Fc[i - 1][j], Fc[i][j], Fc[i + 1][j], false, j > 0]);
  for (let j = 1; j < NJ; j++) triples.push([Fc[1][j], Fc[0][j], Fc[1][j], true]);
  for (let i = 0; i <= NI; i++) for (let j = 1; j < NJ; j++) triples.push([Fc[i][j - 1], Fc[i][j], Fc[i][j + 1], false, j > 1]);
  for (let j = 1; j < NJ; j++) triples.push([Fc[NI - 1][j], Fc[NI][j], T[1][V_LIP + j]]);       // across the front corner, into the side
  for (let i = I_HOOD + 1; i < NI; i++) triples.push([Fc[i][NJ - 1], Fc[i][NJ], T[1][NV - i]]);  // over the fender's front
  // the panels the eye reads (5 December, the gallery's audit: the zebra render's islands over the fender, the hood and the
  // face): the fender and hood above the lip, and the face above its lower edge, held weights.panel times as fair (1 is as
  // before); no triple that reaches the lip's crease or the chin's row is
  for (const [a, m, c, mirrored, panel] of triples) for (let k = 0; k < 3; k++) {
    if (k === 2 && mirrored) continue;   // across the centre plane z is mirrored: x and y only
    const idx = k === 0 ? ux : k === 1 ? uy : uz, cols = [], vals = [];
    const put = (pt, c) => { const col = idx(pt); if (col >= 0) { cols.push(col); vals.push(c); } };
    if (mirrored) { put(a, 2); put(m, -2); } else { put(a, 1); put(m, -2); put(c, 1); }
    addRow(cols, vals, 0, weights.fair * (panel === 'hood' ? weights.panel * weights.hood : panel ? weights.panel : 1));
  }
  // (f2) the tube's columns are stations along the car: each keeps near its own (a weak hold, so the surface turns where the
  // measurements ask but no column slides along the car over another), and none passes the seam into the loft
  for (let u = 1; u < NU; u++) for (let v = 0; v <= NV; v++) { const k = T[u][v], seamHere = v >= 21 ? WS_X : SEAM_X;
    addRow([ux(k)], [1], X0[k], weights.station); if (P[k][0] > seamHere - 15) addRow([ux(k)], [1], seamHere - 15, 20); }
  // (f3) across the seam (5 December, the gallery's ledger #3): the front end leaves the seam along the body's own line.
  // Fitted before the body existed, its last column but one slid to 15 mm from the seam and out to the width the
  // pictures ask ahead of it, folding the surface 30–40 mm in the last 20 mm (the top picture narrows smoothly there:
  // 983 at −1,200, 973 at −1,100, 966 at −1,000). Over the side's rows (above the lip to the fender's top, where the
  // body's second column lies well behind the seam), that point is held in line with the seam's point and the body's second column (side.json), its
  // spacing free: the tangent carried across. The seam's point is taken as it stands, so side.json, built on it, holds.
  if (SIDE2 && !SIDE_J) for (let v = V_LIP + 1; v < V_SIDE; v++) { const a = T[NU - 1][v], m = P[T[NU][v]], c = SIDE2[v]; if (c[0] - m[0] < 60) continue; const s = Math.max(0.05, (m[0] - P[a][0]) / (c[0] - m[0]));
    for (const [k, idx] of [[1, uy], [2, uz]]) if (idx(a) >= 0) addRow([idx(a)], [1], m[k] + s * (m[k] - c[k]), weights.across); }
  // (f4) the top picture's outline over the fender's last stretch: a point outside it is held back to it
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || !inTop(tg, p)) continue;
    const o = TOP.outside(p); if (!o) continue; stat('top outline (outside it, px)', Math.max(0, o.px)); if (o.px <= 0 || o.dv <= 0.01) continue;
    addVertexRow(a, [0, 0, 1], p[2] - o.px / o.dv, weights.top); }
  // and the seam's points themselves where side.json was built on them: the body's first column, held hard, so the two
  // still meet edge to edge
  // the seam's column to the body's first (side.json), so the two meet; its rows along the windscreen's base
  // (17 up) only lightly, so the measured base (the seam's target, (c)) can move them and the body follows
  // with the cornered seam its rows 17-22 (the crest's end, then the corner and the base) are held to the cornered line
  // itself (seamAt), as firmly as the rows below are
  // held to the body's first column (in the joined fit almost no limit point is the seam's alone, so (c) can't); otherwise
  // to where the body last put them, loosely
  if (SIDE1) for (let v = 0; v <= NV; v++) { const k = T[NU][v], own = WS_CORNER && v >= 17, q = own ? seamAt(v) : SIDE1[v], w = own ? 40 : WS_BASE && v >= 17 ? 2 : 40; for (const [c, idx] of [[0, ux], [1, uy], [2, uz]]) if (idx(k) >= 0) addRow([idx(k)], [1], q[c], w); }
  // (f5) the rows over the arch in order, going up (6 December, the gallery's audit): over the arch's top the lip's row (8)
  // stands on the arch's outline (Y ~790 at X -1,530) and row 9, held out to the hull, lay below it (Y ~738, Z ~1,000), so
  // the surface rose to the lip and doubled back down and out: a fold whose inward-facing side the side picture's camera
  // saw as a black notch over the tyre. Each of the rows above the lip is held at least ORDER_GAP above the one below it
  // (one-sided: held where they cross)
  for (let u = 1; u <= NU; u++) for (let v = V_LIP + 1; v <= V_LIP + 3; v++) { const a = T[u][v - 1], b = T[u][v], dy = P[b][1] - P[a][1];
    stat('the rows over the lip, in order (held where they cross)', Math.max(0, ORDER_GAP - dy)); if (dy >= ORDER_GAP) continue;
    addRow([uy(b), uy(a)], [1, -1], ORDER_GAP, weights.order); }
  // (g) a little damping toward where the cage is, so a point no measurement reaches stays put
  for (let k = 0; k < nP; k++) for (const [col, val] of [[ux(k), P[k][0]], [uy(k), P[k][1]], [uz(k), P[k][2]]]) if (col >= 0) addRow([col], [1], val, weights.damp);
  // solve (Cholesky on the normal equations)
  const n = NUNK; for (let i = 0; i < n; i++) if (A[i * n + i] === 0) { A[i * n + i] = 1; b[i] = 0; }
  for (let j = 0; j < n; j++) { let s = A[j * n + j]; for (let k = 0; k < j; k++) s -= A[j * n + k] * A[j * n + k]; if (s <= 0) throw new Error('the normal equations are not positive definite at ' + j); const d = Math.sqrt(s); A[j * n + j] = d;
    for (let i = j + 1; i < n; i++) { let t = A[i * n + j]; for (let k = 0; k < j; k++) t -= A[i * n + k] * A[j * n + k]; A[i * n + j] = t / d; } }
  const y = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= A[i * n + k] * y[k]; y[i] = s / A[i * n + i]; }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * x[k]; x[i] = s / A[i * n + i]; }
  P = P.map((p, k) => [x[ux(k)], x[uy(k)], uz(k) >= 0 ? x[uz(k)] : 0]);
  return stats;
}
const WEIGHTS = { env: 1, loose: 0.08, published: 12, line: 4, seam: 6, arch: 2, chin: 2, under: 1, well: 3, fair: +opt('fair', 0.6), panel: +opt('panel', 1), station: 0.15, bound: 6, damp: 0.02, across: 6, top: 3, order: +opt('order', 6), hood: +opt('hood', 6) };
// the body behind the seam, when it exists: its second column, row by row (side.mjs numbers its first column 0–22, then 23–45)
const SIDE_PTS = process.env.NO_ACROSS ? null : fs.existsSync(path.join(here, 'side.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'side.json'), 'utf8')).points : null;
const SIDE1 = SIDE_PTS && SIDE_PTS.slice(0, NV + 1), SIDE2 = SIDE_PTS && SIDE_PTS.slice(NV + 1, 2 * (NV + 1));
const summary = (s) => Object.entries(s).map(([k, r]) => { const a = r.map(Math.abs).sort((p, q) => p - q), rms = Math.sqrt(r.reduce((x, y) => x + y * y, 0) / r.length); return `${k} ${a.length}: ${a[a.length >> 1].toFixed(1)} median, ${rms.toFixed(1)} RMS, ${a[Math.floor(a.length * 0.95)].toFixed(1)} at the 95th`; }).join('\n    ');
say(`The front end's cage: ${nP} points (the car's left half), ${faces.length} faces, ${creases.length} crease edges; ${nLimit} surface points at level ${LEVELS} (both halves); ${onOutline.length} on the hood's outline, ${onLip.length} on the chin and lip, ${onSeam.length} on the seam.`);
const t0 = Date.now(); let last;
for (let it = 0; it < ITERS; it++) { last = solve(WEIGHTS); if (it === 0 || it === ITERS - 1 || it % 4 === 3) say(`  pass ${it + 1} (${((Date.now() - t0) / 1000).toFixed(0)} s), before it:\n    ${summary(last)}`); }
{ last = solve(WEIGHTS); say(`After ${ITERS + 1} passes:\n    ${summary(last)}`); }

// ---- 7. the record ----
// the hood's outline as a line on the surface (for a seam laid along it): its crease's surface points in order along it
const outlineOfCage = new Map(); creaseRows.outline.forEach((k, n) => outlineOfCage.set(k, n));
const hoodSeam = (() => { const X = SD.positions(L, [...P, ...FIXED]), pts = onOutline.filter((a) => X[3 * a + 2] >= -0.5).map((a) => { let s = 0, w = 0; D[a].idx.forEach((i, n) => { s += D[a].w[n] * outlineOfCage.get(i); w += D[a].w[n]; }); return [s / w, X[3 * a], X[3 * a + 1], X[3 * a + 2]]; });
  return pts.sort((a, b) => a[0] - b[0]).map((p) => p.slice(1).map((x) => +x.toFixed(1))); })();
const out = { about: 'nose.mjs: the Polestar 5\'s front end (hood, fenders, face, underside) as a cage of four-sided faces for the car\'s left half, mirrored in z = 0, evaluated by kit/subd.js. mm, the car\'s frame (X forward to −, Y up, Z left). Fitted to front.json\'s hood lines, the carved envelope (where it can be the surface), the loft\'s section at the seam, the arch and the underside.', levels: LEVELS, seamX: SEAM_X, windscreenBaseX: WS_X, ...(WS_CORNER ? { cornerSeam: true } : {}),
  points: P.map((p) => p.map((x) => +x.toFixed(2))), faces, creases: creases.map(([a, b]) => [a, b]), parts: tags.map((t) => t.part), plane: [...plane].sort((a, b) => a - b),
  rows: { NU, NV, NI, NJ, lip: V_LIP, hood: V_HOOD }, seams: { hood: hoodSeam }, fit: Object.fromEntries(Object.entries(last).map(([k, r]) => { const a = r.map(Math.abs).sort((p, q) => p - q); return [k, { n: a.length, median: +a[a.length >> 1].toFixed(1), rms: +Math.sqrt(r.reduce((x, y) => x + y * y, 0) / r.length).toFixed(1) }]; })) };
{ const folded = P.filter((q) => q[2] < -0.01).length; if (folded) throw new Error(`the fit folded the cage: ${folded} of its points crossed the centre plane (a weight too strong for it); nothing written`); }
fs.writeFileSync(path.join(here, 'nose.json'), JSON.stringify(out));
say(`Wrote nose.json (${(fs.statSync(path.join(here, 'nose.json')).size / 1024).toFixed(0)} KB).`);
