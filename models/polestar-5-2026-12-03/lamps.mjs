// The Polestar 5's lamps, on the fitted body (research/precision-2026-12-03/PLAN.md › C4: the detail parts; the face's
// plainest error after the face's lines, 4 December). The method is face.mjs's: each lamp's lines read by eye at a few
// points (seeds-lamps.json), moved onto the line itself by machine (kit/see.js › traceLine for a lit blade, traceEdge for
// a pocket's edge), and each traced pixel's ray from the solved camera met on the fitted body (the front end's cage and
// the body behind it, kit/subd.js). The front lamps are read in the front picture (03), the tail's in the rear (05).
//
// Only the car's left lamps are read by eye. The right ones are found by machine: the left lines, mirrored across the
// centre plane, are drawn into the same picture and moved onto the right lamp's lines there, then met on the body in
// their turn. So the left against the right is a check the reading never sees.
//
// Checks the placing never sees:
//   the three-quarter picture (02 for the front, 04 for the rear): each line drawn into it where the body doesn't hide
//     it and moved onto the line there (within 10 px); how far it had to move is how far off the line is
//   the left lamps against the right, mirrored
//
// Into the model (lamps.json, for the sketch and Blender): each lit line as a lit tube on the body (its radius from
// seeds-lamps.json), and each pocket as a dark panel on the body between its two chains of measured lines, 0.8 mm proud.
// On the car a pocket is a lens over a dark housing, set in; a panel on the body is a sketch of it, not its depth.
//
//   node lamps.mjs [sketch folder]   → lamps.json; pictures in <sketch>/lamps/
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { W as SW, H as SH, GW, GH, GALLERY, SKETCH0, grey, rgbOf, galleryCameras, spinCamera, name3 } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
for (const k of ['measure', 'see', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, S = globalThis.XI3D_SEE, SD = globalThis.XI3D_SUBD, say = (s) => console.log(s);
const argv = process.argv.slice(2), opt = (k, d) => { const i = argv.indexOf('--' + k); return i >= 0 ? argv[i + 1] : d; };
const SKETCH = argv.find((a, i) => !a.startsWith('--') && !(argv[i - 1] || '').match(/^--(seeds|out|pictures)$/)) || SKETCH0;
// the same machinery measures other details: --seeds seeds-shut.json --out shut.json --pictures shut (the doors' shut lines and handles)
const SEEDS_FILE = opt('seeds', 'seeds-lamps.json'), OUT_FILE = opt('out', 'lamps.json'), PICTURES = opt('pictures', 'lamps');
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), GC = galleryCameras(meas);
if (GC.source !== 'edges') throw new Error('lamps.mjs wants the gallery cameras solved from the edges: run node cameras.mjs');
const SEEDS = JSON.parse(fs.readFileSync(path.join(here, SEEDS_FILE), 'utf8')).views;
const ORBIT = JSON.parse(fs.readFileSync(path.join(here, 'cameras.json'), 'utf8')).orbit;
const cam = (id) => (id.startsWith('s') ? (({ R, ...c }) => ({ ...c, R0: R, w: [0, 0, 0] }))(spinCamera(ORBIT, +id.slice(1))) : { ...GC.cameras[id], w: GC.cameras[id].w || [0, 0, 0] });
const GRAZE = Math.sin(12 * Math.PI / 180);   // a ray within 12° of the body's plane: its depth is not known
const rms = (A) => Math.sqrt(A.reduce((a, x) => a + x * x, 0) / (A.length || 1)), median = (A) => { if (!A.length) return NaN; const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };

// ---- the pictures, in the channel each line is read in: grey, or how red (a tail lamp's red on black or on grey) ----
const chan = {};
const isSpin = (id) => id.startsWith('s'), dims = (id) => (isSpin(id) ? [SW, SH] : [GW, GH]);
const fileOf = (id) => (isSpin(id) ? path.join(SKETCH, 'spin', `spin-${name3(+id.slice(1))}.jpg`) : path.join(SKETCH, 'gallery', GALLERY[id]));
function picture(id, channel) {
  const k = id + channel; if (chan[k]) return chan[k];
  const file = fileOf(id), [w, h] = dims(id);
  if (channel === 'luma') return (chan[k] = grey(file, w, h));
  const rgb = rgbOf(file, w, h), out = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) { const r = rgb[3 * i], g = rgb[3 * i + 1], b = rgb[3 * i + 2]; out[i] = Math.max(0, r - Math.max(g, b)); }   // never clipped: a lit red's ridge must keep its top
  return (chan[k] = out);
}
const maps = {}, mapOf = (id, channel, sigma = 1.2) => (maps[id + channel + sigma] ||= S.edgeMap(picture(id, channel), ...dims(id), { sigma, min: channel === 'red' ? 8 : 24 }));
// tracer "seeds": the line as read, where an edge is too soft for the tracers to hold (the tail lamp's lens below the blade,
// dark red against black): the seeds themselves, joined at 1 px
const densify = (P) => { const out = []; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]))); for (let k = 0; k < n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]); } if (P.length) out.push([...P[P.length - 1]]); return out; };
const trace = (id, L, seeds, opts = {}) => (L.tracer === 'seeds' ? densify(seeds) : L.tracer === 'edge'
  ? S.traceEdge(mapOf(id, L.channel, L.edgeSigma), seeds, { reach: opts.reach ?? L.reach ?? 8, maxAngle: 35, ambig: 1.5, ...opts })
  : S.traceLine(picture(id, L.channel), ...dims(id), seeds, { kind: L.kind, reach: opts.reach ?? L.reach ?? 8, contrast: L.contrast ?? 12, sigma: L.sigma ?? 1.2, ...opts }));

// ---- the body: the front end's cage and the body behind it, both halves, as one set of triangles ----
const surf = (file) => { const j = JSON.parse(fs.readFileSync(path.join(here, file), 'utf8')); return SD.mesh(SD.limit(SD.cage({ points: j.points, faces: j.faces, creases: j.creases.map(([a, b]) => [a, b, Infinity]), corners: j.corners || [], mirror: 'z' }), j.levels), j.points); };
const parts = [surf('nose.json'), surf('side.json')];
const BP = [], BI = []; for (const p of parts) { const off = BP.length / 3; for (const x of p.pos) BP.push(x); for (const i of p.idx) BI.push(i + off); }
const nTri = BI.length / 3, V = (i) => [BP[3 * i], BP[3 * i + 1], BP[3 * i + 2]];

/** A camera's view of the body: its triangles binned by the pixels they cover, so a ray tests only those under it. */
const casters = {};
function caster(id) {
  if (casters[id]) return casters[id];
  const C = cam(id), [GWi, GHi] = dims(id), BIN = 16, nbx = Math.ceil(GWi / BIN), nby = Math.ceil(GHi / BIN), bins = Array.from({ length: nbx * nby }, () => []);
  const proj = Array.from({ length: BP.length / 3 }, (_, i) => M.project(C, V(i)));
  for (let t = 0; t < nTri; t++) {
    const q = [proj[BI[3 * t]], proj[BI[3 * t + 1]], proj[BI[3 * t + 2]]]; if (q.some((p) => p[2] <= 0)) continue;
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]) / BIN)), x1 = Math.min(nbx - 1, Math.floor(Math.max(q[0][0], q[1][0], q[2][0]) / BIN));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]) / BIN)), y1 = Math.min(nby - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1]) / BIN));
    if (x1 < x0 || y1 < y0) continue;
    for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) bins[by * nbx + bx].push(t);
  }
  const Rt = M.rotationOf(C);
  /** The first point of the body a pixel's ray meets: { P, n (toward the camera), d, t }, or null. */
  const hit = (u, v) => {
    if (u < 0 || v < 0 || u >= GWi || v >= GHi) return null;
    const b = bins[Math.floor(v / BIN) * nbx + Math.floor(u / BIN)]; if (!b || !b.length) return null;
    const r = [(u - C.cx) / C.f, (v - C.cy) / C.f, 1], d = M.unit([0, 1, 2].map((j) => Rt[0][j] * r[0] + Rt[1][j] * r[1] + Rt[2][j] * r[2])), O = C.C;
    let best = Infinity, bt = -1;
    for (const t of b) {
      const A = V(BI[3 * t]), B = V(BI[3 * t + 1]), Cc = V(BI[3 * t + 2]), e1 = M.sub(B, A), e2 = M.sub(Cc, A), p = M.cross(d, e2), det = M.dot(e1, p);
      if (Math.abs(det) < 1e-12) continue; const s = M.sub(O, A), uu = M.dot(s, p) / det; if (uu < 0 || uu > 1) continue;
      const q = M.cross(s, e1), vv = M.dot(d, q) / det; if (vv < 0 || uu + vv > 1) continue; const tt = M.dot(e2, q) / det; if (tt > 0 && tt < best) { best = tt; bt = t; }
    }
    if (bt < 0) return null;
    const A = V(BI[3 * bt]), B = V(BI[3 * bt + 1]), Cc = V(BI[3 * bt + 2]); let n = M.unit(M.cross(M.sub(B, A), M.sub(Cc, A))); if (M.dot(n, d) > 0) n = M.mul(n, -1);
    return { P: M.add(O, M.mul(d, best)), n, d, t: best };
  };
  /** Whether a point on the body is seen by this camera (nothing of the body more than 4 mm in front of it). */
  const sees = (P, tol = 4) => { const q = M.project(C, P); if (q[2] <= 0) return false; const h = hit(q[0], q[1]); return !!h && h.t >= M.norm(M.sub(P, C.C)) - tol; };
  return (casters[id] = { C, hit, sees });
}

/** A traced line's pixels, met on the body; grazing rays left out and counted. */
function meet(id, uvs) {
  const K = caster(id), pts = [], normals = [], uv = []; let grazing = 0, missed = 0;
  for (const [u, v] of uvs) { const h = K.hit(u, v); if (!h) { missed++; continue; } if (Math.abs(M.dot(h.n, h.d)) < GRAZE) { grazing++; continue; } pts.push(h.P); normals.push(h.n); uv.push([u, v]); }
  return { pts, normals, uv, grazing, missed };
}

// ---- each view's lamps: the left read and traced; the right found from the left, mirrored ----
const lines = {};   // `${side}.${name}` → { view, side, name, what, lit, r, pts, normals, uv, traced, grazing }
for (const [id, view] of Object.entries(SEEDS)) {
  for (const [name, L] of Object.entries(view.lines)) {
    const t = trace(id, L, L.seeds), m = meet(id, t);
    // a detail on one side only (the tow eye's cover): read on its own side, and no other
    if (L.single) { const sd = L.side || 'left'; lines[`${sd}.${name}`] = { view: id, side: sd, name, what: L.what, lit: !!L.lit, slat: !!L.slat, seam: !!L.seam, r: L.r, traced: t.length, ...m };
      say(`${id} ${name}: the ${sd} side only, ${t.length} traced, ${m.pts.length} met`); continue; }
    lines['left.' + name] = { view: id, side: 'left', name, what: L.what, lit: !!L.lit, slat: !!L.slat, seam: !!L.seam, r: L.r, traced: t.length, ...m };
    // the right: the left line mirrored across the centre plane, drawn into the same picture, moved onto the line there
    const K = caster(id), mir = m.pts.map(([x, y, z]) => [x, y, -z]).filter((p) => K.sees(p)).map((p) => M.project(K.C, p));
    const seeds = mir.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1]]); if (mir.length && (mir.length - 1) % 3) seeds.push([mir[mir.length - 1][0], mir[mir.length - 1][1]]);
    // a line marked mirror (seeds: mirror: true, 14 December) is not moved onto an edge on the other side: it is the line
    // mirrored, drawn into the picture and met there. The front picture's headlamp pocket: on the picture-left lamp the
    // tracer took the white strip's edge for the housing's outer and bottom edges (its black border there is 3-4 px, the
    // strip's edge the nearer and stronger), ~5 px inboard; where both lamps' edges were traced cleanly their corners are
    // mirror images within a px (audit-2026-12-10/lamps-geometry/mirror03-report.txt)
    const tr = L.mirror ? mir.map((p) => [p[0], p[1]]) : seeds.length >= 2 ? trace(id, L, seeds, { reach: 10 }) : [], mr = meet(id, tr);
    lines['right.' + name] = { view: id, side: 'right', name, what: L.what, lit: !!L.lit, slat: !!L.slat, seam: !!L.seam, r: L.r, traced: tr.length, ...mr };
    // a picture that sees one side only (the side picture): the right is the left mirrored, in space, and the 360°'s
    // frames facing the right check it on their own
    if ((view.oneSide || mr.pts.length < 2) && m.pts.length >= 2) lines['right.' + name] = { ...lines['right.' + name], pts: m.pts.map(([x, y, z]) => [x, y, -z]), normals: m.normals.map(([x, y, z]) => [x, y, -z]), uv: [], mirroredFrom: 'left', mirroredInSpace: true };
    say(`${id} ${name}: left ${t.length} traced, ${m.pts.length} met (${m.grazing} grazing, ${m.missed} off the body); right ${tr.length} traced from the left mirrored, ${mr.pts.length} met (${mr.grazing} grazing)`);
  }
}

// ---- the lines read in a second picture: crossed between the two, not met on the body (a lamp set into the body);
//      the right side is then the left mirrored, said so, and its check is the left's ----
const crossed = {};
// which side of which line has a crossing of its own: a mirror never overwrites one
const ownCross = new Set(); for (const view of Object.values(SEEDS)) for (const X of Object.values(view.cross || {})) for (const name of [...Object.keys(X).filter((k) => !['about', 'side', 'opts', 'auto'].includes(k)), ...(X.auto || [])]) ownCross.add(`${X.side || 'left'}.${name}`);
for (const [id, view] of Object.entries(SEEDS)) for (const [id2, X] of Object.entries(view.cross || {})) for (const name of [...Object.keys(X).filter((k) => !['about', 'side', 'opts', 'auto'].includes(k)), ...(X.auto || [])]) {
  const side = X.side || 'left', other = side === 'left' ? 'right' : 'left';
  // seeds read by eye, or (auto) where this side's line as it stands (the other side's crossing, mirrored) falls in id2
  let seeds = X[name];
  if (!seeds) { const K2 = caster(id2), P0 = (lines[`${side}.${name}`].measured || lines[`${side}.${name}`].pts).filter((p) => K2.sees(p, 40)).map((p) => M.project(K2.C, p)); seeds = P0.filter((_, i) => i % 4 === 0).map((p) => [p[0], p[1]]); }
  const L = view.lines[name], left = lines[`${side}.${name}`], t2 = trace(id2, L, seeds, (X.opts || {})[name] || {}), K = caster(id);
  const cr = S.crossTraces(cam(id), left.uv, cam(id2), t2, { maxGap: 12, minAngle: 8, smooth: 6 });
  if (cr.length < 5) { say(`${id} ${name}: crossed with ${id2} at only ${cr.length} points (${t2.length} traced there, ${left.uv.length} in ${id}); left met on the body`); continue; }
  cr.sort((a, b) => a.a - b.a);
  const pts = cr.map((c) => c.X), normals = cr.map((c) => left.normals[c.a]), uv = cr.map((c) => left.uv[c.a]);
  // how far in from the fitted body each crossed point lies, along the ray from the first camera
  const depth = cr.map((c) => { const h = K.hit(...left.uv[c.a]); return h ? M.norm(M.sub(c.X, K.C.C)) - h.t : NaN; }).filter(Number.isFinite);
  crossed[side === 'left' || !crossed[name] ? name : `${name} (right)`] = { with: id2, read: side, traced: t2.length, crossed: cr.length, px: +median(cr.map((c) => c.px)).toFixed(2), behindTheBody: +median(depth).toFixed(1), most: +Math.max(...depth).toFixed(1) };
  // the crossing is where the line is (`measured`); where its ray meets the body (`pts`) is kept for the sketch, whose
  // body has no recess: a line set in is drawn on the body over where it lies, a line standing proud where it is
  lines[`${side}.${name}`] = { ...left, measured: pts, measuredNormals: normals, crossedWith: id2, crossIdx: cr.map((c) => c.a), crossDepth: cr.map((c) => { const h = K.hit(...left.uv[c.a]); return h ? M.norm(M.sub(c.X, K.C.C)) - h.t : NaN; }) };
  if (!ownCross.has(`${other}.${name}`) || !lines[`${other}.${name}`].crossedWith) lines[`${other}.${name}`] = { ...lines[`${other}.${name}`], measured: pts.map(([x, y, z]) => [x, y, -z]), measuredNormals: normals.map(([x, y, z]) => [x, y, -z]), mirroredFrom: side };
  if (ownCross.has(`${side}.${name}`)) delete lines[`${side}.${name}`].mirroredFrom;
  say(`${id} ${name}: the ${side} crossed with ${id2} at ${cr.length} of ${left.uv.length} points, ${crossed[name].px} px from where the crossing projects (median); it lies ${crossed[name].behindTheBody} mm behind the fitted body at the median (${crossed[name].most} at most; negative: proud of it)` + (ownCross.has(`${other}.${name}`) ? `; the ${other} is crossed on its own` : `; the ${other} is it mirrored`));
}

// ---- every line's depth: along each traced pixel's own ray, where the 360°'s frames see the line. A search, not a
//      fit: for each point, depths from 25 mm in front of the fitted body to 110 mm behind it, each projected into the
//      frames that face the point and scored by the edge (a step's gradient) or the light (a lit line's level) there;
//      the depth where the frames agree best. The search frames lie between the check frames below, two steps (3.6°)
//      off them. A frame whose epipolar line runs within 25° of the line itself can't place it (a level line seen by
//      cameras at one height) and is left out; a point no two frames can place keeps the body's depth. ----
const SEARCH = { '02': { left: [118, 123, 128, 133, 138, 143, 148], right: [152, 157, 162, 167, 172, 177, 182] }, '01': { left: [2, 7, 12, 17, 183, 188, 193], right: [88, 93, 98, 103, 108, 113, 83] }, '03': { left: [157, 162, 167, 172, 177, 182, 187], right: [113, 118, 123, 128, 133, 138, 143] }, '05': { left: [17, 22, 27, 32, 37, 42, 47], right: [53, 58, 63, 68, 73, 78, 83] },
  '04': { left: [12, 17, 22, 27, 32, 37, 42], right: [53, 58, 63, 68, 73, 78, 83] } };   // 04 stands ~44° round from the rear toward the left, near frame 26 (13 December)
const T0 = -25, T1 = 110, responses = {};
// a deep line's line of sight (deepFrom): where along it the housing is cleared, how far round (× its radius) and how far behind
const DEEP_SIGHT = JSON.parse(process.env.DEEP_SIGHT || '[0,0.25,0.5,0.75,1]'), DEEP_REACH = +(process.env.DEEP_REACH || 3), DEEP_CLEAR = +(process.env.DEEP_CLEAR || 2);
function response(id, L) {
  const kind = L.tracer === 'edge' ? 'edge' : 'light', key = `${id}.${L.channel}.${kind}`; if (responses[key]) return responses[key];
  const [w, h] = dims(id), src = picture(id, L.channel), sig = kind === 'edge' ? 1.0 : 1.4, r = Math.ceil(3 * sig), k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sig * sig))), ks = k.reduce((a, x) => a + x, 0);
  const t = new Float32Array(w * h), g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * src[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = s / ks; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; g[y * w + x] = s / ks; }
  let a = g;
  if (kind === 'edge') { a = new Float32Array(w * h); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) a[y * w + x] = Math.hypot(g[y * w + x + 1] - g[y * w + x - 1], g[(y + 1) * w + x] - g[(y - 1) * w + x]) / 2; }
  else if (L.kind === 'dark') { a = new Float32Array(w * h); for (let i = 0; i < w * h; i++) a[i] = 255 - g[i]; }
  return (responses[key] = { w, h, a });
}
const at = (R, u, v) => { const x = u - 0.5, y = v - 0.5, x0 = Math.floor(x), y0 = Math.floor(y); if (x0 < 0 || y0 < 0 || x0 >= R.w - 1 || y0 >= R.h - 1) return NaN; const fx = x - x0, fy = y - y0, i = y0 * R.w + x0;
  return R.a[i] * (1 - fx) * (1 - fy) + R.a[i + 1] * fx * (1 - fy) + R.a[i + R.w] * (1 - fx) * fy + R.a[i + R.w + 1] * fx * fy; };
const swept = {};
for (const [key, L] of Object.entries(lines).sort((a, b) => !!a[1].mirroredFrom - !!b[1].mirroredFrom)) {   // a mirrored line after the side it mirrors
  const Ls = SEEDS[L.view].lines[L.name], K0 = caster(L.view), frames = SEARCH[L.view][L.side].map((k) => ({ id: 's' + k, K: caster('s' + k) })), n = L.uv.length, depth = new Array(n).fill(NaN), t0s = new Array(n).fill(NaN);
  const NT = T1 - T0 + 1;
  for (let i = 0; i < n; i++) {
    const h = K0.hit(...L.uv[i]); if (!h) continue; t0s[i] = h.t;
    const A = L.pts[Math.max(0, i - 3)], B = L.pts[Math.min(n - 1, i + 3)], sum = new Float64Array(NT); let used = 0;
    for (const { id: fid, K: Kf } of frames) {
      if (M.dot(h.n, M.unit(M.sub(Kf.C.C, h.P))) < 0.15) continue;
      const pa = M.project(Kf.C, A), pb = M.project(Kf.C, B), e1 = M.project(Kf.C, M.add(h.P, M.mul(h.d, -40))), e2 = M.project(Kf.C, M.add(h.P, M.mul(h.d, 80)));
      const ta = [pb[0] - pa[0], pb[1] - pa[1]], te = [e2[0] - e1[0], e2[1] - e1[1]], cosA = Math.abs(ta[0] * te[0] + ta[1] * te[1]) / ((Math.hypot(...ta) * Math.hypot(...te)) || 1);
      if (cosA > Math.cos(25 * Math.PI / 180)) continue;
      const R = response(fid, Ls), prof = new Float64Array(NT); let lo = Infinity, hi = -Infinity, bad = false;
      for (let j = 0; j < NT; j++) { const q = M.project(Kf.C, M.add(K0.C.C, M.mul(h.d, h.t + T0 + j))), v = at(R, q[0], q[1]); if (!Number.isFinite(v)) { bad = true; break; } prof[j] = v; lo = Math.min(lo, v); hi = Math.max(hi, v); }
      if (bad || hi - lo < 6) continue;
      for (let j = 0; j < NT; j++) sum[j] += (prof[j] - lo) / (hi - lo);
      used++;
    }
    if (used < 2) continue;
    let b = 0; for (let j = 1; j < NT; j++) if (sum[j] > sum[b]) b = j;
    let second = 0; for (let j = 0; j < NT; j++) if (Math.abs(j - b) > 6) second = Math.max(second, sum[j]);
    if ((sum[b] - second) / used < 0.12) continue;   // no clear agreement between the frames
    if (b < 2 || b > NT - 3) continue;   // at the search's end: what the frames agree on lies outside it, not the line
    const y0 = sum[Math.max(0, b - 1)], y1 = sum[b], y2 = sum[Math.min(NT - 1, b + 1)], den = y0 - 2 * y1 + y2;
    depth[i] = T0 + b + (den < 0 ? 0.5 * (y0 - y2) / den : 0);
  }
  // along the line: a median of nine, then the points with none filled from their neighbours (or the body's depth)
  const sm = depth.map((_, i) => { const w = depth.slice(Math.max(0, i - 4), i + 5).filter(Number.isFinite); return w.length >= 3 ? median(w) : NaN; });
  let good = sm.map((d, i) => (Number.isFinite(d) ? i : -1)).filter((i) => i >= 0); const placed = good.length;
  if (placed < Math.max(8, 0.3 * n)) good = [];   // too few placed along it to say: the line keeps the body's depth
  const full = sm.map((d, i) => { if (!good.length) return 0; if (Number.isFinite(d)) return d; let lo = -1, hi = -1; for (const g of good) { if (g < i) lo = g; else { hi = g; break; } }
    return lo < 0 ? sm[hi] : hi < 0 ? sm[lo] : sm[lo] + (sm[hi] - sm[lo]) * (i - lo) / (hi - lo); });
  // a line crossed between two gallery pictures keeps its crossing's depths (finer): the search is compared with them
  let vsCross = null;
  if (L.crossIdx) { const d = L.crossIdx.map((ix, k) => [ix, L.crossDepth[k]]).filter(([ix, dd]) => Number.isFinite(dd)); vsCross = { n: d.filter(([ix]) => Number.isFinite(sm[ix])).length, median: +median(d.filter(([ix]) => Number.isFinite(sm[ix])).map(([ix, dd]) => Math.abs(sm[ix] - dd))).toFixed(1) };
    const ci = d.map(([ix]) => ix), cd = d.map(([, dd]) => dd); for (let i = 0; i < n; i++) { let k = 0; while (k < ci.length - 2 && ci[k + 1] < i) k++; const f = Math.max(0, Math.min(1, (i - ci[k]) / ((ci[k + 1] - ci[k]) || 1))); full[i] = cd[k] + (cd[k + 1] - cd[k]) * f; } }
  // a line that is the other side mirrored takes its depths from the side it mirrors, point by point (where its body
  // point, mirrored, meets the other's): along its own rays from the front or rear picture, which graze the fender's
  // turned face, a few mm across the line would be tens along the ray
  if (L.mirroredFrom) { const R = lines[`${L.mirroredFrom}.${L.name}`];
    if (R && R.depth) for (let i = 0; i < n; i++) { const q = [L.pts[i][0], L.pts[i][1], -L.pts[i][2]]; let best = Infinity, k = 0; R.pts.forEach((p, j) => { const e = M.norm(M.sub(p, q)); if (e < best) { best = e; k = j; } }); if (best < 20) full[i] = R.depth[k]; } }
  L.depth = full; L.t0 = t0s;
  const P = L.uv.map((uv, i) => (Number.isFinite(t0s[i]) ? M.add(K0.C.C, M.mul(caster(L.view).hit(...uv).d, t0s[i] + full[i])) : null));
  if (!L.crossIdx && !L.mirroredFrom) { const keep = P.map((p, i) => (p ? i : -1)).filter((i) => i >= 0); L.measured = keep.map((i) => P[i]); L.measuredNormals = keep.map((i) => L.normals[i]); }
  const dd = full.filter(Number.isFinite);
  swept[key] = { placed, of: n, median: +median(dd).toFixed(1), most: +Math.max(...dd).toFixed(1), least: +Math.min(...dd).toFixed(1), ...(vsCross ? { searchAgainstCrossing: vsCross } : {}) };
  say(`  ${L.view} ${key.padEnd(18)} depth: ${placed} of ${n} placed by the search; behind the fitted body ${swept[key].median} mm at the median (${swept[key].least} to ${swept[key].most})` + (vsCross ? `; the search against the crossing: ${vsCross.median} mm apart at the median over ${vsCross.n}` : ''));
}

// ---- the crossed lines checked in the 360°'s frames, which placed nothing here: each drawn where the body doesn't hide
//      it and moved onto the line there (within 6 px; a frame's pixel is about 4 mm at the car) ----
const spinCheck = {};
// the frames that face each lamp: the 360° turns from the car's left side (frame 0) past its tail (50) and its right
// (100) to its nose (150)
const FRAMES = { '02': { left: [115, 120, 125, 130, 135, 140, 145], right: [155, 160, 165, 170, 175, 180, 185] }, '01': { left: [0, 5, 10, 15, 185, 190, 195], right: [85, 90, 95, 100, 105, 110, 115] }, '05': { left: [15, 20, 25, 30, 35, 40, 45], right: [55, 60, 65, 70, 75, 80, 85] }, '04': { left: [10, 15, 20, 25, 30, 35, 40], right: [55, 60, 65, 70, 75, 80, 85] }, '03': { left: [155, 160, 165, 170, 175, 180, 185], right: [115, 120, 125, 130, 135, 140, 145] } };
for (const [id0, view] of Object.entries(SEEDS)) for (const name of Object.keys(view.lines)) for (const side of ['left', 'right']) {
  const c = { most: Math.max(20, ...((lines[`${side}.${name}`] || {}).depth || [0]).filter(Number.isFinite)) };
  const L = lines[`${side}.${name}`]; if (!L) continue;
  const Ls = SEEDS[L.view].lines[name], frames = FRAMES[id0][side], off = [], mm = [], per = [];
  for (const k of frames) {
    // a line set into the body lies behind the fitted surface, which doesn't have the recess: it counts as seen as far in as it lies
    const id = 's' + k, K = caster(id), vis = (L.measured || L.pts).filter((p) => K.sees(p, Math.max(4, c.most + 10))); if (vis.length < 8) continue;
    const P = vis.map((p) => M.project(K.C, p)), seeds = P.filter((_, i) => i % 3 === 0).map((p) => [p[0], p[1]]);
    const sn = trace(id, { ...Ls, sigma: Math.max(1.2, (Ls.sigma || 1.2) / 2), edgeSigma: 1.2 }, seeds, { reach: 6, passes: 1, step: 2 }); const o = [];
    for (const s of sn) { let m = Infinity, at = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], tt = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), e = Math.hypot(s[0] - a[0] - tt * dx, s[1] - a[1] - tt * dy); if (e < m) { m = e; at = i; } } o.push(m); mm.push(m * P[at][2] / K.C.f); }
    off.push(...o); per.push(`${k}: ${sn.length} found, ${median(o).toFixed(1)} px`);
  }
  spinCheck[`${side}.${name}`] = { found: off.length, medianPx: +median(off).toFixed(2), medianMm: +median(mm).toFixed(1), frames: per };
  say(`  ${id0} ${side} ${name.padEnd(12)} in the 360°'s frames: ${off.length} points found within 6 px, ${median(off).toFixed(2)} px (${median(mm).toFixed(1)} mm) at the median · ${per.join('; ')}`);
}

// ---- check 1: each line drawn into the three-quarter picture where the body doesn't hide it, moved onto the line there ----
const third = {}, drawn3 = {};
for (const [key, L] of Object.entries(lines)) {
  const id3 = SEEDS[L.view].check, K = caster(id3), deep = Math.max(4, 10 + Math.max(0, ...(L.depth || [0]).filter(Number.isFinite))), vis = (L.measured || L.pts).filter((p) => K.sees(p, deep));
  if (vis.length < 8) { third[key] = { seen: vis.length }; continue; }
  const P = vis.map((p) => M.project(K.C, p)), seeds = P.filter((_, i) => i % 4 === 0).map((p) => [p[0], p[1]]);
  const snapped = trace(id3, SEEDS[L.view].lines[L.name], seeds, { reach: 10, passes: 1, step: 4 }), off = [], mm = [];
  for (const s of snapped) { let m = Infinity, at = 0; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], tt = Math.max(0, Math.min(1, ((s[0] - a[0]) * dx + (s[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))), e = Math.hypot(s[0] - a[0] - tt * dx, s[1] - a[1] - tt * dy); if (e < m) { m = e; at = i; } }
    off.push(m); mm.push(m * P[at][2] / K.C.f); }
  const along = []; for (let i = 1; i < P.length; i++) { if (Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) > 30) continue; const n = Math.max(1, Math.round(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) / 4)); for (let k = 0; k < n; k++) along.push([P[i - 1][0] + (P[i][0] - P[i - 1][0]) * k / n, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * k / n]); }
  const covered = along.filter((a) => snapped.some((q) => Math.hypot(q[0] - a[0], q[1] - a[1]) <= 4)).length;
  third[key] = { seen: vis.length, coverage: +(covered / (along.length || 1)).toFixed(2), medianPx: +median(off).toFixed(2), rmsPx: +rms(off).toFixed(2), medianMm: +median(mm).toFixed(1) };
  drawn3[key] = { id: id3, P, snapped };
}

// ---- check 2: the left lamps against the right, mirrored (each left point to the right line's own segments) ----
const mirror = {};
for (const [id, view] of Object.entries(SEEDS)) for (const name of Object.keys(view.lines)) {
  if (!lines['left.' + name] || !lines['right.' + name]) { mirror[name] = null; continue; }
  const left = lines['left.' + name].pts, right = lines['right.' + name].pts.map((p) => [p[0], p[1], -p[2]]);
  if (left.length < 5 || right.length < 5) { mirror[name] = null; continue; }
  const segs = []; for (let i = 1; i < right.length; i++) if (M.norm(M.sub(right[i], right[i - 1])) < 15) segs.push([right[i - 1], right[i]]);
  const d = [], comp = [];
  for (const p of left) { let bd = Infinity, bq = null;
    for (const [a, b] of segs) { const ab = M.sub(b, a), t = M.dot(M.sub(p, a), ab) / (M.dot(ab, ab) || 1); if (t < 0 || t > 1) continue; const q = M.add(a, M.mul(ab, t)), e = M.norm(M.sub(p, q)); if (e < bd) { bd = e; bq = q; } }
    if (bd < 25) { d.push(bd); comp.push(M.sub(p, bq)); } }
  mirror[name] = { pairs: d.length, of: left.length, rms: +rms(d).toFixed(1), median: +median(d).toFixed(1), dx: +median(comp.map((c) => c[0])).toFixed(1), dy: +median(comp.map((c) => c[1])).toFixed(1), dz: +median(comp.map((c) => c[2])).toFixed(1) };
}

say('\nChecks the placing never sees (the three-quarter picture: coverage, px off at the median, mm; left against right mirrored: mm RMS, median):');
for (const [id, view] of Object.entries(SEEDS)) for (const name of Object.keys(view.lines)) {
  const f = (k) => { const c = third[k]; return !c || c.coverage === undefined ? `seen at ${c ? c.seen : 0} points` : `${Math.round(100 * c.coverage)}%, ${c.medianPx} px (${c.medianMm} mm)`; };
  const m = mirror[name];
  say(`  ${id} ${name.padEnd(13)} in ${view.check}: left ${f('left.' + name)}; right ${f('right.' + name)}` + (m ? ` · left vs right ${m.rms} RMS, ${m.median} median over ${m.pairs} of ${m.of}` : ''));
}

// ---- a line drawn from its own picture that lies deeper than the body there (seeds: deepFrom "<view>:<line>", 14
//      December): the chevron's strip, read in 02, lies behind its clear lens, and its upright was crossed between 03 and
//      02 (03 › upper_drl_v, 15 to 18 mm behind the body along 02's rays, within a px of 02's own trace). Each point goes
//      back along its own picture's ray to that crossing's depth where the crossing falls on it in that picture (within 3
//      px), so its own picture sees it exactly where it was traced and the other where the crossing says; before the
//      crossing's first point it keeps that depth, and from its last it eases to the body's at the line's far end (the
//      bar: a level line, which no crossing between two pictures at one height can hold). The other side, mirrored in
//      space, is its mirror. Drawn at depth only (tubesAtDepth); recessOf clears the housing along each point's line of
//      sight from its own picture ----
for (const L of Object.values(lines)) {
  const spec = (((SEEDS[L.view] || {}).lines || {})[L.name] || {}).deepFrom; if (!spec || L.mirroredInSpace || L.pts.length < 8) continue;
  const [v2, n2] = spec.split(':'), K = caster(L.view), zs = Math.sign(median(L.pts.map((p) => p[2])));
  const X = ['left', 'right'].map((s) => lines[`${s}.${n2}`]).find((Q) => Q && Q.view === v2 && Q.crossedWith && Q.measured && Math.sign(median(Q.measured.map((p) => p[2]))) === zs);
  if (!X) { say(`  ${L.side}.${L.name}: no crossing of ${spec} on its side; it stays on the body`); continue; }
  const uX = X.measured.map((x) => M.project(K.C, x)), dist = (p) => M.norm(M.sub(p, K.C.C));
  const raw = L.pts.map((p) => { const q = M.project(K.C, p); let best = Infinity, j = -1; uX.forEach((u, i) => { const e = Math.hypot(u[0] - q[0], u[1] - q[1]); if (e < best) { best = e; j = i; } }); return best < 3 ? dist(X.measured[j]) - dist(p) : NaN; });
  const sm = raw.map((_, i) => { const w = raw.slice(Math.max(0, i - 4), i + 5).filter(Number.isFinite); return Number.isFinite(raw[i]) && w.length >= 3 ? median(w) : NaN; });
  const got = sm.map((d, i) => (Number.isFinite(d) ? i : -1)).filter((i) => i >= 0); if (got.length < 8) { say(`  ${L.side}.${L.name}: ${spec} falls on it at ${got.length} points only; it stays on the body`); continue; }
  const a = got[0], b = got[got.length - 1], cum = [0]; for (let i = 1; i < L.pts.length; i++) cum.push(cum[i - 1] + M.norm(M.sub(L.pts[i], L.pts[i - 1])));
  const T = cum[cum.length - 1], far = T - cum[b] >= cum[a] ? 'end' : 'start';
  const depth = L.pts.map((_, i) => { if (i >= a && i <= b) { if (Number.isFinite(sm[i])) return sm[i]; let lo = i, hi = i; while (!Number.isFinite(sm[lo])) lo--; while (!Number.isFinite(sm[hi])) hi++; return sm[lo] + (sm[hi] - sm[lo]) * (cum[i] - cum[lo]) / ((cum[hi] - cum[lo]) || 1); }
    const s = far === 'end' ? (i > b ? (cum[i] - cum[b]) / ((T - cum[b]) || 1) : 0) : (i < a ? (cum[a] - cum[i]) / (cum[a] || 1) : 0), e = s * s * (3 - 2 * s);
    return (i < a ? sm[a] : sm[b]) * (1 - e); });
  L.deep = L.pts.map((p, i) => M.add(K.C.C, M.mul(M.unit(M.sub(p, K.C.C)), dist(p) + depth[i])));
  L.deepBy = { from: spec, crossed: got.length, of: L.pts.length, median: +median(got.map((i) => sm[i])).toFixed(1), most: +Math.max(...got.map((i) => sm[i])).toFixed(1), easedToward: far };
  const O = lines[`${L.side === 'left' ? 'right' : 'left'}.${L.name}`]; if (O && O.mirroredInSpace) O.deep = L.deep.map(([x, y, z]) => [x, y, -z]);
  say(`  ${L.side}.${L.name}: drawn at depth from ${spec}: ${got.length} of ${L.pts.length} points on its crossing, ${L.deepBy.median} mm behind the body along its own rays at the median (${L.deepBy.most} at most), easing to the body toward its ${far}`);
}

// ---- into the model: lit tubes along the lit lines, dark (or lit) panels between each pocket's chains ----
function tubesOf(atDepth, pick = (L) => L.lit) {
const tubes = { points: [], faces: [], parts: [] };
for (const [key, L] of Object.entries(lines)) {
  if (!pick(L) || L.pts.length < 4) continue;
  // a lit line marked surface (seeds: surface: true) is drawn where it is seen, on the body standing in for its clear lens,
  // even where it was crossed deeper: a tube at its crossed depth along a recess's edge is hidden by the opening's wall,
  // which their clear lens doesn't have; the recess's housing still goes behind it at the crossed depth (recessOf)
  const surf = !!((SEEDS[L.view] || {}).lines || {})[L.name]?.surface;
  const proud = L.measured && crossed[L.name] && crossed[L.name].behindTheBody < 0, use = L.measured && (atDepth || proud) && !surf;
  const R = L.r || 4;
  let PTS = use ? L.measured : atDepth && L.deep ? L.deep : L.pts, NRM = use ? L.measuredNormals : L.normals, joined = false;   // L.deep: deepFrom
  // a lit line that ends on the centre plane meets its mirror there (the tail's bar, the gallery's ledger #15, 6 December):
  // it runs on across the plane by its radius, at full size, so the two halves overlap; its tapered end, pulled back further
  // by the subdivision, left a gap at the middle where theirs is one bar
  const end = PTS[PTS.length - 1];
  if (Math.abs(end[2]) < 12) {
    const dir = M.unit(M.sub(end, PTS[Math.max(0, PTS.length - 8)]));
    const run = (Math.abs(end[2]) + R) / Math.max(0.2, Math.abs(dir[2]));
    PTS = [...PTS, M.add(end, M.mul(dir, run / 2)), M.add(end, M.mul(dir, run))]; NRM = [...NRM, NRM[NRM.length - 1], NRM[NRM.length - 1]]; joined = true;
  }
  let rs = [0]; let acc = 0; for (let i = 1; i < PTS.length; i++) { acc += M.norm(M.sub(PTS[i], PTS[i - 1])); if (acc >= 6) { rs.push(i); acc = 0; } }
  if (rs[rs.length - 1] !== PTS.length - 1) rs.push(PTS.length - 1);
  // a lit line marked sharp (seeds: sharp: true; the headlamp's L-strips, 14 December) turns its corners square, as
  // theirs do: a ring stands exactly on each corner (a point where the line turns 35° or more within 3 mm either side, the
  // most there), mitred (its width along the bisector 1/cos of half the turn, so the band keeps its width round it), with
  // a ring 1.5 mm either side square to its own leg and the 6 mm rings kept 4 mm off; the subdivision then rounds the
  // corner by a fraction of a millimetre, where the 6 mm rings astride it rounded it over the band's width
  const sharp = !!((SEEDS[L.view] || {}).lines || {})[L.name]?.sharp, corners = new Map();
  if (sharp) {
    const cum = [0]; for (let i = 1; i < PTS.length; i++) cum.push(cum[i - 1] + M.norm(M.sub(PTS[i], PTS[i - 1])));
    const near = (t) => { let j = 0; while (j < cum.length - 1 && cum[j] < t) j++; return j; }, T = cum[cum.length - 1];
    const turn = PTS.map((P, i) => (cum[i] < 4 || cum[i] > T - 4 ? 0 : Math.acos(Math.max(-1, Math.min(1, M.dot(M.unit(M.sub(P, PTS[near(cum[i] - 3)])), M.unit(M.sub(PTS[near(cum[i] + 3)], P))))))));
    let last = -Infinity;
    for (let i = 0; i < PTS.length; i++) { if (turn[i] < 35 * Math.PI / 180 || cum[i] - last < 6) continue; let m = true; for (let j = near(cum[i] - 3); j <= near(cum[i] + 3); j++) if (turn[j] > turn[i]) m = false;
      if (m) { const a = near(cum[i] - 3), b = near(cum[i] + 3), ti = M.unit(M.sub(PTS[i], PTS[a])), to = M.unit(M.sub(PTS[b], PTS[i])); corners.set(i, { tan: M.unit(M.add(ti, to)), mitre: 1 / Math.cos(turn[i] / 2), ti, to }); last = cum[i]; } }
    if (corners.size) { const keep = new Set([0, PTS.length - 1]); for (const c of corners.keys()) keep.add(c).add(Math.min(c - 1, near(cum[c] - 1.5))).add(Math.max(c + 1, near(cum[c] + 1.5)));
      for (const i of rs) if ([...corners.keys()].every((c) => Math.abs(cum[i] - cum[c]) > 4)) keep.add(i);
      rs = [...keep].sort((x, y) => x - y); say(`  ${key}: sharp at ${corners.size} corner${corners.size > 1 ? 's' : ''}, ${[...corners.values()].map((c) => `${Math.round(2 * Math.acos(1 / c.mitre) * 180 / Math.PI)}°`).join(', ')}`); }
  }
  const off = tubes.points.length, k = 8, LIFT = R * 0.6;
  rs.forEach((i, r) => {
    const cn = corners.get(i), pc = corners.get(rs[r + 1]), nc = corners.get(rs[r - 1]);   // on a corner, or the ring before or after one: its own leg
    const P = PTS[i], n = NRM[i], tan = cn ? cn.tan : pc ? pc.ti : nc ? nc.to : M.unit(M.sub(PTS[rs[Math.min(r + 1, rs.length - 1)]], PTS[rs[Math.max(r - 1, 0)]])), wide = cn ? cn.mitre : 1;
    const up = M.unit(M.sub(n, M.mul(tan, M.dot(n, tan)))), side = M.unit(M.cross(tan, up)), c0 = M.add(P, M.mul(up, LIFT)), q = r === 0 || (r === rs.length - 1 && !joined) ? 0.7 : 1;
    for (let j = 0; j < k; j++) { const th = (2 * Math.PI * (j + 0.5)) / k; tubes.points.push(M.add(c0, M.add(M.mul(up, R * 0.5 * q * Math.sin(th)), M.mul(side, wide * R * q * Math.cos(th))))); }
  });
  const nR = rs.length;
  for (let r = 0; r < nR - 1; r++) for (let j = 0; j < k; j++) { const j1 = (j + 1) % k; tubes.faces.push([off + r * k + j, off + r * k + j1, off + (r + 1) * k + j1, off + (r + 1) * k + j]); tubes.parts.push(key); }
  tubes.faces.push(Array.from({ length: k }, (_, j) => off + k - 1 - j)); tubes.parts.push(key);
  tubes.faces.push(Array.from({ length: k }, (_, j) => off + (nR - 1) * k + j)); tubes.parts.push(key);
}
return tubes; }
const tubes = tubesOf(false), tubesAtDepth = tubesOf(true);
const chainUV = (side, names) => names.flatMap((n) => lines[`${side}.${n}`].uv);
const resample = (C, n) => { const cum = [0]; for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = cum[cum.length - 1], out = [];
  for (let c = 0; c <= n; c++) { const L = (T * c) / n; let i = 0; while (i < cum.length - 2 && cum[i + 1] < L) i++; const t = (L - cum[i]) / (cum[i + 1] - cum[i] || 1); out.push([C[i][0] + (C[i + 1][0] - C[i][0]) * t, C[i][1] + (C[i + 1][1] - C[i][1]) * t]); } return { out, T }; };
const panels = [], recesses = [], recessGrids = [];
// a chain's depths, resampled as resample() resamples its pixels (by length along it in the picture)
// a corner piece (seeds: corner: true, 14 December) carries a pocket's outline the few pixels round a corner its edge
// tracers stop short of: a corner of two edges is not an edge the frames can place, so it takes its neighbours' depth in
// the chain, linearly from the line before's last to the line after's first
const chainDepth = (side, names) => names.flatMap((n, k) => { const L = lines[`${side}.${n}`], own = L.depth || L.uv.map(() => 0);
  if (!(SEEDS[L.view].lines[n] || {}).corner) return own;
  const P = k > 0 ? lines[`${side}.${names[k - 1]}`].depth : null, N = k < names.length - 1 ? lines[`${side}.${names[k + 1]}`].depth : null;
  const d0 = P && P.length ? P[P.length - 1] : N && N.length ? N[0] : 0, d1 = N && N.length ? N[0] : d0;
  return L.uv.map((_, i, u) => d0 + (d1 - d0) * i / Math.max(1, u.length - 1)); });
const resampleD = (C, D, n) => { const cum = [0]; for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = cum[cum.length - 1], o = [];
  for (let c = 0; c <= n; c++) { const L = (T * c) / n; let i = 0; while (i < cum.length - 2 && cum[i + 1] < L) i++; const t = (L - cum[i]) / (cum[i + 1] - cum[i] || 1); o.push(D[i] + (D[i + 1] - D[i]) * t); } return o; };
/** A pocket as a recess: the opening in the body (a closed prism of the camera's rays through the pocket's outline, from
    60 mm in front of the body to 6 mm behind the housing, at least 12 behind the body, for Blender to cut the body with), the housing seen through the lens
    (each grid point's ray taken to the depth its two measured edges give it, linearly between them, and pushed back
    behind any lit line inside the pocket, which lies in front of the housing), and the walls from the opening's edge on
    the body down to the measured edge, along the same rays: so from the picture's camera the recess is exactly the
    pocket, and from any other its walls show how far in the edges lie. */
function recessOf(id, side, pname, pk, A, B, COLS, ROWS) {
  const K = caster(id), O = K.C.C, a = resample(A, COLS).out, b = resample(B, COLS).out;
  // each edge's depths, resampled, then averaged over its neighbours within 12 mm along it (a point's search is noisy
  // by a few mm; an edge in a lens's housing is smooth)
  const smooth = (D) => D.map((_, i) => { const w = D.slice(Math.max(0, i - 2), i + 3); return w.reduce((x, y) => x + y, 0) / w.length; });
  const da = smooth(smooth(resampleD(A, chainDepth(side, pk.a), COLS))), db = smooth(smooth(resampleD(B, chainDepth(side, pk.b), COLS)));
  const lit = Object.values(lines).filter((L) => L.view === id && L.side === side && L.lit && L.depth).flatMap((L) => L.uv.map((uv, i) => ({ uv, d: L.depth[i], r: L.r || 4 })));
  // and the lit lines read in another view (the headlamp's strips, read in 02, 14 December), projected into this one, each
  // point's depth along this view's ray: by where they fall in the picture, not by their side's name (02's "left" is the
  // car's right). A line drawn on the surface lies on the body, so the housing goes back behind it by its radius and 2 mm
  for (const L of Object.values(lines)) { if (L.view === id || !L.lit || !L.pts) continue;
    // a line drawn at depth (deepFrom) is seen from its own picture through the lens down to its depth: the housing goes back
    // behind that whole line of sight, sampled at five points from the body down to the line (14 December)
    L.pts.forEach((p, i) => { if (!K.sees(p)) return; const X = L.deep ? L.deep[i] : p;
      for (const f of L.deep ? DEEP_SIGHT : [0]) { const s = M.add(p, M.mul(M.sub(X, p), f)), q = M.project(K.C, s), h = K.hit(q[0], q[1]); if (h) lit.push({ uv: [q[0], q[1]], d: M.norm(M.sub(s, K.C.C)) - h.t, r: L.r || 4, ...(L.deep ? { reach: DEEP_REACH, clear: DEEP_CLEAR } : {}) }); } }); }
  const G = [];   // G[c][r] = { u, v, dir, t (the body), d (the housing) }
  for (let c = 0; c <= COLS; c++) { const col = []; for (let r = 0; r <= ROWS; r++) {
    const u = a[c][0] + (b[c][0] - a[c][0]) * r / ROWS, v = a[c][1] + (b[c][1] - a[c][1]) * r / ROWS, h = K.hit(u, v); if (!h) { col.push(null); continue; }
    let d = da[c] + (db[c] - da[c]) * r / ROWS; const mmpx = h.t / K.C.f;
    for (const q of lit) { const reach = (q.reach ?? 3) * q.r, dist = Math.hypot(q.uv[0] - u, q.uv[1] - v) * mmpx; if (dist < reach) { const w = 1 - dist / reach, back = q.d + q.r + (q.clear ?? 2); d = Math.max(d, d + w * (back - d)); } }
    if (pk.lens) d = Math.max(d, 2);   // under a lens the housing never stands in front of the glass (an edge read along a ray grazing
    // the fender's turn can measure tens of mm proud: the lower lamp's outer side, 15 December)
    col.push({ u, v, dir: h.d, t: h.t, d }); } G.push(col); }
  // a grid point the body missed takes its neighbour's ray depth (the opening must be closed)
  for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) if (!G[c][r]) { const nb = [[c - 1, r], [c + 1, r], [c, r - 1], [c, r + 1]].map(([x, y]) => G[x] && G[x][y]).find(Boolean); if (nb) { const ray = K.hit(nb.u, nb.v); G[c][r] = { ...nb }; } }
  const at = (g, extra) => M.add(O, M.mul(g.dir, g.t + extra)), vid = (c, r) => c * (ROWS + 1) + r, nV = (COLS + 1) * (ROWS + 1);
  const housing = [], hidx = [];
  for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) housing.push(...at(G[c][r], G[c][r].d));
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) hidx.push(vid(c, r), vid(c + 1, r), vid(c + 1, r + 1), vid(c, r), vid(c + 1, r + 1), vid(c, r + 1));
  // the outline, round the grid's edge, in the picture's order
  const loop = []; for (let c = 0; c < COLS; c++) loop.push([c, 0]); for (let r = 0; r < ROWS; r++) loop.push([COLS, r]); for (let c = COLS; c > 0; c--) loop.push([c, ROWS]); for (let r = ROWS; r > 0; r--) loop.push([0, r]);
  let area = 0; loop.forEach(([c, r], i) => { const [c2, r2] = loop[(i + 1) % loop.length], p = G[c][r], q = G[c2][r2]; area += p.u * q.v - q.u * p.v; });
  // faces facing the camera, or away, or out of the outline (as the picture sees it)
  const facing = (P, i, j, k, want) => { const n = M.cross(M.sub(P[j], P[i]), M.sub(P[k], P[i])); return M.dot(n, M.sub(O, P[i])) * want >= 0 ? [i, j, k] : [i, k, j]; };
  const hP = Array.from({ length: nV }, (_, i) => housing.slice(3 * i, 3 * i + 3)), hI = [];
  for (let t = 0; t < hidx.length; t += 3) hI.push(...facing(hP, hidx[t], hidx[t + 1], hidx[t + 2], 1));
  const walls = [], widx = [];
  loop.forEach(([c, r]) => { walls.push(...at(G[c][r], 0), ...at(G[c][r], G[c][r].d)); });
  for (let i = 0; i < loop.length; i++) { const j = (i + 1) % loop.length, gi = G[loop[i][0]][loop[i][1]], gj = G[loop[j][0]][loop[j][1]]; if (Math.abs(gi.d) < 1 && Math.abs(gj.d) < 1) continue; widx.push(2 * i, 2 * j, 2 * j + 1, 2 * i, 2 * j + 1, 2 * i + 1); }
  const cut = [], cidx = [], front = (c, r) => vid(c, r), back = (c, r) => nV + vid(c, r);
  for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) cut.push(...at(G[c][r], -60));
  // its back face 12 mm behind the body, or (seeds: floor: "behind") 6 mm behind the housing: Blender's exact Boolean closes the
  // hole with it, a floor that must stand behind the housing, or a housing set back further (behind a lit line at its
  // depth) has the floor in front of it, and the floor hides what lies between (14 December: the chevron's upright, 17 mm
  // in, under a floor at 12 mm; Blender's own ray cast from 02, audit-2026-12-10/lamps-geometry/raycast02.py)
  for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) cut.push(...at(G[c][r], pk.floor === 'behind' ? Math.max(12, G[c][r].d + 6) : 12));
  const cP = Array.from({ length: 2 * nV }, (_, i) => cut.slice(3 * i, 3 * i + 3));
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const q = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]];
    cidx.push(...facing(cP, front(...q[0]), front(...q[1]), front(...q[2]), 1), ...facing(cP, front(...q[0]), front(...q[2]), front(...q[3]), 1));
    cidx.push(...facing(cP, back(...q[0]), back(...q[1]), back(...q[2]), -1), ...facing(cP, back(...q[0]), back(...q[2]), back(...q[3]), -1)); }
  // the sides: wound as the outline runs (its signed area says which way round it goes), so they face out of it
  for (let i = 0; i < loop.length; i++) { const j = (i + 1) % loop.length, fi = front(...loop[i]), fj = front(...loop[j]), bi = back(...loop[i]), bj = back(...loop[j]);
    if (area > 0) cidx.push(fi, fj, bj, fi, bj, bi); else cidx.push(fi, bj, fj, fi, bi, bj); }
  const r2 = (A) => A.map((x) => +x.toFixed(2)), dd = G.flat().filter(Boolean).map((g) => g.d);
  say(`  recess ${side}.${pname}: its housing ${median(dd).toFixed(1)} mm behind the body at the median (${Math.min(...dd).toFixed(1)} to ${Math.max(...dd).toFixed(1)}); walls ${widx.length / 6} quads; the opening a closed prism of ${cidx.length / 3} triangles`);
  Object.defineProperty(G, 'K', { value: K });
  recessGrids.push({ side, view: id, G });
  // a pocket under a lens (seeds: lens: true, 15 December): build.py lays its panel over the opening as clear glass and
  // gives its housing and walls the dark of the lamp's inside, rather than the housing mirroring the studio itself
  return { name: `${side}.${pname}`, what: pk.what, lit: !!pk.lit, view: id, ...(pk.lens ? { lens: true } : {}), flush: Math.max(...dd.map(Math.abs)) < 1.5, housing: { pos: r2(housing), idx: hI }, walls: { pos: r2(walls), idx: widx }, opening: { pos: r2(cut), idx: cidx },
    depth: { median: +median(dd).toFixed(1), least: +Math.min(...dd).toFixed(1), most: +Math.max(...dd).toFixed(1) } };
}
const resample3 = (C, n) => { const cum = [0]; for (let i = 1; i < C.length; i++) cum.push(cum[i - 1] + M.norm(M.sub(C[i], C[i - 1]))); const T = cum[cum.length - 1], o = [];
  for (let c = 0; c <= n; c++) { const L = (T * c) / n; let i = 0; while (i < cum.length - 2 && cum[i + 1] < L) i++; const t = (L - cum[i]) / (cum[i + 1] - cum[i] || 1); o.push(M.add(C[i], M.mul(M.sub(C[i + 1], C[i]), t))); } return { o, T }; };
for (const [id, view] of Object.entries(SEEDS)) for (const [pname, pk] of Object.entries(view.pockets || {})) for (const side of ['left', 'right']) {
  // a picture that sees one side only (view.oneSide): the right pocket is the left one mirrored across the centre plane
  if (view.oneSide && side === 'right') { const Lp = panels.find((p) => p.name === `left.${pname}`); if (!Lp) continue;
    const pos = Lp.pos.map((x, i) => (i % 3 === 2 ? +(-x).toFixed(2) : x)), idx = []; for (let i = 0; i < Lp.idx.length; i += 3) idx.push(Lp.idx[i], Lp.idx[i + 2], Lp.idx[i + 1]);
    panels.push({ ...Lp, name: `right.${pname}`, pos, idx, uvA: [], uvB: [], mirroredInSpace: true }); say(`  pocket right.${pname}: the left one mirrored, in space`); continue; }
  if (pk.space) {   // a pocket set in: a ruled panel between its two crossed chains, in space
    const at = (n) => lines[`${side}.${n}`].measured || lines[`${side}.${n}`].pts, A = pk.a.flatMap(at), B = pk.b.flatMap(at);   // the crossing where there is one
    if (A.length < 5 || B.length < 5) { say(`  pocket ${side}.${pname}: its chains weren't crossed`); continue; }
    const K = caster(id), COLS = Math.max(8, Math.round(Math.max(resample3(A, 1).T, resample3(B, 1).T) / 5));
    // the crossed chains carry the crossing's noise in depth (mm along the rays), which a ruled panel shows as ripples in
    // its reflections: each is smoothed along itself first (pk.smooth points either side, its ends held), then ruled
    const smooth = (P, k) => P.map((p, i) => { if (!k || i === 0 || i === P.length - 1) return p; const w = Math.min(k, i, P.length - 1 - i), s = [0, 0, 0]; for (let j = i - w; j <= i + w; j++) for (let d = 0; d < 3; d++) s[d] += P[j][d]; return s.map((x) => x / (2 * w + 1)); });
    const a = smooth(resample3(A, COLS).o, pk.smooth || 0), b = smooth(resample3(B, COLS).o, pk.smooth || 0);
    const ROWS = Math.max(3, Math.round(Math.max(...a.map((p, c) => M.norm(M.sub(p, b[c])))) / 5)), pos = [], idx = [];
    for (let c = 0; c <= COLS; c++) for (let r = 0; r <= ROWS; r++) pos.push(...M.add(a[c], M.mul(M.sub(b[c], a[c]), r / ROWS)).map((x) => +x.toFixed(2)));
    const vid = (c, r) => c * (ROWS + 1) + r;
    for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) { const P0 = a[c], n = M.cross(M.sub(b[c], a[c]), M.sub(a[c + 1], a[c])), toward = M.dot(n, M.sub(K.C.C, P0)) >= 0;
      const q = [vid(c, r), vid(c + 1, r), vid(c + 1, r + 1), vid(c, r + 1)]; if (toward) idx.push(q[0], q[3], q[2], q[0], q[2], q[1]); else idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); }
    panels.push({ name: `${side}.${pname}`, what: pk.what, lit: !!pk.lit, ...(pk.finish ? { finish: pk.finish } : {}), view: id, pos, idx, columns: COLS, rows: ROWS, inSpace: true, uvA: [], uvB: [] });
    say(`  pocket ${side}.${pname}: a ruled panel of ${COLS} × ${ROWS} between its crossed chains, set in`);
    continue;
  }
  const A = chainUV(side, pk.a), B = chainUV(side, pk.b);
  if (A.length < 6 || B.length < 6) { say(`  pocket ${pname} (${side}): too little traced (${A.length}, ${B.length})`); continue; }
  const K = caster(id), lenA = resample(A, 1).T, lenB = resample(B, 1).T, COLS = Math.max(8, Math.round(Math.max(lenA, lenB) / 5));
  const a = resample(A, COLS).out, b = resample(B, COLS).out, ROWS = Math.max(3, Math.round(Math.max(...a.map((p, c) => Math.hypot(p[0] - b[c][0], p[1] - b[c][1]))) / 6));
  recesses.push(recessOf(id, side, pname, pk, A, B, COLS, ROWS));
  const grid = []; for (let c = 0; c <= COLS; c++) { const col = []; for (let r = 0; r <= ROWS; r++) { const u = a[c][0] + (b[c][0] - a[c][0]) * r / ROWS, v = a[c][1] + (b[c][1] - a[c][1]) * r / ROWS, h = K.hit(u, v); col.push(h ? M.add(h.P, M.mul(h.n, pk.lift ?? 0.8)) : null); } grid.push(col); }
  const pos = [], idx = [], ids = new Map(), vid = (c, r) => { const k = c * (ROWS + 1) + r; if (!ids.has(k)) { ids.set(k, pos.length / 3); pos.push(...grid[c][r].map((x) => +x.toFixed(2))); } return ids.get(k); };
  for (let c = 0; c < COLS; c++) for (let r = 0; r < ROWS; r++) {
    const q = [[c, r], [c + 1, r], [c + 1, r + 1], [c, r + 1]]; if (q.some(([x, y]) => !grid[x][y])) continue;
    const P = q.map(([x, y]) => grid[x][y]); if (M.norm(M.sub(P[0], P[3])) < 0.3 && M.norm(M.sub(P[1], P[2])) < 0.3) continue;
    const [i0, i1, i2, i3] = q.map(([x, y]) => vid(x, y)), n = M.cross(M.sub(P[1], P[0]), M.sub(P[2], P[0]));
    if (M.dot(n, M.sub(K.C.C, P[0])) >= 0) idx.push(i0, i1, i2, i0, i2, i3); else idx.push(i0, i2, i1, i0, i3, i2);
  }
  panels.push({ name: `${side}.${pname}`, what: pk.what, lit: !!pk.lit, ...(pk.finish ? { finish: pk.finish } : {}), view: id, pos, idx, columns: COLS, rows: ROWS, uvA: a, uvB: b });
  say(`  pocket ${side}.${pname}: a grid of ${COLS} × ${ROWS} on the body, ${idx.length / 3} triangles`);
}

// ---- the vents' slats: they stand inside the vent, on its housing, not on the fitted body (which the housing stands
//      proud of by the vent's inner edge): each slat point's ray taken to the depth of the nearest housing point (in
//      the picture) of a recess on its side, 1.5 mm in front of it ----
for (const L of Object.values(lines)) { if (!L.slat || !L.uv.length) continue;
  const grids = recessGrids.filter((r) => r.side === L.side && r.view === L.view), K = caster(L.view), P = [], N = [];
  L.uv.forEach((uv, i) => { let best = null; for (const r of grids) for (const col of r.G) for (const g of col) { if (!g) continue; const e = Math.hypot(g.u - uv[0], g.v - uv[1]); if (!best || e < best.e) best = { e, d: g.d }; }
    const h = K.hit(...uv); if (!h) return; const d = best && best.e < 12 ? best.d : 0; P.push(M.add(K.C.C, M.mul(h.d, h.t + d - 1.5))); N.push(L.normals[i] || h.n); });
  L.measured = P; L.measuredNormals = N; }
const slats = tubesOf(true, (L) => L.slat);

// ---- pictures: each view's lines and pockets over its picture; the three-quarter checks ----
const out = path.join(SKETCH, PICTURES); fs.mkdirSync(out, { recursive: true });
const pl = (P) => P.map(([u, v]) => `${u.toFixed(1)},${v.toFixed(1)}`).join(' ');
const CROP = { '02': ['1400x600+1450+950', 'lines-02.jpg'], '01': ['2000x700+1000+800', 'lines-01.jpg'], '03': ['2600x620+620+960', 'lines-03.jpg'], '05': ['1900x600+960+800', 'lines-05.jpg'], '04': ['1100x500+2200+1080', 'lines-04.jpg'] };
for (const id of Object.keys(SEEDS)) {
  const draw = [];
  for (const p of panels.filter((q) => q.view === id && q.uvA.length)) draw.push(`stroke none fill '${p.lit ? '#ff2a6a55' : '#1f8bff44'}' polygon ${pl([...p.uvA, ...p.uvB.slice().reverse()])}`);
  for (const L of Object.values(lines).filter((q) => q.view === id)) if (L.uv.length > 1) draw.push(`stroke '${L.lit ? '#ffd21f' : '#ff3b1f'}' stroke-width 1.5 fill none polyline ${pl(L.uv)}`);
  for (const [n, L] of Object.entries(SEEDS[id].lines)) for (const s of L.seeds) draw.push(`stroke none fill '#19c37d' circle ${s[0]},${s[1]} ${s[0] + 2.5},${s[1]}`);
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY[id]), '-draw', draw.join(' '), '-crop', CROP[id][0], '+repage', '-quality', '90', path.join(out, CROP[id][1])]);
}
for (const id3 of [...new Set(Object.values(SEEDS).map((v) => v.check))]) {
  const draw = [];
  for (const [key, d] of Object.entries(drawn3)) { if (d.id !== id3) continue; draw.push(`stroke '${lines[key].lit ? '#ffd21f' : '#ff3b1f'}' stroke-width 2 fill none polyline ${pl(d.P)}`); for (const s of d.snapped) draw.push(`stroke none fill '#ffffff' circle ${s[0].toFixed(1)},${s[1].toFixed(1)} ${(s[0] + 2).toFixed(1)},${s[1].toFixed(1)}`); }
  execFileSync('magick', [path.join(SKETCH, 'gallery', GALLERY[id3]), '-draw', draw.join(' ') || 'point 0,0', '-quality', '90', path.join(out, `check-${id3}.jpg`)]);
}

const result = { about: 'lamps.mjs: the lamps (seeds-lamps.json, the left read by eye, the right found from it mirrored; traced in the front and rear pictures, each pixel\'s ray met on the fitted body), checked in the three-quarter pictures and left against right; for the sketch and Blender, lit tubes along the lit lines and panels for the pockets. mm, the car\'s frame.',
  lines: Object.fromEntries(Object.entries(lines).map(([k, L]) => [k, { what: L.what, view: L.view, lit: L.lit, traced: L.traced, met: L.pts.length, grazingLeftOut: L.grazing, points: (L.measured || L.pts).map((p) => p.map((x) => +x.toFixed(1))), ...(L.measured ? { crossedWith: L.crossedWith || null, mirroredFrom: L.mirroredFrom || null, onBody: L.pts.map((p) => p.map((x) => +x.toFixed(1))) } : {}), ...(L.deep ? { atDepth: L.deep.map((p) => p.map((x) => +x.toFixed(1))), ...(L.deepBy ? { deepBy: L.deepBy } : {}) } : {}) }])),
  checks: { threeQuarter: third, leftAgainstRight: mirror, crossed, depthSearch: swept, spinFrames: spinCheck },
  tubes: { about: 'a flattened tube of 8-point rings along each lit line, standing proud of the body by most of its height (its cage is the rings themselves)', levels: 2, points: tubes.points.map((p) => p.map((x) => +x.toFixed(2))), faces: tubes.faces, parts: tubes.parts },
  slats: { about: 'the vents\' slats: a flattened tube of 8-point rings along each slat\'s lit upper edge, on the body (its cage is the rings themselves)', levels: 2, points: slats.points.map((p) => p.map((x) => +x.toFixed(2))), faces: slats.faces, parts: slats.parts },
  panels: panels.map(({ uvA, uvB, ...p }) => p),
  recessed: { about: 'for Blender, whose body can be opened: the lit tubes where they were measured (tubesAtDepth), and each pocket as a recess: its opening (a closed prism to cut the body with), its housing at the measured depth and the walls down to it (lamps.mjs › recessOf). mm, the car\'s frame.',
    tubesAtDepth: { levels: 2, points: tubesAtDepth.points.map((p) => p.map((x) => +x.toFixed(2))), faces: tubesAtDepth.faces, parts: tubesAtDepth.parts }, recesses } };
result.seeds = SEEDS_FILE; result.seams = (() => { const t = tubesOf(false, (L) => L.seam); return { about: 'shut lines and handles: a flattened tube of 8-point rings along each, on the body', levels: 2, points: t.points.map((p) => p.map((x) => +x.toFixed(2))), faces: t.faces, parts: t.parts }; })();
fs.writeFileSync(path.join(here, OUT_FILE), JSON.stringify(result));
say(`${OUT_FILE} written; pictures in ${out}`);
