// The sharpened outline's own check (kit/see.js): node kit/see.test.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, 'see.js'), 'utf8'));
const S = globalThis.XI3D_SEE; let pass = 0, fail = 0;
const ok = (name, cond, got) => { cond ? pass++ : fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${got === undefined ? '' : ' (' + got + ')'}`); };
const W = 640, H = 480, cx = 320.3, cy = 240.7, r0 = 150;
// a seeded pseudo-random, so the check is the same every run
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
// a disc on a textured ground, drawn with 4 × 4 samples a pixel (its edge shares pixels, as a photograph's does);
// optionally a dark ring inside it, stronger than its outline, as a car's roof has a dark rim just inside its edge
function scene({ ring = false } = {}) {
  const rgb = new Uint8Array(W * H * 3);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    let inside = 0, inRing = 0;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const r = Math.hypot(i + (a + 0.5) / 4 - cx, j + (b + 0.5) / 4 - cy); if (r < r0) inside++; if (r < r0 - 4 && r > r0 - 6.5) inRing++; }
    const ground = [200 + 25 * Math.sin(i / 23) + 15 * Math.cos(j / 17), 205 + 20 * Math.sin(j / 29), 210], body = [120, 122, 126], dark = [30, 30, 32];
    for (let c = 0; c < 3; c++) { const v = (ground[c] * (16 - inside) + (ring ? body[c] * (inside - inRing) + dark[c] * inRing : body[c] * inside)) / 16; rgb[3 * (j * W + i) + c] = Math.max(0, Math.min(255, Math.round(v + 6 * (rnd() - 0.5)))); }
  }
  return rgb;
}
// a mask as Vision gives one: drawn at a quarter of the size, so its edge is soft, and a little too large
function visionMask(grow) {
  const w = W / 4, h = H / 4, low = new Float32Array(w * h), out = new Uint8Array(W * H);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) low[j * w + i] = Math.hypot(4 * (i + 0.5) - cx, 4 * (j + 0.5) - cy) < r0 + grow ? 255 : 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = Math.min(w - 1.001, Math.max(0, (i + 0.5) / 4 - 0.5)), v = Math.min(h - 1.001, Math.max(0, (j + 0.5) / 4 - 0.5)), a = Math.floor(u), b = Math.floor(v), s = u - a, t = v - b;
    out[j * W + i] = Math.round((low[b * w + a] * (1 - s) + low[b * w + a + 1] * s) * (1 - t) + (low[(b + 1) * w + a] * (1 - s) + low[(b + 1) * w + a + 1] * s) * t); }
  return out;
}
const radius = (loops) => { const L = loops.flat(); return L.reduce((a, p) => a + Math.hypot(p[0] - cx, p[1] - cy), 0) / L.length; };
const spread = (loops) => { const R = loops.flat().map((p) => Math.hypot(p[0] - cx, p[1] - cy)), m = R.reduce((a, x) => a + x, 0) / R.length; return Math.sqrt(R.reduce((a, x) => a + (x - m) ** 2, 0) / R.length); };
const count = (m) => m.reduce((a, x) => a + (x > 127 ? 1 : 0), 0);

// tracing: a hard square's outline at the half-way level encloses its area
{ const m = new Uint8Array(W * H); for (let j = 100; j < 200; j++) for (let i = 50; i < 250; i++) m[j * W + i] = 255; const L = S.contours(m, W, H);
  ok('a square mask gives one loop', L.length === 1, L.length); ok('the loop encloses the square, 200 × 100', Math.abs(Math.abs(S.area(L[0])) - 20000) < 1, Math.abs(S.area(L[0])).toFixed(1)); }
// a hole is traced but is not an outline
{ const m = new Uint8Array(W * H); for (let j = 100; j < 300; j++) for (let i = 100; i < 400; i++) m[j * W + i] = 255; for (let j = 150; j < 250; j++) for (let i = 200; i < 300; i++) m[j * W + i] = 0;
  ok('a mask with a hole: two loops traced, one outline', S.contours(m, W, H).length === 2 && S.outlines(m, W, H).length === 1); }
// filling a loop gives back its area
{ const loop = Array.from({ length: 400 }, (_, i) => [cx + 120 * Math.cos(i / 400 * 2 * Math.PI), cy + 120 * Math.sin(i / 400 * 2 * Math.PI)]), f = S.fill([loop], W, H), a = f.reduce((s, x) => s + x / 255, 0), exact = Math.abs(S.area(loop));
  ok('a filled circle covers its own area (within 0.01 px² for each pixel of its edge)', Math.abs(a - exact) < 0.01 * 2 * Math.PI * 120, `${a.toFixed(1)} of ${exact.toFixed(1)}`); }

// the outline moved onto the picture's edge
const rgb = scene(), soft = visionMask(2.5), before = S.outlines(soft, W, H), res = S.sharpen(rgb, soft, W, H);
ok('Vision-like mask: its outline sits about 2.5 px outside the disc', Math.abs(radius(before.map((o) => o.loop)) - r0 - 2.5) < 0.6, (radius(before.map((o) => o.loop)) - r0).toFixed(2));
ok('sharpened: the outline lies on the disc\'s edge, within 0.15 px', Math.abs(radius(res.loops) - r0) < 0.15, (radius(res.loops) - r0).toFixed(3));
ok('sharpened: it is round, its points within 0.3 px of their mean (RMS)', spread(res.loops) < 0.3, spread(res.loops).toFixed(3));
ok('sharpened: nearly every point found the edge', res.report.kept > 0.9 * res.report.points, `${res.report.kept} of ${res.report.points}`);
ok('sharpened: the mask\'s area is the disc\'s, within 0.5%', Math.abs(count(res.mask) / (Math.PI * r0 * r0) - 1) < 0.005, (count(res.mask) / (Math.PI * r0 * r0)).toFixed(4));
// the same picture twice gives the same outline
{ const again = S.sharpen(rgb, soft, W, H); ok('the same picture twice: the same mask', again.mask.every((x, i) => x === res.mask[i])); }
// a dark ring just inside, stronger than the outline, does not take the outline
{ const r = S.sharpen(scene({ ring: true }), soft, W, H); ok('a stronger dark ring 4–6 px inside does not take the outline', Math.abs(radius(r.loops) - r0) < 0.25, (radius(r.loops) - r0).toFixed(3)); }
// a mask that wanders (as one picture's does against the next) is brought back to the same edge
{ const a = S.sharpen(rgb, visionMask(1), W, H), b = S.sharpen(rgb, visionMask(4), W, H), ra = radius(a.loops), rb = radius(b.loops);
  ok('masks 3 px apart are brought within 0.2 px of each other', Math.abs(ra - rb) < 0.2, `${(ra - r0).toFixed(3)} and ${(rb - r0).toFixed(3)}`); }
// a plain picture with no edge leaves the mask where it was (moved by nothing found)
{ const flat = new Uint8Array(W * H * 3).fill(128), r = S.sharpen(flat, soft, W, H); ok('no edge in the picture: no point is kept, and the outline stays put', r.report.kept === 0 && Math.abs(radius(r.loops) - radius(before.map((o) => o.loop))) < 0.01, r.report.kept); }

// ---- edges placed in space (A4) ----
// a flat board 300 mm in front of the orbit's axis, with upright stripes of uneven widths, seen from seven cameras 1.8°
// apart on a circle 6 m round (4 mm a pixel at the board), searched over 650 mm of each ray as the envelope allows on the
// car; and a glint that is the far scene reflected in the board, so fixed in direction, as a flat panel's reflection is
{ const w = 960, h = 540, f = 1500, cams = [-6, -4, -2, 0, 2, 4, 6].map((k) => { const p = k * 1.8 * Math.PI / 180, C = [6000 * Math.sin(p), 0, 6000 * Math.cos(p)], l = Math.hypot(...C), fwd = C.map((x) => -x / l);
    const r = [-fwd[2], 0, fwd[0]], rl = Math.hypot(...r), R0 = r.map((x) => x / rl), R1 = [fwd[1] * R0[2] - fwd[2] * R0[1], fwd[2] * R0[0] - fwd[0] * R0[2], fwd[0] * R0[1] - fwd[1] * R0[0]];   // right, down, ahead
    return { f, cx: w / 2, cy: h / 2, C, R: [R0, R1, fwd] }; });
  seed = 11; const edges = [-1500]; while (edges[edges.length - 1] < 1500) edges.push(edges[edges.length - 1] + 40 + 100 * rnd());
  const board = (x, y) => { let s = 0; while (edges[s + 1] < x) s++; return (s % 2 ? 70 : 205) * (1 + 0.12 * Math.sin(y / 37)); };
  const glint = (u, v, shift = 0) => Math.abs(u - shift - 0.6 * v - 250) < 6;
  const shoot = (cam, glinted, shift) => { const g = new Uint8Array(w * h), m = new Uint8Array(w * h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let s = 0, inb = 0;
      for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const q = [(i + (a + 0.5) / 2 - cam.cx) / f, (j + (b + 0.5) / 2 - cam.cy) / f, 1], d = [0, 1, 2].map((k) => cam.R[0][k] * q[0] + cam.R[1][k] * q[1] + cam.R[2][k] * q[2]), t = (300 - cam.C[2]) / d[2], x = cam.C[0] + t * d[0], y = cam.C[1] + t * d[1];
        if (Math.abs(x) < 1450 && Math.abs(y) < 800) { s += board(x, y); inb++; } else s += 128 + 40 * Math.sin(i / 7 + j / 11); }
      g[j * w + i] = glinted && inb && glint(i, j, shift) ? 250 : Math.round(s / 4); m[j * w + i] = inb > 2 ? 255 : 0; }
    return { grey: g, mask: m, cam }; };
  const shots = cams.map((c, n) => shoot(c, true, f * Math.tan((n - 3) * 2 * 1.8 * Math.PI / 180))), ref = shots[3], others = shots.filter((s, i) => i !== 3);
  const r = S.placeEdges(ref, others, w, h, { range: () => [5450, 6100] }), P = r.points, z = P.map((p) => p.X[2] - 300), rms = Math.sqrt(z.reduce((a, x) => a + x * x, 0) / (z.length || 1));
  const offEdge = P.map((p) => Math.min(...edges.map((e) => Math.abs(p.X[0] - e)))), offRms = Math.sqrt(offEdge.reduce((a, x) => a + x * x, 0) / (offEdge.length || 1));
  ok('the board\'s stripes are placed: more than half the edges found', P.length > 0.5 * r.edges, `${P.length} of ${r.edges} edges, the glint's among them`);
  ok('they lie on the board, within 3 mm RMS (4 mm a pixel)', rms < 3, rms.toFixed(2) + ' mm');
  ok('each lies on a stripe\'s edge, within 3 mm RMS', offRms < 3, offRms.toFixed(2) + ' mm');
  // the glint's own edges, placed anywhere, would be wrong: a point by the glint that is off the board or off a stripe's edge
  const glinted = P.filter((p, n) => Math.abs(p.u - 0.6 * p.v - 250) < 9 && (Math.abs(z[n]) > 10 || offEdge[n] > 6));
  ok("the far scene's reflection is not placed", glinted.length === 0, `${glinted.length} placed; ${P.filter((p) => Math.abs(p.u - 0.6 * p.v - 250) < 9).length} points by it, all a stripe's`);
  ok('the same picture twice: the same points', JSON.stringify(S.placeEdges(ref, others, w, h, { range: () => [5450, 6100] }).points) === JSON.stringify(P));
}

// ---- cameras solved from known curves against a picture's edges (A5) ----
// an object of known curves in space (sides, a roof, arches, shut lines, a nose), drawn through a known camera as
// creases, with clutter that is not the object's and a third of the picture whose contrast is the other way round.
// Its reach: a start within about 30 px (the coarsest level, a quarter of the picture, searches 8 px either way)
{ (0, eval)(fs.readFileSync(path.join(here, 'measure.js'), 'utf8')); const M = globalThis.XI3D_MEASURE;
  const w = 960, h = 540, curves = [];
  const loop = (f, n) => curves.push(Array.from({ length: n + 1 }, (_, i) => f(i / n)));
  const rr = (t, a, b, r) => { // a rounded rectangle, half-sizes a, b, corner r, as t runs 0..1
    const L = 4 * (a - r) + 4 * (b - r) + 2 * Math.PI * r; let d = t * L; const segs = [[a - r, 0, 'v'], [b - r, 0, 'c'], [a - r, 1, 'v'], [b - r, 1, 'c']];
    const pts = [[a, -(b - r)], [a, b - r]]; void segs; void pts;
    const path = []; for (let k = 0; k < 4; k++) { const ang = k * Math.PI / 2, cx = (k === 0 || k === 3 ? 1 : -1) * (a - r), cy = (k < 2 ? 1 : -1) * (b - r);
      path.push({ len: Math.PI * r / 2, at: (u) => [cx + r * Math.cos(ang + u * Math.PI / 2), cy + r * Math.sin(ang + u * Math.PI / 2)] });
      const nx2 = (k === 0 || k === 3 ? -1 : 1) * 0; void nx2;
      const p0 = [cx + r * Math.cos(ang + Math.PI / 2), cy + r * Math.sin(ang + Math.PI / 2)], k2 = (k + 1) % 4, cx2 = (k2 === 0 || k2 === 3 ? 1 : -1) * (a - r), cy2 = (k2 < 2 ? 1 : -1) * (b - r), p1 = [cx2 + r * Math.cos(k2 * Math.PI / 2), cy2 + r * Math.sin(k2 * Math.PI / 2)];
      path.push({ len: Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), at: (u) => [p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u] }); }
    const total = path.reduce((s2, q) => s2 + q.len, 0); d = t * total; for (const q of path) { if (d <= q.len) return q.at(d / q.len); d -= q.len; } return path[path.length - 1].at(1); };
  // only what the camera sees (it stands on the +z side): a picture never shows the hidden side's curves
  for (const z of [800]) loop((t) => { const [x, y] = rr(t, 2000, 500, 300); return [x, 700 + y, z]; }, 900);
  loop((t) => { const [x, z] = rr(t, 1100, 600, 250); return [x + 100, 1400, z]; }, 600);
  for (const x of [-1500, 1500]) for (const z of [900]) loop((t) => [x + 380 * Math.cos(Math.PI * t), 360 + 380 * Math.sin(Math.PI * t), z], 200);
  for (const x of [-300, 900]) for (const z of [820]) loop((t) => [x + 60 * t, 300 + 700 * t, z], 150);
  loop((t) => { const [z, y] = rr(t, 700, 350, 200); return [-2050, 650 + y, z]; }, 400);
  const Xs = [], Ts = []; for (const c of curves) for (let i = 1; i < c.length - 1; i++) { const d = c[i + 1].map((x, k) => x - c[i - 1][k]), l = Math.hypot(...d); if (l < 1e-6) continue; Xs.push(...c[i]); Ts.push(...d.map((x) => x / l)); }
  const X = Float64Array.from(Xs), T = Float64Array.from(Ts);
  const camAt = (C, T0, f) => ({ f, cx: w / 2, cy: h / 2, C, R0: M.lookAt(C, T0), w: [0, 0, 0] }), truth = camAt([-6000, 2500, 8000], [0, 600, 0], 1800);
  // draw: lines 1.5 px wide, dark on light, light on dark in the left third; clutter that belongs to no curve
  seed = 23; const img = new Float32Array(w * h).fill(225); for (let j = 0; j < h; j++) for (let i = 0; i < w / 3; i++) img[j * w + i] = 40;
  // the object drawn as filled faces, each curve a face's boundary, so each is a plain step edge with nothing beside it
  // (a stroke has two edges a pixel apart; a band, or ink fading to one side, shifts a coarse picture's edges all one
  // way). A second edge a few px away is a known limit: a quarter of the picture merges the two and can lead the fit
  // astray, so the real fit is also checked from a second start and against points read by eye (models/…/cameras.mjs)
  const proj = (c) => c.map((p) => { const q = M.project(truth, p); return [q[0], q[1]]; });
  const shut = (x) => Array.from({ length: 21 }, (_, i) => [x + 60 * i / 20, 300 + 700 * i / 20, 820]);
  const faces = [[curves[0], 150], [[...shut(-300), ...shut(900).reverse()], 178], [curves[2], 60], [curves[3], 60], [curves[1], 110], [curves[6], 130]];
  for (const [c, g] of faces) { const cov = S.fill([proj(c)], w, h); for (let p = 0; p < w * h; p++) if (cov[p]) { const k = cov[p] / 255, dark = (p % w) < w / 3, gg = dark ? 255 - g : g; img[p] = img[p] * (1 - k) + gg * k; } }
  const ink = (a, b) => { const x0 = Math.floor(Math.min(a[0], b[0]) - 2), x1 = Math.ceil(Math.max(a[0], b[0]) + 2), y0 = Math.floor(Math.min(a[1], b[1]) - 2), y1 = Math.ceil(Math.max(a[1], b[1]) + 2), dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    for (let y = Math.max(0, y0); y <= Math.min(h - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(w - 1, x1); x++) { const px = x + 0.5, py = y + 0.5, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L2)), d = Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy), c = Math.max(0, Math.min(1, 1.25 - d));
      if (c > 0) { const p = y * w + x; img[p] = img[p] * (1 - c) + 20 * c; } } };   // clutter: thin dark strokes that are no curve's
  for (let k = 0; k < 25; k++) { const a = [w * rnd(), h * rnd()], b = [a[0] + 200 * (rnd() - 0.5), a[1] + 200 * (rnd() - 0.5)]; ink(a, b); }
  const grey = Uint8Array.from(img, (x) => Math.round(Math.max(0, Math.min(255, x + 4 * (rnd() - 0.5)))));
  const half = new Uint8Array((w / 2) * (h / 2)); for (let j = 0; j < h / 2; j++) for (let i = 0; i < w / 2; i++) half[j * (w / 2) + i] = Math.round((grey[2 * j * w + 2 * i] + grey[2 * j * w + 2 * i + 1] + grey[(2 * j + 1) * w + 2 * i] + grey[(2 * j + 1) * w + 2 * i + 1]) / 4);
  const shrink = (g, gw, gh) => { const o = new Uint8Array((gw / 2) * (gh / 2)); for (let j = 0; j < gh / 2; j++) for (let i = 0; i < gw / 2; i++) o[j * (gw / 2) + i] = Math.round((g[2 * j * gw + 2 * i] + g[2 * j * gw + 2 * i + 1] + g[(2 * j + 1) * gw + 2 * i] + g[(2 * j + 1) * gw + 2 * i + 1]) / 4); return o; };
  const quarter = shrink(half, w / 2, h / 2);
  const maps = [[4, S.edgeMap(quarter, w / 4, h / 4, { sigma: 0.7 })], [2, S.edgeMap(half, w / 2, h / 2, { sigma: 0.8 })], [1, S.edgeMap(grey, w, h)]];
  // a sub-pixel step: its edge is found where it is
  { const g = new Uint8Array(200 * 100); for (let j = 0; j < 100; j++) for (let i = 0; i < 200; i++) { const c = Math.max(0, Math.min(1, 100.3 - i)); g[j * 200 + i] = Math.round(60 + 160 * c); }
    const m = S.edgeMap(g, 200, 100), xs = []; for (let j = 10; j < 90; j++) for (let i = 95; i < 106; i++) if (m.flag[j * 200 + i]) xs.push(m.x[j * 200 + i]);
    const mean = xs.reduce((a, x) => a + x, 0) / xs.length; ok('an edge is found to a tenth of a pixel (a step at x = 100.3)', Math.abs(mean - 100.3) < 0.1, mean.toFixed(3)); }
  const solve = (start, lens) => { let cams = [start], r = null; for (const [scale, map] of maps) { r = S.fitCameras([{ X, T, map, cam: cams[0], scale }], { lens, reach: 8 }); cams = r.cams; } return r; };
  const far = (a, b) => { let m = 0; for (let i = 0; i < X.length / 3; i += 3) { const p = M.project(a, [X[3 * i], X[3 * i + 1], X[3 * i + 2]]), q = M.project(b, [X[3 * i], X[3 * i + 1], X[3 * i + 2]]); m = Math.max(m, Math.hypot(p[0] - q[0], p[1] - q[1])); } return m; };
  const startA = { ...truth, C: [-6000 + 60, 2500 - 45, 8000 + 75], w: [0.003, -0.004, 0.002] }, startB = { ...camAt([-6000 - 200, 2500 + 150, 8000 - 100], [150, 500, -80], 1800) };
  const t0 = Date.now(), A = solve(startA, 'fixed'), B = solve(startB, 'fixed'), took = Date.now() - t0;
  ok('from a wrong start, the camera is found: every point within 0.15 px of where the true camera puts it', far(A.cams[0], truth) < 0.15, far(A.cams[0], truth).toFixed(3) + ' px; start ' + far(startA, truth).toFixed(0) + ' px off');
  ok('and it stands where the true one stands, within 10 mm', Math.hypot(...A.cams[0].C.map((x, i) => x - truth.C[i])) < 10, Math.hypot(...A.cams[0].C.map((x, i) => x - truth.C[i])).toFixed(1) + ' mm');
  ok('from a second start, elsewhere, the same camera (within 0.1 px)', far(A.cams[0], B.cams[0]) < 0.1, far(A.cams[0], B.cams[0]).toFixed(3) + ' px; start ' + far(startB, truth).toFixed(0) + ' px off');
  ok('its points lie on their edges: 0.25 px RMS or less', A.views[0].rms < 0.25, `${A.views[0].rms.toFixed(3)} px over ${A.views[0].used} points, ${took} ms for both`);
  const F = solve({ ...startA, f: 1800 * 1.03 }, 'each');
  ok('with the lens free, it is found too (a start 3% off), within 0.5%', Math.abs(F.cams[0].f / 1800 - 1) < 0.005, (100 * (F.cams[0].f / 1800 - 1)).toFixed(2) + '%');
}

// ---- a line in space from two traces (A6) ----
// a hood's line: a curve in space, drawn as the edge of a filled region in a front camera and a top camera; seeds read
// 4 px off it; traced, then crossed. And a line across the car, which two cameras at one height cannot place
{ (0, eval)(fs.readFileSync(path.join(here, 'measure.js'), 'utf8')); const M = globalThis.XI3D_MEASURE;
  const w = 1920, h = 1080, cam = (C, T, f) => ({ f, cx: w / 2, cy: h / 2, C, R0: M.lookAt(C, T), w: [0, 0, 0] });
  const front = cam([-9000, 1300, 150], [0, 800, 0], 3600), top = cam([150, 15000, -100], [0, 0, 0], 3600);
  const line = (t) => [-2300 + 1500 * t, 1000 - 180 * t * t, 250 + 330 * t];   // from the windscreen's corner to the lamp
  const dense = Array.from({ length: 601 }, (_, i) => line(i / 600));
  const draw = (c) => { const P = dense.map((X) => { const q = M.project(c, X); return [q[0], q[1]]; }), n0 = [P[0][1] - P[P.length - 1][1], P[P.length - 1][0] - P[0][0]], l = Math.hypot(...n0), off = n0.map((x) => 90 * x / l);
    const poly = [...P, ...P.slice().reverse().map((p) => [p[0] + off[0], p[1] + off[1]])], cov = S.fill([poly], w, h), g = new Uint8Array(w * h);
    seed = 31; for (let i = 0; i < w * h; i++) g[i] = Math.round(215 - 120 * cov[i] / 255 + 4 * (rnd() - 0.5)); return { g, P }; };
  const A = draw(front), B = draw(top), mA = S.edgeMap(A.g, w, h), mB = S.edgeMap(B.g, w, h);
  const seedsOf = (P) => [0, 0.2, 0.4, 0.6, 0.8, 1].map((t, k) => { const i = Math.round(t * (P.length - 1)), a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); return [P[i][0] + (k % 2 ? 4 : -4) * ty / l, P[i][1] - (k % 2 ? 4 : -4) * tx / l]; });
  const off = (p, P) => { let m = Infinity; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); } return m; };
  const tA = S.traceEdge(mA, seedsOf(A.P)), tB = S.traceEdge(mB, seedsOf(B.P)), eA = Math.sqrt(tA.reduce((a, p) => a + off(p, A.P) ** 2, 0) / tA.length);
  const lenA = A.P.reduce((a, p, i) => (i ? a + Math.hypot(p[0] - A.P[i - 1][0], p[1] - A.P[i - 1][1]) : 0), 0);
  ok('a line traced from seeds 4 px off lies on it: within 0.3 px RMS, over most of its length', eA < 0.3 && tA.length > 0.8 * lenA / 2, `${eA.toFixed(3)} px; ${tA.length} points, one every 2 px of its ${lenA.toFixed(0)}`);
  const X = S.crossTraces(front, tA, top, tB), d3 = X.map((p) => { let m = Infinity; for (const q of dense) m = Math.min(m, Math.hypot(p.X[0] - q[0], p.X[1] - q[1], p.X[2] - q[2])); return m; }), e3 = Math.sqrt(d3.reduce((a, x) => a + x * x, 0) / (d3.length || 1));
  ok('crossed between the front and the top, the line is found in space: within 2 mm RMS', e3 < 2 && X.length > 50, `${e3.toFixed(2)} mm over ${X.length} points; the readings meet within ${(X.reduce((a, p) => a + p.px, 0) / X.length).toFixed(2)} px`);
  // a shut line: a dark line 2.5 px wide, its centre on the curve; seeds 10 px off; traced to its middle
  { const P = A.P, g = new Uint8Array(w * h).fill(200);
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
      for (let y = Math.floor(Math.min(a[1], b[1]) - 3); y <= Math.ceil(Math.max(a[1], b[1]) + 3); y++) for (let x = Math.floor(Math.min(a[0], b[0]) - 3); x <= Math.ceil(Math.max(a[0], b[0]) + 3); x++) {
        const px = x + 0.5, py = y + 0.5, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / L2)), d = Math.hypot(px - a[0] - t * dx, py - a[1] - t * dy), c = Math.max(0, Math.min(1, 1.75 - d));
        if (c > 0) g[y * w + x] = Math.min(g[y * w + x], Math.round(200 - 150 * c)); } }
    const seeds = seedsOf(P).map((q, k) => { const i = Math.round([0, 0.2, 0.4, 0.6, 0.8, 1][k] * (P.length - 1)), a = P[Math.max(0, i - 3)], b = P[Math.min(P.length - 1, i + 3)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); return [P[i][0] + (k % 2 ? 10 : -10) * ty / l, P[i][1] - (k % 2 ? 10 : -10) * tx / l]; });
    // measured across the line (the curve carried on straight past its ends): a trace may run a pixel or two past a
    // line's end, along it, where the line's rounded end still reads as line
    const ext = (Q) => { const e = (a, b) => [b[0] + 20 * (b[0] - a[0]) / Math.hypot(b[0] - a[0], b[1] - a[1]), b[1] + 20 * (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1])]; return [e(Q[3], Q[0]), ...Q, e(Q[Q.length - 4], Q[Q.length - 1])]; };
    const tl = S.traceLine(g, w, h, seeds, { kind: 'dark', reach: 14 }), PE = ext(P), el = Math.sqrt(tl.reduce((a, p) => a + off(p, PE) ** 2, 0) / (tl.length || 1));
    ok('a thin dark line traced from seeds 10 px off: its middle, within 0.2 px RMS across it, over most of its length', el < 0.2 && tl.length > 0.8 * lenA / 2, `${el.toFixed(3)} px; ${tl.length} points`); }
  // a level line across the car, seen by two cameras at one height (their baseline runs along it): refused
  const across = (t) => [-2400, 700, -600 + 1200 * t], frontB = cam([-9000, 1300, -3800], [0, 800, 0], 3600), DA = Array.from({ length: 201 }, (_, i) => across(i / 200));
  const pr = (c) => DA.map((Xp) => { const q = M.project(c, Xp); return [q[0], q[1]]; }), Y = S.crossTraces(front, pr(front), frontB, pr(frontB));
  ok('a level line across the car, between two cameras at one height, is not crossed', Y.length < 0.1 * DA.length, `${Y.length} of ${DA.length} crossed`);
}
console.log(`\n${pass} of ${pass + fail}${fail ? ' — FAILED' : ''}`); process.exit(fail ? 1 : 0);
