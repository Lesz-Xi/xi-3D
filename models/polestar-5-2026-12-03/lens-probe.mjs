// The front picture's lens, probed (4 December): its camera (cameras.json) is the least held of the six (a second start
// lands 81 px away; at a third of the anchors' weight it moves 11 px), and the front picture's outline disagrees with
// the other 205 views by an even band all round. For each lens from 0.98 to 1.04 times the solved one, the camera is
// solved again on A4's edges and the hand readings with that lens held (cameras.mjs › solve, lens fixed), and scored as
// cameras.mjs scores it: its edges (min(r², 9) px² a point), its readings (RMS over their uncertainty). The outline
// score for each is compare.mjs's, run on the cameras it writes to /tmp.
//   node lens-probe.mjs --only 03 --from cameras --quick
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const { views, solve, LEVELS } = await import('./cameras.mjs');
const S = globalThis.XI3D_SEE, v = views[0], base = JSON.parse(fs.readFileSync(path.join(here, 'cameras.json'), 'utf8'));
const scoreOf = (st) => +(((st.res.reduce((a, [, e]) => a + Math.min(9, e * e), 0) + 9 * (v.X.length / 3 - st.res.length)) / (v.X.length / 3))).toFixed(3);
const readOf = (st) => (v.anchors ? +Math.sqrt(st.anchors.reduce((a, d, j) => a + (d / v.anchors.sigma[j]) ** 2, 0) / st.anchors.length).toFixed(2) : null);
const scoreAt = (cam) => S.fitCameras([{ X: v.X, T: v.T, map: v.maps[LEVELS.length - 1], cam, scale: 1, anchors: v.anchors }], { lens: 'fixed', reach: 4, rounds: 0 }).views[0];
const c0 = v.cam;
console.log(`camera ${v.id} as solved: f ${c0.f.toFixed(0)}, C ${c0.C.map((x) => x.toFixed(0)).join(', ')}; edges ${scoreOf(scoreAt(c0))}, readings ${readOf(scoreAt(c0))} σ`);
for (const s of (process.env.SCALES || '0.98,0.99,1,1.008,1.016,1.024,1.032,1.04').split(',').map(Number)) {
  const start = { ...c0, f: c0.f * s, C: c0.C.slice(), w: c0.w.slice() };
  const r = solve([{ ...v, cam: start }], 'fixed'), cam = r.cams[0], st = scoreAt(cam);
  const out = JSON.parse(JSON.stringify(base)); out.cameras[v.id] = { ...out.cameras[v.id], f: cam.f, C: cam.C, R0: cam.R0, w: cam.w, R: globalThis.XI3D_MEASURE.rotationOf(cam) };
  fs.writeFileSync(`/tmp/p5/cams-${v.id}-lens-${s}.json`, JSON.stringify(out));
  console.log(`lens × ${s.toFixed(3)} (f ${cam.f.toFixed(0)}): solved again, the camera ${(Math.hypot(...cam.C.map((x, i) => x - c0.C[i]))).toFixed(0)} mm from where it was (${cam.C.map((x) => x.toFixed(0)).join(', ')}); edges ${scoreOf(st)}, readings ${readOf(st)} σ`);
}
