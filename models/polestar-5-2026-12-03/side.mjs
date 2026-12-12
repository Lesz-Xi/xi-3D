// The Polestar 5's body behind the front end, as one piece (research/precision-2026-12-03/PLAN.md › C2–C3; Chief's
// order, 4 December: lines first, then the mirrors, the face's lines, the side as one piece). One cage of four-sided
// faces for the car's left half (kit/subd.js), mirrored, from the front end's seam to the tail: the underside, the sill,
// the cladding, the doors and rear quarter to the belt, the side glass to the rail, the windscreen, roof and deck to the
// centre line, and the tail closing it. Fitted by linear least squares, again and again as the surface moves, as
// nose.mjs fits the front end:
//   · the seam: its first column is the front end's last (nose.json), the same points held exactly, so the two meet
//     edge to edge; where the front end's creases end on it (its lip, its hood line) the point is held as a corner, as
//     the front end holds it, so both edges are the same curve;
//   · the outline in the 360°'s 200 frames, as the carved envelope holds it (G2), where the envelope can be the surface
//     (the sides, the roof, the tail); at the belt, where the glass leans in above the shoulder and no outline sees the
//     hollow, it only keeps the surface from standing outside it;
//   · the top picture's outline (A5's camera, its mask) where the side faces straight out: from above that point is the
//     body's widest, which the 360°'s level cameras can't see at the doors' waist (they look past it to the haunch);
//   · the black blade's top edge along the lower doors (doors.json), the cladding's top row creased over its span;
//   · the belt (the side glass's lower edge) on the line curves.mjs crossed between the side and top pictures;
//   · the rear arch's lip on the arch figure's circle, each column at its own place round it (its flare, as wide as
//     the top picture's outline makes it); the well inside it; the sill's lower edge at the published sill height ahead of it;
//   · the tail's lower edge: the rear bumper's in the side picture, the diffuser's lip in the rear picture (seeds-tail.json);
//   · the underside at the side view's clearance;
//   · held to the published length (the rear end at the bumper's height) and height (the roof's peak);
//   · bounded by the published figures: nothing behind the car's rear end, wider than the car with its mirrors folded,
//     or higher than its roof;
//   · kept fair (second differences of the cage), each column near its own station along the car, and symmetric.
// Writes side.json (the cage: numbers, ours). car.mjs (the sketch) takes it with useSide; compare.mjs scores it as
// --subject side; the Blender sketch builds it.
//   node side.mjs [--iters n] [--levels n] [sketch folder]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { SKETCH0, GW, GH, grey, ensureMasks, galleryCamera } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(iters|levels|top-scale|fair|panel|crown)$/))[0] || SKETCH0;
const ITERS = +opt('iters', 30), LEVELS = +opt('levels', 3);
const car = await import(pathToFileURL(path.join(SKETCH, 'car.mjs')).href), FIGS = await import(pathToFileURL(path.join(SKETCH, 'figures.mjs')).href);
const nose = JSON.parse(fs.readFileSync(path.join(here, 'nose.json'), 'utf8'));
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const beltLine = JSON.parse(fs.readFileSync(path.join(here, 'curves.json'), 'utf8')).belt.map((p) => [p.X, p.Y, p.Z]).sort((a, b) => a[0] - b[0]);
const clamp = (a, lo, hi) => Math.min(hi, Math.max(lo, a)), lerp = (a, b, t) => a + (b - a) * t;
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// ---- the figures ----
const SEAM_X = nose.seamX, WS_X = nose.windscreenBaseX, XR = car.XR, AX = car.AXLES[1];
const ARCH = { x: AX.x, y: AX.R, r: FIGS.v('ARCH_R') }, Y_WELL = AX.track / 2 - AX.tw / 2 - 25;
const zb = car.pchip(FIGS.BOTTOM), SILL = FIGS.v('SILL'), HEIGHT = FIGS.v('HEIGHT'), Z_MAX = FIGS.v('W_FOLDED') / 2;   // the published width with the mirrors folded: nothing of the body wider
const GLASS_END = FIGS.v('GLASS_END_X'), ROOF_PEAK_X = FIGS.v('ROOF_PEAK_X');
const LOW_SURE = 260;   // below this a mask is least sure (the sill in its own shadow, the floor): the envelope isn't asked

// ---- 1. the envelope, as a smooth field (as nose.mjs) ----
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
  f.offset = (p, n, reach = 120, step = 3) => {
    const g = (t) => f(p[0] + t * n[0], p[1] + t * n[1], p[2] + t * n[2]) - 0.5, g0 = g(0), dir = g0 > 0 ? 1 : -1;
    let tPrev = 0, gPrev = g0;
    for (let t = step; t <= reach; t += step) { const gt = g(dir * t); if ((gt > 0) !== (gPrev > 0)) { const tt = tPrev + (t - tPrev) * gPrev / (gPrev - gt); return dir * tt; } tPrev = t; gPrev = gt; }
    return null; };
  return f;
}

// ---- 2. the cage: a tube from the seam back to the tail, round the half-section, and the tail closing its back ----
// Rows v = 0…22 round the half-section from the bottom on the centre plane, as the front end's seam has them: the
// underside (0–6), its turn into the side (6–8: over the rear wheel the well), the sill's lower edge and the arch's lip
// (row 8, a crease, the front end's lip carried on), the cladding (8–9), the side to the belt (9–14), the side glass to
// the rail (14–17), the roof to the centre line (17–22). Columns u = 0…NU from the seam to the tail. The tail is a grid,
// i = 0…8 across from the centre plane and j = 0…6 up, whose bottom row is the tail's lower edge (the tube's rows 0–8,
// the lip's crease carried round), whose outer column its corner (8–14) and whose top row the deck's trailing edge
// (14–22, a crease).
const NV = 22, NI = 8, NJ = 6, V_LIP = 8, V_CLAD = 9, V_BELT = 14, V_RAIL = 17;
// ---- the rear arch's opening, laid out (4 December: a tube of stations along X could not follow an arch whose legs are
//      vertical; the lip's columns bunched at the legs and the rows above it sagged over the tyre). The arch's outline in
//      side view by arc length from its front leg's foot: up the front leg, over the wheel on its circle, down the rear
//      leg; each point with the normal into the body (forward at the front leg, out over the circle, back at the rear) ----
const ARCH_FRONT = SILL + 15, ARCH_REAR = 230, LIP_Z = FIGS.v('W_BODY') / 2 - 12;   // the lip's flare: the body's widest less a lip's roll
const ARCH_LEN = [ARCH.y - ARCH_FRONT, Math.PI * ARCH.r, ARCH.y - ARCH_REAR], S_TOT = ARCH_LEN[0] + ARCH_LEN[1] + ARCH_LEN[2];
function outline(s) {
  if (s <= ARCH_LEN[0]) return { P: [ARCH.x - ARCH.r, ARCH_FRONT + s], N: [-1, 0] };
  s -= ARCH_LEN[0];
  if (s <= ARCH_LEN[1]) { const th = Math.PI - s / ARCH.r, c = Math.cos(th), si = Math.sin(th); return { P: [ARCH.x + ARCH.r * c, ARCH.y + ARCH.r * si], N: [c, si] }; }
  s -= ARCH_LEN[1];
  return { P: [ARCH.x + ARCH.r, ARCH.y - Math.min(s, ARCH_LEN[2])], N: [1, 0] };
}
// The columns: stations along the car ahead of the arch; N_ARCH columns spread evenly along the arch's outline, whose lip
// lies on it and whose rows 9–12 are loops offset from it into the body (ARCH_OFF, EST; laid out in section 3), each keeping a station of its
// own for its rows from 13 up (so its upper rows stay apart; a column leans between the two); stations again behind.
const X_TAIL = XR - 60, N_ARCH = 15, ARCH_OFF = [25, 60, 105, 160];
const X_A0 = ARCH.x - ARCH.r - 120, X_B0 = ARCH.x + ARCH.r + 120;
const N_AHEAD = Math.round((X_A0 - SEAM_X) / 122), N_BEHIND = Math.max(2, Math.round((X_TAIL - X_B0) / 110));
const NU = N_AHEAD + N_ARCH + N_BEHIND + 1, U_A = [N_AHEAD + 1, N_AHEAD + N_ARCH];
const COL = [{ X: SEAM_X, arch: null }];
for (let u = 1; u <= N_AHEAD; u++) COL.push({ X: lerp(SEAM_X, X_A0, u / N_AHEAD), arch: null });
for (let k = 0; k < N_ARCH; k++) { const sk = S_TOT * k / (N_ARCH - 1), o = outline(sk);
  const N = k === 0 ? unit([-1, 1, 0]).slice(0, 2) : k === N_ARCH - 1 ? unit([1, 1, 0]).slice(0, 2) : o.N;   // the legs' feet: a concave corner, the bisector
  COL.push({ X: lerp(X_A0, X_B0, (k + 1) / (N_ARCH + 1)), arch: { s: sk, L: o.P, N } }); }
for (let k = 0; k < N_BEHIND; k++) COL.push({ X: lerp(X_B0, X_TAIL, k / N_BEHIND), arch: null });
COL.push({ X: X_TAIL, arch: null });
if (COL.length !== NU + 1) throw new Error(`side.mjs: ${COL.length} columns laid out for NU ${NU}`);
/** The arch's arc length at a fractional column index over the arch (the lip's place along it). */
const sAt = (u) => { const i = clamp(Math.floor(u), U_A[0], U_A[1] - 1), t = clamp(u - i, 0, 1); return lerp(COL[i].arch.s, COL[i + 1].arch.s, t); };
const noseSeam = Array.from({ length: NV + 1 }, (_, v) => nose.points[(NI + 1) * (NJ + 1) + (nose.rows.NU - 1) * (NV + 1) + v]);
if (nose.rows.NV !== NV || nose.rows.lip !== V_LIP) throw new Error('side.mjs expects the front end\'s seam as nose.mjs makes it: 23 rows, the lip at row 8');
const pts = [], T = [], Tc = [], fixed = new Set();
const newPoint = (p) => (pts.push(p), pts.length - 1);
for (let u = 0; u < NU; u++) { T.push([]); for (let v = 0; v <= NV; v++) { const k = newPoint(u === 0 ? noseSeam[v].slice() : [0, 0, 0]); T[u].push(k); if (u === 0) fixed.add(k); } }
for (let i = 0; i <= NI; i++) { Tc.push([]); for (let j = 0; j <= NJ; j++) Tc[i].push(newPoint([0, 0, 0])); }
const tailOfV = (v) => (v <= V_LIP ? Tc[v][0] : v <= V_BELT ? Tc[NI][v - V_LIP] : Tc[NV - v][NJ]);
T.push(Array.from({ length: NV + 1 }, (_, v) => tailOfV(v)));   // the last column is the tail's outline
const faces = [], tags = [];
const DLO = FIGS.DLO;          // the side glass along the car (figures.mjs)
// the roof's glass from row 18 (5 December, the gallery's ledger #1b): the top picture's glass runs out to a rail 50–90
// mm wide; row 18's line on the surface lies within 0–45 mm of that edge (|Z| 580 against 595 at X 16, 538 against 539
// at 1,123), where row 19, the glass's edge until then, left a painted band ~190 mm wide. Only the label moves. (Row 18
// started 150 mm behind the windscreen's base until 6 December: see A_FOOT.)
const V_ROOF_GLASS = 18;
if (!Array.isArray(DLO) || DLO.length !== 2) throw new Error('figures.mjs exports no DLO [front, rear]');
// the A-pillar's foot (6 December, the gallery's audit, ledger #20): between the windscreen's base and the side glass
// (X < DLO[0]) the front picture's glass runs out to a slender silver pillar, about Z 760-800 there, which is our row
// 16; ours stopped at row 18 (Z ~600), a painted band ~70 px wide down each side of the windscreen. So the faces from
// row 16 to row 18 there are glass, and row 18 is glass right to the windscreen's base (it started 150 mm behind it:
// the dark it gave the cowl's corners is theirs, the front picture's scoops). Rows 14-15, the pillar's outer side and
// the fender's top, stay paint. Only the label moves; the side picture's frame is laid on by the sketch's shader
// The A-pillar's two lines as measured (cowl.json, 12 December: PLAN construction-2026-12-10 › What their top picture
// shows; the default since Chief kept it, --no-pillar leaves it out): the windscreen's glass edge (the base's corner, the mean of its two ends, then a_glass_R) and the
// pillar's outer edge (a_outer_R), the crest carried on past the windscreen; both crossed between 02 and 06, the right's
// mirrored onto the cage's left. Row 17 lies on the outer edge and row 18 on the glass edge: the side window to row 17, the
// slender pillar between 17 and 18 (paint), the glass from 18, as along the rest of the car. On the committed cage they
// lay 97-146 and 127-172 mm inboard of them, so the layout starts on them (section 3) and the fit holds them there (b0b).
const PILLAR = !args.includes('--no-pillar') && fs.existsSync(path.join(here, 'cowl.json')) ? (() => { const C = JSON.parse(fs.readFileSync(path.join(here, 'cowl.json'), 'utf8')).lines;
  if (!C.a_outer_R || !C.a_glass_R) return null;
  const mirror = (L) => L.points.map((p) => [p[0], p[1], -p[2]]).sort((a, b) => a[0] - b[0]);
  const l = C.ws_base.points.reduce((m, p) => (p[2] > m[2] ? p : m)), r = C.ws_base.points.reduce((m, p) => (p[2] < m[2] ? p : m));
  return { glass: [[(l[0] + r[0]) / 2, (l[1] + r[1]) / 2, (l[2] - r[2]) / 2], ...mirror(C.a_glass_R)], outer: mirror(C.a_outer_R) }; })() : null;
/** A line's point at X (its points in X order), or null beyond its ends. */
const lineAtX = (L, X) => { if (X < L[0][0] || X > L[L.length - 1][0]) return null; for (let k = 1; k < L.length; k++) if (L[k][0] >= X) { const a = L[k - 1], b = L[k], t = (X - a[0]) / ((b[0] - a[0]) || 1); return [X, lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; } return null; };
const A_FOOT = PILLAR ? [V_ROOF_GLASS, V_ROOF_GLASS] : [16, V_ROOF_GLASS];
const partOf = (u, v, X) => (v < 6 ? 'underside' : v < V_CLAD ? (v === V_LIP && (COL[u].arch || COL[u + 1].arch) ? 'side' : 'cladding') : v < V_BELT ? 'side' : (v >= A_FOOT[0] && v < A_FOOT[1] && X < DLO[0]) ? 'glass' : v < V_RAIL ? (X > DLO[0] && X < DLO[1] ? 'glass' : 'side') : v < V_ROOF_GLASS ? 'roof' : X > WS_X && u < U_GLASS_END ? 'glass' : v < 19 ? 'roof' : 'deck');
for (let u = 0; u < NU; u++) for (let v = 0; v < NV; v++) { faces.push([T[u][v], T[u + 1][v], T[u + 1][v + 1], T[u][v + 1]]); tags.push({ u, v }); }   // wound as nose.mjs winds its tube
for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { faces.push([Tc[i][j], Tc[i][j + 1], Tc[i + 1][j + 1], Tc[i + 1][j]]); tags.push({ tail: true, i, j }); }
const creases = [], creaseRows = { lip: [], deck: [] };
for (let u = 0; u < NU; u++) { creases.push([T[u][V_LIP], T[u + 1][V_LIP], Infinity]); creaseRows.lip.push(T[u][V_LIP]); }
for (let i = NI; i > 0; i--) { creases.push([Tc[i][0], Tc[i - 1][0], Infinity]); creaseRows.lip.push(Tc[i][0]); }   // round the tail's corner and across its lower edge
creaseRows.lip.push(Tc[0][0]);
for (let i = 0; i < NI; i++) { creases.push([Tc[i][NJ], Tc[i + 1][NJ], Infinity]); creaseRows.deck.push(Tc[i][NJ]); }
creaseRows.deck.push(Tc[NI][NJ]);
// the black blade along the lower doors (doors.mjs → doors.json: its top edge traced in the side picture and met on this
// surface): the cladding's top row (V_CLAD) is a crease over the blade's span, held across that line; outside it the row
// is free and smooth (no crease over the arch, where the car has none)
const DOORS = fs.existsSync(path.join(here, 'doors.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'doors.json'), 'utf8')) : null;
const BLADE = DOORS ? DOORS.line.slice().sort((a, b) => a[0] - b[0]) : null;
const BLADE_SPAN = BLADE ? [BLADE[0][0], BLADE[BLADE.length - 1][0]] : null;
creaseRows.clad = [];
if (BLADE) for (let u = 0; u < NU; u++) { const xa = COL[u].X, xb = COL[u + 1].X;
  if (xa >= BLADE_SPAN[0] - 40 && xb <= BLADE_SPAN[1] + 40) { creases.push([T[u][V_CLAD], T[u + 1][V_CLAD], Infinity]); creaseRows.clad.push(T[u][V_CLAD], T[u + 1][V_CLAD]); } }
// the tail lamp's pocket (4 December, later: lamps.mjs → lamps.json): its inner side, traced in the rear picture and
// crossed with the rear three-quarter (its depth also found by search in the 360°'s frames, the two 2 mm apart), is
// where the tail's paint folds into the lamp; no outline sees the rear face's depth there, and the tail fitted without it
// stood up to 88 mm behind it. Laid out like the rear arch: the tail grid's column 7 runs along it, rows 4–6, creased
// (paint on one side, the lamp's face on the other, between it and the corner, which runs along the red blade already)
// where the doors face level (horizon-probe.mjs → horizon.json: the reflected horizon's lower edge in the 360°'s paint,
// read in frames 0 and 100, both sides together, as a curve in X): the side below the shoulder, which no outline sees,
// faces 1.7° up there (half the view's own downward tilt, so the horizon's reflection leaves level); without it the doors waved,
// facing level anywhere from 570 to 755 mm
const HORIZON = fs.existsSync(path.join(here, 'horizon.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'horizon.json'), 'utf8')) : null;
const levelAt = (x) => { const c = HORIZON.coefficients; return c[0] + c[1] * x / 1000 + c[2] * (x / 1000) ** 2; };
const LAMPS_JSON = path.join(here, 'lamps.json');
// the windscreen's base as measured (cowl.json › ws_base, 10 December: research/construction-2026-12-10/PLAN.md › Phase 2,
// the cowl first, Chief's choice D3; the default since Chief kept it, --no-ws to leave it out): crossed between the front
// and top pictures, it lay 14-25 mm above our surface either side of the centre (|z| 450-680), where the seam and the cowl
// were held to the first loft's section.
// Both halves folded onto the left (the cage's half), every third point.
const WS_BASE = !args.includes('--no-ws') && fs.existsSync(path.join(here, 'cowl.json')) ? JSON.parse(fs.readFileSync(path.join(here, 'cowl.json'), 'utf8')).lines.ws_base.points.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1], Math.abs(p[2])]) : null;
const LAMP_EDGE = fs.existsSync(LAMPS_JSON) ? ((JSON.parse(fs.readFileSync(LAMPS_JSON, 'utf8')).lines['left.pocket_diag'] || {}).points || null) : null;
const I_LAMP = NI - 1, J_LAMP = [4, 5, 6];
// the light bar's top (lamps.json › left.bar, read in the rear picture): the lamp column's top point, where its crease
// meets the deck's edge, is held at it (7 December, ledger #14). Free in the lamp's loose zone, it swung from 814 to 1,027
// mm between fits that differed elsewhere (889 as committed), and where it sagged below the bar the rear views read a pinch
const BAR = fs.existsSync(LAMPS_JSON) ? ((JSON.parse(fs.readFileSync(LAMPS_JSON, 'utf8')).lines['left.bar'] || {}).points || null) : null;
const BAR_TOP = BAR ? Math.max(...BAR.map((q) => q[1])) : null;
// its rows' heights: row 4 at the edge's foot, row 5 at its innermost point (the crease runs on up to the deck's edge)
const LAMP_Y = LAMP_EDGE ? { 4: Math.min(...LAMP_EDGE.map((q) => q[1])) + 10, 5: LAMP_EDGE.reduce((m, q) => (q[2] < m[2] ? q : m))[1] } : null;
// the rear glass's end (5 December, the gallery's audit, after the crown): theirs ends on a black lip with the brake
// light, the glass's slope above it and the deck's, shallower, starting below its trailing edge (the side picture: the
// lip's top at X 1,750-1,790, 1,266 mm; its edge at 1,797, 1,251). One smooth surface had to bend between the two
// slopes, a dish over X 1,850-1,950 that the zebra read as islands and Chief as a curve. So the column where the glass
// ends is a crease across the glass's rows (18-22), and the fairness along the car does not reach across it: the slope
// breaks there, under the lip (build.py draws the lip over it)
// the lip itself is a thin blade standing 20-30 mm proud of the glass's end (the side picture's outline steps there): the
// hull carved from the outlines holds it, and the body followed it up and dipped behind it. Over its span the envelope
// only keeps the body from standing outside (LIP_X, the side picture's lip ±~80 mm along the car)
const LIP_X = [1720, 1960];
// the crease's column: the last laid out ahead of the glass's end (the fit carries the upper rows ~45 mm rearward, so it
// lands on it: X 1,841 against 1,840); the glass's part ends there by construction (partOf)
const U_GLASS_END = COL.reduce((best, c, u) => (c.X <= GLASS_END ? u : best), 0);
creaseRows.glassEnd = [];
const LIP_CREASE = !args.includes('--no-lip-crease');
if (LIP_CREASE) for (let v = V_ROOF_GLASS; v < NV; v++) creases.push([T[U_GLASS_END][v], T[U_GLASS_END][v + 1], Infinity]);
for (let v = V_ROOF_GLASS; v <= NV; v++) creaseRows.glassEnd.push(T[U_GLASS_END][v]);
creaseRows.pocket = [];
if (LAMP_EDGE) { for (let k = 0; k + 1 < J_LAMP.length; k++) creases.push([Tc[I_LAMP][J_LAMP[k]], Tc[I_LAMP][J_LAMP[k + 1]], Infinity]); creaseRows.pocket = J_LAMP.map((j) => Tc[I_LAMP][j]); }
const corners = [T[0][nose.rows.hood]];   // the front end's hood line ends on the seam there (its lip's end is a corner by its crease)
// the lamp's edge turns at its innermost point: the crease turns there too; at its foot the crease ends in a dart (no
// corner, which pinched the surface; no row below, which drew a line the car hasn't got)
if (LAMP_EDGE) corners.push(Tc[I_LAMP][5]);
const plane = new Set([...T.map((r) => r[0]), ...T.map((r) => r[NV]), ...Tc[0]]);

// ---- 3. where the cage starts: the loft's sections, rows as above ----
const SEGS = car.SEGS, start = []; { let n = 0; for (const s of SEGS) { start.push(n); n += s; } }
const LAST = car.PER_SIDE - 1;
/** The loft's section at X as the rows see it: the fractional index into its points for each row v. */
const rowIndex = (v) => (v <= 6 ? (v / 6) * (start[1] - 1) : v <= 8 ? lerp(start[1] - 1, start[3] - 1, (v - 6) / 2) : v <= 9 ? lerp(start[3] - 1, start[4] - 1, v - 8)
  : v <= 14 ? lerp(start[4] - 1, start[5] - 1, (v - 9) / 5) : v <= 17 ? lerp(start[5] - 1, start[7] - 1, (v - 14) / 3) : lerp(start[7] - 1, LAST, (v - 17) / 5));
function loftAt(X, idx) { const P = car.section(X).P, k = clamp(Math.floor(idx), 0, P.length - 2), t = clamp(idx - k, 0, 1); return [X, lerp(P[k].z, P[k + 1].z, t), lerp(P[k].y, P[k + 1].y, t)]; }
// rows 9–12 over the arch: each a loop offset from the outline into the body, cut where it comes down to the height that
// row has ahead of the arch and behind it, its points spread evenly along it: so a row meets the arch at its own height,
// and the arch's first and last columns stand straight beside its legs instead of fanning into their feet
{ const fine = 800, dense = Array.from({ length: fine + 1 }, (_, i) => outline(S_TOT * i / fine)), arc = (L) => { const c = [0]; for (let i = 1; i < L.length; i++) c.push(c[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1])); return c; };
  ARCH_OFF.forEach((d, i) => { const v = V_LIP + 1 + i, loop = dense.map(({ P, N }) => [P[0] + d * N[0], P[1] + d * N[1]]), top = Math.max(...loop.map((q) => q[1]));
    const hF = Math.min(loftAt(X_A0, rowIndex(v))[1], top - 5), hB = Math.min(loftAt(X_B0, rowIndex(v))[1], top - 5);
    let a = loop.findIndex((q) => q[1] >= hF); let b = loop.length - 1; while (b > 0 && loop[b][1] < hB) b--;
    const cut = (j, h, dir) => { const q0 = loop[j - dir] || loop[j], q1 = loop[j], t = q1[1] === q0[1] ? 1 : (h - q0[1]) / (q1[1] - q0[1]); return [lerp(q0[0], q1[0], clamp(t, 0, 1)), h]; };
    const seg = [cut(a, hF, 1), ...loop.slice(a + 1, b), cut(b, hB, -1)], cs = arc(seg), tot = cs[cs.length - 1];
    for (let k = 0; k < N_ARCH; k++) { const want = tot * k / (N_ARCH - 1); let j = 1; while (j < cs.length - 1 && cs[j] < want) j++; const t = (want - cs[j - 1]) / ((cs[j] - cs[j - 1]) || 1);
      (COL[U_A[0] + k].arch.R ||= {})[v] = [lerp(seg[j - 1][0], seg[j][0], t), lerp(seg[j - 1][1], seg[j][1], t)]; } }); }
// with the nose's cornered seam (nose.json › cornerSeam) rows 18-22 start from the seam's own X: its row 18 stands at the
// windscreen's corner, about 130 mm behind SEAM_X, where column 1 would otherwise fall on it
const stationX = (u, v) => { const c = COL[u]; if (!nose.cornerSeam || c.arch || u > N_AHEAD || v < V_ROOF_GLASS) return [c.X, SEAM_X]; const sx = noseSeam[v][0]; return [lerp(sx, X_A0, u / N_AHEAD), sx]; };
// at the A-pillar (PILLAR): row 18 on the glass edge, row 17 on the outer edge (ahead of where it was measured, on a line
// from the seam's crest to its first point, passing outboard of the windscreen's corner), rows 15-16 between the belt and it
const pillarAt = (u, v, X) => { if (!PILLAR || COL[u].arch || v < 15 || v > V_ROOF_GLASS) return null;
  if (v === V_ROOF_GLASS) return lineAtX(PILLAR.glass, X);
  const o = PILLAR.outer, s17 = pts[T[0][V_RAIL]], top = X < o[0][0] ? (X <= s17[0] ? null : [X, lerp(s17[1], o[0][1], (X - s17[0]) / (o[0][0] - s17[0])), lerp(s17[2], o[0][2], (X - s17[0]) / (o[0][0] - s17[0]))]) : lineAtX(o, X);
  if (!top || v === V_RAIL) return top;
  const b = loftAt(X, rowIndex(V_BELT)), t = (v - V_BELT) / (V_RAIL - V_BELT); return [X, lerp(b[1], top[1], t), lerp(b[2], top[2], t)]; };
for (let u = 1; u < NU; u++) for (let v = 0; v <= NV; v++) {
  const c = COL[u], [X, sx] = stationX(u, v); let p = pillarAt(u, v, X) || loftAt(X, rowIndex(v));
  if (c.arch) { const { L, N } = c.arch;   // over the arch: the well's wall inside the lip, the lip on the outline, its loops
    if (v === 6) p = [X, p[1], Y_WELL];
    else if (v === 7) p = [L[0] - 30 * N[0], L[1] - 30 * N[1], Y_WELL];
    else if (v === V_LIP) p = [L[0], L[1], loftAt(X, rowIndex(V_LIP))[2]];
    else if (v > V_LIP && v <= V_LIP + ARCH_OFF.length) p = [c.arch.R[v][0], c.arch.R[v][1], p[2]]; }
  const s0 = pts[T[0][v]], w = u === 1 ? 0.5 : 0;   // the first column leans toward the seam's
  pts[T[u][v]] = [lerp(p[0], s0[0] + (X - sx), w), lerp(p[1], s0[1], w), lerp(p[2], s0[2], w)];
}
// the tail's outline: the loft's section near the rear end; the grid over it a Coons patch, bulged back in the middle
for (let v = 0; v <= NV; v++) pts[tailOfV(v)] = loftAt(X_TAIL, rowIndex(v));
for (let j = 1; j < NJ; j++) { const a = pts[Tc[0][0]], b = pts[Tc[0][NJ]]; pts[Tc[0][j]] = [X_TAIL + 40, lerp(a[1], b[1], j / NJ), 0]; }
for (let i = 1; i < NI; i++) for (let j = 1; j < NJ; j++) {
  const s = i / NI, t = j / NJ, B = (a, b, c, d) => a * (1 - t) + b * t + c * (1 - s) + d * s;
  const L = pts[Tc[0][j]], R = pts[Tc[NI][j]], D = pts[Tc[i][0]], U = pts[Tc[i][NJ]], c00 = pts[Tc[0][0]], c10 = pts[Tc[NI][0]], c01 = pts[Tc[0][NJ]], c11 = pts[Tc[NI][NJ]];
  pts[Tc[i][j]] = [0, 1, 2].map((k) => B(D[k], U[k], L[k], R[k]) - ((1 - s) * (1 - t) * c00[k] + s * (1 - t) * c10[k] + (1 - s) * t * c01[k] + s * t * c11[k]));
  pts[Tc[i][j]][0] += 30 * Math.sin(Math.PI * s) * Math.sin(Math.PI * t);
}
// the lamp's column: rows 4 and 5 on its edge (near its foot, and at its innermost point); the columns 1–6 of rows 1–5
// spread again evenly across, from the centre plane to it
if (LAMP_EDGE) {
  const atY = (y) => { let best = LAMP_EDGE[0]; for (const q of LAMP_EDGE) if (Math.abs(q[1] - y) < Math.abs(best[1] - y)) best = q; return best.slice(); };
  pts[Tc[I_LAMP][4]] = atY(LAMP_Y[4]);
  pts[Tc[I_LAMP][5]] = atY(LAMP_Y[5]);
  for (let j = 1; j < NJ; j++) {
    const row = Array.from({ length: NI + 1 }, (_, i) => pts[Tc[i][j]].slice()), Z7 = row[I_LAMP][2];
    const along = (z) => { let k = 0; while (k < I_LAMP - 1 && row[k + 1][2] < z) k++; const a = row[k], b = row[k + 1], t = clamp((z - a[2]) / ((b[2] - a[2]) || 1), 0, 1); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), z]; };
    for (let i = 1; i < I_LAMP; i++) pts[Tc[i][j]] = along(Z7 * i / I_LAMP);
  }
}
for (const k of plane) pts[k][2] = 0;

// ---- 4. the surface as weights over the cage, and what each of its points belongs to ----
const C = SD.cage({ points: pts, faces, creases, corners, mirror: 'z' }), L = SD.limit(C, LEVELS), D = SD.design(L);
const nLimit = L.rows.length, per = Math.pow(4, LEVELS - 1), vTag = new Array(nLimit).fill(null);
{ let off = 0; C.full.faces.forEach((f, fi) => { const tg = tags[fi % faces.length], k = f.length * per; for (let q = off; q < off + k; q++) for (const vv of L.faces[q]) if (!vTag[vv]) vTag[vv] = tg; off += k; }); }
const supportIn = (a, S) => { for (const i of D[a].idx) if (!S.has(i)) return false; return true; };
const lipSet = new Set(creaseRows.lip), cladSet = new Set(creaseRows.clad), pocketSet = new Set(creaseRows.pocket), onLip = [], onBelt = [], onClad = [], onPocket = [];
// the belt is no crease, so its surface points lean on the rows either side: a point lies on it when its weights' mean
// row is the belt's (a point on a row's line, its stencil symmetric about that row); the tail's grid is not the tube's
const rowOf = new Map(); for (let u = 0; u <= NU; u++) for (let v = 0; v <= NV; v++) if (u < NU) rowOf.set(T[u][v], v);
const meanRow = (a) => { let s = 0, w = 0; D[a].idx.forEach((i, n) => { if (rowOf.has(i)) { s += D[a].w[n] * rowOf.get(i); w += D[a].w[n]; } }); return w > 0.999 ? s / w : null; };
// a point is on the lamp's crease when half its weight or more is on the crease's own points: toward its foot, where it
// ends in a dart, its points lean more and more on the cage round them, and are held all the same
const weightIn = (a, S) => { let w = 0; D[a].idx.forEach((i, n) => { if (S.has(i)) w += D[a].w[n]; }); return w; };
for (let a = 0; a < nLimit; a++) { if (pocketSet.size && weightIn(a, pocketSet) >= 0.5) onPocket.push(a); if (cladSet.size && supportIn(a, cladSet)) onClad.push(a); if (supportIn(a, lipSet)) onLip.push(a); const r = meanRow(a); if (r !== null && Math.abs(r - V_BELT) < 1e-6) onBelt.push(a); }
const onPillar = { 17: [], 18: [] }; if (PILLAR) for (let a = 0; a < nLimit; a++) { const r = meanRow(a); if (r !== null && (Math.abs(r - V_RAIL) < 1e-6 || Math.abs(r - V_ROOF_GLASS) < 1e-6)) onPillar[Math.round(r)].push(a); }
// a lip vertex's place along the lip: the tube's columns 0…NU, then round the tail NU…NU + NI
const lipOfCage = new Map(); creaseRows.lip.forEach((k, n) => lipOfCage.set(k, n));
const lipParam = (a) => { let s = 0, w = 0; D[a].idx.forEach((i, n) => { s += D[a].w[n] * lipOfCage.get(i); w += D[a].w[n]; }); return s / w; };
const X0 = pts.map((p) => p[0]);

// ---- 5. the fit ----
// unknowns: each cage point's x, y, z, but the seam's (held exactly) and z on the centre plane (0)
const nP = pts.length, col = new Int32Array(3 * nP).fill(-1); let NUNK = 0;
for (let k = 0; k < nP; k++) { if (fixed.has(k)) continue; col[3 * k] = NUNK++; col[3 * k + 1] = NUNK++; if (!plane.has(k)) col[3 * k + 2] = NUNK++; }
let P = pts.map((p) => p.slice());
const where = () => SD.positions(L, P);
function normals(X) {
  const N = new Float64Array(X.length);
  for (const f of L.faces) { const p = f.map((v) => [X[3 * v], X[3 * v + 1], X[3 * v + 2]]), n = cross(sub(p[2], p[0]), sub(p[3], p[1])); for (const v of f) { N[3 * v] += n[0]; N[3 * v + 1] += n[1]; N[3 * v + 2] += n[2]; } }
  for (let v = 0; v < X.length / 3; v++) { const l = Math.hypot(N[3 * v], N[3 * v + 1], N[3 * v + 2]) || 1; N[3 * v] /= l; N[3 * v + 1] /= l; N[3 * v + 2] /= l; }
  return N;
}
function nearestOn(line, p) {
  let best = null;
  for (let k = 0; k + 1 < line.length; k++) { const a = line[k], d = sub(line[k + 1], a), t = clamp(dot(sub(p, a), d) / (dot(d, d) || 1), 0, 1), q = [a[0] + t * d[0], a[1] + t * d[1], a[2] + t * d[2]], e = len(sub(p, q));
    if (!best || e < best.e) best = { q, e, dir: unit(d), end: (k === 0 && t === 0) || (k === line.length - 2 && t === 1) }; }
  return best;
}
function lampEdgeYZ(p) { let best = null;
  for (let k = 0; k + 1 < LAMP_EDGE.length; k++) { const a = LAMP_EDGE[k], b = LAMP_EDGE[k + 1], dy = b[1] - a[1], dz = b[2] - a[2], t = clamp(((p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (dy * dy + dz * dz || 1), 0, 1);
    const e = Math.hypot(p[1] - a[1] - t * dy, p[2] - a[2] - t * dz); if (!best || e < best) best = e; }
  return best; }
// the edge at a height: its X and Z there, or null above or below it
const LAMP_BY_Y = LAMP_EDGE ? LAMP_EDGE.slice().sort((a, b) => a[1] - b[1]) : null;
function lampAtY(y) { const E = LAMP_BY_Y; if (y < E[0][1] || y > E[E.length - 1][1]) return null; let k = 0; while (k < E.length - 2 && E[k + 1][1] < y) k++; const a = E[k], b = E[k + 1], t = clamp((y - a[1]) / ((b[1] - a[1]) || 1), 0, 1); return [lerp(a[0], b[0], t), y, lerp(a[2], b[2], t)]; }
// by the lamp the envelope only keeps the surface from standing outside: no outline sees how far in the tail lies there
const nearLamp = (p) => !!LAMP_EDGE && p[0] > XR - 500 && p[2] > 0 && lampEdgeYZ(p) < 80;
const field = envelopeField();
const TYRE = { x: AX.x, y: AX.R, r: AX.R, z1: AX.track / 2 + AX.tw / 2 };
const onTyre = (q) => Math.hypot(q[0] - TYRE.x, q[1] - TYRE.y) < TYRE.r + 70 && Math.abs(q[2]) < TYRE.z1 + 35;

// the top picture (06): from above, the body's widest at each station is its outline there (the doors' waist, which no
// level camera of the 360° sees, between the front fender and the rear haunch); its mask through its solved camera
const TOP = { cam: galleryCamera(meas, '06'), mask: grey(ensureMasks(SKETCH, [{ kind: 'gallery', id: '06' }])[0], GW, GH) };
const MIRROR_ZONE = [-640, -360];   // under the mirrors the top picture's outline is the mirror's
function topInside(p0) { const p = [p0[0], p0[1], p0[2] / TOP_SCALE], { R, C, f, cx, cy } = TOP.cam, d = sub(p, C), r = R.map((row) => dot(row, d)), u = Math.round(cx + f * r[0] / r[2] - 0.5), v = Math.round(cy + f * r[1] / r[2] - 0.5);
  return u < 0 || v < 0 || u >= GW || v >= GH ? null : TOP.mask[v * GW + u] >= 128; }
// the top camera's lens is weakly held (PLAN › A5: across its plausible range a point at shoulder height moves up to
// 8 px), which scales the picture's widths; the 360°'s cameras are well pinned, and the front and rear pictures agree
// with them: the top picture gives the plan's shape, its widths scaled by TOP_SCALE (--top-scale)
const TOP_SCALE = +opt('top-scale', 1);
// the rear picture (05) at the shoulder (7 December, ledger #14): above the light bar their haunch's top meets the tail in a
// broad shelf, a convex edge the envelope (a blurred hull) rounds in, so held to the envelope the shoulder stood 17-32 px
// inside the rear picture's outline there. Where the side's surface (not the tail's) is side-on to the rear camera,
// above the bar and behind REAR_X, it is held to that picture's outline itself, as the top picture holds the doors. Not
// lower: held down to 850 mm (the pocket's top is 894) it pushed the body out over the lamp's pocket
const REAR_BAND = [BAR_TOP === null ? Infinity : BAR_TOP + 10, 1100], REAR_X = 1800;
const REAR = { cam: galleryCamera(meas, '05'), mask: grey(ensureMasks(SKETCH, [{ kind: 'gallery', id: '05' }])[0], GW, GH) };
function rearInside(p) { const { R, C, f, cx, cy } = REAR.cam, d = sub(p, C), r = R.map((row) => dot(row, d)), u = Math.round(cx + f * r[0] / r[2] - 0.5), v = Math.round(cy + f * r[1] / r[2] - 0.5);
  return u < 0 || v < 0 || u >= GW || v >= GH ? null : REAR.mask[v * GW + u] >= 128; }
function rearOffset(p, n, reach = 70) {
  let prev = rearInside(p); if (prev === null) return null;
  const dir = prev ? 1 : -1;
  for (let t = 1; t <= reach; t += 1) { const q = [p[0] + dir * t * n[0], p[1] + dir * t * n[1], p[2] + dir * t * n[2]], cur = rearInside(q); if (cur === null) return null; if (cur !== prev) return dir * (t - 0.5); prev = cur; }
  return null;
}
/** How far along n from p (mm) the top picture's outline lies: the last step inside before the first outside; null if not found. */
function topOffset(p, n, reach = 70) {
  let prev = topInside(p); if (prev === null) return null;
  const dir = prev ? 1 : -1;
  for (let t = 1; t <= reach; t += 1) { const q = [p[0] + dir * t * n[0], p[1] + dir * t * n[1], p[2] + dir * t * n[2]], cur = topInside(q); if (cur === null) return null; if (cur !== prev) return dir * (t - 0.5); prev = cur; }
  return null;
}
// the tail's lower edge (seeds-tail.json): the rear bumper's lower edge in the side picture, met on |Z| 900, as [X, Y];
// the diffuser's lip in the rear picture, met on the plane of that edge's rear end, as [|Z|, Y]; below 260 mm no mask is
// sure, so without them the lip behind the arch and across the tail sagged
const TAIL = JSON.parse(fs.readFileSync(path.join(here, 'seeds-tail.json'), 'utf8'));
const camRay = (id, u, v, n, d0) => { const c = galleryCamera(meas, id), r = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1], dir = [0, 1, 2].map((j) => c.R[0][j] * r[0] + c.R[1][j] * r[1] + c.R[2][j] * r[2]), t = (d0 - dot(n, c.C)) / dot(n, dir); return c.C.map((x, j) => x + t * dir[j]); };
const LOWER_SIDE = TAIL.side01.map(([u, v]) => camRay('01', u, v, [0, 0, 1], TAIL.sideZ)).map((P) => [P[0], P[1]]);
const X_LOW_END = LOWER_SIDE[LOWER_SIDE.length - 1][0];
// (13 December: PLAN › Phase 3, the rear bumper; the default since it beat be03912, --no-rear-floor leaves it out) behind the rear wheel their lowest outline in the
// side picture is the bumper's lower edge (side01): nothing of their underside shows below it. Ours did, 60-110 mm lower.
// Each underside point there is held no lower than the height at which it would sit on that edge, at its own depth.
const REAR_FLOOR = !args.includes('--no-rear-floor');
const CAM01 = galleryCamera(meas, '01'), proj01 = (P) => { const d = sub(P, CAM01.C), q = [0, 1, 2].map((k) => CAM01.R[k][0] * d[0] + CAM01.R[k][1] * d[1] + CAM01.R[k][2] * d[2]); return [CAM01.cx + CAM01.f * q[0] / q[2], CAM01.cy + CAM01.f * q[1] / q[2]]; };
const EDGE01 = TAIL.side01.slice().sort((a, b) => a[0] - b[0]), edgeV = (u) => (u < EDGE01[0][0] || u > EDGE01[EDGE01.length - 1][0] ? null : interp(EDGE01, u));
const LOWER_REAR = TAIL.rear05.map(([u, v]) => camRay('05', u, v, [1, 0, 0], X_LOW_END)).map((P) => [Math.abs(P[2]), P[1]]);
const lowerRear = (() => { const by = new Map(); for (const [z, y] of LOWER_REAR) { const k = Math.round(z / 20); by.set(k, [...(by.get(k) || []), [z, y]]); }
  const L = [...by.values()].map((g) => [g.reduce((a, q) => a + q[0], 0) / g.length, g.reduce((a, q) => a + q[1], 0) / g.length]).sort((a, b) => a[0] - b[0]);
  L.push([TAIL.sideZ, LOWER_SIDE[LOWER_SIDE.length - 1][1]]); return L; })();   // both sides of the rear picture, joined, out to the side picture's corner
const interp = (T, x) => { if (x <= T[0][0]) return T[0][1]; for (let k = 1; k < T.length; k++) if (T[k][0] >= x) return lerp(T[k - 1][1], T[k][1], (x - T[k - 1][0]) / (T[k][0] - T[k - 1][0])); return T[T.length - 1][1]; };
// The roof's crown across the car (5 December, the gallery's audit; Chief: "the hood is kinda bit curve", the rear view).
// The rear picture's top outline is the roof's section where it stands highest along the car (camera 05 stands below
// the roof, 9.3 m behind, so its rays graze the roof where it peaks). Taken into the car through 05's camera (each
// column's ray cut at the X where ours grazes), relative to its centre, it falls (mm) by |Z|: one smooth arc. Ours, over
// X 200-900, was flat out to |Z| 500 with a 20-25 mm spine on the centre line: the envelope (a blurred hull) shrinks
// at a crown, and only the centre line was held to the published height. So over the roof, where the hull stands
// below it and away from the centre line, the envelope is loose and the section is held to the centre line's own height less this fall.
const CROWN_FALL = [[0, 0], [100, 0], [150, 1], [200, 4], [250, 7], [300, 9.5], [350, 12], [400, 15.5], [450, 20.5], [500, 25.5], [520, 28]];
const CROWN_X = [-300, 1300], CROWN_RAMP = 250, CROWN_Z = 520;
// the centre line keeps its envelope (it is the side picture's outline, and the crown's height is read from it): loosened, it
// rose with the flanks to the roof's bound, 28 mm over the side picture at X 700
const CROWN_FREE = 120;
const crownRamp = (x) => clamp(Math.min(x - CROWN_X[0], CROWN_X[1] - x) / CROWN_RAMP, 0, 1);
const inCrown = (tg, p) => tg && !tg.tail && tg.v >= V_RAIL && Math.abs(p[2]) <= CROWN_Z && p[1] > 1200 && crownRamp(p[0]) > 0;
function solve(weights) {
  const X = where(), Nm = normals(X), A = new Float64Array(NUNK * NUNK), b = new Float64Array(NUNK), stats = {};
  const stat = (k, r) => { (stats[k] ||= []).push(r); };
  const addRow = (cols, vals, rhs, w) => { const w2 = w * w; for (let p = 0; p < cols.length; p++) { const cp = cols[p], vp = vals[p] * w2; b[cp] += vp * rhs; for (let q = 0; q < cols.length; q++) A[cp * NUNK + cols[q]] += vp * vals[q]; } };
  // a row over the surface vertex a's weights: Σ (cx·x + cy·y + cz·z) = rhs; a held point's part moves to the right
  const addVertexRow = (a, c, rhs, w) => { const d = D[a], cols = [], vals = []; let r = rhs;
    d.idx.forEach((i, n) => { for (let q = 0; q < 3; q++) { if (!c[q]) continue; const wt = q === 2 ? d.wz[n] : d.w[n], cc = col[3 * i + q];
      if (cc >= 0) { cols.push(cc); vals.push(c[q] * wt); } else r -= c[q] * wt * P[i][q]; } });
    if (cols.length) addRow(cols, vals, r, w); };
  const pos = (a) => [X[3 * a], X[3 * a + 1], X[3 * a + 2]], nrm = (a) => [Nm[3 * a], Nm[3 * a + 1], Nm[3 * a + 2]];
  const centre = []; for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (tg && !tg.tail && Math.abs(p[2]) < 0.5 && p[1] > 1200) centre.push([p[0], p[1]]); }
  centre.sort((m, n) => m[0] - n[0]);
  const crownY = (p) => interp(centre, p[0]) - interp(CROWN_FALL, Math.abs(p[2]));
  // (a) the envelope, along each vertex's normal
  for (let a = 0; a < nLimit; a++) {
    const tg = vTag[a], p = pos(a); if (!tg || p[2] < -0.5 || p[1] < LOW_SURE) continue;
    if (!tg.tail && tg.v < 6) continue;                                    // the underside: no camera sees it
    const n = nrm(a), t = field.offset(p, n); if (t === null) continue;
    if (onTyre([p[0] + t * n[0], p[1] + t * n[1], p[2] + t * n[2]])) continue;
    // loose (it only keeps the surface from standing outside): the belt's hollow, which no outline sees; and the side
    // where it faces sideways (the doors' waist between the fender and the haunch: every level camera looks past it)
    const belt = !tg.tail && tg.v >= V_BELT - 2 && tg.v <= V_BELT, waist = !tg.tail && tg.v >= V_LIP && tg.v < V_BELT - 2 && n[2] > 0.7;
    const lip = !tg.tail && tg.v >= V_ROOF_GLASS && p[0] > LIP_X[0] && p[0] < LIP_X[1] && t > 0;   // the lip stands in the hull, not the body
    const lamp = nearLamp(p), crown = inCrown(tg, p) && Math.abs(p[2]) > CROWN_FREE && p[1] + t * n[1] < crownY(p), loose = belt || waist || lamp || crown || lip;
    stat(belt ? 'envelope, at the belt' : waist ? 'envelope, the side facing out' : lamp ? 'envelope, by the tail lamp' : 'envelope, glass, roof and tail', t);
    addVertexRow(a, n, dot(n, p) + t, t < 0 && !crown ? weights.env : loose ? weights.env * weights.loose : weights.env);
  }
  // the windscreen's base as measured (cowl.json; --no-ws leaves it out): the surface through each of its points, along the nearest limit vertex's
  // normal (within 40 mm: a point nearer the other cage is that cage's to hold)
  if (WS_BASE) for (const q of WS_BASE) { let a = -1, bd = 1600; for (let i = 0; i < nLimit; i++) { if (!vTag[i]) continue; const d = (X[3 * i] - q[0]) ** 2 + (X[3 * i + 1] - q[1]) ** 2 + (X[3 * i + 2] - q[2]) ** 2; if (d < bd) { bd = d; a = i; } }
    if (a < 0) continue; const n = nrm(a); stat('the windscreen\'s base, measured', dot(n, sub(q, pos(a)))); addVertexRow(a, n, dot(n, q), weights.line); }
  // (a2b) the rear picture's outline at the shoulder, above the bar, on the side's surface
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || tg.tail || p[2] < 300 || p[0] < REAR_X || p[1] < REAR_BAND[0] || p[1] > REAR_BAND[1]) continue;
    const n = nrm(a), d = sub(p, REAR.cam.C); if (n[2] < 0.3 || Math.abs(dot(n, d)) / Math.hypot(...d) > 0.2) continue;
    const t = rearOffset(p, n); if (t === null) continue;
    stat('the rear picture\'s outline at the shoulder', t); addVertexRow(a, n, dot(n, p) + t, weights.top); }
  // (a2) the top picture's outline: where the side faces straight out, its point is the body's widest there, seen from above
  //      only on the rows above the cladding and under the belt (from above, the sill and cladding lie under the
  //      shoulder, so a ray from there meets the shoulder's outline first); and anywhere on the side, never outside it
  for (let a = 0; a < nLimit; a++) {
    const tg = vTag[a], p = pos(a); if (!tg || tg.tail || p[2] < -0.5 || tg.v < 6 || tg.v > V_RAIL) continue;
    if (p[0] > MIRROR_ZONE[0] && p[0] < MIRROR_ZONE[1]) continue;
    const n = nrm(a); if (n[2] < 0.3) continue;
    const t = topOffset(p, n); if (t === null) continue;
    const overArch = COL[tg.u] && COL[tg.u].arch;   // over the arch the widest from above is the flare just above the lip
    if ((tg.v > V_CLAD || (overArch && tg.v >= V_LIP)) && tg.v < V_BELT && Math.abs(n[1]) < 0.25) { stat('the top picture\'s outline', t); addVertexRow(a, n, dot(n, p) + t, weights.top); }   // a level normal: an outline from above
    else if (t < 0) { stat('outside the top picture\'s outline', t); addVertexRow(a, n, dot(n, p) + t, weights.top); }
  }
  // (b0) the blade's top edge: the cladding's crease on the measured line, wherever it was measured
  if (BLADE) for (const a of onClad) { const p = pos(a); if (p[2] < -0.5) continue; const c = nearestOn(BLADE, p); if (c.end || c.e > 80) continue; stat('the blade\'s top edge', c.e);
    const e1 = unit(cross(c.dir, [0, 1, 0])), e2 = cross(c.dir, e1); for (const e of [e1, e2]) addVertexRow(a, e, dot(e, c.q), weights.line); }
  // (b0b) the A-pillar (PILLAR): row 17 on its outer edge, row 18 on the windscreen's glass edge, wherever measured
  if (PILLAR) for (const [v, L, what] of [[V_RAIL, PILLAR.outer, 'the A-pillar\'s outer edge'], [V_ROOF_GLASS, PILLAR.glass, 'the windscreen\'s glass edge up the A-pillar']])
    for (const a of onPillar[v]) { const p = pos(a); if (p[2] < -0.5) continue; const c = nearestOn(L, p); if (c.end || c.e > 80) continue; stat(what, c.e);
      const e1 = unit(cross(c.dir, [0, 1, 0])), e2 = cross(c.dir, e1); for (const e of [e1, e2]) addVertexRow(a, e, dot(e, c.q), weights.line); }
  // (b) the belt on the measured line, wherever it was measured (not past either end)
  for (const a of onBelt) { const p = pos(a); if (p[2] < -0.5) continue; const c = nearestOn(beltLine, p); if (c.end || c.e > 80) continue; stat('belt', c.e);
    const e1 = unit(cross(c.dir, [0, 1, 0])), e2 = cross(c.dir, e1); for (const e of [e1, e2]) addVertexRow(a, e, dot(e, c.q), weights.line); }
  // (b1) the tail lamp's pocket: column 7's crease on its measured inner side, in depth (X) and across it (in Y, Z)
  //      at the point's own height: the edge falls steadily along its length, so each height has one point of it, and the
  //      crease keeps its rows' heights (held by nearest point, it slid down the edge and pulled the deck's corner with it)
  if (LAMP_EDGE) for (const a of onPocket) { const p = pos(a); if (p[2] < 0.5) continue; const q = lampAtY(p[1]); if (!q) continue;
    stat('the tail lamp\'s pocket, its inner side', Math.hypot(p[0] - q[0], p[2] - q[2])); addVertexRow(a, [1, 0, 0], q[0], weights.lamp); addVertexRow(a, [0, 0, 1], q[2], weights.lamp); }
  // (b2) the doors face level where their paint mirrors the horizon: at each station between X −1000 and 1000 (the
  //      arch's columns aside), the surface 50 mm above the measured height and 50 below stand out alike, the lower by
  //      the view's tilt the more (tan 1.7° over their height apart)
  //      And on either side of it, held only where the fit breaks them (checked again each pass): above it the picture
  //      mirrors sky all the way up, so the door faces up by more than the tilt there, never level again before the
  //      shoulder; below it, the road, so it faces up by less
  if (HORIZON) for (let u = 1; u < NU; u++) { const c = COL[u]; if (c.arch || c.X < HORIZON.x[0] || c.X > HORIZON.x[1]) continue;
    const yeq = levelAt(c.X), near = (y) => { let b = null; for (let a = 0; a < nLimit; a++) { const tg = vTag[a]; if (!tg || tg.tail) continue; const p = pos(a); if (p[2] < 300 || Math.abs(p[0] - c.X) > 10) continue; const e = Math.abs(p[1] - y); if (e < 15 && (!b || e < b.e)) b = { a, e, p }; } return b; };
    for (const [o, kind] of [[0, '='], [100, '<'], [200, '<'], [-100, '>'], [-200, '>']]) {
      const yc = yeq + o; if (yc + 50 > 880 || yc - 50 < 420) continue;
      const up = near(yc + 50), dn = near(yc - 50); if (!up || !dn) continue;
      // the camera looks down on the doors, so where they face level in its picture they face up by half that: the lower point stands out the more
      const want = -(up.p[1] - dn.p[1]) * Math.tan(1.7 * Math.PI / 180), have = up.p[2] - dn.p[2];
      if (kind === '=') stat('the doors face level (horizon)', have - want);
      else { const broken = kind === '<' ? have > want : have < want; stat(`the doors ${kind === '<' ? 'above' : 'below'} it (held where broken)`, broken ? Math.abs(have - want) : 0); if (!broken) continue; }
      const cols = [], vals = []; let r = want;
      for (const [a, sg] of [[up.a, 1], [dn.a, -1]]) D[a].idx.forEach((i, n) => { const wt = D[a].wz[n], cc = col[3 * i + 2]; if (cc >= 0) { cols.push(cc); vals.push(sg * wt); } else r -= sg * wt * P[i][2]; });
      addRow(cols, vals, r, weights.horizon); }
    // one clean edge, no second band: the door's tilt grows steadily with height there, so its section doesn't curve
    // in (a wave of a few millimetres, a row pressed in, faced it level again 40 mm above the line): every 30 mm from
    // 100 below the line to 200 above, held straight where it does
    for (let y = yeq - 100; y <= yeq + 200; y += 30) { if (y + 30 > 880 || y - 30 < 420) continue;
      const a0 = near(y - 30), a1 = near(y), a2 = near(y + 30); if (!a0 || !a1 || !a2) continue;
      const bend = a0.p[2] - 2 * a1.p[2] + a2.p[2]; stat('the doors\' section, curving in (held where it does)', Math.max(0, bend)); if (bend <= 0) continue;
      const cols = [], vals = []; let r = 0;
      for (const [a, sg] of [[a0.a, 1], [a1.a, -2], [a2.a, 1]]) D[a].idx.forEach((i, n) => { const wt = D[a].wz[n], cc = col[3 * i + 2]; if (cc >= 0) { cols.push(cc); vals.push(sg * wt); } else r -= sg * wt * P[i][2]; });
      addRow(cols, vals, r, weights.horizon); } }
  // (c) the lip: the sill's lower edge at the published height ahead of the arch; over it, on the arch's outline
  for (const a of onLip) {
    const p = pos(a); if (p[2] < -0.5) continue; const sp = lipParam(a);
    if (sp >= U_A[0] && sp <= U_A[1]) { const q = outline(sAt(sp)).P; stat('arch lip', Math.hypot(p[0] - q[0], p[1] - q[1]));
      addVertexRow(a, [1, 0, 0], q[0], weights.arch); addVertexRow(a, [0, 1, 0], q[1], weights.arch);
      addVertexRow(a, [0, 0, 1], LIP_Z, weights.arch / 2); stat('arch lip, out', p[2] - LIP_Z); continue; }   // flared to the body's widest less a lip's roll, as nose.mjs flares the front arch's lip
    if (sp > U_A[1] && sp <= NU && p[0] >= LOWER_SIDE[0][0] && p[0] <= X_LOW_END) { const y = interp(LOWER_SIDE, p[0]); stat('the rear bumper\'s lower edge', p[1] - y); addVertexRow(a, [0, 1, 0], y, weights.lower); continue; }
    if (sp > NU) { const y = interp(lowerRear, p[2]); stat('the diffuser\'s lip', p[1] - y); addVertexRow(a, [0, 1, 0], y, weights.lower); continue; }
    if (sp > 0.5 && sp < U_A[0]) { stat('sill', p[1] - SILL); addVertexRow(a, [0, 1, 0], SILL, weights.arch / 2);
      // EST: the sill's lip tucks under the shoulder (no picture sees how far: from above it lies under the shoulder, and
      // below 260 mm no mask is sure); 25 mm inside the top picture's outline over it, weakly
      const sh = topOffset([p[0], 600, p[2]], [0, 0, 1]); if (sh !== null) { const zt = p[2] + sh - 25; stat('sill under the shoulder (EST)', p[2] - zt); addVertexRow(a, [0, 0, 1], zt, weights.est); } }
  }
  // (d) bounds: nothing behind the rear end, wider than the body or higher than the roof (held only where passed)
  for (let a = 0; a < nLimit; a++) { const p = pos(a); if (p[2] < -0.5) continue;
    if (p[0] > XR) { stat('past the rear', p[0] - XR); addVertexRow(a, [1, 0, 0], XR, weights.bound); }
    if (p[2] > Z_MAX) { stat('past the body\'s width', p[2] - Z_MAX); addVertexRow(a, [0, 0, 1], Z_MAX, weights.bound); }
    if (p[1] > HEIGHT) { stat('above the roof', p[1] - HEIGHT); addVertexRow(a, [0, 1, 0], HEIGHT, weights.bound); } }
  // (d2) the published figures as targets, as nose.mjs holds the front at the car's front end: the rear end at XR on the
  //      centre plane at the bumper's height (where the envelope's rear end is: Y 450–500), and the roof's peak at the
  //      published height (ROOF_PEAK_X, SCALED); heavier than the envelope, whose blurred surface shrinks at a crown
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || Math.abs(p[2]) > 0.5) continue;
    if (tg.tail && p[1] >= 450 && p[1] <= 500) { stat('the rear end (published length)', p[0] - XR); addVertexRow(a, [1, 0, 0], XR, weights.published); }
    if (!tg.tail && Math.abs(p[0] - ROOF_PEAK_X) < 40 && p[1] > 1200) { stat('the roof\'s peak (published height)', p[1] - HEIGHT); addVertexRow(a, [0, 1, 0], HEIGHT, weights.published); } }
  // (d3) the roof's crown: its section held to the centre line's height less the rear picture's fall (above), easing in
  //      over 250 mm at the roof's front and rear
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (p[2] < 0.5 || !inCrown(tg, p)) continue;
    const y = crownY(p); stat('the roof\'s crown (the rear picture)', p[1] - y); addVertexRow(a, [0, 1, 0], y, weights.crown * crownRamp(p[0])); }
  // (d4) the deck convex along the car for its first columns behind the glass's end (held where it dishes): the concave
  //      turn from the glass's slope to the deck's is the crease's, under the lip, not spread over the deck (the hull is
  //      blurred there and drew it as a dish)
  if (LIP_CREASE) for (let u = U_GLASS_END + 1; u <= U_GLASS_END + 3; u++) for (let v = V_ROOF_GLASS; v <= NV; v++) {
    const k3 = [T[u - 1][v], T[u][v], T[u + 1][v]], y2 = P[k3[0]][1] - 2 * P[k3[1]][1] + P[k3[2]][1];
    stat('the deck behind the glass, convex (held where it dishes)', Math.max(0, y2)); if (y2 <= 0) continue;
    const cols = [], vals = []; let r = 0;
    for (const [i, sg] of [[k3[0], 1], [k3[1], -2], [k3[2], 1]]) { const cc = col[3 * i + 1]; if (cc >= 0) { cols.push(cc); vals.push(sg); } else r -= sg * P[i][1]; }
    addRow(cols, vals, r, weights.order); }
  // (e) the underside at the side view's clearance
  // behind the rear arch's rear leg it rises into the diffuser: evenly from the clearance there to the lip's height
  // at the tail (the rear picture's, at the centre)
  const X_LEG = ARCH.x + ARCH.r, Y_LEG = zb(X_LEG), Y_LIP = interp(lowerRear, 0);
  for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || tg.tail || tg.v >= 6 || p[2] < -0.5) continue;
    const y = p[0] <= X_LEG ? zb(clamp(p[0], car.XF, XR)) : lerp(Y_LEG, Y_LIP, clamp((p[0] - X_LEG) / (X_TAIL - X_LEG), 0, 1));
    stat('underside', p[1] - y); addVertexRow(a, [0, 1, 0], y, weights.under); }
  // (e1) behind the rear wheel, no underside point below their lowest outline in the side picture
  if (REAR_FLOOR) for (let a = 0; a < nLimit; a++) { const tg = vTag[a], p = pos(a); if (!tg || tg.tail || tg.v >= V_LIP || p[2] < -0.5 || p[0] < X_LEG) continue;
    const [u, v] = proj01(p), ve = edgeV(u); if (ve === null || v <= ve + 0.5) continue;
    const Y = camRay('01', u, ve, [0, 0, 1], p[2])[1]; stat('the underside behind the rear wheel, under their side outline', p[1] - Y); addVertexRow(a, [0, 1, 0], Y, weights.line); }
  // (e2) the well: over the rear wheel the underside's edge and the well's wall stay at the well's inner face
  for (let u = 1; u < NU; u++) { const c = COL[u]; if (!c.arch) continue; const k6 = T[u][6], k7 = T[u][7], { L, N } = c.arch;
    addRow([col[3 * k6 + 2]], [1], Y_WELL, weights.well); addRow([col[3 * k7 + 2]], [1], Y_WELL, weights.well);
    addRow([col[3 * k7]], [1], L[0] - 30 * N[0], weights.well); addRow([col[3 * k7 + 1]], [1], L[1] - 30 * N[1], weights.well); stat('well', P[k6][2] - Y_WELL); }
  // (f) fair: second differences, along columns and rows, never across a crease; through the seam's held points too
  const triples = [];
  for (let u = 1; u < NU; u++) for (let v = 0; v <= NV; v++) if (!(LIP_CREASE && u === U_GLASS_END && v >= V_ROOF_GLASS)) triples.push([T[u - 1][v], T[u][v], T[u + 1][v], false, v]);   // along the car, with its row (never across the glass's end)
  for (let u = 1; u < NU; u++) for (let v = 1; v < NV; v++) if (v !== V_LIP) triples.push([T[u][v - 1], T[u][v], T[u][v + 1], false, v > V_CLAD ? v : -1]);   // round the section: above the blade's row only
  for (let u = 1; u < NU; u++) { triples.push([T[u][1], T[u][0], T[u][1], true]); triples.push([T[u][NV - 1], T[u][NV], T[u][NV - 1], true]); }
  for (let i = 1; i < NI; i++) for (let j = 1; j < NJ; j++) if (!(LAMP_EDGE && i === I_LAMP && J_LAMP.includes(j))) triples.push([Tc[i - 1][j], Tc[i][j], Tc[i + 1][j]]);   // never across the lamp's crease
  for (let j = 1; j < NJ; j++) triples.push([Tc[1][j], Tc[0][j], Tc[1][j], true]);
  for (let i = 1; i < NI; i++) for (let j = 1; j < NJ; j++) triples.push([Tc[i][j - 1], Tc[i][j], Tc[i][j + 1]]);
  for (let j = 1; j < NJ; j++) triples.push([Tc[NI - 1][j], Tc[NI][j], T[NU - 1][V_LIP + j]]);   // across the tail's corner, into the side
  for (let i = 1; i < NI; i++) triples.push([Tc[i][1], Tc[i][0], T[NU - 1][i]]);                 // under the tail's lower edge, into the underside
  // the panels the eye reads (5 December, the gallery's audit: the zebra render's islands over the doors and haunch, from
  // the blade's top to the roof's centre line) are held weights.panel times as fair (1 is as before): along the car on rows
  // 9-22, and round the section where the middle point is above the blade's row (10-21), so no triple reaches the sill's or
  // the blade's crease. Below, the sill, cladding, underside and well keep their own turns
  for (const [a, m, c, mirrored, panelRow] of triples) for (let q = 0; q < 3; q++) {
    if (q === 2 && mirrored) continue;
    const cols = [], vals = []; let r = 0;
    const put = (pt, k) => { const cc = col[3 * pt + q]; if (cc >= 0) { cols.push(cc); vals.push(k); } else r -= k * P[pt][q]; };
    if (mirrored) { put(a, 2); put(m, -2); } else { put(a, 1); put(m, -2); put(c, 1); }
    if (cols.length) addRow(cols, vals, r, weights.fair * ((panelRow ?? -1) >= V_CLAD ? weights.panel : 1));
  }
  // (f2) the tube's columns are stations along the car (a weak hold); none passes the rear end
  //      over the arch the lip is the outline's, the well's wall the well's, and rows 9–12 keep to their loops (x and y)
  for (let u = 1; u < NU; u++) { const c = COL[u]; for (let v = 0; v <= NV; v++) { const k = T[u][v];
    if (c.arch && v >= 7 && v <= V_LIP + ARCH_OFF.length) { if (v > V_LIP) { const R = c.arch.R[v]; addRow([col[3 * k]], [1], R[0], weights.layout); addRow([col[3 * k + 1]], [1], R[1], weights.layout); } continue; }
    addRow([col[3 * k]], [1], X0[k], weights.station); } }
  // (f2b) no column ahead of the one before it (5 December, the gallery's ledger #3, the fins): by the windscreen's corners
  //      columns 1–2 had slid 15–95 mm ahead of the seam's column (rows 15–19), so the surface turned back on itself and
  //      stood up through the hood as two fins. Over the first four columns each point is held at least 30 mm behind its
  //      row's point in the column before (one-sided, rechecked each pass).
  if (!process.env.NO_ORDER) for (let u = 1; u <= 4; u++) for (let v = 0; v <= NV; v++) { const k = T[u][v], kp = T[u - 1][v], ck = col[3 * k], cp = col[3 * kp];
    if (ck < 0 || P[k][0] - P[kp][0] >= 30) continue;
    if (cp < 0) addRow([ck], [1], P[kp][0] + 30, weights.order); else addRow([ck, cp], [1, -1], 30, weights.order); }
  // (f2c) the lamp column's top at the light bar's top
  if (LAMP_EDGE && BAR_TOP !== null) { const k = Tc[I_LAMP][NJ], c = col[3 * k + 1]; if (c >= 0) { stat('the lamp column\'s top, at the bar', P[k][1] - BAR_TOP); addRow([c], [1], BAR_TOP, weights.layout); } }
  // (f3) the lamp's column keeps to its layout's heights (its foot and its innermost point), as the arch's rows keep to
  //      their loops: so its crease spans the edge
  if (LAMP_EDGE) for (const j of [4, 5]) { const k = Tc[I_LAMP][j]; addRow([col[3 * k + 1]], [1], LAMP_Y[j], weights.layout); }
  // (g) a little damping toward where the cage is
  for (let k = 0; k < nP; k++) for (let q = 0; q < 3; q++) { const cc = col[3 * k + q]; if (cc >= 0) addRow([cc], [1], P[k][q], weights.damp); }
  // solve (Cholesky on the normal equations)
  const n = NUNK; for (let i = 0; i < n; i++) if (A[i * n + i] === 0) { A[i * n + i] = 1; b[i] = 0; }
  for (let j = 0; j < n; j++) { let s = A[j * n + j]; for (let k = 0; k < j; k++) s -= A[j * n + k] * A[j * n + k]; if (s <= 0) throw new Error('the normal equations are not positive definite at ' + j); const dd = Math.sqrt(s); A[j * n + j] = dd;
    for (let i = j + 1; i < n; i++) { let t = A[i * n + j]; for (let k = 0; k < j; k++) t -= A[i * n + k] * A[j * n + k]; A[i * n + j] = t / dd; } }
  const y = new Float64Array(n); for (let i = 0; i < n; i++) { let s = b[i]; for (let k = 0; k < i; k++) s -= A[i * n + k] * y[k]; y[i] = s / A[i * n + i]; }
  const x = new Float64Array(n); for (let i = n - 1; i >= 0; i--) { let s = y[i]; for (let k = i + 1; k < n; k++) s -= A[k * n + i] * x[k]; x[i] = s / A[i * n + i]; }
  P = P.map((p, k) => [0, 1, 2].map((q) => (col[3 * k + q] >= 0 ? x[col[3 * k + q]] : q === 2 && plane.has(k) ? 0 : p[q])));
  return stats;
}
const WEIGHTS = { env: 1, loose: 0.08, top: 2, est: 0.5, lower: 4, published: 40, layout: 3, line: 4, lamp: 4, horizon: 10, arch: 2, under: 1, well: 3, fair: +opt('fair', 0.6), panel: +opt('panel', 1), station: 0.15, bound: 6, damp: 0.02, order: 6, crown: +opt('crown', 3) };
const summary = (s) => Object.entries(s).map(([k, r]) => { const a = r.map(Math.abs).sort((p, q) => p - q), rms = Math.sqrt(r.reduce((x, y) => x + y * y, 0) / r.length); return `${k} ${a.length}: ${a[a.length >> 1].toFixed(1)} median, ${rms.toFixed(1)} RMS, ${a[Math.floor(a.length * 0.95)].toFixed(1)} at the 95th`; }).join('\n    ');
say(`The body behind the front end: ${nP} cage points (the car's left half; ${fixed.size} of them the front end's seam, held), ${faces.length} faces, ${creases.length} crease edges; ${NUNK} unknowns; ${nLimit} surface points at level ${LEVELS} (both halves); ${onLip.length} on the lip, ${onBelt.length} on the belt.`);
const t0 = Date.now(); let last;
for (let it = 0; it < ITERS; it++) { last = solve(WEIGHTS); if (it === 0 || it === ITERS - 1 || it % 4 === 3) say(`  pass ${it + 1} (${((Date.now() - t0) / 1000).toFixed(0)} s), before it:\n    ${summary(last)}`); }
if (ITERS > 0) { last = solve(WEIGHTS); say(`After ${ITERS + 1} passes:\n    ${summary(last)}`); } else { last = {}; say('No passes: the cage as laid out (--iters 0), for looking at.'); }

// ---- 6. the record ----
const Xf = SD.positions(L, P);
// the guard against the flap (4 December): surface standing in front of the rear tyre (|Z| over 960, its sidewall's plane
// less a bulge) inside the wheel opening, more than 45 mm from its outline in side view; must be none
let hanging = 0; for (let a = 0; a < nLimit; a++) { const x = Xf[3 * a], y = Xf[3 * a + 1], z = Math.abs(Xf[3 * a + 2]); if (z < 960 || y < 200) continue;
  const d = y > ARCH.y ? ARCH.r - Math.hypot(x - ARCH.x, y - ARCH.y) : Math.min(x - (ARCH.x - ARCH.r), ARCH.x + ARCH.r - x); if (d > 45) hanging++; }
say(`Surface hanging in front of the rear tyre, inside its opening: ${hanging} points${hanging ? ' (a flap: look at the arch\'s layout)' : ''}.`);
let ext = [[Infinity, -Infinity], [Infinity, -Infinity], [Infinity, -Infinity]];
for (let a = 0; a < nLimit; a++) for (let q = 0; q < 3; q++) { ext[q][0] = Math.min(ext[q][0], Xf[3 * a + q]); ext[q][1] = Math.max(ext[q][1], Xf[3 * a + q]); }
const parts = tags.map((t) => (t.tail ? (t.j < 2 ? 'cladding' : 'tail') : partOf(t.u, t.v, (P[T[t.u][t.v]][0] + P[T[t.u + 1][t.v]][0]) / 2)));
const out = { about: 'side.mjs: the Polestar 5\'s body behind the front end (sill, sides, greenhouse, roof, deck, tail) as one cage of four-sided faces for the car\'s left half, mirrored in z = 0, evaluated by kit/subd.js; its first column is nose.json\'s seam, held. mm, the car\'s frame. Fitted to the carved envelope (where it can be the surface), the belt curves.mjs crossed, the rear arch, the underside and the published figures.',
  levels: LEVELS, seamX: SEAM_X, points: P.map((p) => p.map((x) => +x.toFixed(2))), faces, creases: creases.map(([a, b]) => [a, b]), corners, parts, plane: [...plane].sort((a, b) => a - b),
  checks: { hangingInFrontOfTheRearTyre: hanging },
  rows: { NU, NV, NI, NJ, lip: V_LIP, belt: V_BELT, rail: V_RAIL }, ...(PILLAR ? { pillar: true } : {}), lamp: LAMP_EDGE ? { column: I_LAMP, rows: J_LAMP } : null, arch: { columns: U_A, offsets: ARCH_OFF, outline: +S_TOT.toFixed(1) }, extents: { x: ext[0].map((x) => +x.toFixed(1)), y: ext[1].map((x) => +x.toFixed(1)), z: ext[2].map((x) => +x.toFixed(1)) },
  fit: Object.fromEntries(Object.entries(last).map(([k, r]) => { const a = r.map(Math.abs).sort((p, q) => p - q); return [k, { n: a.length, median: +a[a.length >> 1].toFixed(1), rms: +Math.sqrt(r.reduce((x, y) => x + y * y, 0) / r.length).toFixed(1) }]; })) };
{ const folded = P.filter((q) => q[2] < -0.01).length; if (folded) throw new Error(`the fit folded the cage: ${folded} of its points crossed the centre plane (a weight too strong for it); nothing written`); }
fs.writeFileSync(path.join(here, 'side.json'), JSON.stringify(out));
say(`Wrote side.json (${(fs.statSync(path.join(here, 'side.json')).size / 1024).toFixed(0)} KB): X ${out.extents.x.join(' to ')}, Y ${out.extents.y.join(' to ')}, Z ${out.extents.z.join(' to ')}.`);
