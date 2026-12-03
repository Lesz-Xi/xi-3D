/* Ductus No. 1, a fountain pen — one model in millimetres, built as surfaces.

   The pen is ours: there is no maker's drawing to read, so every figure of its shape is EST (our own design), written
   once below. What the page claims about it (134 mm capped, 13.2 mm at its widest, 22 g, three nib widths) is held to
   the model by the check, not the other way round: where the model and a claim disagree, one of them changes.

   Space: X to the right, Y up, Z toward the viewer (the kit's frame). The pen stands on its axis, which is Y. Along the
   axis everything is written as s, millimetres from the nib's tip toward the barrel's end (the cap's top is s = −6), and
   y = MID − s, so the pen's middle is the origin. The nib's face and the clip look toward +Z.
   A part is a body of revolution about the axis (cap, section, feed, converter, barrel), a plate bent round it (the nib)
   or a strip swept along it (the clip). */
'use strict';
const { figures, Mesher, spline, box, prism, rect, circle, face, loopNormals } = XI3D;

/* ───────────────────────── 1. The figures ───────────────────────── */
const F = figures({
  // the claims the page makes; the check measures the model against these as numbers
  CAPPED:      [134, 'EST', 'length capped, the cap\'s top to the barrel\'s end'],
  UNCAPPED:    [128, 'EST', 'length uncapped, the nib\'s tip to the barrel\'s end'],
  POSTED:      [158, 'EST', 'length with the cap on the barrel\'s end'],
  WIDEST:      [13.2, 'EST', 'diameter at its widest: the cap\'s steel band'],
  MASS:        [14, 'DERIVED', 'grams, capped, converter empty: the parts\' volumes times their densities (mass()). The page first said 22 g; the model weighs 14.4'],
  NIBS:        [[0.8, 1.1, 1.5], 'EST', 'the italic nib\'s edge, three widths'],
  // materials, for the mass
  EBONITE:     [1.18, 'EST', 'g/cm³: hard rubber, the usual range is 1.1 to 1.2 (not looked up for this model)'],
  STEEL:       [7.9, 'EST', 'g/cm³: stainless steel, the usual figure'],
  RESIN:       [1.2, 'EST', 'g/cm³: the converter\'s clear tube'],
  // the cap
  CAP_TOP:     [-6, 'EST', 's of the cap\'s top'],
  CAP_LIP:     [53, 'EST', 's of the cap\'s lip: it seats on the barrel\'s shoulder'],
  CAP_R:       [6.5, 'EST', 'the cap\'s radius at its lip (its shoulder is 6.3)'],
  CAP_WALL:    [0.9, 'EST', 'the cap\'s wall'],
  BAND:        [[47.2, 51.2, 6.6], 'EST', 'the steel band: from, to, radius'],
  CAP_BORE:    [5.6, 'EST', 'the cap\'s bore at its lip: it clears the threads (5.46) and seats on the barrel\'s tail when posted'],
  POST_SEAT:   [99, 'EST', 's on the barrel where its radius equals the cap\'s bore: the cap\'s lip stops here when posted'],
  // the clip
  CLIP:        [[3.2, 0.9, 38], 'EST', 'the clip: width at its root, thickness, s of its ball'],
  CLIP_BALL:   [1.3, 'EST', 'the ball at the clip\'s end, radius'],
  // the nib: a plate 0.4 thick bent to the feed\'s radius
  NIB_R:       [3.1, 'EST', 'the radius the nib is bent to (its inner face)'],
  NIB_T:       [0.4, 'EST', 'the nib\'s thickness'],
  NIB_LEN:     [34, 'EST', 'the nib\'s length; 21 of it shows'],
  NIB_SHOULDER:[[14, 3.0], 'EST', 'the shoulders: s, and half the width across them'],
  NIB_HOLE:    [[11, 0.75], 'EST', 'the breather hole: s, radius'],
  NIB_SLIT:    [0.08, 'EST', 'half the slit\'s width'],
  // the feed
  FEED:        [[2, 40.5, 3.0], 'EST', 'the feed: from, to, radius where it is full'],
  FINS:        [[7.4, 18.6, 1.4, 0.45], 'EST', 'its fins: from, to, pitch, depth'],
  // the section
  SECTION:     [[21, 48, 55], 'EST', 'the section: its front, its shoulder, the end of its threaded tenon'],
  // the barrel
  BARREL:      [[48, 128], 'EST', 'the barrel: its mouth, its end'],
  BARREL_R:    [6.1, 'EST', 'the barrel\'s radius where it is fullest'],
  THREAD:      [[1.2, 0.18], 'EST', 'threads, drawn as rings: pitch, depth'],
  // the converter
  CONVERTER:   [[55.2, 112, 3.0], 'EST', 'the converter: from, to, the tube\'s radius'],
  // the desk the pen lies on (millimetres; ours)
  DESK:        [[900, 460, 28, 720], 'EST', 'the desk: width, depth, top\'s thickness, height'],
  SHEET_A5:    [[148, 210], 'SPECS', 'a sheet of A5: ISO 216'],
});
const MID = 61;                                       // DERIVED: half-way between the cap's top (−6) and the barrel's end (128)
const Y = (s) => MID - s;
const SEG = 96;                                       // facets round the axis: 3.75° each, well under the drawing's crease angle

/* ───────────────────────── 2. Profiles: [s, r] along the axis ───────────────────────── */
const curve = (pts, per = 10) => spline([pts[0], ...pts, pts[pts.length - 1]], per);
// threads, drawn as the rings a lathe leaves: a saw-tooth between a crest and a root
function thread(s0, s1, crest, depth, pitch) {
  const out = [], n = Math.max(1, Math.round((s1 - s0) / pitch)), p = (s1 - s0) / n;
  for (let i = 0; i < n; i++) out.push([s0 + i * p, crest - depth], [s0 + (i + 0.5) * p, crest]);
  out.push([s1, crest - depth]); return out;
}
// an elliptical dome from the axis out to radius r, len long, starting at s0 and going toward +s (dir 1) or −s (dir −1)
function dome(s0, r, len, dir = 1, n = 18) { const out = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; out.push([s0 + dir * len * (1 - Math.cos(a)), Math.max(0.04, r * Math.sin(a))]); } return out; }

const [B0, B1] = F.BARREL, [S0, S1, S2] = F.SECTION, [T_P, T_D] = F.THREAD;
const P = {
  // the cap, outside: a domed top, a shoulder, a long barrel that fills a little toward its lip
  capOut: [...dome(F.CAP_TOP, 6.3, 4.2), ...curve([[-1.8, 6.3], [8, 6.38], [26, 6.46], [45, F.CAP_R], [F.CAP_LIP, F.CAP_R]], 8).slice(1)],
  // inside: a bore for the section and the nib, closing to a dome under the top
  capIn: [[F.CAP_LIP, F.CAP_BORE], [46, F.CAP_BORE], [45.6, 5.3], [24, 5.2], ...curve([[24, 5.2], [10, 4.9], [3, 3.6], [0.6, 1.6], [0, 0.04]], 8).slice(1)],
  band: [[F.BAND[0], F.BAND[2] - 0.02], [F.BAND[0] + 0.12, F.BAND[2]], [F.BAND[1] - 0.12, F.BAND[2]], [F.BAND[1], F.BAND[2] - 0.02]],
  clipRing: [[-2.5, 6.32], [-2.5, 6.72], [-1.2, 6.72], [-1.2, 6.32], [-2.5, 6.32]],   // a closed ring: lifted off the cap, its inside shows
  // the section: a lip at the front, a waist for the fingers, a collar where the cap seats, a threaded tenon behind
  sectionOut: [[S0, 3.6], [S0, 4.3], [S0 + 0.5, 4.55], [S0 + 1.5, 4.55], ...curve([[S0 + 1.5, 4.55], [S0 + 3.4, 4.36], [33, 4.15], [40.5, 4.72], [42.6, 4.95]], 8).slice(1),
    [42.6, 5.25], [43.2, 5.4], [S1, 5.4], [S1, 4.26], ...thread(S1, S2, 4.26, T_D, T_P).slice(1), [S2, 2.0]],
  sectionIn: [[S2, 2.0], [41, 2.0], [41, 3.6], [S0, 3.6]],
  // the barrel: a threaded mouth the cap screws onto, a shoulder, then one long curve to a domed end
  barrelOut: [[B0, 4.32], [B0, 5.28], ...thread(B0, 53, 5.46, T_D, T_P).slice(1), [53, 5.86], [53.9, 6.04],
    ...curve([[53.9, 6.04], [66, F.BARREL_R], [84, 5.98], [F.POST_SEAT, F.CAP_BORE], [112, 5.06], [120.4, 4.46], [124.6, 3.74], [126.9, 2.56], [127.8, 1.28], [B1, 0.04]], 10).slice(1)],
  barrelIn: [[116.5, 0.04], [115, 2.4], [112.4, 4.32], [B0, 4.32]],
  // the feed: slim under the nib's tip, full under its shoulders, finned where it shows
  feed: (() => {
    const [f0, f1, R] = F.FEED, [a, b, pitch, depth] = F.FINS;
    const body = (s) => { const k = Math.min(1, Math.max(0, (s - f0) / (19.5 - f0))); return 0.5 + (R - 0.5) * Math.pow(Math.sin(k * Math.PI / 2), 1.15); };
    const out = [[f0, 0.04], [f0 + 0.25, 0.5]];
    for (let s = f0 + 1; s < a; s += 1) out.push([s, body(s)]);
    const n = Math.round((b - a) / pitch), p = (b - a) / n;
    for (let i = 0; i < n; i++) { const s = a + i * p; out.push([s, body(s)], [s + p * 0.55, body(s + p * 0.55)], [s + p * 0.55, body(s + p * 0.55) - depth], [s + p, body(s + p) - depth]); }
    out.push([b, body(b)], [19.5, R], [f1, R], [f1, 0.04]); return out;
  })(),
  // the converter: a steel collar that pushes onto the section, a clear tube, a steel knob knurled at its end
  convCollar: [[F.CONVERTER[0], 2.0], [F.CONVERTER[0], 3.2], [59.2, 3.2], [59.2, 3.0]],
  convTube: [[59.2, 2.98], [96, 2.98]],
  convKnob: [[96, 3.0], [96, 3.25], [103.4, 3.25], ...thread(103.4, 110.6, 3.25, 0.16, 0.9).slice(1), [110.6, 3.25], [111.4, 3.0], ...dome(F.CONVERTER[1], 3.0, 0.6, -1, 6).reverse()],
};
const radiusAt = (prof, s) => { for (let i = 0; i + 1 < prof.length; i++) { const a = prof[i], b = prof[i + 1]; if ((s - a[0]) * (s - b[0]) <= 0 && a[0] !== b[0]) return a[1] + (b[1] - a[1]) * (s - a[0]) / (b[0] - a[0]); } return 0; };
// the volume a profile sweeps about the axis, mm³ (Pappus, as a sum of cone frusta)
const swept = (prof) => Math.abs(prof.reduce((v, p, i) => { if (!i) return 0; const q = prof[i - 1]; return v + Math.PI * (p[0] - q[0]) * (p[1] * p[1] + p[1] * q[1] + q[1] * q[1]) / 3; }, 0));

/* ───────────────────────── 3. Surfaces ───────────────────────── */
// A profile turned about the axis. A turn in the profile sharper than 25° is a real edge (its two sides keep their own
// normals); anything gentler is one smooth surface. The surface faces the left of the profile's direction: written
// toward +s it faces away from the axis (an outside), written toward −s it faces the axis (a bore, from its mouth in).
function lathe(m, prof) {
  const inside = false;
  const runs = [[prof[0]]];
  for (let i = 1; i < prof.length; i++) {
    const run = runs[runs.length - 1]; run.push(prof[i]);
    if (i + 1 < prof.length) {
      const a = prof[i - 1], b = prof[i], c = prof[i + 1], u = [b[0] - a[0], b[1] - a[1]], w = [c[0] - b[0], c[1] - b[1]];
      const cos = (u[0] * w[0] + u[1] * w[1]) / ((Math.hypot(...u) * Math.hypot(...w)) || 1);
      if (cos < Math.cos(25 * Math.PI / 180)) runs.push([prof[i]]);
    }
  }
  const k = inside ? -1 : 1;
  for (const run of runs) {
    if (run.length < 2) continue;
    let prev = null;
    run.forEach((p, i) => {
      const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)], ds = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(ds, dr) || 1;
      // the outward normal of a profile running toward +s is (−dr, ds); running toward −s it is the same formula, which
      // then points at the axis, so a bore is written from its mouth inward and marked inside
      const N = [-dr / l * k, ds / l * k];
      const ring = [];
      for (let j = 0; j < SEG; j++) { const f = (j / SEG) * Math.PI * 2, sx = Math.sin(f), cz = Math.cos(f); ring.push(m.v([p[1] * sx, Y(p[0]), p[1] * cz], [N[1] * sx, -N[0], N[1] * cz])); }
      if (prev) m.strip(prev, ring, true);
      prev = ring;
    });
  }
}
// a strip swept along a path in the (s, ρ) plane that faces +Z: its section is `loop` in (across, outward)
function sweep(m, path, loopAt) {
  let prev = null;
  path.forEach((p, i) => {
    const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], ds = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(ds, dr) || 1;
    const N = [-dr / l, ds / l];                                         // outward, in (s, ρ)
    const loop = loopAt(i / (path.length - 1)), ns = loopNormals(loop);
    const ring = loop.map((q, j) => m.v([q[0], Y(p[0] + q[1] * N[0]), p[1] + q[1] * N[1]], [ns[j][0], -ns[j][1] * N[0], ns[j][1] * N[1]]));
    if (prev) m.strip(prev, ring, true);
    else face(m, loop, (q) => [q[0], Y(p[0] + q[1] * N[0]), p[1] + q[1] * N[1]], [0, ds / l, -dr / l]);   // the root's end, facing back along the path
    prev = ring;
  });
}
function ball(m, c, r, n = 14) {
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI, ring = [];
    for (let j = 0; j < 28; j++) { const f = (j / 28) * Math.PI * 2, d = [Math.sin(a) * Math.cos(f), Math.cos(a), Math.sin(a) * Math.sin(f)]; ring.push(m.v([c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r], d)); }
    if (prev) m.strip(prev, ring, true);
    prev = ring;
  }
}
// The nib: a plate bent to the feed's radius. Its outline is written flat, as half-widths along its length; the slit
// and the breather hole are a gap between its two halves, which join behind the hole.
function nib(m, edge) {
  const R0 = F.NIB_R, R1 = F.NIB_R + F.NIB_T, [sh, wsh] = F.NIB_SHOULDER, [hs, hr] = F.NIB_HOLE, L = F.NIB_LEN, half = edge / 2;
  const width = (s) => (s <= sh ? half + (wsh - half) * Math.pow(Math.sin((s / sh) * Math.PI / 2), 1.25) : wsh - 0.25 * Math.min(1, (s - sh) / 8));
  const gap = (s) => (s < hs - hr ? F.NIB_SLIT : s < hs + hr ? Math.max(F.NIB_SLIT, Math.sqrt(Math.max(0, hr * hr - (s - hs) * (s - hs)))) : 0);
  const stations = [];
  for (let s = 0; s <= L + 1e-6; s += (Math.abs(s - hs) < hr + 0.15 ? 0.075 : s < hs + 1.2 ? 0.25 : 0.8)) stations.push(Math.min(L, s));
  if (stations[stations.length - 1] < L) stations.push(L);
  const K = 10, at = (a, R, s) => { const f = a / R1; return [R * Math.sin(f), Y(s), R * Math.cos(f)]; }, nrm = (a, k) => { const f = a / R1; return [k * Math.sin(f), 0, k * Math.cos(f)]; };
  for (const side of [-1, 1]) {
    let pOut = null, pIn = null;
    stations.forEach((s, si) => {
      const g = gap(s), w = width(s), out = [], inn = [];
      for (let k = 0; k <= K; k++) { const a = side * (g + (w - g) * k / K); out.push(m.v(at(a, R1, s), nrm(a, 1))); inn.push(m.v(at(a, R0, s), nrm(a, -1))); }
      if (pOut) { m.strip(pOut, out, false); m.strip(pIn, inn, false); }
      // its edges: the outer edge, and the slit's wall
      const wall = (a, n) => [m.v(at(a, R1, s), n), m.v(at(a, R0, s), n)];
      const fo = side * w / R1, eo = wall(side * w, [side * Math.cos(fo), 0, -side * Math.sin(fo)]);
      const fi = side * g / R1, ei = g > 0 ? wall(side * g, [-side * Math.cos(fi), 0, side * Math.sin(fi)]) : null;
      if (pOut) { m.strip(pOut.eo, eo, false); if (ei && pOut.ei) m.strip(pOut.ei, ei, false); }
      if (si === 0 || si === stations.length - 1) {                       // the tip's end, and the nib's own end
        const n = [0, si === 0 ? 1 : -1, 0], a = out.map((_, k) => m.v(at(side * (g + (w - g) * k / K), R1, s), n)), b = inn.map((_, k) => m.v(at(side * (g + (w - g) * k / K), R0, s), n));
        m.strip(a, b, false);
      }
      out.eo = eo; out.ei = ei; pOut = out; pIn = inn;
    });
  }
}
// the clip: a sprung strip from a ring at the cap's top, standing a little off the cap, to a ball that rests on it
function clip(m) {
  const [w0, t, sb] = F.CLIP, rb = F.CLIP_BALL, capAt = (s) => radiusAt(P.capOut, s);
  lathe(m, P.clipRing);
  const path = curve([[-1.9, 6.5], [-0.4, 7.35], [2.2, 7.82], [8, 7.86], [22, 7.74], [32, 7.56], [sb - 1.2, capAt(sb) + rb + 0.1]], 10);
  const section = (k) => { const w = w0 * (1 - 0.3 * k) / 2, r = 0.28, pts = []; const arc = (cx, cy, a0) => { for (let i = 0; i <= 4; i++) { const a = a0 + (i / 4) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
    arc(-w + r, -t / 2 + r, Math.PI); arc(w - r, -t / 2 + r, -Math.PI / 2); arc(w - r, t / 2 - r, 0); arc(-w + r, t / 2 - r, Math.PI / 2); return pts; };
  sweep(m, path, section);
  ball(m, [0, Y(sb), capAt(sb) + rb], rb);
}

function build(opts = {}) {
  const edge = opts.nib || 1.1;
  const parts = { cap: new Mesher(), band: new Mesher(), clip: new Mesher(), nib: new Mesher(), feed: new Mesher(), section: new Mesher(), converter: new Mesher(), knob: new Mesher(), barrel: new Mesher() };
  lathe(parts.cap, P.capOut); lathe(parts.cap, [[F.CAP_LIP, F.CAP_R], [F.CAP_LIP, F.CAP_BORE]]); lathe(parts.cap, P.capIn);
  lathe(parts.band, P.band);
  clip(parts.clip);
  nib(parts.nib, edge);
  lathe(parts.feed, P.feed);
  lathe(parts.section, P.sectionOut); lathe(parts.section, P.sectionIn);
  lathe(parts.converter, P.convTube); lathe(parts.knob, P.convCollar); lathe(parts.knob, P.convKnob);
  lathe(parts.barrel, P.barrelOut); lathe(parts.barrel, P.barrelIn);
  if (opts.desk) Object.assign(parts, desk());
  return parts;
}

/* The desk the pen lies on, and what stands on it. Millimetres; the desk's top is y = 0, so the pen is posed onto it. */
function desk() {
  const [w, d, t, h] = F.DESK, parts = { desk: new Mesher(), legs: new Mesher(), sheet: new Mesher(), bottle: new Mesher(), stopper: new Mesher(), lamp: new Mesher() };
  box(parts.desk, -w / 2, -t, -d / 2, w / 2, 0, d / 2);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(parts.legs, x * (w / 2 - 40) - 20, -h, z * (d / 2 - 40) - 20, x * (w / 2 - 40) + 20, -t, z * (d / 2 - 40) + 20);
  // a sheet of A5, turned a little
  const [sw, sh2] = F.SHEET_A5, a = -0.14, c = Math.cos(a), s = Math.sin(a), at = (u, v) => [-40 + u * c - v * s, 30 + u * s + v * c];
  prism(parts.sheet, [at(-sw / 2, -sh2 / 2), at(sw / 2, -sh2 / 2), at(sw / 2, sh2 / 2), at(-sw / 2, sh2 / 2)], 0, 0.12);
  // the ink bottle (a turned form on a vertical axis) and its stopper
  const turn = (m, prof, cx, cz) => { let prev = null; prof.forEach((p, i) => { const a2 = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)], dy = b[1] - a2[1], dr = b[0] - a2[0], l = Math.hypot(dy, dr) || 1, ring = [];
    for (let j = 0; j < 48; j++) { const f = (j / 48) * Math.PI * 2; ring.push(m.v([cx + p[0] * Math.sin(f), p[1], cz + p[0] * Math.cos(f)], [dy / l * Math.sin(f), -dr / l, dy / l * Math.cos(f)])); } if (prev) m.strip(prev, ring, true); prev = ring; }); };
  const sharp = (m, prof, cx, cz) => { for (let i = 0; i + 1 < prof.length; i++) turn(m, [prof[i], prof[i + 1]], cx, cz); };
  sharp(parts.bottle, [[0.04, 0], [29, 0], [31, 2.5], [31, 40], [27, 46], [14, 50], [13, 58]], 150, -70);
  sharp(parts.stopper, [[14.6, 56], [14.6, 68], [13, 70], [0.04, 70]], 150, -70);
  // the lamp: a round base, a stem, an arm, a shade open downward
  sharp(parts.lamp, [[0.04, 0], [62, 0], [62, 8], [8, 11], [5, 13], [5, 250], [0.04, 250]], -310, -130);
  const arm = new Mesher(); box(arm, -310, 242, -134, -150, 250, -126); parts.lamp = [parts.lamp, arm];
  // the shade: its inside first (running down and out), its rim, then its outside back up to the top
  const shade = new Mesher(); sharp(shade, [[9, 247], [56, 208], [60, 208], [58, 210], [10, 251], [6, 255], [0.04, 255]], -150, -130); parts.lamp.push(shade);
  return parts;
}

/* ───────────────────────── 4. Where the parts stand ───────────────────────── */
// The pen has seven parts you can hold; each model part belongs to one.
const OF = { cap: 'cap', band: 'cap', clip: 'clip', nib: 'nib', feed: 'feed', section: 'section', converter: 'converter', knob: 'converter', barrel: 'barrel' };
const NAMES = [
  { key: 'cap', name: 'Cap', says: 'Ebonite, with a steel band at its lip', at: 22 },
  { key: 'clip', name: 'Clip', says: 'Sprung steel, a ball at its end', at: 18 },
  { key: 'nib', name: 'Nib', says: 'Steel, italic: 0.8, 1.1 or 1.5 mm at its edge', at: 12 },
  { key: 'feed', name: 'Feed', says: 'Ebonite, finned: it carries ink to the nib', at: 22 },
  { key: 'section', name: 'Section', says: 'Where the fingers rest', at: 34 },
  { key: 'converter', name: 'Converter', says: 'Draws ink from the bottle', at: 84 },
  { key: 'barrel', name: 'Barrel', says: 'Turned from one rod of ebonite', at: 88 },
];
// Apart: each part moved along the axis (and the nib and the clip lifted off what they sit on), so none overlaps another.
const APART = { cap: [-66, 0], clip: [-66, 10], nib: [-4, 9], feed: [-4, 0], section: [28, 0], converter: [42, 0], barrel: [120, 0] };
const APART_MID = (() => { const lo = F.CAP_TOP + APART.cap[0], hi = F.BARREL[1] + APART.barrel[0]; return (lo + hi) / 2 - MID; })();   // keeps the spread centred on the origin
/* pose({ apart, cap, lay, roll }) gives each model part its matrix.
     apart 0..1; cap: 'on', 'off' (lifted clear along the axis) or 'posted'; lay: the whole pen's own matrix (THREE.Matrix4). */
function pose(o = {}) {
  const T = THREE, out = {}, k = o.apart || 0, capS = o.cap === 'off' ? -60 * (o.capK === undefined ? 1 : o.capK) : 0;
  // posted: the cap turned end for end about the point half-way between where its lip is and where it goes
  const c = (F.CAP_LIP + F.POST_SEAT) / 2, turned = new T.Matrix4().makeTranslation(0, Y(c), 0).multiply(new T.Matrix4().makeRotationZ(Math.PI)).multiply(new T.Matrix4().makeTranslation(0, -Y(c), 0));
  for (const key of Object.keys(OF)) {
    const g = OF[key], [ds, lift] = APART[g];
    let s = (ds - APART_MID) * k, z = lift * k;
    if (g === 'cap' || g === 'clip') s += capS * (1 - k);
    let m = new T.Matrix4().makeTranslation(0, -s, z);
    if (o.cap === 'posted' && (g === 'cap' || g === 'clip') && !k) m = turned.clone();
    out[key] = o.lay ? o.lay.clone().multiply(m) : m;
  }
  return out;
}
// lying on the desk's sheet: the clip up, the axis turned in the desk's plane, resting on the cap's band
function lying(x, z, turn) {
  const T = THREE;
  return new T.Matrix4().makeTranslation(x, F.BAND[2] + 0.12, z).multiply(new T.Matrix4().makeRotationY(turn)).multiply(new T.Matrix4().makeRotationX(-Math.PI / 2));
}
// lying across the page: the cap to the left, the nib's face and the clip upward, so what is lifted off reads as lifted
const across = () => new THREE.Matrix4().makeRotationZ(Math.PI / 2).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 2));

/* ───────────────────────── 5. What it weighs ───────────────────────── */
function mass() {
  const cm3 = (mm3) => mm3 / 1000, e = F.EBONITE, st = F.STEEL;
  const nibArea = (() => { let a = 0; const [sh, wsh] = F.NIB_SHOULDER; for (let s = 0; s < F.NIB_LEN; s += 0.25) a += 2 * (s <= sh ? 0.55 + (wsh - 0.55) * Math.pow(Math.sin((s / sh) * Math.PI / 2), 1.25) : wsh - 0.25 * Math.min(1, (s - sh) / 8)) * 0.25; return a; })();
  const parts = {
    cap: cm3(swept(P.capOut) - swept(P.capIn)) * e,
    band: cm3(Math.PI * (F.BAND[2] * F.BAND[2] - F.CAP_R * F.CAP_R) * (F.BAND[1] - F.BAND[0])) * st,
    clip: cm3(F.CLIP[0] * 0.85 * F.CLIP[1] * 41 + (4 / 3) * Math.PI * Math.pow(F.CLIP_BALL, 3) + Math.PI * (6.72 * 6.72 - 6.3 * 6.3) * 1.3) * st,
    nib: cm3(nibArea * F.NIB_T) * st,
    feed: cm3(swept(P.feed)) * e,
    section: cm3(swept(P.sectionOut) - swept(P.sectionIn)) * e,
    // the converter: a collar and a knob of thin steel (0.3 wall), a clear tube (0.5 wall), a steel piston rod
    converter: cm3(Math.PI * (3.2 * 3.2 - 2.9 * 2.9) * 4 + Math.PI * (3.25 * 3.25 - 2.95 * 2.95) * 16 + Math.PI * 0.8 * 0.8 * 40) * st + cm3(Math.PI * (2.98 * 2.98 - 2.48 * 2.48) * 36.8) * F.RESIN,
    barrel: cm3(swept(P.barrelOut) - swept(P.barrelIn)) * e,
  };
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  return { parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, +v.toFixed(2)])), total: +total.toFixed(1) };
}

/* ───────────────────────── 6. Materials ───────────────────────── */
// Ebonite is polished hard rubber: black, with a soft sheen, never a mirror. Steel is brushed, not chromed.
const EBONITE = { color: '#0b0c10', metalness: 0, roughness: 0.3, envMapIntensity: 1.25, clearcoat: 0.35, clearcoatRoughness: 0.28 };
const STEEL = { color: '#c9ccd2', metalness: 1, roughness: 0.3, envMapIntensity: 0.9 };
const MATERIALS = {
  cap: EBONITE, section: EBONITE, barrel: EBONITE, feed: { ...EBONITE, roughness: 0.55 },
  band: STEEL, clip: STEEL, nib: { ...STEEL, roughness: 0.24 }, knob: STEEL,
  converter: { color: '#2b2f3a', metalness: 0, roughness: 0.12, envMapIntensity: 1, transparent: true, opacity: 0.72 },
  desk: { color: '#b9a183', metalness: 0, roughness: 0.72, envMapIntensity: 0.5 }, legs: { color: '#a8906f', metalness: 0, roughness: 0.75, envMapIntensity: 0.5 },
  sheet: { color: '#f4f0e7', metalness: 0, roughness: 0.92, envMapIntensity: 0.3 },
  bottle: { color: '#10152a', metalness: 0, roughness: 0.08, envMapIntensity: 1.1 }, stopper: EBONITE,
  lamp: { color: '#1b1c20', metalness: 0.4, roughness: 0.5, envMapIntensity: 0.7 },
};

/* ───────────────────────── 7. Where to stand ───────────────────────── */
const FRAME = { target: [0, 0, 0], half: 82 };
const VIEWS = [
  { key: 'front', name: 'Upright', yaw: 0, pitch: 0, pose: { cap: 'on' }, half: 82 },
  { key: 'side', name: 'Side', yaw: 90, pitch: 0, pose: { cap: 'on' }, half: 82 },
  { key: 'posted', name: 'Posted', yaw: 0, pitch: 0, pose: { cap: 'posted' }, half: 100, target: [0, -18, 0] },
  { key: 'open', name: 'Uncapped', yaw: -28, pitch: 16, pose: { cap: 'off' }, half: 104, target: [0, 28, 0] },
  { key: 'apart', name: 'Apart', yaw: 18, pitch: 24, pose: { apart: 1, across: true }, half: 82, wide: 330 },
  { key: 'nib', name: 'The nib', yaw: -20, pitch: 22, pose: { cap: 'off' }, half: 17, target: [0, Y(13), 0] },
  { key: 'desk', name: 'On the desk', yaw: 32, pitch: 30, desk: true, half: 420, target: [0, -260, 0] },
  { key: 'plan', name: 'The desk in plan', yaw: 0, pitch: 89.9, desk: true, half: 300, target: [0, 0, 0] },
];

/* ───────────────────────── 8. What the check holds the model to (the page's claims, written as numbers) ───────────────────────── */
const EXPECT = { capped: 134, uncapped: 128, posted: 158, widest: 13.2, mass: 14, nibs: [0.8, 1.1, 1.5], parts: 7, sheet: [148, 210] };

window.MODEL = { name: 'Ductus No. 1', units: 'mm', F, P, MID, Y, build, pose, lying, across, mass, radiusAt, OF, NAMES, APART, MATERIALS, FRAME, VIEWS, EXPECT, sunlit: false,
  credit: 'A fountain pen of our own, in millimetres. Every figure of its shape is ours; the page\'s claims are held to the model.' };
