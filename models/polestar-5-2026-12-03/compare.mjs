// The Polestar 5, held against its photographs: the sketch's car (or the carved envelope) drawn through each solved
// camera and scored against the picture's own outline (kit/compare.js), with sheets to look at.
// The numbers gate the work; the sheets are for Chief's eye, which decides it.
//   node compare.mjs [--subject sketch|nose|side|envelope] [--envelope name] [--masks vision|sharp] [--views all|spin|gallery]
//                    [--cameras edges|hand|<file>] [--every n] [--no-sheets] [sketch folder]
// The gallery's cameras: solved from A4's edges (cameras.json) once they are, else phase 1's (views.mjs › galleryCameras).
// Writes <sketch>/compare/<subject>/scores.json and sheet-*.jpg (photograph, the model shaded, the difference). The
// sheets hold the maker's photographs, so they stay in the sketch folder. Only numbers come back here: compare.json.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { W, H, GW, GH, GALLERY, GALLERY_NAMES, SKETCH0, spinCamera, galleryCamera, mmPerPx, ensureMasks, pictureOf, grey, name3 } from './views.mjs';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/compare.js'), 'utf8'));
const C = globalThis.XI3D_COMPARE, args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]; };
const SUBJECT = opt('subject', 'sketch'), VIEWS = opt('views', 'all'), EVERY = +opt('every', 1), SHEETS = !args.includes('--no-sheets');
const SET = opt('masks', 'vision'), ENVELOPE = opt('envelope', 'envelope'), CAMS = opt('cameras', undefined);
// what is scored, against which masks: compare/<tag>/ and compare.json › <tag>
const TAG = (SUBJECT === 'envelope' ? ENVELOPE : SUBJECT) + (SET === 'vision' ? '' : '-' + SET);
const SKETCH = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(subject|views|every|masks|envelope|cameras)$/))[0] || SKETCH0;
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8'));

// ---- the subject, as meshes in the car's frame (mm) ----
const COLOUR = { paint: [0.62, 0.63, 0.64], glass: [0.05, 0.055, 0.06], black: [0.03, 0.03, 0.03], rubber: [0.025, 0.025, 0.025], machined: [0.5, 0.5, 0.5], gloss: [0.03, 0.03, 0.03], disc: [0.3, 0.3, 0.3], gilt: [0.6, 0.45, 0.16], well: [0.02, 0.02, 0.02], lamp: [1, 1, 1], tail: [0.7, 0.05, 0.04], mirror: [0.04, 0.04, 0.04], seam: [0.12, 0.12, 0.12] };
async function sketchMeshes() {
  const THREE = await import(pathToFileURL(path.join(SKETCH, '../node_modules/three/build/three.module.js')).href), car = await import(pathToFileURL(path.join(SKETCH, 'car.mjs')).href);
  if (SUBJECT === 'nose' || SUBJECT === 'side') { (0, eval)(fs.readFileSync(path.join(here, '../../kit/subd.js'), 'utf8')); car.useNose(JSON.parse(fs.readFileSync(path.join(here, 'nose.json'), 'utf8')), globalThis.XI3D_SUBD); }
  if (SUBJECT === 'side') car.useSide(JSON.parse(fs.readFileSync(path.join(here, 'side.json'), 'utf8')), globalThis.XI3D_SUBD);
  if (SUBJECT === 'side' && fs.existsSync(path.join(here, 'mirror.json'))) car.useMirrors(JSON.parse(fs.readFileSync(path.join(here, 'mirror.json'), 'utf8')), globalThis.XI3D_SUBD);
  const wheelJ = path.join(here, 'wheel.json'), wheel = SUBJECT === 'side' && fs.existsSync(wheelJ) && JSON.parse(fs.readFileSync(wheelJ, 'utf8'));
  if (wheel && wheel.axles) car.useWheel(wheel);   // the wheels as measured (wheel-face.mjs, wheel-fit.mjs)
  const made = {}, mat = new Proxy({}, { get: (t, k) => (made[k] ||= new THREE.MeshBasicMaterial({ name: String(k) })) }), g = car.buildCar(mat); g.updateMatrixWorld(true);
  const out = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  g.traverse((o) => { if (!o.isMesh) return; if (o.isInstancedMesh) throw new Error('an instanced mesh: compare.mjs does not read these yet');
    const p = o.geometry.attributes.position, n = o.geometry.attributes.normal, pos = new Float32Array(p.count * 3), nrm = new Float32Array(p.count * 3); nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); pos[3 * i] = v.x; pos[3 * i + 1] = v.y; pos[3 * i + 2] = v.z; if (n) { v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); nrm[3 * i] = v.x; nrm[3 * i + 1] = v.y; nrm[3 * i + 2] = v.z; } }
    out.push({ name: o.name, pos, nrm, idx: o.geometry.index ? Array.from(o.geometry.index.array) : null, colour: COLOUR[o.material.name] || [0.5, 0.5, 0.5] }); });
  return { meshes: out, what: `the sketch's car (${out.reduce((a, m) => a + (m.idx ? m.idx.length : m.pos.length / 3) / 3, 0)} triangles; ${car.usingSide && car.usingSide() ? 'the front end and the body behind it, fitted (nose.json, side.json)' : car.usingNose && car.usingNose() ? 'the loft, with the front end as fitted parts (nose.json)' : car.usingBody() ? 'the fitted cage' : 'the first sketch\'s loft'})` };
}
function envelopeMeshes() {
  const J = JSON.parse(fs.readFileSync(path.join(SKETCH, `shape/${ENVELOPE}.json`), 'utf8')), occ = fs.readFileSync(path.join(SKETCH, `shape/${ENVELOPE}.bin`)), [nx, ny, nz] = J.n, V = J.cell, [X0, Y0, Z0] = J.origin;
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz ? 0 : occ[(i * ny + j) * nz + k]), pos = [], nrm = [], idx = [];
  const F = [[[1, 0, 0], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]], [[-1, 0, 0], [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]]], [[0, 1, 0], [[0, 1, 0], [0, 1, 1], [1, 1, 1], [1, 1, 0]]], [[0, -1, 0], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]]], [[0, 0, 1], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]]], [[0, 0, -1], [[0, 0, 0], [0, 1, 0], [1, 1, 0], [1, 0, 0]]]];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (at(i, j, k)) for (const [n, q] of F) if (!at(i + n[0], j + n[1], k + n[2])) { const b = pos.length / 3; for (const c of q) { pos.push(X0 + (i + c[0]) * V, Y0 + (j + c[1]) * V, Z0 + (k + c[2]) * V); nrm.push(...n); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  return { meshes: [{ name: 'envelope', pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx, colour: [0.55, 0.55, 0.55] }], what: `the carved envelope (${idx.length / 3} triangles, cells of ${V} mm, from ${J.masks === 'sharp' ? 'the sharpened masks' : 'Vision\'s masks'})` };
}
const subject = SUBJECT === 'envelope' ? envelopeMeshes() : await sketchMeshes();
const GROUND = C.box([-2800, -120, -1200], [2800, 180, 1200]);   // the tyres' feet and the shadow under the car

// ---- the views ----
const views = [];
if (VIEWS !== 'gallery') for (let k = 0; k < 200; k += EVERY) views.push({ kind: 'spin', k, key: 'spin-' + name3(k), cam: spinCamera(meas.orbit, k), w: W, h: H, label: `360° frame ${name3(k)} (${(k * 1.8).toFixed(0)}°)` });
if (VIEWS !== 'spin') for (const id of Object.keys(GALLERY)) views.push({ kind: 'gallery', id, key: 'gallery-' + id, cam: galleryCamera(meas, id, CAMS), w: GW, h: GH, label: `gallery ${id} ${GALLERY_NAMES[id]}` });
const masks = ensureMasks(SKETCH, views, SET), out = path.join(SKETCH, 'compare', TAG); fs.mkdirSync(out, { recursive: true });
const sheetFor = (v) => SHEETS && (v.kind === 'gallery' || v.k % 25 === 0);
const raw = (file, buf, w, h) => { fs.writeFileSync(file, buf); return ['-size', `${w}x${h}`, '-depth', '8', `rgb:${file}`]; };
console.log(`Comparing ${subject.what} with ${views.length} pictures (${SET === 'sharp' ? 'the sharpened masks' : 'Vision\'s masks'})…`);
const t0 = Date.now(), rows = [];
for (let n = 0; n < views.length; n++) { const v = views[n], { w, h } = v, photo = grey(masks[n], w, h).map((x) => (x > 127 ? 1 : 0));
  const sheet = sheetFor(v), drawn = sheet ? C.shade(subject.meshes, v.cam, w, h) : null, model = drawn ? drawn.mask : C.silhouette(subject.meshes, v.cam, w, h);
  // the ground zone: where a tyre stands in its own shadow a mask is least sure, so the body's score leaves it out.
  // Seen from above the zone covers everything, and there the whole outline is the body's.
  let zone = C.silhouette([GROUND], v.cam, w, h); { let z = 0, a = 0; for (let p = 0; p < w * h; p++) if (photo[p]) { a++; if (zone[p]) z++; } if (z > 0.6 * a) zone = null; }
  const s = C.score(model, photo, w, h, zone), mm = mmPerPx(v.cam), body = s.clear || s;
  rows.push({ key: v.key, label: v.label, kind: v.kind, mmPerPx: +mm.toFixed(3), iou: +s.iou.toFixed(4), body: +(body.mean * mm).toFixed(1), body95: +(body.p95 * mm).toFixed(1), bodyWorst: +(body.worst * mm).toFixed(1), mean: +(s.mean * mm).toFixed(1), p95: +(s.p95 * mm).toFixed(1), worst: +(s.worst * mm).toFixed(1), over: +(100 * s.over).toFixed(2), under: +(100 * s.under).toFixed(2), meanPx: +s.mean.toFixed(2) });
  if (sheet && !s.empty) { const pic = pictureOf(SKETCH, v), g = grey(pic, w, h), diff = C.difference(g, s.solidModel, s.solidPhoto, w, h), [x, y, cw, ch] = C.frame([s.solidModel, s.solidPhoto], w, h, Math.round(w / 48)), crop = ['-crop', `${cw}x${ch}+${x}+${y}`, '+repage', '-resize', '1500x'];
    const a = path.join(out, '.a.rgb'), b = path.join(out, '.b.rgb'), r = rows[rows.length - 1];
    execFileSync('magick', ['(', pic, ...crop, ')', '(', ...raw(a, drawn.rgb, w, h), ...crop, ')', '(', ...raw(b, diff, w, h), ...crop, ')', '-background', '#ffffff', '-append', '-gravity', 'south', '-splice', '0x34', '-font', path.join(here, '../../kit/fonts/switzer-regular.woff2'), '-pointsize', '17', '-fill', '#111111', '-annotate', '+0+8', `${v.label}  ·  the body's outline apart by ${r.body} mm on average, ${r.body95} at the 95th in a hundred, ${r.bodyWorst} at worst  ·  red: ours stands outside · blue: ours falls short`, '-quality', '86', path.join(out, `sheet-${v.key}.jpg`)]);
    fs.unlinkSync(a); fs.unlinkSync(b); }
  if ((n + 1) % 50 === 0) console.log(`  ${n + 1} of ${views.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`); }

// ---- the report ----
const say = (s) => console.log(s), avg = (A) => A.reduce((a, x) => a + x, 0) / (A.length || 1), spin = rows.filter((r) => r.kind === 'spin'), gal = rows.filter((r) => r.kind === 'gallery');
const line = (r) => `  ${r.label.padEnd(34)} ${String(r.body).padStart(6)} ${String(r.body95).padStart(7)} ${String(r.bodyWorst).padStart(7)}   ${String(r.mean).padStart(6)}   ${(r.iou * 100).toFixed(1).padStart(5)}%  ${String(r.over).padStart(6)}% ${String(r.under).padStart(6)}%`;
say(`\n${subject.what}, against each picture's own outline (mm at the car; ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
say('                                      the body\'s outline       whole');
say('  view                                 mean    95th   worst     mean   shared    over   under');
if (spin.length) { for (const r of spin.filter((r) => +r.key.slice(5) % 25 === 0)) say(line(r));
  const worst = spin.reduce((a, r) => (r.body > a.body ? r : a));
  say(`  The 360°, ${spin.length} frames: the body's outline apart by ${avg(spin.map((r) => r.body)).toFixed(1)} mm on average (the 95th in a hundred: ${avg(spin.map((r) => r.body95)).toFixed(1)}); the worst frame is ${worst.key.slice(5)} at ${worst.body} mm; ${spin.filter((r) => r.body <= 6).length} of ${spin.length} frames within 6 mm.`);
  say('  The body\'s outline leaves out the lowest 180 mm (to about 360 mm where the view is slanted): the tyres\' feet and the shadow under the car, where a mask is least sure.'); }
if (gal.length) { for (const r of gal) say(line(r)); say('  The gallery\'s cameras are pinned by 4–8 hand readings each, so part of a gallery picture\'s distance is its camera\'s (research/precision-2026-12-03/PLAN.md › A5).'); }
const summary = { about: 'compare.mjs: a subject drawn through each solved camera against the picture\'s own outline. Distances in mm at the car, from each outline to the other, pooled. body: the outline above the ground zone (the lowest 180 mm, to about 360 where the view is slanted); whole: all of it.', subject: SUBJECT, masks: SET, what: subject.what, spin: spin.length ? { frames: spin.length, body: +avg(spin.map((r) => r.body)).toFixed(2), body95: +avg(spin.map((r) => r.body95)).toFixed(2), whole: +avg(spin.map((r) => r.mean)).toFixed(2), within6: spin.filter((r) => r.body <= 6).length } : null, gallery: Object.fromEntries(gal.map((r) => [r.key.slice(8), { body: r.body, body95: r.body95, bodyWorst: r.bodyWorst, whole: r.mean }])), rows };
fs.writeFileSync(path.join(out, 'scores.json'), JSON.stringify(summary, null, 1));
if (VIEWS === 'all' && EVERY === 1) { const keep = path.join(here, 'compare.json'), all = fs.existsSync(keep) ? JSON.parse(fs.readFileSync(keep, 'utf8')) : {}; all[TAG] = { what: subject.what, masks: SET, spin: summary.spin, gallery: summary.gallery, byQuarter: [0, 50, 100, 150].map((k) => ({ from: k, body: +avg(spin.slice(k, k + 50).map((r) => r.body)).toFixed(1) })) }; fs.writeFileSync(keep, JSON.stringify(all, null, 1)); }
say(`Sheets and scores: ${out}`);
