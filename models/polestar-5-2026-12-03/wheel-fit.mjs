// The wheels against the pictures (5 December): the measured face (wheel-face.mjs) built by car.mjs › faceGeometry and
// drawn through each picture's solved camera with a z-buffer of labels (the body in front of it, the tyre, the face's
// machined silver and gloss black, the barrel, the disc, the calliper), against the picture's own silver (bright and
// grey) and gold (the callipers) inside the wheel. What is fitted: each picture's clocking of the wheels, and the face's
// depth (the silver's dish at five radii, the black web's and the rods' recess behind it), by the silver's agreement.
//   node wheel-fit.mjs show <view> <wheel>     a picture of the model's labels beside the picture's, in wheels/
//   node wheel-fit.mjs clock                     each picture's clocking
//   node wheel-fit.mjs fit [--write]             the depth, from the oblique pictures
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), SK = path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
for (const k of ['measure', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const SD = globalThis.XI3D_SUBD, M = globalThis.XI3D_MEASURE;
const { galleryCamera, spinCamera, W: SW, H: SH, GW, GH, GALLERY, name3 } = await import(pathToFileURL(path.join(here, 'views.mjs')).href);
const THREE = await import(pathToFileURL(path.join(SK, '../node_modules/three/build/three.module.js')).href), car = await import(pathToFileURL(path.join(SK, 'car.mjs')).href);
const rd = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), meas = rd('measured.json');
export const WJ = rd('wheel.json');
car.useNose(rd('nose.json'), SD); car.useSide(rd('side.json'), SD); car.useMirrors(rd('mirror.json'), SD);
const camOf = (c) => (c.R0 ? c : (({ R, ...q }) => ({ ...q, R0: R, w: [0, 0, 0] }))(c));
const LABEL = { body: 0, machined: 1, rim: 1, gloss: 2, rimblack: 2, rubber: 3, well: 4, disc: 5, gilt: 6 };
// ---- the scene's triangles, by label, in the car's frame ----
function scene(spec) {
  car.useWheel(spec);
  const mat = new Proxy({}, { get: (t, k) => (t[k] ||= new THREE.MeshBasicMaterial({ name: String(k) })) }), g = car.buildCar(mat); g.updateMatrixWorld(true);
  const wheels = {}, body = [], v = new THREE.Vector3();
  g.traverse((o) => { if (!o.isMesh) return; let w = o; while (w && !/^wheel-/.test(w.name)) w = w.parent;
    const p = o.geometry.attributes.position, idx = o.geometry.index ? o.geometry.index.array : null, n = idx ? idx.length : p.count, pos = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos[3 * i] = v.x; pos[3 * i + 1] = v.y; pos[3 * i + 2] = v.z; }
    const m = { pos, idx: idx ? Uint32Array.from(idx) : Uint32Array.from({ length: n }, (_, i) => i), label: w ? (LABEL[o.material.name] ?? 0) : 0 };
    if (w) { if (!/^face-/.test(o.name)) (wheels[w.name] ||= []).push(m); } else body.push(m); });
  return { wheels, body };
}
/** A wheel's face alone, as car.mjs builds it for `spec`, turned by `clock`, in the car's frame (left: as built; right:
    turned half round about the vertical, as car.mjs turns it). */
export function faceWorld(spec, wh, clock) {
  const F = spec.face, G = car.faceGeometry(F, F.lipR, clock), out = [];
  for (const [k, label] of [['machined', 1], ['gloss', 2]]) { const P = G[k].P, pos = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2];
      if (wh.left) { pos[i] = wh.C[0] + x; pos[i + 1] = wh.C[1] + y; pos[i + 2] = wh.C[2] + z; } else { pos[i] = wh.C[0] - x; pos[i + 1] = wh.C[1] + y; pos[i + 2] = wh.C[2] - z; } }
    out.push({ pos, idx: Uint32Array.from(G[k].I), label }); }
  return out;
}
// ---- a z-buffer of labels over a window of a picture ----
function draw(meshes, cam, box) {
  const [x0, y0, w, h] = box, Z = new Float32Array(w * h).fill(Infinity), L = new Int8Array(w * h).fill(-1), c = camOf(cam);
  for (const m of meshes) {
    const n = m.pos.length / 3, P = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const q = M.project(c, [m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]]); P[3 * i] = q[0] - x0; P[3 * i + 1] = q[1] - y0; P[3 * i + 2] = q[2]; }
    for (let t = 0; t < m.idx.length; t += 3) {
      const a = m.idx[t] * 3, b = m.idx[t + 1] * 3, d = m.idx[t + 2] * 3, ax = P[a], ay = P[a + 1], bx = P[b], by = P[b + 1], cx = P[d], cy = P[d + 1];
      if (P[a + 2] <= 0 || P[b + 2] <= 0 || P[d + 2] <= 0) continue;
      const minx = Math.max(0, Math.floor(Math.min(ax, bx, cx))), maxx = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), miny = Math.max(0, Math.floor(Math.min(ay, by, cy))), maxy = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
      if (minx > maxx || miny > maxy) continue;
      const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax); if (Math.abs(area) < 1e-9) continue;
      for (let y = miny; y <= maxy; y++) for (let x = minx; x <= maxx; x++) {
        const px = x + 0.5, py = y + 0.5, w0 = ((bx - px) * (cy - py) - (by - py) * (cx - px)) / area, w1 = ((cx - px) * (ay - py) - (cy - py) * (ax - px)) / area, w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const z = w0 * P[a + 2] + w1 * P[b + 2] + w2 * P[d + 2], k = y * w + x; if (z < Z[k]) { Z[k] = z; L[k] = m.label; }
      }
    }
  }
  return L;
}
// ---- the views, and the wheels each can see ----
const AX = Object.fromEntries(car.AXLES.map((a) => [a.key, a]));
export function views() {
  const V = [];
  for (const id of ['01', '02', '04']) V.push({ key: 'g' + id, cam: galleryCamera(meas, id), w: GW, h: GH, file: path.join(SK, 'gallery', GALLERY[id]) });
  for (let k = 0; k < 200; k += 1) V.push({ key: 's' + name3(k), cam: spinCamera(meas.orbit, k), w: SW, h: SH, file: path.join(SK, 'spin', `spin-${name3(k)}.jpg`) });
  return V;
}
export function wheelsSeen(V, minCos = 0.35) {   // the wheels whose face turns toward the camera by more than acos(minCos)
  const out = [];
  for (const a of car.AXLES) for (const left of [true, false]) { const ax = WJ.axles[a.key], sg = left ? 1 : -1, C = [a.x + ax.dx, ax.y, sg * (a.track / 2 + ax.out + ax.lipOff)];
    const d = [V.cam.C[0] - C[0], V.cam.C[1] - C[1], V.cam.C[2] - C[2]], cos = sg * d[2] / Math.hypot(...d);
    if (cos > minCos) out.push({ name: `wheel-${a.key}-${left ? 'left' : 'right'}`, a, left, C, cos }); }
  return out;
}
function boxOf(V, wh) {   // the window round a wheel: its tyre's circle projected, with a margin (more for a steered one)
  const c = camOf(V.cam), R = wh.a.R + 90, xs = [], ys = [];
  for (let i = 0; i < 24; i++) { const t = i / 24 * 2 * Math.PI; for (const dz of [0, -wh.a.tw]) { const q = M.project(c, [wh.C[0] + R * Math.cos(t), wh.C[1] + R * Math.sin(t), wh.C[2] + (wh.left ? dz : -dz)]); xs.push(q[0]); ys.push(q[1]); } }
  const x0 = Math.max(0, Math.floor(Math.min(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys))), x1 = Math.min(V.w, Math.ceil(Math.max(...xs))), y1 = Math.min(V.h, Math.ceil(Math.max(...ys)));
  return [x0, y0, x1 - x0, y1 - y0];
}
const RGB = new Map();
function photo(V, box, inside) {   // the picture's labels over the window: 1 silver, 6 gold, 0 anything else. Silver is
  // bright and grey: brighter than 0.6 of the 95th percentile of the grey pixels' luminance where the model shows the
  // wheel's face (the 360°'s frames are lit darker than the gallery's stills), never below 90
  let px = RGB.get(V.file); if (!px) { px = execFileSync('magick', [V.file, '-depth', '8', 'rgb:-'], { maxBuffer: V.w * V.h * 4 }); RGB.set(V.file, px); }
  const [x0, y0, w, h] = box, L = new Int8Array(w * h), lum = new Uint8Array(w * h), sat = new Uint8Array(w * h), hist = new Float64Array(256);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y0 + y) * V.w + x0 + x) * 3, r = px[i], g = px[i + 1], b = px[i + 2], k = y * w + x;
    lum[k] = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b); sat[k] = Math.max(r, g, b) - Math.min(r, g, b);
    if (sat[k] > 60 && r > g && g > b) L[k] = 6; else if (inside[k] && sat[k] < 40) hist[lum[k]]++; }
  let tot = 0; for (let i = 0; i < 256; i++) tot += hist[i];
  let acc = 0, p95 = 255; for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= 0.95 * tot) { p95 = i; break; } }
  const T = Math.max(90, Math.round(0.6 * p95));
  for (let k = 0; k < L.length; k++) if (L[k] !== 6 && lum[k] > T && sat[k] < 40) L[k] = 1;
  return { L, px, T };
}
/** The silver's agreement in a picture round one wheel: over the pixels where the model shows the wheel's face (not the
    body in front, not the tyre), the share where model and picture agree on silver, and the silver's IoU. */
/** A wheel's meshes steered: turned by `deg` about the vertical through its centre plane's centre (+: as about +y). */
function steered(ms, wh, deg) {
  if (!deg) return ms; const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), ox = wh.C[0], oz = (wh.left ? 1 : -1) * wh.a.track / 2;
  return ms.map((m) => { const pos = new Float32Array(m.pos.length); for (let i = 0; i < pos.length; i += 3) { const x = m.pos[i] - ox, z = m.pos[i + 2] - oz; pos[i] = ox + c * x + s * z; pos[i + 1] = m.pos[i + 1]; pos[i + 2] = oz - s * x + c * z; } return { ...m, pos }; });
}
/** Meshes moved outboard by dz (mm) along the wheel's axle. */
const outboard = (ms, wh, dz) => (!dz ? ms : ms.map((m) => { const pos = m.pos.slice(), s = wh.left ? 1 : -1; for (let i = 2; i < pos.length; i += 3) pos[i] += s * dz; return { ...m, pos }; }));
const shifted = (ms, wh, d) => (!d ? ms : ms.map((m) => { const pos = m.pos.slice(), s = wh.left ? 1 : -1; for (let i = 0; i < pos.length; i += 3) { pos[i] += d[0]; pos[i + 1] += d[1]; pos[i + 2] += s * d[2]; } return { ...m, pos }; }));
export function agree(S, V, wh, { show, spec = WJ, clock = 0, steer = 0, dz = 0, move = null } = {}) {
  // dz moves the face and the barrel outboard, the tyre and the brake staying where they are; move = [along, up, out]
  // moves the whole wheel
  const rest = S.wheels[wh.name], moved = rest.filter((m) => m.label === 4);
  const meshes = [...S.body.filter((m) => near(m, wh.C)), ...shifted(steered([...rest.filter((m) => m.label !== 4), ...outboard([...moved, ...faceWorld(spec, wh, clock)], wh, dz)], wh, steer), wh, move)];
  const box = boxOf(V, wh), L = draw(meshes, V.cam, box), P = photo(V, box, Uint8Array.from(L, (l) => (l >= 1 && l !== 3 ? 1 : 0)));
  let n = 0, same = 0, inter = 0, uni = 0, gi = 0, gu = 0;
  for (let k = 0; k < L.length; k++) { const l = L[k]; if (l < 1) continue; n++;   // the wheel, tyre included
    const ms = l === 1, ps = P.L[k] === 1; if (ms === ps) same++; if (ms && ps) inter++; if (ms || ps) uni++;
    const mg = l === 6, pg = P.L[k] === 6; if (mg && pg) gi++; if (mg || pg) gu++; }
  if (show) {
    const [x0, y0, w, h] = box, o = Buffer.alloc(w * h * 3 * 3), col = { '-1': [235, 235, 235], 0: [120, 120, 130], 1: [250, 250, 250], 2: [20, 20, 25], 3: [60, 60, 60], 4: [40, 30, 50], 5: [150, 150, 160], 6: [220, 160, 30] };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x, i = ((y0 + y) * V.w + x0 + x) * 3;
      for (let c = 0; c < 3; c++) { o[(y * w * 3 + x) * 3 + c] = P.px[i + c]; o[(y * w * 3 + w + x) * 3 + c] = col[L[k]][c];
        const ms = L[k] === 1, ps = P.L[k] === 1, inF = L[k] >= 1; o[(y * w * 3 + 2 * w + x) * 3 + c] = !inF ? 200 : ms && ps ? 245 : ms ? [230, 60, 60][c] : ps ? [60, 120, 230][c] : 25; } }
    execFileSync('magick', ['-size', `${w * 3}x${h}`, '-depth', '8', 'rgb:-', show], { input: o });
  }
  return { n, agree: same / n, iou: inter / uni, gold: gu ? gi / gu : null, T: P.T };
}
const near = (m, C) => {   // a body mesh with any point within 900 mm of the wheel's centre
  const key = C.join(','); m._near ||= {}; if (m._near[key] === undefined) { let hit = false; const n = m.pos.length / 3;
    for (let i = 0; i < n && !hit; i++) hit = Math.hypot(m.pos[3 * i] - C[0], m.pos[3 * i + 1] - C[1], m.pos[3 * i + 2] - C[2]) < 900; m._near[key] = hit; }
  return m._near[key]; };
export { scene };
// ---- the commands ----
const [cmd, ...args] = process.argv.slice(2);
if (cmd === 'show') {
  const V = views().find((x) => x.key === args[0]), S = scene(WJ), wh = wheelsSeen(V, -1).find((w) => w.name === args[1]);
  const out = path.join(SK, 'wheels', `fit-${args[0]}-${args[1].replace('wheel-', '')}.png`);
  if (args.includes('--notyre')) for (const k in S.wheels) S.wheels[k] = S.wheels[k].filter((m) => m.label !== 3);
  const dz = +(args[4] || 0), outF = dz ? out.replace('.png', `-dz${dz}${args.includes('--notyre') ? '-notyre' : ''}.png`) : out;
  console.log(args[0], args[1], JSON.stringify(agree(S, V, wh, { show: outF, clock: +(args[2] || 0), steer: +(args[3] || 0), move: [0, 0, dz] })), '→', outF);
}
/** The clocking that agrees best round one wheel: every 1.5° over a quarter turn's half either way, then 0.25° round it. */
function bestClock(S, V, wh) {
  let best = [-1, 0]; for (let c = -45; c < 45; c += 1.5) { const a = agree(S, V, wh, { clock: c }).iou; if (a > best[0]) best = [a, c]; }
  const c0 = best[1]; for (let c = c0 - 1.25; c <= c0 + 1.25; c += 0.25) { const a = agree(S, V, wh, { clock: c }).iou; if (a > best[0]) best = [a, c]; }
  return { clock: best[1], agree: best[0] };
}
if (cmd === 'clock') {
  const S = scene(WJ), V = views(), list = args.length ? args : ['g01', 'g02', 'g04', 's000', 's100', 's020', 's180', 's080', 's120'];
  for (const key of list) { const v = V.find((x) => x.key === key); for (const wh of wheelsSeen(v, 0.5)) { const b = bestClock(S, v, wh); console.log(key, wh.name, 'cos', wh.cos.toFixed(2), 'clock', b.clock.toFixed(2), 'iou', b.agree.toFixed(4)); } }
}
/** A front wheel's pose in one picture: its steering and clocking together (steer over a range, clock over a quarter
    turn), then each refined. */
function bestPose(S, V, wh, steers) {
  let best = { agree: -1 };
  for (const st of steers) for (let c = -45; c < 45; c += 3) { const a = agree(S, V, wh, { clock: c, steer: st }).iou; if (a > best.agree) best = { agree: a, clock: c, steer: st }; }
  for (const [dc, ds] of [[1.5, 1], [0.5, 0.5], [0.25, 0.25]]) for (let it = 0; it < 6; it++) { let moved = false;
    for (const [c, st] of [[best.clock + dc, best.steer], [best.clock - dc, best.steer], [best.clock, best.steer + ds], [best.clock, best.steer - ds]]) {
      const a = agree(S, V, wh, { clock: c, steer: st }).iou; if (a > best.agree) { best = { agree: a, clock: c, steer: st }; moved = true; } }
    if (!moved) break; }
  return best;
}
if (cmd === 'pose') {
  const S = scene(WJ), V = views().find((x) => x.key === args[0]), wh = wheelsSeen(V, -1).find((w) => w.name === args[1]);
  const steers = args[2] ? args[2].split(',').map(Number) : [0];
  const b = bestPose(S, V, wh, steers); console.log(args[0], args[1], JSON.stringify(b));
  agree(S, V, wh, { show: path.join(SK, 'wheels', `fit-${args[0]}-${args[1].replace('wheel-', '')}.png`), clock: b.clock, steer: b.steer });
}

/** The lip's plane and the clocking in one picture: dz (outboard of wheel.json's lip) over a range, clock over a quarter turn. */
if (cmd === 'lip') {
  const S = scene(WJ), V = views().find((x) => x.key === args[0]), wh = wheelsSeen(V, -1).find((w) => w.name === args[1]);
  const dzs = (args[2] || '0,10,20,30,40,50,60,70').split(',').map(Number); let best = { iou: -1 };
  for (const dz of dzs) { let b = { iou: -1 }; for (let c = -45; c < 45; c += 2) { const r = agree(S, V, wh, { clock: c, dz }).iou; if (r > b.iou) b = { iou: r, clock: c, dz }; }
    for (let c = b.clock - 1.5; c <= b.clock + 1.5; c += 0.5) { const r = agree(S, V, wh, { clock: c, dz }).iou; if (r > b.iou) b = { iou: r, clock: c, dz }; }
    console.log(args[0], args[1], 'dz', dz, 'clock', b.clock, 'iou', b.iou.toFixed(4)); if (b.iou > best.iou) best = b; }
  agree(S, V, wh, { show: path.join(SK, 'wheels', `fit-${args[0]}-${args[1].replace('wheel-', '')}.png`), clock: best.clock, dz: best.dz });
}
/** The face's dish and the lip's plane together, over the side picture, both three-quarter pictures and oblique 360°
    frames, the clocking held at 0 (every picture's own fit gave 0 to 2°): the silver's depth at four radii (the lip's
    ring is 0), and dz, the lip outboard of wheel.json's. Coordinate descent on the pictures' silver IoU, each picture's
    wheels weighted by their pixels. */
export const DISH_VIEWS = [['g01', 'wheel-front-left'], ['g01', 'wheel-rear-left'], ['g02', 'wheel-front-right'], ['g04', 'wheel-rear-left'],
  ['s020', 'wheel-front-left'], ['s020', 'wheel-rear-left'], ['s180', 'wheel-front-left'], ['s180', 'wheel-rear-left'],
  ['s080', 'wheel-front-right'], ['s080', 'wheel-rear-right'], ['s120', 'wheel-front-right'], ['s120', 'wheel-rear-right']];
export const KNOTS = [0.30, 0.48, 0.65, 0.82];
export function specWith(p) {   // p: [d30, d48, d65, d82, dz]
  const F = { ...WJ.face, depth: { ...WJ.face.depth, silver: [...KNOTS.map((r, i) => [r, p[i]]), [0.975, 0]] } };
  return { ...WJ, face: F };
}
function dishScore(S, list, p, per) {
  const spec = specWith(p); let a = 0, n = 0;
  for (const [V, wh] of list) { const r = agree(S, V, wh, { spec, dz: p[4] }); a += r.iou * r.n; n += r.n; if (per) per.push([V.key, wh.name, +r.iou.toFixed(4)]); }
  return a / n;
}
if (cmd === 'dish') {
  const S = scene(WJ), all = views(), list = DISH_VIEWS.map(([k, w]) => { const V = all.find((x) => x.key === k); return [V, wheelsSeen(V, -1).find((x) => x.name === w)]; });
  let p = args[0] ? args[0].split(',').map(Number) : [-52, -40, -24, -9, 0], f = dishScore(S, list, p);
  console.log('start', p.join(','), f.toFixed(4));
  for (const step of [16, 8, 4, 2]) for (let it = 0; it < 8; it++) { let moved = false;
    for (let k = 0; k < 5; k++) for (const s of [1, -1]) { const q = p.slice(); q[k] += s * step; if (k < 4 && q[k] > 6) continue; const g = dishScore(S, list, q); if (g > f + 1e-5) { p = q; f = g; moved = true; } }
    console.log('step', step, p.join(','), f.toFixed(4)); if (!moved) break; }
  const per = []; dishScore(S, list, p, per); console.log(JSON.stringify(per));
  if (args.includes('--write')) { const J = rd('wheel.json'); J.face.depth.silver = specWith(p).face.depth.silver; for (const k of ['front', 'rear']) J.axles[k].out = +(J.axles[k].out + p[4]).toFixed(1);
    J.fit = { ...J.fit, dish: { iou: +f.toFixed(4), per, when: new Date().toISOString().slice(0, 10) } }; fs.writeFileSync(path.join(here, 'wheel.json'), JSON.stringify(J, null, 1)); console.log('wheel.json written'); }
}

/** Where one wheel stands: [along, up, out] (mm, from wheel.json's centre and lip) and its clocking, over every view that
    sees its face by more than ~70° (the gallery's and every 10th 360° frame), by the summed silver IoU. */
if (cmd === 'place') {
  const S = scene(WJ), all = views(), name = args[0];
  const list = all.filter((V) => V.key.startsWith('g') || +V.key.slice(1) % 10 === 0).map((V) => [V, wheelsSeen(V, 0.34).find((w) => w.name === name)]).filter(([, w]) => w);
  console.log(name, 'views', list.map(([V]) => V.key).join(' '));
  const score = (p, per) => { let a = 0, n = 0; for (const [V, wh] of list) { const r = agree(S, V, wh, { clock: p[3], move: p.slice(0, 3) }); a += r.iou * r.n; n += r.n; if (per) per.push(V.key + ':' + r.iou.toFixed(3)); } return a / n; };
  let p = [0, 0, 0, 0], f = score(p); console.log('start', f.toFixed(4));
  for (const step of [16, 8, 4, 2, 1]) for (let it = 0; it < 10; it++) { let moved = false;
    for (let k = 0; k < 4; k++) for (const sg of [1, -1]) { const q = p.slice(); q[k] += sg * (k === 3 ? step / 4 : step); const g = score(q); if (g > f + 1e-5) { p = q; f = g; moved = true; } }
    if (!moved) break; }
  const per = []; score(p, per); console.log(name, 'along', p[0], 'up', p[1], 'out', p[2], 'clock', p[3], 'iou', f.toFixed(4)); console.log(per.join(' '));
  const z0 = []; score([0, 0, 0, p[3]], z0); console.log('at wheel.json:', z0.join(' '));
}
/** The tyre's own outline against the ground, independent of the face: over the rows from the wheel's centre down to
    150 mm above the ground (below the body, above the contact's shadow), the model's leftmost and rightmost wheel pixel
    against the picture's dark (luminance under 70, the floor and the asphalt being lighter), for the whole wheel moved
    out by each of a range of distances. Prints the mean signed gaps (picture minus model), px, left and right. */
if (cmd === 'tyre') {
  const S = scene(WJ), V = views().find((x) => x.key === args[0]), wh = wheelsSeen(V, -1).find((w) => w.name === args[1]);
  for (const out of (args[2] || '0,20,40,60,80').split(',').map(Number)) {
    const box = boxOf(V, wh), [x0, y0, w, h] = box, meshes = [...S.body.filter((m) => near(m, wh.C)), ...shifted([...S.wheels[wh.name], ...faceWorld(WJ, wh, 0)], wh, [0, 0, out])];
    const L = draw(meshes, V.cam, box), P = photo(V, box, new Uint8Array(w * h)), c = camOf(V.cam);
    const yTop = Math.round(M.project(c, [wh.C[0], wh.C[1], wh.C[2]])[1] - y0), yBot = Math.round(M.project(c, [wh.C[0], 150, wh.C[2]])[1] - y0);
    let sl = 0, sr = 0, n = 0;
    for (let y = Math.max(0, yTop); y < Math.min(h, yBot); y++) { let ml = -1, mr = -1, pl = -1, pr = -1;
      for (let x = 0; x < w; x++) { const k = y * w + x; if (L[k] >= 1) { if (ml < 0) ml = x; mr = x; } }
      if (ml < 0) continue;
      // the picture's dark run that contains the model's middle, grown outward
      const i0 = ((y0 + y) * V.w + x0) * 3, lum = (x) => { const i = i0 + x * 3; return 0.2126 * P.px[i] + 0.7152 * P.px[i + 1] + 0.0722 * P.px[i + 2]; };
      const dark = (x) => lum(x) < 70;
      pl = ml; while (pl > 0 && (dark(pl - 1) || dark(pl - 2) || dark(pl - 3))) pl--; while (pl < mr && !dark(pl)) pl++;
      pr = mr; while (pr < w - 1 && (dark(pr + 1) || dark(pr + 2) || dark(pr + 3))) pr++; while (pr > ml && !dark(pr)) pr--;
      sl += pl - ml; sr += pr - mr; n++; }
    console.log(args[0], args[1], 'out', out, 'rows', n, 'left gap', (sl / n).toFixed(1), 'right gap', (sr / n).toFixed(1));
  }
}

/** The final fit: the face's dish (silver at four radii) and each axle's distance out of the published track (the whole
    wheel), clocking 0, over every view that sees a wheel's face by more than ~70° (the gallery's, every 20th 360° frame).
    --write keeps it in wheel.json. */
if (cmd === 'final') {
  const S = scene(WJ), all = views(), list = [];
  for (const V of all.filter((V) => V.key.startsWith('g') || +V.key.slice(1) % 20 === 0)) for (const wh of wheelsSeen(V, 0.34)) list.push([V, wh]);
  console.log('views', list.map(([V, w]) => V.key + ':' + w.name.replace('wheel-', '')).join(' '));
  const score = (p, per) => { const spec = specWith(p); let a = 0, n = 0;
    for (const [V, wh] of list) { const r = agree(S, V, wh, { spec, move: [0, 0, wh.a.key === 'front' ? p[4] : p[5]] }); a += r.iou * r.n; n += r.n; if (per) per.push(V.key + ':' + wh.name.replace('wheel-', '') + ':' + r.iou.toFixed(3)); }
    return a / n; };
  let p = (args[0] || '-52,-40,-24,-9,60,60').split(',').map(Number), f = score(p); console.log('start', p.join(','), f.toFixed(4));
  for (const step of [12, 6, 3, 1.5]) for (let it = 0; it < 8; it++) { let moved = false;
    for (let k = 0; k < 6; k++) for (const sg of [1, -1]) { const q = p.slice(); q[k] += sg * step; if (k < 4 && q[k] > 0) continue; const g = score(q); if (g > f + 1e-5) { p = q; f = g; moved = true; } }
    console.log('step', step, p.join(','), f.toFixed(4)); if (!moved) break; }
  const per = []; score(p, per); console.log(per.join(' '));
  if (args.includes('--write')) { const J = rd('wheel.json'); J.face.depth.silver = specWith(p).face.depth.silver; J.axles.front.out = p[4]; J.axles.rear.out = p[5];
    J.fit = { ...J.fit, final: { iou: +f.toFixed(4), views: per, when: new Date().toISOString().slice(0, 10) } }; fs.writeFileSync(path.join(here, 'wheel.json'), JSON.stringify(J, null, 1)); console.log('wheel.json written'); }
}
