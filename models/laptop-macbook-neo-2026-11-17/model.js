/* MacBook Neo — one model in millimetres, built as surfaces.

   Where each figure comes from (README.md has the full table):
   SHEET    Apple's dimensional drawing for this laptop (developer.apple.com, dated 2026-03-09): the numbers only.
   SPECS    Apple's tech specs page: the display's pixel size and density.
   DERIVED  worked out from SHEET or SPECS figures by arithmetic.
   SCALED   measured off Apple's drawing where it prints no figure (so it is an estimate, a few tenths of a millimetre).
   EST      our estimate, from the usual layout of such a keyboard or from Apple's product pictures. Not Apple's figure.

   Space: X to the user's right, Y up from the table, Z toward the user. Plan coordinates are (u, v): u from the user's
   left edge, v back from the front edge. Nothing of Apple's drawing, name or mark is reproduced; the mark on the lid is
   Odysxi's Sail. */
'use strict';

/* ───────────────────────── 1. The figures ───────────────────────── */
const W = 297.55, D = 206.39, H = 12.75;             // SHEET: top view 297.55 × 206.39; right view 12.75 without feet
const H_FEET = 14.70;                                // SHEET: with feet
const GAP = 0.56;                                    // SHEET: display to base gap
const LID_T = 3.70;                                  // SCALED: detail A, the lid's underside 3.70 below its top
const Y_LID = H - LID_T, Y_DECK = Y_LID - GAP;       // DERIVED: the lid's underside, and the deck, above the table
// SHEET, detail B: the corner in plan, fifteen points (u from the side edge, v from the front edge)
const CORNER = [[0, 16.98], [0, 14.97], [0.10, 12.95], [0.32, 10.95], [0.77, 8.98], [1.50, 7.11], [2.53, 5.37], [3.84, 3.84],
  [5.43, 2.53], [7.11, 1.50], [8.98, 0.78], [10.95, 0.32], [12.95, 0.10], [14.97, 0.02], [16.98, 0]];
// SHEET, detail A: the edge in section, as [how far in from the outline, height above the table].
// The top eight belong to the lid's shoulder, the bottom eight to the base's. The first is EST: the sheet's last figure there is hidden.
const EDGE = [[4.45, 0], [3.34, 0.17], [2.26, 0.64], [1.28, 1.35], [0.59, 2.14], [0.20, 3.01], [0.03, 3.90], [0, 4.79],
  [0.02, H - 5.38], [0.16, H - 4.34], [0.58, H - 3.30], [1.32, H - 2.27], [2.27, H - 1.32], [3.30, H - 0.58], [4.34, H - 0.16], [5.38, H]];
// SHEET, section C–C: the hinge. Its axis is 2.94 in from the rear edge and 7.95 below the lid's top; the lid's rear edge is 10.01 tall.
const HINGE = { back: 2.94, down: 7.95, rear: 10.01 };
const Y_H = H - HINGE.down, V_H = D - HINGE.back;    // DERIVED: the axis, above the table and back from the front edge
const REAR_K = 0.6;                                  // SCALED, section C–C: along the rear the lid's shoulder is about 3.2 deep, not the sides' 5.38
// The hinge zone. SHEET gives the axis, the rear edge's height and its distance from the axis; the rest is ours (EST), drawn so that
// the lid can turn without meeting the base: below the axis the lid is round about it; the base leaves a room for that, down to its floor.
const BARREL = { half: 109.3, r: 1.95 };             // SCALED: it runs across the middle 218.6 mm (bottom view); its front is round, 1.95 about the axis (C–C)
const Y_LIP = 0.80;                                  // SCALED, section C–C: the base's floor under the hinge is 0.8 thick
const NOTCH = { half: BARREL.half + 0.5, front: HINGE.back + 0.36 };   // EST: the room's front wall, in front of the axis by the lid's radius and a gap
// SHEET, bottom view: four feet, centred 21.01 in from each edge; the ring round each is Ø26.74. SCALED: the foot itself, Ø17.
const FOOT = { inset: 21.01, ring: 26.74 / 2, r: 8.5, h: H_FEET - H };
// SHEET, right view (which is the user's left side: the sheet's top view has the hinge toward the reader):
// distances from the middle of the depth, + toward the front
const SPEAKER = { len: 27.48, at: 68.44, h: 1.5, y: 6.25 };      // len, at SHEET; height and level SCALED
const JACK = { at: 49.55, r: 1.75, y: 5.3 };                      // at SHEET; a 3.5 mm jack; level SCALED
const USBC = { at: [-65.26, -80.13], w: 8.34, h: 2.56, y: 5.3 };  // at SHEET; the opening is the connector standard's; level SCALED
// SPECS: 2408 × 1506 pixels at 219 to the inch. DERIVED: the lit area, 279.28 × 174.67 mm (12.97 inches across its corners)
const SCREEN = { w: 2408 / 219 * 25.4, h: 1506 / 219 * 25.4, top: 8.6, r: 6 };   // top and corner radius EST, from Apple's front picture
const CAMERA = { v: 4.3, r: 1.6 };                   // EST
// EST: a 78-key ANSI layout (SPECS gives the count and the full-height function row), 19 mm across and 18 mm down
const KEYS = { px: 19, pv: 18, gap: 2.6, rear: 18.5, r: 1.5 };   // rear: the top row starts this far in front of the rear edge
const PAD = { w: 124, h: 70, front: 5.5, r: 5 };     // EST: the trackpad
const SCOOP = { half: 31.8, deep: 1.1 };             // EST, from Apple's front picture: the thumb scoop in the front edge
// SCALED, bottom view: eight screws
const SCREWS = [[9.5, 10.1], [W - 9.5, 10.1], [9.5, D - 10.1], [W - 9.5, D - 10.1], [W / 2 - 42.7, 10.1], [W / 2 + 42.7, 10.1], [W / 2 - 42.7, D - 9.6], [W / 2 + 42.7, D - 9.6]];
// Ours: Odysxi's Sail on the lid, where the sheet keeps the maker's mark (the lid's middle). SCALED: that mark is about 37 × 44, so ours is 40 across.
const SAIL = { path: 'M110 170L110 10A110 160 0 0 0 0 170ZM122 170L122 50A118 120 0 0 1 240 170ZM0 184H240L216 232H24Z', box: [240, 242], size: 40 };

/* ───────────────────────── 2. Curves and outlines ───────────────────────── */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
// centripetal Catmull–Rom through P[1]…P[n−2]; P[0] and P[n−1] only set the end tangents
function spline(P, per) {
  const out = [], tj = (t, p, q) => t + Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9);
  const mix = (p, q, ta, tb, t) => { const k = (t - ta) / (tb - ta); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  for (let i = 0; i + 3 < P.length; i++) {
    const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3], t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    for (let k = 0; k < per; k++) {
      const t = t1 + (t2 - t1) * k / per, a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t);
      out.push(mix(mix(a1, a2, t0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t));
    }
  }
  out.push(P[P.length - 2].slice()); return out;
}
// the front-left corner, dense; the outline is that corner four times, joined by straight sides
const TL = spline([[0, 26], ...CORNER, [26, 0]], 5).map(([u, v]) => [Math.max(0, u), Math.max(0, v)]);
const OUT = [...TL, ...TL.map(([u, v]) => [W - u, v]).reverse(), ...TL.map(([u, v]) => [W - u, D - v]), ...TL.map(([u, v]) => [u, D - v]).reverse()];
// the same outline with the room for the lid's rear edge bitten out of the middle of the rear side
const REAR_AT = TL.length * 3 - 1;                   // the last point of the rear-right corner: the rear side starts here
const V_N = V_H - NOTCH.front;                       // the room's front wall, back from the front edge
const OUT_N = [...OUT.slice(0, REAR_AT + 1), [W / 2 + NOTCH.half, D], [W / 2 + NOTCH.half, V_N], [W / 2 - NOTCH.half, V_N], [W / 2 - NOTCH.half, D], ...OUT.slice(REAR_AT + 1)];
const FLAG_N = OUT_N.map(p => (Math.abs(Math.abs(p[0] - W / 2) - NOTCH.half) < 1e-6 && p[1] < D - 1 ? 0 : 1));   // the bite's inner corners don't follow the edge's shape
// outward normals of a closed loop, whichever way it runs (a loop that runs anticlockwise has (dy, −dx) pointing out)
function loopNormals(pts) {
  let area = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const s = area < 0 ? -1 : 1;
  return pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const n0 = b[1] - a[1], n1 = -(b[0] - a[0]), l = Math.hypot(n0, n1) || 1; return [s * n0 / l, s * n1 / l]; });
}
const ON = loopNormals(OUT), ON_N = loopNormals(OUT_N);
// the edge in section, dense, bottom to top; and how far in the outline stands at a height
const PROF = spline([[5.6, 0], ...EDGE, [6.6, H]], 6).map(([d, y]) => [Math.max(0, d), clamp(y, 0, H)]);
function dSide(y) { for (let i = 1; i < PROF.length; i++) if (PROF[i][1] >= y) { const a = PROF[i - 1], b = PROF[i], k = (y - a[1]) / ((b[1] - a[1]) || 1); return a[0] + (b[0] - a[0]) * clamp(k, 0, 1); } return PROF[PROF.length - 1][0]; }
// k < 1 draws the lid's shoulder tighter, as along the rear; k = 1 is the sides' shape, straight from detail A
const Y_SH = H - 5.38;
const dAt = (y, k = 1) => (k < 1 && y > Y_SH ? k * dSide(Math.max(Y_SH, H - (H - y) / k)) : dSide(y));
const slopeAt = (y, k = 1) => { const e = 0.04; return [dAt(Math.min(H, y + e), k) - dAt(Math.max(0, y - e), k), Math.min(H, y + e) - Math.max(0, y - e)]; };   // (dd, dy) along the edge, going up
const rearK = nv => 1 - (1 - REAR_K) * smooth(0.35, 0.95, nv);       // how tight the shoulder is where the edge faces this way
const heights = (y0, y1) => [y0, ...PROF.map(p => p[1]).filter(y => y > y0 + 0.02 && y < y1 - 0.02), y1];

const circle = (cu, cv, r, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cu + Math.cos(a) * r, cv + Math.sin(a) * r]; });
function rrect(u0, v0, u1, v1, r, n = 6, which = [1, 1, 1, 1]) {      // which corners are rounded: front-left, front-right, rear-right, rear-left
  const pts = [], arc = (cu, cv, a0, on) => { if (!on) { pts.push([cu + Math.cos(a0 + Math.PI / 4) * r * Math.SQRT2, cv + Math.sin(a0 + Math.PI / 4) * r * Math.SQRT2]); return; } for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; pts.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]); } };
  arc(u0 + r, v0 + r, Math.PI, which[0]); arc(u1 - r, v0 + r, -Math.PI / 2, which[1]); arc(u1 - r, v1 - r, 0, which[2]); arc(u0 + r, v1 - r, Math.PI / 2, which[3]);
  return pts;
}
function stadium(c0, c1, half, w, n = 10) {            // long axis along the first coordinate
  const r = w / 2, k = half - r, pts = [];
  for (let i = 0; i <= n; i++) { const a = -Math.PI / 2 + i / n * Math.PI; pts.push([c0 + k + Math.cos(a) * r, c1 + Math.sin(a) * r]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + i / n * Math.PI; pts.push([c0 - k + Math.cos(a) * r, c1 + Math.sin(a) * r]); }
  return pts;
}
const mid2 = pts => { const c = [0, 0]; pts.forEach(p => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; }); return c; };
function clipV(poly, vmax) {                           // keep the part of a loop in front of v = vmax
  const out = [];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], pin = p[1] <= vmax, qin = q[1] <= vmax; if (pin) out.push(p); if (pin !== qin) { const k = (vmax - p[1]) / (q[1] - p[1]); out.push([p[0] + (q[0] - p[0]) * k, vmax]); } });
  return out;
}

/* ───────────────────────── 3. Surfaces ───────────────────────── */
const P3 = (u, v, y) => [u - W / 2, y, D / 2 - v];   // plan and height, to space
const N3 = (nu, nv) => [nu, 0, -nv];
class Mesher {
  constructor() { this.P = []; this.N = []; this.I = []; }
  v(p, n) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); return this.P.length / 3 - 1; }
  tri(a, b, c) {                                       // wound to agree with its normals
    const P = this.P, N = this.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
    if (cx * nx + cy * ny + cz * nz < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  }
  strip(A, B) { const n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.tri(A[i], A[j], B[j]); this.tri(A[i], B[j], B[i]); } }
  fan(R, c) { const n = R.length; for (let i = 0; i < n; i++) this.tri(c, R[i], R[(i + 1) % n]); }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setIndex(this.I); return g; }
}
// one ring of a body: an outline at a height, drawn in by the edge's shape there; drop lowers it (the thumb scoop)
function ring(m, out, ns, flags, y, drop, rear) {
  return out.map((p, i) => {
    const k = rear ? rearK(ns[i][1]) : 1, d = dAt(y, k), [dd, dy] = slopeAt(y, k), l = Math.hypot(dd, dy) || 1;
    const f = flags ? flags[i] : 1, u = p[0] - ns[i][0] * d * f, v = p[1] - ns[i][1] * d * f, n = f ? [ns[i][0] * dy / l, dd / l, -ns[i][1] * dy / l] : N3(ns[i][0], ns[i][1]);
    return m.v(P3(u, v, y - (drop ? drop(u, v, y) : 0)), n);
  });
}
// a flat face from any closed loop: place(p) gives each point its place in space
function face(m, loop, place, n) {
  const pts = loop.filter((p, i) => { const q = loop[(i + loop.length - 1) % loop.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
  const ids = pts.map(p => m.v(place(p), n)), v2 = pts.map(p => new THREE.Vector2(p[0], p[1]));
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(v2, [])) m.tri(ids[a], ids[b], ids[c]);
}
const faceY = (m, loop, y, up) => face(m, loop, p => P3(p[0], p[1], y), [0, up, 0]);
function bandY(m, outer, inner, y, up) { const n = [0, up, 0]; m.strip(outer.map(p => m.v(P3(p[0], p[1], y), n)), inner.map(p => m.v(P3(p[0], p[1], y), n))); }
// a prism standing on the plan: sides, a bevel, a cap. y1 above y0 stands up; below, hangs down
function prismY(m, loop, y0, y1, bevel) {
  const ns = loopNormals(loop), s = Math.sign(y1 - y0), yb = y1 - s * bevel;
  m.strip(loop.map((p, i) => m.v(P3(p[0], p[1], y0), N3(...ns[i]))), loop.map((p, i) => m.v(P3(p[0], p[1], yb), N3(...ns[i]))));
  const top = loop.map((p, i) => [p[0] - ns[i][0] * bevel, p[1] - ns[i][1] * bevel]), bn = i => { const q = N3(...ns[i]), v = [q[0], s, q[2]], l = Math.hypot(...v); return v.map(x => x / l); };
  m.strip(loop.map((p, i) => m.v(P3(p[0], p[1], yb), bn(i))), top.map((p, i) => m.v(P3(p[0], p[1], y1), bn(i))));
  faceY(m, top, y1, s);
}
function dome(m, cu, cv, r, y0, h, n = 40, rings = 7) {      // a foot: a low dome hanging under the base
  let prev = null;
  for (let k = 0; k < rings; k++) {
    const t = k / rings * Math.PI / 2, rr = r * Math.cos(t), y = y0 - h * Math.sin(t);
    const cur = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, nx = Math.cos(a) * Math.cos(t) / r, nz = Math.sin(a) * Math.cos(t) / r, ny = -Math.sin(t) / h, l = Math.hypot(nx, ny, nz); return m.v(P3(cu + Math.cos(a) * rr, cv + Math.sin(a) * rr, y), [nx / l, ny / l, -nz / l]); });
    if (prev) m.strip(prev, cur); prev = cur;
  }
  m.fan(prev, m.v(P3(cu, cv, y0 - h), [0, -1, 0]));
}
// a face on a side wall: loop is (v, y); side −1 is the user's left
const faceX = (m, loop, side) => face(m, loop, p => [side * (W / 2 + 0.004 - dAt(p[1])), p[1], D / 2 - p[0]], [side, 0, 0]);
// a shape in the hinge's own section (a toward the front, b up from the axis), run across a width
function runX(m, poly, x0, x1) {
  const ns = loopNormals(poly), at = (p, x) => [x, Y_H + p[1], D / 2 - (V_H - p[0])], nn = n => [0, n[1], n[0]];
  m.strip(poly.map((p, i) => m.v(at(p, x0), nn(ns[i]))), poly.map((p, i) => m.v(at(p, x1), nn(ns[i]))));
  for (const [x, s] of [[x0, -1], [x1, 1]]) face(m, poly, p => at(p, x), [s, 0, 0]);
}

/* The keyboard, as rows of [width in units]; 78 keys. Arrows are an inverted T of half-height keys. */
const ROWS = [
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],        // esc, F1–F12, Touch ID
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5],        // ` 1–0 - = delete
  [1.5, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],        // tab Q–] \
  [1.75, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.75],       // caps A–' return
  [2.25, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2.25],          // shift Z–/ shift
  [1, 1, 1, 1.25, 5, 1.25, 1],                         // fn control option command space command option, then the arrows
];
function keyRects() {
  const { px, pv, gap, rear } = KEYS, u0 = (W - 14.5 * px + gap) / 2, vTop = D - rear, out = [];
  ROWS.forEach((row, r) => {
    let o = 0; const v1 = vTop - r * pv, v0 = v1 - (pv - gap);
    for (const w of row) { out.push([u0 + o * px, v0, u0 + (o + w) * px - gap, v1]); o += w; }
    if (r === 5) { const half = (pv - gap - 0.9) / 2, a = u0 + o * px;        // ← ↑↓ →
      out.push([a, v0, a + px - gap, v0 + half], [a + px, v0, a + 2 * px - gap, v0 + half], [a + px, v1 - half, a + 2 * px - gap, v1], [a + 2 * px, v0, a + 3 * px - gap, v0 + half]); }
  });
  return out;
}
const KEY_RECTS = keyRects();

/* The legends (2026-11-17, Chief), EST: what an ANSI Mac keyboard of this layout prints, in KEY_RECTS' order (the arrows
   ← ↓ ↑ →). One kind a key: c a letter, centred; p a pair, the shifted sign over the plain one; f a function key, its icon
   over its name; t a word in a corner; s a sign in a corner; m a modifier, its sign over its word. The icons and signs are
   drawn here as paths, so no font is asked for them; the words are set in the system's sans. */
const LEGENDS = [
  { t: 'esc', at: 'bl' }, ...['sunS', 'sunL', 'mission', 'search', 'mic', 'moon', 'rew', 'play', 'ffw', 'mute', 'volD', 'volU'].map((icon, i) => ({ f: 'F' + (i + 1), icon })), { touch: true },
  ...[['~', '`'], ['!', '1'], ['@', '2'], ['#', '3'], ['$', '4'], ['%', '5'], ['^', '6'], ['&', '7'], ['*', '8'], ['(', '9'], [')', '0'], ['_', '-'], ['+', '=']].map((p) => ({ p })), { s: 'delete', at: 'br' },
  { s: 'tab', at: 'bl' }, ...'QWERTYUIOP'.split('').map((c) => ({ c })), { p: ['{', '['] }, { p: ['}', ']'] }, { p: ['|', '\\'] },
  { s: 'caps', at: 'bl', dot: true }, ...'ASDFGHJKL'.split('').map((c) => ({ c })), { p: [':', ';'] }, { p: ['"', "'"] }, { s: 'return', at: 'br' },
  { s: 'shift', at: 'bl' }, ...'ZXCVBNM'.split('').map((c) => ({ c })), { p: ['<', ','] }, { p: ['>', '.'] }, { p: ['?', '/'] }, { s: 'shift', at: 'br' },
  { m: 'fn', sign: 'globe' }, { m: 'control', sign: 'control' }, { m: 'option', sign: 'option' }, { m: 'command', sign: 'command' }, {},
  { m: 'command', sign: 'command', right: true }, { m: 'option', sign: 'option', right: true },
  { arrow: 'left' }, { arrow: 'down' }, { arrow: 'up' }, { arrow: 'right' },
];
if (LEGENDS.length !== KEY_RECTS.length) throw new Error('a legend for every key: ' + LEGENDS.length + ' for ' + KEY_RECTS.length);
// one sheet the size of the keyboard, white on clear: its material gives the legends their colour, so a paint can turn them dark
function legendSheet(K = 12) {
  const U0 = Math.min(...KEY_RECTS.map((k) => k[0])), U1 = Math.max(...KEY_RECTS.map((k) => k[2]));
  const V0 = Math.min(...KEY_RECTS.map((k) => k[1])), V1 = Math.max(...KEY_RECTS.map((k) => k[3]));
  const c = document.createElement('canvas'); c.width = Math.ceil((U1 - U0) * K); c.height = Math.ceil((V1 - V0) * K);
  const x = c.getContext('2d'), X = (u) => (u - U0) * K, Y = (v) => (V1 - v) * K, SANS = '"SF Pro Text", -apple-system, "Helvetica Neue", Helvetica, Arial, sans-serif';
  x.fillStyle = x.strokeStyle = '#fff'; x.lineCap = x.lineJoin = 'round';
  const text = (s, px, cx, cy, align = 'center', base = 'alphabetic') => { x.font = '400 ' + (px * K).toFixed(1) + 'px ' + SANS; x.textAlign = align; x.textBaseline = base; x.fillText(s, cx, cy); };
  const line = (w) => { x.lineWidth = w * K; };
  // the signs and icons, each drawn about (cx, cy) at size r millimetres
  const sign = {
    shift(cx, cy, r) { line(0.16); x.beginPath(); x.moveTo(cx, cy - r); x.lineTo(cx + r, cy); x.lineTo(cx + r * .45, cy); x.lineTo(cx + r * .45, cy + r); x.lineTo(cx - r * .45, cy + r); x.lineTo(cx - r * .45, cy); x.lineTo(cx - r, cy); x.closePath(); x.stroke(); },
    caps(cx, cy, r) { sign.shift(cx, cy - r * .25, r * .8); x.strokeRect(cx - r * .36, cy + r * .9, r * .72, r * .18); },
    tab(cx, cy, r) { line(0.16); x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx + r * .7, cy); x.moveTo(cx + r * .25, cy - r * .45); x.lineTo(cx + r * .7, cy); x.lineTo(cx + r * .25, cy + r * .45); x.moveTo(cx + r, cy - r * .55); x.lineTo(cx + r, cy + r * .55); x.stroke(); },
    delete(cx, cy, r) { line(0.15); x.beginPath(); x.moveTo(cx - r, cy); x.lineTo(cx - r * .45, cy - r * .6); x.lineTo(cx + r, cy - r * .6); x.lineTo(cx + r, cy + r * .6); x.lineTo(cx - r * .45, cy + r * .6); x.closePath(); x.stroke();
      x.beginPath(); x.moveTo(cx - r * .05, cy - r * .28); x.lineTo(cx + r * .55, cy + r * .28); x.moveTo(cx + r * .55, cy - r * .28); x.lineTo(cx - r * .05, cy + r * .28); x.stroke(); },
    return(cx, cy, r) { line(0.16); x.beginPath(); x.moveTo(cx + r, cy - r * .7); x.lineTo(cx + r, cy + r * .2); x.lineTo(cx - r, cy + r * .2); x.moveTo(cx - r * .55, cy - r * .25); x.lineTo(cx - r, cy + r * .2); x.lineTo(cx - r * .55, cy + r * .65); x.stroke(); },
    control(cx, cy, r) { line(0.15); x.beginPath(); x.moveTo(cx - r * .6, cy + r * .3); x.lineTo(cx, cy - r * .35); x.lineTo(cx + r * .6, cy + r * .3); x.stroke(); },
    option(cx, cy, r) { line(0.15); x.beginPath(); x.moveTo(cx - r, cy - r * .5); x.lineTo(cx - r * .35, cy - r * .5); x.lineTo(cx + r * .35, cy + r * .5); x.lineTo(cx + r, cy + r * .5); x.moveTo(cx + r * .1, cy - r * .5); x.lineTo(cx + r, cy - r * .5); x.stroke(); },
    command(cx, cy, r) { line(0.14); const h = r * .32, q = r * .38; x.beginPath();
      x.moveTo(cx - h - q, cy - h); x.lineTo(cx + h + q, cy - h); x.moveTo(cx - h - q, cy + h); x.lineTo(cx + h + q, cy + h);
      x.moveTo(cx - h, cy - h - q); x.lineTo(cx - h, cy + h + q); x.moveTo(cx + h, cy - h - q); x.lineTo(cx + h, cy + h + q); x.stroke();
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const ox = cx + sx * (h + q / 2), oy = cy + sy * (h + q / 2); x.beginPath(); x.arc(ox, oy, q / 2, 0, Math.PI * 2); x.stroke(); } },
    globe(cx, cy, r) { line(0.12); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.moveTo(cx - r, cy); x.lineTo(cx + r, cy); x.stroke(); x.beginPath(); x.ellipse(cx, cy, r * .42, r, 0, 0, Math.PI * 2); x.stroke(); },
  };
  const tri = (cx, cy, r, a) => { x.beginPath(); for (let i = 0; i < 3; i++) { const t = a + i * Math.PI * 2 / 3; x[i ? 'lineTo' : 'moveTo'](cx + Math.cos(t) * r, cy + Math.sin(t) * r); } x.closePath(); x.fill(); };
  const speaker = (cx, cy, r) => { x.beginPath(); x.moveTo(cx - r, cy - r * .35); x.lineTo(cx - r * .55, cy - r * .35); x.lineTo(cx, cy - r * .85); x.lineTo(cx, cy + r * .85); x.lineTo(cx - r * .55, cy + r * .35); x.lineTo(cx - r, cy + r * .35); x.closePath(); x.stroke(); };
  const icon = {
    sunS(cx, cy, r) { line(0.13); x.beginPath(); x.arc(cx, cy, r * .3, 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; x.beginPath(); x.moveTo(cx + Math.cos(t) * r * .55, cy + Math.sin(t) * r * .55); x.lineTo(cx + Math.cos(t) * r * .7, cy + Math.sin(t) * r * .7); x.stroke(); } },
    sunL(cx, cy, r) { line(0.13); x.beginPath(); x.arc(cx, cy, r * .36, 0, Math.PI * 2); x.stroke(); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4; x.beginPath(); x.moveTo(cx + Math.cos(t) * r * .6, cy + Math.sin(t) * r * .6); x.lineTo(cx + Math.cos(t) * r, cy + Math.sin(t) * r); x.stroke(); } },
    mission(cx, cy, r) { line(0.12); x.strokeRect(cx - r, cy - r * .7, r * .85, r * .6); x.strokeRect(cx + r * .15, cy - r * .7, r * .85, r * .6); x.strokeRect(cx - r, cy + r * .1, r * 2, r * .6); },
    search(cx, cy, r) { line(0.14); x.beginPath(); x.arc(cx - r * .15, cy - r * .15, r * .55, 0, Math.PI * 2); x.moveTo(cx + r * .25, cy + r * .25); x.lineTo(cx + r * .8, cy + r * .8); x.stroke(); },
    mic(cx, cy, r) { line(0.13); x.beginPath(); x.roundRect(cx - r * .3, cy - r, r * .6, r * 1.2, r * .3); x.stroke(); x.beginPath(); x.arc(cx, cy - r * .1, r * .6, 0, Math.PI); x.moveTo(cx, cy + r * .5); x.lineTo(cx, cy + r * .9); x.stroke(); },
    moon(cx, cy, r) { x.beginPath(); x.arc(cx, cy, r * .75, 0, Math.PI * 2); x.fill(); x.save(); x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(cx + r * .4, cy - r * .3, r * .62, 0, Math.PI * 2); x.fill(); x.restore(); },
    rew(cx, cy, r) { tri(cx - r * .45, cy, r * .5, Math.PI); tri(cx + r * .3, cy, r * .5, Math.PI); },
    play(cx, cy, r) { tri(cx - r * .45, cy, r * .55, 0); x.fillRect(cx + r * .25, cy - r * .5, r * .2, r); x.fillRect(cx + r * .6, cy - r * .5, r * .2, r); },
    ffw(cx, cy, r) { tri(cx - r * .3, cy, r * .5, 0); tri(cx + r * .45, cy, r * .5, 0); },
    mute(cx, cy, r) { line(0.12); speaker(cx - r * .2, cy, r * .7); x.beginPath(); x.moveTo(cx - r * .8, cy - r * .8); x.lineTo(cx + r * .8, cy + r * .8); x.stroke(); },
    volD(cx, cy, r) { line(0.12); speaker(cx - r * .3, cy, r * .7); x.beginPath(); x.arc(cx - r * .2, cy, r * .55, -Math.PI / 4, Math.PI / 4); x.stroke(); },
    volU(cx, cy, r) { line(0.12); speaker(cx - r * .45, cy, r * .65); for (const k of [.45, .75, 1.05]) { x.beginPath(); x.arc(cx - r * .35, cy, r * k, -Math.PI / 4, Math.PI / 4); x.stroke(); } },
  };
  KEY_RECTS.forEach(([u0, v0, u1, v1], i) => {
    const L = LEGENDS[i], l = X(u0), r = X(u1), top = Y(v1), bot = Y(v0), w = r - l, h = bot - top, cx = (l + r) / 2, cy = (top + bot) / 2, pad = 1.3 * K;
    if (L.c) text(L.c, 3.2, cx, cy, 'center', 'middle');
    else if (L.p) { text(L.p[0], 2.3, cx, cy - .32 * h, 'center', 'middle'); text(L.p[1], 2.9, cx, cy + .2 * h, 'center', 'middle'); }
    else if (L.f) { icon[L.icon](cx, cy - .14 * h, 1.25 * K); text(L.f, 1.45, cx, bot - pad * .8, 'center', 'alphabetic'); }
    else if (L.t) text(L.t, 1.75, l + pad, bot - pad, 'left', 'alphabetic');
    else if (L.s) { const sx = L.at === 'br' ? r - pad - .9 * K : l + pad + .9 * K; sign[L.s](sx, bot - pad - .8 * K, .9 * K); if (L.dot) { x.beginPath(); x.arc(l + pad + .25 * K, top + pad + .25 * K, .32 * K, 0, Math.PI * 2); x.fill(); } }
    else if (L.m) {
      // a left-hand modifier prints its sign and its word on its right side, a right-hand one on its left, as a Mac's do
      const sr = 1.05 * K, sx = L.right ? l + pad + sr : r - pad - sr;
      sign[L.sign](sx, top + pad + sr, sr);
      text(L.m, 1.45, L.right ? l + pad : r - pad, bot - pad * .8, L.right ? 'left' : 'right', 'alphabetic'); }
    else if (L.arrow) tri(cx, cy, .9 * K, { left: Math.PI, right: 0, up: -Math.PI / 2, down: Math.PI / 2 }[L.arrow]);
    else if (L.touch) { line(0.1); x.globalAlpha = 0.35; x.beginPath(); x.arc(cx, cy, Math.min(w, h) * .36, 0, Math.PI * 2); x.stroke(); x.globalAlpha = 1; }
  });
  return { canvas: c, u0: U0, u1: U1, v0: V0, v1: V1 };
}
const PAD_RECT = [(W - PAD.w) / 2, PAD.front, (W + PAD.w) / 2, PAD.front + PAD.h];
const SCREEN_RECT = [(W - SCREEN.w) / 2, SCREEN.top, (W + SCREEN.w) / 2, SCREEN.top + SCREEN.h];   // on the lid's underside: v from its front edge, which is the display's top

// The lid's rear edge in the hinge's own section (a toward the front, b up from the axis), as two closed shapes that share the
// line a = 0: the metal (the rear wall, then round under the axis at the wall's own distance, so it turns in place) and the dark
// front (round, 1.95 about the axis, then a neck up to the lid's underside).
function barrelSection() {
  const top = Y_LID - Y_H, R = HINGE.back, r = BARREL.r;
  const arc = (r0, r1, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = (a0 + (a1 - a0) * t) * Math.PI / 180, q = r0 + (r1 - r0) * smooth(0, 1, t); return [Math.cos(a) * q, Math.sin(a) * q]; });
  const metal = [[0, top], [-R, top], ...arc(R, R, 180, 270, 14)];
  const dark = [...arc(R, r, 270, 360, 14), ...arc(r, r, 0, 78, 10).slice(1), [0.35, top], [0, top]];
  return [metal, dark];
}
// How far the lid can open, worked out from this model: the angle at which some point of its rear edge would first enter the
// base (its floor under the hinge, or the room's front wall) or meet the table the feet stand on. Apple publishes no figure.
function lidLimit() {
  const [metal, dark] = barrelSection(), pts = [...metal, ...dark];
  for (const y of heights(Y_LID, H)) pts.push([-HINGE.back + dAt(y, REAR_K), y - Y_H]);                 // the rear shoulder
  for (let a = -HINGE.back + dAt(H, REAR_K); a < 30; a += 0.5) pts.push([a, H - Y_H]);                    // the top, near the hinge
  const dense = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 6) for (let k = 0; k < 4; k++) dense.push([p[0] + (q[0] - p[0]) * k / 4, p[1] + (q[1] - p[1]) * k / 4]); else dense.push(p); });
  const inBase = (a, y) => (y >= -FOOT.h ? (y >= 0 && y <= Y_LIP && a >= -HINGE.back + dAt(y) + 0.02) || (y >= 0 && y <= Y_DECK && a >= NOTCH.front + 0.02) : true);
  for (let t = 0; t <= 150; t += 0.25) { const c = Math.cos(t * Math.PI / 180), s = Math.sin(t * Math.PI / 180); if (dense.some(([a, b]) => inBase(a * c - b * s, Y_H + a * s + b * c))) return t - 0.25; }
  return 150;
}
const LID_CLEAR = lidLimit(), LID_MAX = Math.min(135, Math.floor(LID_CLEAR));   // 135 at most: about where such hinges stop (EST)

/* Build every part. Two sets: the base, which stays, and the lid, which turns about the hinge. */
function build() {
  const base = {}, lid = {}, B = k => base[k] || (base[k] = new Mesher()), Lm = k => lid[k] || (lid[k] = new Mesher());

  // the base: a tray to the rear lip's height, then the rest with room bitten out for the lid's rear edge
  { const m = B('body'); let prev = null;
    for (const y of heights(0, Y_LIP)) { const cur = ring(m, OUT, ON, null, y); if (prev) m.strip(prev, cur); prev = cur; }
    const d0 = dAt(0); faceY(m, OUT.map((p, i) => [p[0] - ON[i][0] * d0, p[1] - ON[i][1] * d0]), 0, -1);
    const dl = dAt(Y_LIP); faceY(m, OUT.map((p, i) => [p[0] - ON[i][0] * dl, p[1] - ON[i][1] * dl]), Y_LIP, 1);
    // the thumb scoop lowers the top of the front edge, in the middle
    const scoop = (u, v, y) => (v < 4 ? SCOOP.deep * (1 - smooth(SCOOP.half - 8, SCOOP.half, Math.abs(u - W / 2))) * smooth(Y_DECK - 2.2, Y_DECK, y) : 0);
    prev = null; for (const y of heights(Y_LIP, Y_DECK)) { const cur = ring(m, OUT_N, ON_N, FLAG_N, y, scoop); if (prev) m.strip(prev, cur); prev = cur; }
    const dk = dAt(Y_DECK), edge = OUT_N.map((p, i) => [p[0] - ON_N[i][0] * dk * FLAG_N[i], p[1] - ON_N[i][1] * dk * FLAG_N[i]]), inner = OUT_N.map((p, i) => [p[0] - ON_N[i][0] * (dk + 2.4) * FLAG_N[i], p[1] - ON_N[i][1] * (dk + 2.4) * FLAG_N[i]]);
    const up = [0, 1, 0]; m.strip(edge.map(p => m.v(P3(p[0], p[1], Y_DECK - scoop(p[0], p[1], Y_DECK)), up)), inner.map(p => m.v(P3(p[0], p[1], Y_DECK), up)));
    faceY(m, inner, Y_DECK, 1);
  }
  // the deck: keys in their wells, the trackpad
  const e = 0.006;
  for (const [u0, v0, u1, v1] of KEY_RECTS) {
    faceY(B('dark'), rrect(u0 - 0.3, v0 - 0.3, u1 + 0.3, v1 + 0.3, KEYS.r + 0.3, 4), Y_DECK + e, 1);
    prismY(B('key'), rrect(u0, v0, u1, v1, KEYS.r, 4), Y_DECK - 0.2, Y_DECK + 0.26, 0.2);
  }
  { const [u0, v0, u1, v1] = PAD_RECT; bandY(B('dark'), rrect(u0, v0, u1, v1, PAD.r, 8), rrect(u0 + 0.22, v0 + 0.22, u1 - 0.22, v1 - 0.22, PAD.r - 0.22, 8), Y_DECK + e, 1); faceY(B('pad'), rrect(u0 + 0.22, v0 + 0.22, u1 - 0.22, v1 - 0.22, PAD.r - 0.22, 8), Y_DECK + e / 2, 1); }
  // under it: four feet, each in its ring; eight screws
  for (const [cu, cv] of [[FOOT.inset, FOOT.inset], [W - FOOT.inset, FOOT.inset], [FOOT.inset, D - FOOT.inset], [W - FOOT.inset, D - FOOT.inset]]) {
    dome(B('foot'), cu, cv, FOOT.r, 0, FOOT.h);
    bandY(B('line'), circle(cu, cv, FOOT.ring, 64), circle(cu, cv, FOOT.ring - 0.18, 64), -e, -1);
  }
  for (const [cu, cv] of SCREWS) { bandY(B('line'), circle(cu, cv, 1.9, 24), circle(cu, cv, 1.72, 24), -e, -1); faceY(B('dark'), circle(cu, cv, 0.95, 16), -e, -1); }
  // its sides: a speaker each side; on the user's left, the jack and two USB-C
  for (const side of [-1, 1]) faceX(B('grille'), stadium(D / 2 - SPEAKER.at, SPEAKER.y, SPEAKER.len / 2, SPEAKER.h), side);
  faceX(B('dark'), circle(D / 2 - JACK.at, JACK.y, JACK.r, 24), -1);
  for (const at of USBC.at) faceX(B('dark'), stadium(D / 2 - at, USBC.y, USBC.w / 2, USBC.h), -1);

  // the lid: a plate with the same shoulder as the base, the other way up; tighter along the rear
  { const m = Lm('body'); let prev = null; const at = (y, extra = 0) => OUT.map((p, i) => { const d = dAt(y, rearK(ON[i][1])) + extra; return [p[0] - ON[i][0] * d, p[1] - ON[i][1] * d]; });
    for (const y of heights(Y_LID, H)) { const cur = ring(m, OUT, ON, null, y, null, true); if (prev) m.strip(prev, cur); prev = cur; }
    faceY(m, at(H), H, 1); faceY(m, at(Y_LID), Y_LID, -1);
    // its underside: the glass, the lit area with its two rounded top corners, the camera
    faceY(Lm('glass'), clipV(at(Y_LID, 1.1), V_H - 0.4), Y_LID - e, -1);
    const [u0, v0, u1, v1] = SCREEN_RECT; faceY(Lm('screen'), rrect(u0, v0, u1, v1, SCREEN.r, 8, [1, 1, 0, 0]), Y_LID - 2 * e, -1);
    faceY(Lm('lens'), circle(W / 2, CAMERA.v, CAMERA.r, 24), Y_LID - 2 * e, -1);
  }
  // across the middle its rear edge runs down round the hinge: metal outside, dark where it faces you when the lid is open
  { const [metal, dark] = barrelSection(); runX(Lm('body'), metal, -BARREL.half, BARREL.half); runX(Lm('hinge'), dark, -BARREL.half, BARREL.half); }
  return { base, lid };
}

/* ───────────────────────── 4. The mark: Odysxi's Sail, as a polished inlay ─────────────────────────
   Its shape is drawn once into a map of distance from its outline. On the lid, a polished inlay shows the lamp where the
   lamp is over it, and its rounded edge shows the lamp where the edge faces it: the same light as Turn on the phone. */
function sailField(N = 512, range = 3, size = SAIL.size) {   // size: the Sail's width in millimetres (the fitting room's phone wears it smaller)
  const S = size, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d');
  const k = S / Math.max(...SAIL.box) * N / (S + 2 * range + 1), ox = (N - SAIL.box[0] * k) / 2, oy = (N - SAIL.box[1] * k) / 2;
  x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.setTransform(k, 0, 0, k, ox, oy); x.fillStyle = '#fff'; x.fill(new Path2D(SAIL.path)); x.setTransform(1, 0, 0, 1, 0, 0);
  const a = x.getImageData(0, 0, N, N).data, INF = 1e20;
  const edt = inside => {                              // exact squared distance to the nearest pixel that is (not) inside
    const g = new Float64Array(N * N); for (let i = 0; i < N * N; i++) g[i] = (a[i * 4] > 127) === inside ? 0 : INF;
    const f = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
    const pass = (get, set) => { let q = 0; v[0] = 0; z[0] = -INF; z[1] = INF; for (let i = 0; i < N; i++) f[i] = get(i);
      for (let i = 1; i < N; i++) { let s; do { const p = v[q]; s = ((f[i] + i * i) - (f[p] + p * p)) / (2 * i - 2 * p); } while (s <= z[q] && --q >= 0); q++; v[q] = i; z[q] = s; z[q + 1] = INF; }
      q = 0; for (let i = 0; i < N; i++) { while (z[q + 1] < i) q++; const p = v[q]; d[i] = (i - p) * (i - p) + f[p]; } for (let i = 0; i < N; i++) set(i, d[i]); };
    for (let col = 0; col < N; col++) pass(i => g[i * N + col], (i, val) => { g[i * N + col] = val; });
    for (let row = 0; row < N; row++) pass(i => g[row * N + i], (i, val) => { g[row * N + i] = val; });
    return g;
  };
  const dIn = edt(true), dOut = edt(false), mmPx = (S + 2 * range + 1) / N, img = x.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { const sd = (Math.sqrt(dIn[i]) - Math.sqrt(dOut[i])) * mmPx, t = clamp(sd / range * 0.5 + 0.5, 0, 1) * 255; img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = t; img.data[i * 4 + 3] = 255; }
  x.putImageData(img, 0, 0);
  return { canvas: c, span: S + 2 * range + 1, range };
}

/* ───────────────────────── 5. Light and paint ───────────────────────── */
// The studio, drawn in code (as for the phone): soft lights round the camera's axis, tall strips to the sides.
function studio() {
  const s = new THREE.Scene(), lamp = (w, h, x, y, z, i, t = [1, 0.985, 0.965]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(i * t[0], i * t[1], i * t[2]); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(70, 70, 70), new THREE.MeshBasicMaterial({ side: THREE.BackSide })); room.material.color.setRGB(0.5, 0.49, 0.475); s.add(room);
  lamp(14, 24, -12, 2, 17, 3.0); lamp(14, 24, 12, 2, 17, 3.0); lamp(30, 8, 0, 19, 8, 3.6);
  lamp(4, 28, -24, 0, -1, 6.5); lamp(4, 28, 24, 0, -1, 6.5); lamp(34, 22, 0, 0, -26, 1.1); lamp(44, 44, 0, -22, 0, 0.85);
  return s;
}
// The paints are ours, as on the phone: none is Apple's. Each stands on its own ground.
// Titanium is not a paint: it is the metal itself, polished (the phone's Titanium shell, with the same figures).
const PAINTS = [
  { key: 'titanium', name: 'Titanium', paint: '#bdb9b4', ground: '#dedbd6', ink: 'dark', metal: { metalness: 1, roughness: 0.36, room: 0.9 }, keys: '#1d1d1f' },   // rougher than the phone's polish, so a flat lid spreads the light; its keys are dark
  { key: 'beige', name: 'Beige', paint: '#cbc1b1', ground: '#efe7d8', ink: 'dark' },
  { key: 'chalk', name: 'Chalk', paint: '#d4d4d4', ground: '#fdfdfc', ink: 'dark' },
  { key: 'mist', name: 'Mist', paint: '#a9aaac', ground: '#dadada', ink: 'dark' },
  { key: 'lichen', name: 'Lichen', paint: '#8b8d85', ground: '#a7a89d', ink: 'dark' },
  { key: 'haze', name: 'Haze', paint: '#7b808d', ground: '#b9becb', ink: 'dark' },
  { key: 'slate', name: 'Slate', paint: '#3f4447', ground: '#5a5a5a', ink: 'light' },
  { key: 'ink', name: 'Ink', paint: '#111112', ground: '#201f1f', ink: 'light' },
];
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const hexOf = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const toward = (h, target, k) => hexOf(rgb(h).map(v => v + (target - v) * k));
const KIT = {
  body: { color: '#cbc1b1', metalness: 0.95, roughness: 0.5 },          // blasted, then anodised
  key: { color: '#e4ddd0', metalness: 0, roughness: 0.72 },
  pad: { color: '#cbc1b1', metalness: 0.35, roughness: 0.36 },
  foot: { color: '#b9af9f', metalness: 0, roughness: 0.85 },
  hinge: { color: '#1b1b1d', metalness: 0, roughness: 0.7 },
  dark: { color: '#0c0c0d', metalness: 0, roughness: 0.65 },
  grille: { color: '#161616', metalness: 0.4, roughness: 0.6 },
  line: { color: '#5a554c', metalness: 0.6, roughness: 0.5 },
  glass: { color: '#050505', metalness: 0, roughness: 0.14, envMapIntensity: 0.12 },   // coated glass: it shows the room faintly
  screen: { color: '#0d0d10', metalness: 0, roughness: 0.2, envMapIntensity: 0.12 },
  lens: { color: '#07070a', metalness: 0, roughness: 0.2, envMapIntensity: 0.3 },
};
const LAMP = { height: 70, power: 950 * (70 / 30) * (70 / 30) };       // the lamp you carry: as bright on the lid as the phone's was on its back

class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000, 0);
    const scene = this.scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(studio(), 0.02).texture; pm.dispose();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 4000);
    this.mats = {}; for (const k in KIT) this.mats[k] = new THREE.MeshPhysicalMaterial(KIT[k]);
    // each material is given the room itself, so that its own share of it (envMapIntensity) counts: three.js ignores that share for a scene's room
    for (const k in this.mats) this.mats[k].envMap = scene.environment;
    const parts = build();
    this.base = new THREE.Group(); scene.add(this.base);
    for (const k in parts.base) this.base.add(new THREE.Mesh(parts.base[k].geometry(), this.mats[k]));
    { const g = legendSheet(), tex = new THREE.CanvasTexture(g.canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = r.capabilities.getMaxAnisotropy();
      this.legend = new THREE.MeshStandardMaterial({ color: '#c4c4c4', map: tex, transparent: true, roughness: 0.6, metalness: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(g.u1 - g.u0, g.v1 - g.v0), this.legend); sheet.rotation.x = -Math.PI / 2;   // lying flat, its top toward the rear
      sheet.position.set((g.u0 + g.u1) / 2 - W / 2, Y_DECK + 0.27, D / 2 - (g.v0 + g.v1) / 2); sheet.renderOrder = 1; this.base.add(sheet); }   // on the key tops (prismY: Y_DECK + 0.26)
    // the lid hangs on the hinge's axis: its parts are built closed, then moved so the axis is their origin
    this.hinge = new THREE.Vector3(0, Y_H, D / 2 - V_H);
    this.lid = new THREE.Group(); this.lid.position.copy(this.hinge); scene.add(this.lid);
    for (const k in parts.lid) { const g = parts.lid[k].geometry(); g.translate(-this.hinge.x, -this.hinge.y, -this.hinge.z); this.lid.add(new THREE.Mesh(g, this.mats[k])); }
    // the mark, on the lid's top
    const f = sailField(), tex = new THREE.CanvasTexture(f.canvas); tex.colorSpace = THREE.NoColorSpace; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter;
    this.mark = new THREE.ShaderMaterial({
      uniforms: { uSd: { value: tex }, uLamp: { value: new THREE.Vector3(0, 0, 60) }, uFace: { value: new THREE.Vector3(0.3, 0.3, 0.3) }, uGain: { value: 1 } },
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `varying vec2 vP; uniform sampler2D uSd; uniform vec3 uLamp, uFace; uniform float uGain;
const float SPAN = ${f.span.toFixed(3)}, RANGE = ${f.range.toFixed(3)};
float sdAt(vec2 p){ return (texture2D(uSd, p / SPAN + .5).r - .5) * 2. * RANGE; }      // millimetres from the outline, negative inside
void main(){
  float sd = sdAt(vP), e = .14, h = max(uLamp.z, 1.), lit = smoothstep(2., 12., uLamp.z) * uGain;   // a lamp behind the lid lights nothing here
  vec2 n = normalize(vec2(sdAt(vP + vec2(e, 0.)) - sdAt(vP - vec2(e, 0.)), sdAt(vP + vec2(0., e)) - sdAt(vP - vec2(0., e))) + 1e-5);
  vec2 c = vP - sd * n, v = (uLamp.xy - c) / h, vp = (uLamp.xy - vP) / h;                 // the nearest point of the edge, and the lamp seen from it
  float tang = dot(v, vec2(-n.y, n.x)), along = dot(v, n);
  float g = exp(-pow(tang / .13, 2.)) * smoothstep(-.1, .28, along) / pow(1. + dot(v, v), 1.15);   // a rounded edge shows the lamp only where it faces it
  float sg = max(.14, .6 * length(fwidth(vP))), w = exp(-pow(sd / sg, 2.));
  float aa = fwidth(sd), inside = smoothstep(aa, -aa, sd);
  vec3 col = (uFace + vec3(.5) * exp(-dot(vp, vp) / .045) * lit) * inside + vec3(w * .07) + vec3(g * w * 1.3 * lit);
  gl_FragColor = vec4(col, inside);
}`,
      transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    // a square lying on the lid's top: its own up is toward the lid's front edge, which is the top when the lid stands open
    this.markMesh = new THREE.Mesh(new THREE.PlaneGeometry(f.span, f.span), this.mark); this.markMesh.rotation.x = -Math.PI / 2; this.markMesh.rotation.z = Math.PI;
    this.markMesh.position.set(0, H + 0.02 - this.hinge.y, -this.hinge.z); this.markMesh.renderOrder = 2; this.lid.add(this.markMesh);
    this.lamp = new THREE.PointLight(0xffffff, LAMP.power, 0, 2); scene.add(this.lamp);
    this.w = this.h = 0; this.lost = false; this.gain = 1; this.paint(PAINTS[0]); this.open(0);
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new Event('stage-lost')); });
  }
  paint(p) {
    const m = this.mats, dark = rgb(p.paint).reduce((a, b) => a + b) / 3 < 0.2;
    const metal = p.metal || { metalness: 0.95, roughness: 0.5, room: 1 };       // a paint is blasted, then anodised
    m.body.color.set(p.paint); m.body.metalness = metal.metalness; m.body.roughness = metal.roughness; m.body.envMapIntensity = metal.room;
    m.pad.color.set(toward(p.paint, 1, 0.03));
    m.key.color.set(p.keys || (dark ? toward(p.paint, 1, 0.16) : toward(p.paint, 1, 0.42)));          // the keys: the paint, lightened (their real colour is not in what Apple publishes)
    this.legend.color.set(rgb('#' + m.key.color.getHexString()).reduce((a, b) => a + b) / 3 < 0.5 ? '#c4c4c4' : '#2b2b2b');   // the legends: light on dark keys, dark on light ones
    m.foot.color.set(toward(p.paint, 0, 0.1)); m.line.color.set(toward(p.paint, 0, 0.5));
    this.mark.uniforms.uFace.value.set(...rgb(dark ? toward(p.paint, 1, 0.1) : toward(p.paint, 0, 0.4)));
  }
  open(deg) { this.angle = clamp(deg, 0, LID_MAX); this.lid.rotation.x = -this.angle * Math.PI / 180; }   // the front edge rises, about the sheet's axis
  light(gain) { this.gain = gain; }
  // view: yaw and pitch in degrees, a target, how many millimetres half the height shows; lamp: where it is on the view's plane (mm from the target)
  draw(view, w, h, lamp) {
    if (this.lost || !w || !h) return; const r = this.r;
    if (w !== this.w || h !== this.h) { r.setSize(w, h, false); this.w = w; this.h = h; }
    const ya = view.yaw * Math.PI / 180, pa = view.pitch * Math.PI / 180, dir = new THREE.Vector3(Math.sin(ya) * Math.cos(pa), Math.sin(pa), Math.cos(ya) * Math.cos(pa));
    const c = this.cam, t = new THREE.Vector3(...view.target); c.position.copy(t).addScaledVector(dir, 1500); c.up.set(0, 1, 0); c.lookAt(t);
    c.left = -view.half * w / h; c.right = view.half * w / h; c.top = view.half; c.bottom = -view.half; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
    const L = t.clone().addScaledVector(right, lamp[0]).addScaledVector(up, lamp[1]).addScaledVector(dir, lamp[2]);
    this.lamp.position.copy(L); this.lamp.intensity = LAMP.power * this.gain;
    this.dir = dir; this.lid.updateMatrixWorld(true); const local = this.markMesh.worldToLocal(L.clone());   // the lamp, as the mark sees it
    this.mark.uniforms.uLamp.value.copy(local); this.mark.uniforms.uGain.value = this.gain;
    this.w = w; this.h = h; r.render(this.scene, c);
  }
  // The lit area as the last draw left it on the page: its top-left, top-right and bottom-left corners in CSS pixels, and how
  // squarely the glass faces you (1 head on, 0 edge on, below 0 from behind). An orthographic view of a flat plane is an affine
  // map, so three corners place a web page on it exactly.
  screenOnPage() {
    const [u0, v0, u1, v1] = SCREEN_RECT, at = (u, v) => { const p = new THREE.Vector3(...P3(u, v, Y_LID)).sub(this.hinge).applyMatrix4(this.lid.matrixWorld).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; };
    const n = new THREE.Vector3(0, -1, 0).transformDirection(this.lid.matrixWorld);
    return { tl: at(u0, v0), tr: at(u1, v0), bl: at(u0, v1), facing: this.dir ? n.dot(this.dir) : 0 };
  }
  // what the model itself measures, for the checks: boxes in millimetres
  measure() {
    // boxes from the points themselves, where they stand now (a turned lid's box is not its closed box, turned)
    const w = new THREE.Vector3(), grow = (b, m) => { m.updateMatrixWorld(true); const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) b.expandByPoint(w.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld)); return b; };
    const box = o => { o.updateMatrixWorld(true); const b = new THREE.Box3(); o.traverse(m => { if (m.isMesh && m !== this.markMesh) grow(b, m); }); return b; };
    const part = (group, key) => grow(new THREE.Box3(), group.children.find(x => x.material === this.mats[key]));
    const size = b => [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].map(v => +v.toFixed(3));
    // the gap, read from two flat surfaces: the glass under the lid and the trackpad on the deck (each sits a few microns off its plane)
    const underside = () => part(this.lid, 'glass').min.y, deckTop = () => part(this.base, 'pad').max.y;
    const keep = this.angle; this.open(0);
    const b = box(this.base), l = box(this.lid), all = b.clone().union(l), noFeet = b.clone(); noFeet.min.y = Math.max(noFeet.min.y, 0);
    const screen = part(this.lid, 'screen'), out = {
      closed: size(all), withoutFeet: +(all.max.y - 0).toFixed(3), withFeet: +(all.max.y - all.min.y).toFixed(3),
      lid: size(l), base: size(noFeet), gap: +(underside() - deckTop()).toFixed(3), limit: [LID_CLEAR, LID_MAX], screen: [+(screen.max.x - screen.min.x).toFixed(2), +(screen.max.z - screen.min.z).toFixed(2)],
      hinge: [+(this.hinge.z + D / 2).toFixed(3), +(H - this.hinge.y).toFixed(3)], keys: KEY_RECTS.length,
    };
    this.open(110); const o = box(this.lid); out.open110 = { lowest: +o.min.y.toFixed(2), behind: +(-D / 2 - o.min.z).toFixed(2), top: +o.max.y.toFixed(1), table: -FOOT.h };
    this.open(LID_MAX); out.openMax = { lowest: +box(this.lid).min.y.toFixed(2) };
    this.open(keep); return out;
  }
}
