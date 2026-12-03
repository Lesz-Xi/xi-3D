// A feasibility probe: the car's visual hull from the 360°'s 200 outlines through phase 1's solved orbit.
// node hull.mjs <masks dir> <out dir> [voxel mm]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const HOME = process.env.HOME, MODEL = path.join(HOME, 'Developer/xi-3D/models/polestar-5-2026-12-03');
(0, eval)(fs.readFileSync(path.join(HOME, 'Developer/xi-3D/kit/measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE;
const [masks, out, vox = '12'] = process.argv.slice(2), V = +vox, TOL = 3;
const meas = JSON.parse(fs.readFileSync(path.join(MODEL, 'measured.json'), 'utf8')), o = meas.orbit;
const W = 1920, H = 1080, STEP = 1.8 * Math.PI / 180;
const cams = [], imgs = [];
for (let k = 0; k < 200; k++) {
  const phi = o.phi0 + STEP * k, C = [o.ox + o.radius * Math.sin(phi), o.height, o.oz + o.radius * Math.cos(phi)];
  const cam = { f: o.f, cx: W / 2, cy: H / 2, C, R0: M.lookAt(C, [o.tx, o.ty, o.tz]), w: [0, 0, 0] };
  cams.push({ cam, R: M.rotationOf(cam), C });
  imgs.push(execFileSync('magick', [path.join(masks, `spin-${String(k).padStart(3, '0')}.png`), '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 }));
}
// the inline projection must agree with the kit's
{ const X = [800, 600, 500], c = cams[37], q = M.project(c.cam, X), d = M.sub(X, c.C), R = c.R;
  const a = R[0][0] * d[0] + R[0][1] * d[1] + R[0][2] * d[2], b = R[1][0] * d[0] + R[1][1] * d[1] + R[1][2] * d[2], z = R[2][0] * d[0] + R[2][1] * d[1] + R[2][2] * d[2];
  const u = W / 2 + o.f * a / z, v = H / 2 + o.f * b / z; if (Math.hypot(u - q[0], v - q[1]) > 1e-6) throw new Error(`projection differs: ${[u, v]} vs ${q}`); }
const X0 = -2700, X1 = 2700, Y0 = -24, Y1 = 1512, Z0 = -1152, Z1 = 1152;
const nx = Math.round((X1 - X0) / V), ny = Math.round((Y1 - Y0) / V), nz = Math.round((Z1 - Z0) / V), occ = new Uint8Array(nx * ny * nz);
const t0 = Date.now(); let kept = 0;
for (let i = 0; i < nx; i++) { const x = X0 + (i + 0.5) * V;
  for (let j = 0; j < ny; j++) { const y = Y0 + (j + 0.5) * V;
    for (let k = 0; k < nz; k++) { const z = Z0 + (k + 0.5) * V; let miss = 0;
      for (let c = 0; c < 200 && miss <= TOL; c += 1) { const { R, C } = cams[c], dx = x - C[0], dy = y - C[1], dz = z - C[2];
        const zc = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz, u = (W / 2 + o.f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / zc) | 0, v = (H / 2 + o.f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / zc) | 0;
        if (u < 0 || v < 0 || u >= W || v >= H) continue; if (imgs[c][v * W + u] < 128) miss++; }
      if (miss <= TOL) { occ[(i * ny + j) * nz + k] = 1; kept++; } } } }
const at = (i, j, k) => occ[(i * ny + j) * nz + k];
let xa = Infinity, xb = -Infinity, yb = -Infinity, za = Infinity, zb = -Infinity, ya = Infinity;
const topY = new Float32Array(nx).fill(NaN), half = new Float32Array(nx).fill(NaN), kMid = Math.floor(nz / 2);
for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (let k = 0; k < nz; k++) if (at(i, j, k)) {
  const x = X0 + (i + 0.5) * V, y = Y0 + (j + 0.5) * V, z = Z0 + (k + 0.5) * V;
  xa = Math.min(xa, x - V / 2); xb = Math.max(xb, x + V / 2); yb = Math.max(yb, y + V / 2); ya = Math.min(ya, y - V / 2); za = Math.min(za, z - V / 2); zb = Math.max(zb, z + V / 2);
  if (Math.abs(k - kMid) <= 1) topY[i] = Math.max(isNaN(topY[i]) ? -1 : topY[i], y + V / 2);
  if (y > 300) half[i] = Math.max(isNaN(half[i]) ? -1 : half[i], Math.abs(z) + V / 2); }
const say = (s) => console.log(s);
say(`Carved ${nx}×${ny}×${nz} voxels of ${V} mm through 200 outlines in ${((Date.now() - t0) / 1000).toFixed(1)} s; ${kept} kept (a voxel may miss ${TOL} outlines).`);
say(`Hull: length ${(xb - xa).toFixed(0)} (X ${xa.toFixed(0)} to ${xb.toFixed(0)}; published 5,087) · height ${yb.toFixed(0)} (published 1,419) · lowest ${ya.toFixed(0)} · width ${(zb - za).toFixed(0)} (Z ${za.toFixed(0)} to ${zb.toFixed(0)}; published 2,063 across the mirrors)`);
// against phase 1's measured profile and plan
const L = JSON.parse(fs.readFileSync(path.join(MODEL, 'lines.json'), 'utf8'));
const interp = (T) => { const S = T.slice().sort((a, b) => a[0] - b[0]); return (x) => { if (x <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (x <= S[i][0]) { const [a, b] = [S[i - 1], S[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return S[S.length - 1][1]; }; };
const prof = interp(L.profile), plan = interp(L.plan), dP = [], dW = [], rows = [];
for (let X = -2300; X <= 2400; X += 100) { const i = Math.floor((X - X0) / V), a = topY[i], b = prof(X), c = half[i], d = plan(X);
  if (!isNaN(a)) dP.push(a - b); if (!isNaN(c) && !(X > -750 && X < -250)) dW.push(c - d);
  if (X % 400 === 100 || X % 400 === -300) rows.push(`${String(X).padStart(6)}  top ${a.toFixed(0).padStart(5)} vs ${b.toFixed(0).padStart(5)} (${(a - b).toFixed(0).padStart(4)})   half-width ${c.toFixed(0).padStart(5)} vs ${d.toFixed(0).padStart(5)} (${(c - d).toFixed(0).padStart(4)})`); }
const rms = (A) => Math.sqrt(A.reduce((s, x) => s + x * x, 0) / A.length), mean = (A) => A.reduce((s, x) => s + x, 0) / A.length;
say('     X   the hull against phase 1\'s measured lines (mm)'); say(rows.join('\n'));
say(`Profile on the centre plane: hull − measured, mean ${mean(dP).toFixed(1)}, RMS ${rms(dP).toFixed(1)} mm over ${dP.length} stations.`);
say(`Plan half-width (mirrors left out): hull − measured, mean ${mean(dW).toFixed(1)}, RMS ${rms(dW).toFixed(1)} mm over ${dW.length} stations.`);
// reliefs: from the front (looking along +X), from the side (looking along −Z) and from above, lit from the upper left
function relief(n1, n2, depthOf, file) {
  const D = new Float32Array(n1 * n2); for (let a = 0; a < n1; a++) for (let b = 0; b < n2; b++) D[b * n1 + a] = depthOf(a, b);
  const px = Buffer.alloc(n1 * n2);
  for (let a = 0; a < n1; a++) for (let b = 0; b < n2; b++) { const d = D[b * n1 + a]; if (!isFinite(d)) { px[b * n1 + a] = 238; continue; }
    const dx = (isFinite(D[b * n1 + Math.min(n1 - 1, a + 1)]) ? D[b * n1 + Math.min(n1 - 1, a + 1)] : d) - (isFinite(D[b * n1 + Math.max(0, a - 1)]) ? D[b * n1 + Math.max(0, a - 1)] : d);
    const dy = (isFinite(D[Math.min(n2 - 1, b + 1) * n1 + a]) ? D[Math.min(n2 - 1, b + 1) * n1 + a] : d) - (isFinite(D[Math.max(0, b - 1) * n1 + a]) ? D[Math.max(0, b - 1) * n1 + a] : d);
    const n = [-dx / 2, -dy / 2, 1], l = Math.hypot(...n), s = (n[0] * -0.35 + n[1] * -0.55 + n[2] * 0.76) / l; px[b * n1 + a] = Math.max(20, Math.min(235, 40 + 190 * Math.max(0, s))); }
  fs.writeFileSync(file + '.gray', px); execFileSync('magick', ['-size', `${n1}x${n2}`, '-depth', '8', `gray:${file}.gray`, '-filter', 'point', '-resize', '300%', file]); fs.unlinkSync(file + '.gray'); }
relief(nz, ny, (a, b) => { const j = ny - 1 - b; for (let i = 0; i < nx; i++) if (at(i, j, a)) return i; return Infinity; }, path.join(out, 'hull-front.png'));
relief(nx, ny, (a, b) => { const j = ny - 1 - b; for (let k = nz - 1; k >= 0; k--) if (at(a, j, k)) return nz - 1 - k; return Infinity; }, path.join(out, 'hull-side.png'));
relief(nx, nz, (a, b) => { for (let j = ny - 1; j >= 0; j--) if (at(a, j, b)) return ny - 1 - j; return Infinity; }, path.join(out, 'hull-top.png'));
fs.writeFileSync(path.join(out, 'hull.json'), JSON.stringify({ voxel: V, extents: { x: [xa, xb], y: [ya, yb], z: [za, zb] }, topY: [...topY], half: [...half], X0 }));
