// The car's envelope, carved from the 360°'s 200 outlines through the solved orbit (measured.json).
// A cell of space is kept when it falls inside the car's outline in every frame but one (one miss allowed, for a
// mask's flaws; with three allowed the envelope read 85 mm too wide, since only the few frames looking along the car
// can carve its sides). No hand reading goes into it, so it is a check on the cameras: its length and height should be the
// published ones. It is an envelope only: level cameras cannot see a hollow or the waist between two bulges.
// The masks and the envelope are made from the maker's pictures, so they stay with the pictures in the sketch folder.
// node carve.mjs [--masks vision|sharp] [--cell 12] [--misses 1] [--name envelope] [sketch folder]
//                                                                  → <sketch>/shape/<name>.bin, <name>.json
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
import { W, H, spinCamera, ensureMasks, grey, SKETCH0 } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'))[0] || SKETCH0;
const V = +opt('cell', 12), TOL = +opt('misses', 1), SET = opt('masks', 'vision'), NAME = opt('name', 'envelope');
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));
const frames = Array.from({ length: 200 }, (_, k) => k), files = ensureMasks(SKETCH, frames.map((k) => ({ kind: 'spin', k })), SET);
const cams = frames.map((k) => spinCamera(meas.orbit, k)), imgs = files.map((f) => grey(f, W, H)), f = meas.orbit.f;
const X0 = -2700, X1 = 2700, Y0 = -24, Y1 = 1512, Z0 = -1152, Z1 = 1152, nx = Math.round((X1 - X0) / V), ny = Math.round((Y1 - Y0) / V), nz = Math.round((Z1 - Z0) / V), occ = new Uint8Array(nx * ny * nz);
const t0 = Date.now(); let kept = 0;
for (let i = 0; i < nx; i++) { const x = X0 + (i + 0.5) * V;
  for (let j = 0; j < ny; j++) { const y = Y0 + (j + 0.5) * V;
    for (let k = 0; k < nz; k++) { const z = Z0 + (k + 0.5) * V; let miss = 0;
      for (let c = 0; c < 200 && miss <= TOL; c++) { const { R, C } = cams[c], dx = x - C[0], dy = y - C[1], dz = z - C[2], zc = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz;
        const u = (W / 2 + f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / zc) | 0, v = (H / 2 + f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / zc) | 0;
        if (u < 0 || v < 0 || u >= W || v >= H) continue; if (imgs[c][v * W + u] < 128) miss++; }
      if (miss <= TOL) { occ[(i * ny + j) * nz + k] = 1; kept++; } } } }
let xa = Infinity, xb = -Infinity, yb = -Infinity, za = Infinity, zb = -Infinity;
for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (occ[(i * ny + j) * nz + k]) { xa = Math.min(xa, X0 + i * V); xb = Math.max(xb, X0 + (i + 1) * V); yb = Math.max(yb, Y0 + (j + 1) * V); za = Math.min(za, Z0 + k * V); zb = Math.max(zb, Z0 + (k + 1) * V); }
const out = path.join(SKETCH, 'shape'); fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, NAME + '.bin'), occ);
fs.writeFileSync(path.join(out, NAME + '.json'), JSON.stringify({ about: `carve.mjs: the car's envelope from the 360°'s 200 outlines. occ[(i·ny + j)·nz + k] in ${NAME}.bin; a cell's corner is origin + index × cell, in mm, the car's frame.`, cell: V, origin: [X0, Y0, Z0], n: [nx, ny, nz], misses: TOL, masks: SET, cameras: meas.aim || 'free', extents: { x: [xa, xb], top: yb, z: [za, zb] } }));
console.log(`Carved ${nx} × ${ny} × ${nz} cells of ${V} mm through 200 outlines (${SET === 'sharp' ? 'the sharpened masks' : 'Vision\'s masks'}) in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${kept} kept.`);
console.log(`Envelope: ${(xb - xa).toFixed(0)} long (X ${xa.toFixed(0)} to ${xb.toFixed(0)}; published 5,087) · ${yb.toFixed(0)} high (published 1,419) · ${(zb - za).toFixed(0)} wide (published 2,063 across the mirrors; an envelope reads wide).`);
// a mask's edge is sure to about four pixels (15 mm at the car), so that and a cell is what the check allows
const SURE = 20, okL = Math.abs((xb - xa) - 5087) <= SURE, okH = Math.abs(yb - 1419) <= SURE;
console.log(okL && okH ? `The cameras hold: length and height within ${SURE} mm of the published figures (a mask's edge is sure to about 15).` : `CHECK THE CAMERAS: length or height is more than ${SURE} mm from the published figures.`);
process.exit(okL && okH ? 0 : 1);
