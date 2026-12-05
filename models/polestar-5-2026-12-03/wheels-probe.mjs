// Where the wheels stand across the car (4 December, Chief's choice: measure them). The model's wheels stand at the
// published Performance track (figures.mjs: 1,704 / 1,672) on its tyres (255 / 295). Each axle's wheels are moved out
// together, both sides, 0–40 mm; at each, the outline at wheel height is scored against the pictures' masks, in pixels,
// model against picture, where the tyres make the outline: the 360°'s frames facing the axle (front: 140–160; rear:
// 40–60) at the rows of the tyre's heights, and the top picture over each axle. The wheels' widths are the published.
//   node wheels-probe.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), SK = path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
for (const k of ['measure', 'compare', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const C = globalThis.XI3D_COMPARE, SD = globalThis.XI3D_SUBD, M = globalThis.XI3D_MEASURE;
const { galleryCamera, spinCamera, W: SW, H: SH, name3 } = await import(pathToFileURL(path.join(here, 'views.mjs')).href);
const THREE = await import(pathToFileURL(path.join(SK, '../node_modules/three/build/three.module.js')).href), car = await import(pathToFileURL(path.join(SK, 'car.mjs')).href);
const rd = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), meas = rd('measured.json');
car.useNose(rd('nose.json'), SD); car.useSide(rd('side.json'), SD); car.useMirrors(rd('mirror.json'), SD);
const mat = new Proxy({}, { get: (t, k) => (t[k] ||= new THREE.MeshBasicMaterial({ name: String(k) })) }), g = car.buildCar(mat); g.updateMatrixWorld(true);
const body = [], wheel = { front: [], rear: [] }, v = new THREE.Vector3();
g.traverse((o) => { if (!o.isMesh) return; let w = o; while (w && !/^wheel-/.test(w.name)) w = w.parent;
  const p = o.geometry.attributes.position, pos = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos[3 * i] = v.x; pos[3 * i + 1] = v.y; pos[3 * i + 2] = v.z; }
  const m = { pos, idx: o.geometry.index ? Array.from(o.geometry.index.array) : null }; if (w) wheel[/front/.test(w.name) ? 'front' : 'rear'].push(m); else body.push(m); });
const moved = (ms, dz) => ms.map((m) => { const pos = m.pos.slice(); for (let i = 2; i < pos.length; i += 3) pos[i] += Math.sign(pos[i]) * dz; return { pos, idx: m.idx }; });
const views = [];
for (const k of [140, 145, 150, 155, 160]) views.push({ axle: 'front', key: 's' + k, cam: spinCamera(meas.orbit, k), w: SW, h: SH, mask: path.join(SK, 'masks', `spin-${name3(k)}.png`) });
for (const k of [40, 45, 50, 55, 60]) views.push({ axle: 'rear', key: 's' + k, cam: spinCamera(meas.orbit, k), w: SW, h: SH, mask: path.join(SK, 'masks', `spin-${name3(k)}.png`) });
const top = { key: '06', cam: galleryCamera(meas, '06'), w: 3840, h: 2160, mask: path.join(SK, 'masks', 'gallery-06.png') };
for (const V of [...views, top]) V.m = execFileSync('magick', [V.mask, '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: V.w * V.h * 2 });
// the rows where a tyre makes the outline: heights 180–600 mm at the axle, projected
const camOf = (c) => (c.R0 ? c : (({ R, ...q }) => ({ ...q, R0: R, w: [0, 0, 0] }))(c));
const AX = { front: car.AXLES[0], rear: car.AXLES[1] };
function headOn(V, meshes) {
  const sil = C.silhouette(meshes, V.cam, V.w, V.h), a = AX[V.axle], cm = camOf(V.cam), rows = [];
  const y0 = Math.round(M.project(cm, [a.x, 600, 0])[1]), y1 = Math.round(M.project(cm, [a.x, +(process.env.LOW || 180), 0])[1]); let s = 0, n = 0;
  for (let y = y0; y <= y1; y++) { let ma = -1, mb = -1, pa = -1, pb = -1; for (let x = 0; x < V.w; x++) { if (sil[y * V.w + x] > 0) { if (ma < 0) ma = x; mb = x; } if (V.m[y * V.w + x] >= 128) { if (pa < 0) pa = x; pb = x; } }
    if (ma < 0 || pa < 0) continue; s += (ma - pa) + (pb - mb); n += 2; }   // + : the picture's outline outside the model's
  return s / n; }
function topView(meshes, axle) {   // over the axle's X, the picture's outline outside the model's, px, both sides; the
  // top picture has the car along its width, so across the car is down its columns
  const sil = C.silhouette(meshes, top.cam, top.w, top.h), a = AX[axle], cm = camOf(top.cam); let s = 0, n = 0;
  for (const dx of [-200, -100, 0, 100, 200]) { const q = M.project(cm, [a.x + dx, 400, 0]), x = Math.round(q[0]); let ma = -1, mb = -1, pa = -1, pb = -1;
    for (let y = 0; y < top.h; y++) { if (sil[y * top.w + x] > 0) { if (ma < 0) ma = y; mb = y; } if (top.m[y * top.w + x] >= 128) { if (pa < 0) pa = y; pb = y; } }
    if (ma < 0 || pa < 0) continue; s += (ma - pa) + (pb - mb); n += 2; } return s / n; }
for (const axle of ['front', 'rear']) {
  const other = axle === 'front' ? wheel.rear : wheel.front;
  for (const dz of (process.env.DZS || "0,10,20,30,40").split(",").map(Number)) { const meshes = [...body, ...other, ...moved(wheel[axle], dz)];
    const ho = views.filter((V) => V.axle === axle).map((V) => headOn(V, meshes)), mean = ho.reduce((a, x) => a + x, 0) / ho.length;
    console.log(`${axle} wheels out ${dz} mm: the head-on frames' outline at wheel height outside the model's by ${mean.toFixed(1)} px (${ho.map((x) => x.toFixed(1)).join(', ')}); the top picture over the axle ${topView(meshes, axle).toFixed(1)} px`); }
}
