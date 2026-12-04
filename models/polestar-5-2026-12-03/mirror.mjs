// The mirrors' shape, carved from the pictures' outlines (research/precision-2026-12-03/PLAN.md: lines first, then the
// mirrors; Chief's choice, 4 December). In a box round each mirror, a cell of space is kept when it falls inside the
// car's outline in every view but MISSES, through the solved cameras: the 360°'s 200 frames (measured.json's orbit) and
// the gallery's six (cameras.json). Kept only outside the body's face under the mirror (<sketch>/mirror/body-z.json,
// ray-cast from the Blender sketch's Body with its mirrors left out), so what is left is the mirror and its arm.
//
// A view is used for a side only if the housing's middle (figures.mjs: X −485, Y 1,030, its tip at the published
// half-width) falls inside that view's outline: Vision misses a mirror in some rear views, and a view that misses it
// would carve it away. An envelope only: no camera sees into the glass's recess, and a mirror seen against the body
// (most side views) carves nothing there.
//
// What it found (4 December), and why mirror-cage.mjs reads outlines instead: above the shoulder no outline parts the
// mirror from the empty wedge beside the leaning glass, since that wedge falls on the body's own outline from every
// side; so the carve ran the whole length of its box. Dark pixels shrank it to mirror size (3 litres) but could not
// part it either, since the side window is dark too and the housing's gloss throws a broad grey reflection: left and
// right then agreed on only 38–45% of their cells. Kept as that record.
//
// node mirror.mjs [--cell 3] [--misses 1] [--skin 12] [sketch folder] → <sketch>/mirror/hull-L|R.bin + .json (made from the maker's
// pictures, so kept with them) and mirror-carve.json here (numbers only)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { W, H, GW, GH, GALLERY, spinCamera, galleryCamera, ensureMasks, grey, SKETCH0 } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'))[0] || SKETCH0;
const CELL = +opt('cell', 3), MISSES = +opt('misses', 1), SKIN = +opt('skin', 12);   // SKIN: a carve's grain at the body (the envelope sits 7 mm off its masks) and a cell
// The housing, its neck and its camera bar are gloss black. Above the shoulder no outline separates the mirror from the
// empty wedge beside the leaning glass (it falls on the body's own outline from every side), so in the gallery's
// photographs, where the mirror stands against the silver body and the white backdrop, a cell is also kept only if it
// falls on dark pixels (grey below DARK) in each of DARK_VIEWS but DARK_MISSES: the views that see the mirror's
// black shell (not 04 and 05, which see its glass, and the glass holds the sky's light).
const DARK = +opt('dark', 90), DARK_MISSES = +opt('dark-misses', 1), DARK_VIEWS = opt('dark-views', '01,02,03,06').split(',').filter(Boolean);
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const body = JSON.parse(fs.readFileSync(path.join(SKETCH, 'mirror/body-z.json'), 'utf8'));

// ---- the views, their cameras and outlines ----
const views = [];
for (let k = 0; k < 200; k++) views.push({ kind: 'spin', k, key: `spin-${k}`, cam: spinCamera(meas.orbit, k), w: W, h: H });
for (const id of Object.keys(GALLERY)) views.push({ kind: 'gallery', id, key: `gallery-${id}`, cam: galleryCamera(meas, id), w: GW, h: GH });
const masks = ensureMasks(SKETCH, views).map((f, n) => grey(f, views[n].w, views[n].h));
const project = ({ cam }, x, y, z) => {
  const { R, C, f, cx, cy } = cam, dx = x - C[0], dy = y - C[1], dz = z - C[2], zc = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz;
  if (zc <= 0) return null;
  return [cx + f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / zc, cy + f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / zc];
};
const photos = Object.fromEntries(DARK_VIEWS.map((id) => [id, grey(path.join(SKETCH, 'gallery', GALLERY[id]), GW, GH)]));
const darkIndex = Object.fromEntries(DARK_VIEWS.map((id) => [id, views.findIndex((v) => v.key === `gallery-${id}`)]));
const dark = (id, p) => { if (!p) return null; const u = p[0] | 0, w = p[1] | 0; if (u < 0 || w < 0 || u >= GW || w >= GH) return null; return photos[id][w * GW + u] < DARK; };
const inside = (n, p) => { const v = views[n]; if (!p) return null; const u = p[0] | 0, w = p[1] | 0; if (u < 0 || w < 0 || u >= v.w || w >= v.h) return null; return masks[n][w * v.w + u] >= 128; };

// ---- the body's face under the mirror: |Z| a ray from outside first meets, on body-z.json's grid ----
function bodyZ(side, x, y) {
  const i = Math.round((x - body.x0) / body.step), j = Math.round((y - body.y0) / body.step);
  if (i < 0 || j < 0 || i >= body.nx || j >= body.ny) return null;
  return body[side][j][i];
}

// ---- the carve ----
const X0 = -720, X1 = -240, Y0 = 860, Y1 = 1190, Z0 = 700, Z1 = 1100;   // |Z|: out from the centre line
const nx = Math.round((X1 - X0) / CELL), ny = Math.round((Y1 - Y0) / CELL), nz = Math.round((Z1 - Z0) / CELL);
const MX = -485, MY = 1030, MTIP = 2063 / 2;                                // figures.mjs: MIRROR_X, MIRROR_Y, MIRROR_TIP
const report = { skin: SKIN, dark: { below: DARK, views: DARK_VIEWS, misses: DARK_MISSES }, about: 'mirror.mjs: the mirrors carved from the 360°\'s 200 outlines and the gallery\'s six through their solved cameras, kept outside the body\'s face (mm, the car\'s frame; |Z| out from the centre line)', cell: CELL, misses: MISSES, box: { x: [X0, X1], y: [Y0, Y1], absZ: [Z0, Z1] }, sides: {} };
const t0 = Date.now(), hulls = {};
for (const [side, s] of [['L', 1], ['R', -1]]) {
  // which views hold the mirror: its housing's middle and four points round it, all inside the outline
  const core = [[MX, MY, MTIP - 70], [MX - 30, MY, MTIP - 70], [MX + 30, MY, MTIP - 70], [MX, MY - 30, MTIP - 70], [MX, MY + 30, MTIP - 70]];
  const use = [], dropped = [];
  views.forEach((v, n) => {
    const seen = core.map(([x, y, z]) => inside(n, project(v, x, y, s * z)));
    if (seen.some((q) => q === null)) return;                               // off the picture
    (seen.every(Boolean) ? use : dropped).push(n);
  });
  const coreDark = Object.fromEntries(DARK_VIEWS.map((id) => [id, core.map(([x, y, z]) => dark(id, project(views[darkIndex[id]], x, y, s * z)))]));
  const occ = new Uint8Array(nx * ny * nz); let kept = 0, outsideBody = 0;
  for (let i = 0; i < nx; i++) { const x = X0 + (i + 0.5) * CELL;
    for (let j = 0; j < ny; j++) { const y = Y0 + (j + 0.5) * CELL, zb = bodyZ(side, x, y);
      for (let k = 0; k < nz; k++) { const az = Z0 + (k + 0.5) * CELL;
        if (zb !== null && az <= zb + SKIN) continue;                       // the body, or within a carve's grain of its face
        outsideBody++;
        let miss = 0;
        for (let q = 0; q < use.length && miss <= MISSES; q++) { const r = inside(use[q], project(views[use[q]], x, y, s * az)); if (r === false) miss++; }
        if (miss > MISSES) continue;
        let dm = 0;
        for (let q = 0; q < DARK_VIEWS.length && dm <= DARK_MISSES; q++) { const id = DARK_VIEWS[q]; if (dark(id, project(views[darkIndex[id]], x, y, s * az)) === false) dm++; }
        if (dm <= DARK_MISSES) { occ[(i * ny + j) * nz + k] = 1; kept++; } } } }
  // only the piece joined to the housing's middle: a cell's neighbours by faces, from the cell nearest the core
  const keep = new Uint8Array(occ.length), at = (i, j, k) => (i * ny + j) * nz + k;
  let seed = -1, best = Infinity;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (occ[at(i, j, k)]) {
    const d = Math.hypot(X0 + (i + 0.5) * CELL - MX, Y0 + (j + 0.5) * CELL - MY, Z0 + (k + 0.5) * CELL - (MTIP - 70)); if (d < best) { best = d; seed = at(i, j, k); } }
  const stack = seed >= 0 ? [seed] : []; let joined = 0;
  if (seed >= 0) keep[seed] = 1;
  while (stack.length) { const c = stack.pop(); joined++; const k = c % nz, j = ((c - k) / nz) % ny, i = (c - k - j * nz) / (ny * nz);
    for (const [a, b, d] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const I = i + a, J = j + b, K = k + d;
      if (I < 0 || J < 0 || K < 0 || I >= nx || J >= ny || K >= nz) continue; const n = at(I, J, K); if (occ[n] && !keep[n]) { keep[n] = 1; stack.push(n); } } }
  let xa = Infinity, xb = -Infinity, ya = Infinity, yb = -Infinity, za = Infinity, zb2 = -Infinity;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (keep[at(i, j, k)]) {
    xa = Math.min(xa, X0 + i * CELL); xb = Math.max(xb, X0 + (i + 1) * CELL); ya = Math.min(ya, Y0 + j * CELL); yb = Math.max(yb, Y0 + (j + 1) * CELL); za = Math.min(za, Z0 + k * CELL); zb2 = Math.max(zb2, Z0 + (k + 1) * CELL); }
  hulls[side] = keep;
  const dir = path.join(SKETCH, 'mirror'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `hull-${side}.bin`), keep);
  fs.writeFileSync(path.join(dir, `hull-${side}.json`), JSON.stringify({ about: `mirror.mjs: the ${side === 'L' ? 'left' : 'right'} mirror's carve; occ[(i·ny + j)·nz + k]; a cell's corner is origin + index × cell, mm, the car's frame with Z as |Z| (out from the centre line; the right mirror's Z is its negative)`, cell: CELL, origin: [X0, Y0, Z0], n: [nx, ny, nz], side: s }));
  report.sides[side] = { views: { used: use.length, droppedForMissingTheMirror: dropped.map((n) => views[n].key), housingMiddleDark: coreDark }, cellsOutsideBody: outsideBody, carved: kept, joinedToTheHousing: joined,
    extents: { x: [xa, xb], y: [ya, yb], absZ: [za, zb2] }, volumeLitres: +(joined * CELL ** 3 / 1e6).toFixed(3) };
}
// the two sides against each other (the right's |Z| already mirrors it): the share of cells both keep
let both = 0, either = 0; for (let c = 0; c < hulls.L.length; c++) { if (hulls.L[c] && hulls.R[c]) both++; if (hulls.L[c] || hulls.R[c]) either++; }
report.leftAgainstRight = { sharedOfEither: +(both / either).toFixed(3) };
report.seconds = +((Date.now() - t0) / 1000).toFixed(1);
fs.writeFileSync(path.join(here, 'mirror-carve.json'), JSON.stringify(report, null, 1));
console.log(JSON.stringify(report, null, 1));
