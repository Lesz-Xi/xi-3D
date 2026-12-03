// The Polestar 5's views: each picture with its solved camera and its mask. Shared by carve.mjs and compare.mjs.
// The pictures and their masks stay in the sketch folder; only numbers live here.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), KIT = path.join(here, '../../kit');
(0, eval)(fs.readFileSync(path.join(KIT, 'measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE;
export const SKETCH0 = path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
export const W = 1920, H = 1080, GW = 3840, GH = 2160, STEP = 1.8 * Math.PI / 180;
export const GALLERY = { '01': '01-exterior-0.jpg', '02': '02-exterior-1.jpg', '03': '03-exterior-2.jpg', '04': '04-exterior-3.jpg', '05': '05-exterior-4.jpg', '06': '06-exterior-5.jpg' };
export const GALLERY_NAMES = { '01': 'side', '02': 'front three-quarter', '03': 'front', '04': 'rear three-quarter', '05': 'rear', '06': 'top' };
/** The 360°'s camera at frame k (solve.mjs › spinCamera), with its rotation worked out. */
export function spinCamera(o, k) {
  const phi = o.phi0 + STEP * k, C = [o.ox + o.radius * Math.sin(phi), o.height, o.oz + o.radius * Math.cos(phi)];
  const cam = { f: o.f, cx: W / 2, cy: H / 2, C, R0: M.lookAt(C, [o.tx, o.ty, o.tz]), w: [0, 0, 0] };
  return { f: cam.f, cx: cam.cx, cy: cam.cy, C, R: M.rotationOf(cam) };
}
/** The gallery's cameras. 'edges': solved from A4's edges in space (cameras.json, written by cameras.mjs: the plan's A5),
    which must have been solved through the 360°'s cameras as they now stand; 'hand': phase 1's, stood on points read by
    eye (measured.json); or a file of the same shape as cameras.json. The default is 'edges' once cameras.json exists. */
export const CAMERAS = path.join(here, 'cameras.json');
export function galleryCameras(meas, source = fs.existsSync(CAMERAS) ? 'edges' : 'hand') {
  if (source === 'hand') return { source, cameras: meas.cameras };
  const file = source === 'edges' ? CAMERAS : source, J = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (JSON.stringify(J.orbit) !== JSON.stringify(meas.orbit)) throw new Error(`${path.basename(file)} was solved through other 360° cameras than measured.json's: run node cameras.mjs again`);
  return { source, cameras: { ...meas.cameras, ...J.cameras } };
}
export const galleryCamera = (meas, id, source) => { const c = galleryCameras(meas, source).cameras[id]; return { f: c.f, cx: c.cx, cy: c.cy, C: c.C, R: c.R }; };
/** Millimetres to a pixel at the car's middle, for a camera. */
export const mmPerPx = (cam) => Math.hypot(cam.C[0], cam.C[1] - 700, cam.C[2]) / cam.f;
export const name3 = (k) => String(((k % 200) + 200) % 200).padStart(3, '0');
export const pictureOf = (sketch, v) => (v.kind === 'spin' ? path.join(sketch, 'spin', `spin-${name3(v.k)}.jpg`) : path.join(sketch, 'gallery', GALLERY[v.id]));
/** Two sets of masks: Vision's as it gives them (masks/), and the same with their outline moved onto the picture's own
    edge (masks-sharp/, kit/see.js › sharpen: the plan's A1b). */
export const MASKS = { vision: 'masks', sharp: 'masks-sharp' };
export const maskOf = (sketch, v, set = 'vision') => path.join(sketch, MASKS[set], v.kind === 'spin' ? `spin-${name3(v.k)}.png` : `gallery-${v.id}.png`);
const sizeOf = (v) => (v.kind === 'spin' ? [W, H] : [GW, GH]);
/** Makes the masks that are missing (kit/tools/mask.swift, built on first use; then kit/see.js for the sharp set) and
    returns every view's mask file. The sharp set's report (how far each outline moved) is kept beside its masks. */
export function ensureMasks(sketch, views, set = 'vision') {
  if (!MASKS[set]) throw new Error(`no mask set "${set}" (use ${Object.keys(MASKS).join(' or ')})`);
  fs.mkdirSync(path.join(sketch, 'masks'), { recursive: true });
  const need = views.filter((v) => !fs.existsSync(maskOf(sketch, v)));
  if (need.length) {
    const bin = path.join(KIT, 'tools/bin/mask');
    if (!fs.existsSync(bin)) { fs.mkdirSync(path.dirname(bin), { recursive: true }); execFileSync('swiftc', ['-O', '-o', bin, path.join(KIT, 'tools/mask.swift')], { stdio: ['ignore', 'ignore', 'inherit'] }); }
    for (let i = 0; i < need.length; i += 20) execFileSync(bin, need.slice(i, i + 20).flatMap((v) => [pictureOf(sketch, v), maskOf(sketch, v)]), { stdio: ['ignore', 'ignore', 'inherit'] });
  }
  if (set === 'sharp') {
    const dir = path.join(sketch, MASKS.sharp), log = path.join(dir, 'report.json'); fs.mkdirSync(dir, { recursive: true });
    const report = fs.existsSync(log) ? JSON.parse(fs.readFileSync(log, 'utf8')) : {}, todo = views.filter((v) => !fs.existsSync(maskOf(sketch, v, 'sharp')));
    if (todo.length) {
      if (!globalThis.XI3D_SEE) (0, eval)(fs.readFileSync(path.join(KIT, 'see.js'), 'utf8'));
      const t0 = Date.now();
      for (const v of todo) { const [w, h] = sizeOf(v), k = w / W;
        const r = globalThis.XI3D_SEE.sharpen(rgbOf(pictureOf(sketch, v), w, h), grey(maskOf(sketch, v), w, h), w, h, { reach: 6 * k, near: 3 * k, minArea: 400 * k * k });
        execFileSync('magick', ['-size', `${w}x${h}`, '-depth', '8', 'gray:-', maskOf(sketch, v, 'sharp')], { input: r.mask });
        report[path.basename(maskOf(sketch, v, 'sharp'), '.png')] = r.report; }
      fs.writeFileSync(log, JSON.stringify(report, null, 1));
      console.log(`Sharpened ${todo.length} masks onto their pictures' edges in ${((Date.now() - t0) / 1000).toFixed(0)} s.`);
    }
  }
  return views.map((v) => maskOf(sketch, v, set));
}
/** A picture's grey levels, one byte a pixel. */
export const grey = (file, w, h) => execFileSync('magick', [file, '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: w * h * 2 });
/** A picture's colours, three bytes a pixel. */
export const rgbOf = (file, w, h) => execFileSync('magick', [file, '-colorspace', 'sRGB', '-depth', '8', 'rgb:-'], { maxBuffer: w * h * 4 });

/** The rims' outer lips, from A4's edge points ([x, y, z] in the car's frame): for each wheel, the strongest ring of points
    round its centre as the published wheelbase and tyre sizes put it, and the circle fitted to that ring (Kåsa's fit,
    taken again on the points within 8 mm of it until it settles). Its plane: the ring's points' median z. */
export function wheelRings(points, meas) {
  const det3 = (A) => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), out = [];
  for (const [axle, x0] of [['F', -meas.fixed.WB / 2], ['R', meas.fixed.WB / 2]]) for (const [side, sg] of [['left', 1], ['right', -1]]) {
    const y0 = meas.fixed.WCY[axle], zw = meas.points['WC_' + axle].z.v, ring0 = points.filter((p) => Math.abs(p[2] - sg * zw) < 120 && Math.hypot(p[0] - x0, p[1] - y0) < 380);
    const hist = new Array(40).fill(0); for (const p of ring0) { const r = Math.hypot(p[0] - x0, p[1] - y0); if (r >= 200 && r < 360) hist[Math.floor((r - 200) / 4)]++; }
    let bi = 0; hist.forEach((n, i) => { if (n > hist[bi]) bi = i; }); let c = [x0, y0], r = 202 + 4 * bi, ring = [];
    for (let it = 0; it < 30; it++) { ring = ring0.filter((p) => Math.abs(Math.hypot(p[0] - c[0], p[1] - c[1]) - r) < 8); if (ring.length < 20) break;
      const m = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
      for (const p of ring) { const x = p[0] - x0, y = p[1] - y0, q = [x, y, 1], z = x * x + y * y; for (let i = 0; i < 3; i++) { b[i] += q[i] * z; for (let j = 0; j < 3; j++) m[i][j] += q[i] * q[j]; } }
      const D = det3(m), sol = [0, 1, 2].map((j) => det3(m.map((row, i) => row.map((v, k) => (k === j ? b[i] : v)))) / D);
      c = [x0 + sol[0] / 2, y0 + sol[1] / 2]; r = Math.sqrt(sol[2] + (sol[0] / 2) ** 2 + (sol[1] / 2) ** 2); }
    const zs = Float64Array.from(ring.map((p) => p[2])).sort();
    out.push({ wheel: `${axle === 'F' ? 'front' : 'rear'} ${side}`, axle, side, points: ring.length, radius: r, centre: [c[0], c[1], zs[zs.length >> 1]], along: c[0] - x0, up: c[1] - y0 });
  }
  return out;
}
