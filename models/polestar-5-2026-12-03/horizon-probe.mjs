// The side below the shoulder, seen in its reflection (4 December): no outline sees how far in the doors' waist lies, but
// the 360°'s paint mirrors the horizon (the bright sky above, the darker sea and road below), and where that boundary
// falls on the doors the surface faces level (a ray from the camera, reflected there, leaves horizontal). For the fitted
// body, ray-cast through each column of the doors in a side frame, the row where the reflected ray turns from upward
// to downward; in the picture, the row of the strongest step from light to dark going down the same column, searched
// within 40 px of the model's. Their difference, column by column, is where the real side faces level against where
// the model's does: a measure of the side's tilt below the shoulder.
//   node horizon-probe.mjs [frames, default 0,5,10,190,195,100,95,105] [--write]   (--write: the line where the doors face
//   level, from these frames, both sides together, as a curve in X → horizon.json, which side.mjs holds the side to)
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const here = path.dirname(new URL(import.meta.url).pathname), SK = path.join(process.env.HOME, 'odysxi-arch-sketch/polestar-5');
for (const k of ['measure', 'subd']) (0, eval)(fs.readFileSync(path.join(here, `../../kit/${k}.js`), 'utf8'));
const M = globalThis.XI3D_MEASURE, SD = globalThis.XI3D_SUBD;
const { spinCamera, W, H, name3, grey } = await import(pathToFileURL(path.join(here, 'views.mjs')).href);
const rd = (f) => JSON.parse(fs.readFileSync(path.join(here, f), 'utf8')), meas = rd('measured.json');
const mesh = (j) => SD.mesh(SD.limit(SD.cage({ points: j.points, faces: j.faces, creases: j.creases.map(([a, b]) => [a, b, Infinity]), corners: j.corners || [], mirror: 'z' }), j.levels), j.points);
const parts = [mesh(rd('nose.json')), mesh(rd('side.json'))], BP = [], BI = []; for (const p of parts) { const o = BP.length / 3; for (const x of p.pos) BP.push(x); for (const i of p.idx) BI.push(i + o); }
const V = (i) => [BP[3 * i], BP[3 * i + 1], BP[3 * i + 2]], nT = BI.length / 3;
function caster(cam) { const BIN = 8, nbx = Math.ceil(W / BIN), nby = Math.ceil(H / BIN), bins = Array.from({ length: nbx * nby }, () => []), pr = Array.from({ length: BP.length / 3 }, (_, i) => M.project(cam, V(i)));
  for (let t = 0; t < nT; t++) { const q = [pr[BI[3 * t]], pr[BI[3 * t + 1]], pr[BI[3 * t + 2]]]; if (q.some((p) => p[2] <= 0)) continue;
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]) / BIN)), x1 = Math.min(nbx - 1, Math.floor(Math.max(q[0][0], q[1][0], q[2][0]) / BIN)), y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]) / BIN)), y1 = Math.min(nby - 1, Math.floor(Math.max(q[0][1], q[1][1], q[2][1]) / BIN));
    for (let by = y0; by <= y1; by++) for (let bx = x0; bx <= x1; bx++) bins[by * nbx + bx].push(t); }
  const Rt = M.rotationOf(cam);
  return (u, v) => { const b = bins[Math.floor(v / BIN) * nbx + Math.floor(u / BIN)]; if (!b || !b.length) return null;
    const r = [(u - cam.cx) / cam.f, (v - cam.cy) / cam.f, 1], d = M.unit([0, 1, 2].map((j) => Rt[0][j] * r[0] + Rt[1][j] * r[1] + Rt[2][j] * r[2])), O = cam.C; let best = Infinity, bt = -1;
    for (const t of b) { const A = V(BI[3 * t]), B = V(BI[3 * t + 1]), Cc = V(BI[3 * t + 2]), e1 = M.sub(B, A), e2 = M.sub(Cc, A), p = M.cross(d, e2), det = M.dot(e1, p); if (Math.abs(det) < 1e-12) continue; const s = M.sub(O, A), uu = M.dot(s, p) / det; if (uu < 0 || uu > 1) continue; const q = M.cross(s, e1), vv = M.dot(d, q) / det; if (vv < 0 || uu + vv > 1) continue; const tt = M.dot(e2, q) / det; if (tt > 0 && tt < best) { best = tt; bt = t; } }
    if (bt < 0) return null; const A = V(BI[3 * bt]), B = V(BI[3 * bt + 1]), Cc = V(BI[3 * bt + 2]); let n = M.unit(M.cross(M.sub(B, A), M.sub(Cc, A))); if (M.dot(n, d) > 0) n = M.mul(n, -1);
    const P = M.add(O, M.mul(d, best)), rf = M.sub(d, M.mul(n, 2 * M.dot(d, n))); return { P, n, ry: rf[1] }; }; }
const frames = ((process.argv[2] && !process.argv[2].startsWith('--') && process.argv[2]) || '0,5,10,190,195,100,95,105').split(',').map(Number), all = [], samples = [];
for (const k of frames) {
  const { R, ...c } = spinCamera(meas.orbit, k), cam = { ...c, R0: R, w: [0, 0, 0] }, hit = caster(cam), g = grey(path.join(SK, 'spin', `spin-${name3(k)}.jpg`), W, H);
  const lum = (x, y) => { let s = 0; for (let a = -1; a <= 1; a++) s += g[(y) * W + x + a]; return s / 3; };
  // the doors: X between the front wheel's arch and the rear's, the side's own height from 350 to 850
  const rows = [], per = [];
  for (let u = 0; u < W; u += 4) {
    let prev = null, row = null, P = null;
    for (let v = 0; v < H; v++) { const h = hit(u + 0.5, v + 0.5); if (!h || Math.abs(h.P[2]) < 700 || h.P[0] < -1050 || h.P[0] > 1050 || h.P[1] < 350 || h.P[1] > 850) { prev = null; continue; }
      if (prev && prev.ry > 0 && h.ry <= 0) { row = v; P = h.P; break; } prev = h; }
    if (row === null) continue;
    // the picture: the strongest light-to-dark step going down, within 40 px of the model's row
    // searched where the surface stands 500–800 mm up (above the blade's top edge, which steps light to dark too)
    let best = 0, at = null, atP = null; for (let v = Math.max(3, row - 60); v <= Math.min(H - 4, row + 60); v++) { const h = hit(u + 0.5, v + 0.5); if (!h || h.P[1] < 500 || h.P[1] > 800) continue;
      const s = (lum(u, v - 3) + lum(u, v - 2)) - (lum(u, v + 2) + lum(u, v + 3)); if (s > best) { best = s; at = v; atP = h.P; } }
    if (at === null || best < 12) continue;
    per.push(at - row); rows.push({ u, row, at, P, atP });
  }
  if (process.env.DRAW && k === +process.env.DRAW) { const out = path.join(SK, 'doors', `horizon-${name3(k)}.jpg`), d = [];
    for (const r of rows) d.push(`fill '#ff2a2a' stroke none rectangle ${r.u - 1},${r.row - 1} ${r.u + 1},${r.row + 1}`, `fill '#19c37d' stroke none rectangle ${r.u - 1},${r.at - 1} ${r.u + 1},${r.at + 1}`);
    execFileSync('magick', [path.join(SK, 'spin', `spin-${name3(k)}.jpg`), '-draw', d.join(' '), '-crop', '1000x300+460+430', '+repage', '-filter', 'point', '-resize', '200%', out]); console.log(`drew ${out}`); }
  const med = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
  if (!per.length) { console.log(`frame ${k}: no columns`); continue; }
  all.push(...per);
  const Ys = rows.map((r) => r.P[1]);
  // by X along the car: the height where the picture says the door faces level, against the model's
  for (const r of rows) if (r.atP[1] >= 560 && r.atP[1] <= 800 && Math.abs(r.P[0]) <= 1000) samples.push([r.atP[0], r.atP[1]]);   // the scoop's lower edge (about 510) is another step
  const byX = {}; for (const r of rows) { const kx = Math.round(r.P[0] / 200) * 200; (byX[kx] ||= { m: [], p: [] }).m.push(r.P[1]); byX[kx].p.push(r.atP[1]); }
  const medN = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
  console.log(`  frame ${k}, X: the door faces level at height (picture / model): ` + Object.keys(byX).map(Number).sort((a, b) => a - b).map((x) => `${x}: ${medN(byX[x].p).toFixed(0)} / ${medN(byX[x].m).toFixed(0)}`).join(' · '));
  console.log(`frame ${String(k).padStart(3)}: ${per.length} columns; the model's level line at heights ${Math.min(...Ys).toFixed(0)}–${Math.max(...Ys).toFixed(0)} mm; the picture's step ${med(per) > 0 ? 'below' : 'above'} it by ${Math.abs(med(per))} px at the median (quartiles ${per.slice().sort((a, b) => a - b)[per.length >> 2]}, ${per.slice().sort((a, b) => a - b)[(3 * per.length) >> 2]})`);
}

if (process.argv.includes('--write')) {
  // a quadratic in X, fitted to the samples, again on those within 25 mm of it until it settles
  const fit = (S) => { const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0]; for (const [x, y] of S) { const q = [1, x / 1000, (x / 1000) ** 2]; for (let i = 0; i < 3; i++) { b[i] += q[i] * y; for (let j = 0; j < 3; j++) A[i][j] += q[i] * q[j]; } }
    const M3 = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < 3; i++) { const p = M3[i][i]; for (let j = i; j < 4; j++) M3[i][j] /= p; for (let k = 0; k < 3; k++) if (k !== i) { const f = M3[k][i]; for (let j = i; j < 4; j++) M3[k][j] -= f * M3[i][j]; } } return M3.map((r) => r[3]); };
  const at = (c, x) => c[0] + c[1] * x / 1000 + c[2] * (x / 1000) ** 2;
  let S = samples, c = fit(S); for (let it = 0; it < 5; it++) { S = samples.filter(([x, y]) => Math.abs(y - at(c, x)) < 25); c = fit(S); }
  const res = S.map(([x, y]) => Math.abs(y - at(c, x))).sort((a, b) => a - b);
  const out = { about: 'horizon-probe.mjs: where the doors face level, read in the 360°\'s paint (the reflected horizon\'s lower edge) in frames ' + frames.join(', ') + ', both sides together: height = c0 + c1·(X/1000) + c2·(X/1000)², mm, over X −1000…1000 (side.mjs holds the side to face level there)', frames, coefficients: c.map((x) => +x.toFixed(3)), x: [-1000, 1000], samples: samples.length, kept: S.length, medianOff: +res[res.length >> 1].toFixed(1), tilt: 'the camera looks down at the doors by about 3.4°, so the surface there faces 1.7° up, not level' };
  fs.writeFileSync(path.join(here, 'horizon.json'), JSON.stringify(out, null, 1));
  console.log(`horizon.json: ${S.length} of ${samples.length} samples kept, ${out.medianOff} mm off the curve at the median; height ${[-1000, -500, 0, 500, 1000].map((x) => `${x}: ${at(c, x).toFixed(0)}`).join(', ')}`);
}
