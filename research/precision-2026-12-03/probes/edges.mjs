// A feasibility probe for the plan's A4: edges placed in space from neighbouring frames of the 360°.
// For each strong upright edge in one frame, sweep its ray through the depth the car allows and keep the depth where
// six neighbouring frames (±3.6°, ±7.2°, ±10.8°) agree best on the patch round it. Then hold the result to phase 1's
// points, which were measured another way (by eye, in several pictures).      node edges.mjs <spin dir> <masks dir> [frame]
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const HOME = process.env.HOME, MODEL = path.join(HOME, 'Developer/xi-3D/models/polestar-5-2026-12-03');
(0, eval)(fs.readFileSync(path.join(HOME, 'Developer/xi-3D/kit/measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE, [spin, masks, ref = '0'] = process.argv.slice(2), K = +ref;
const meas = JSON.parse(fs.readFileSync(path.join(MODEL, 'measured.json'), 'utf8')), o = meas.orbit, W = 1920, H = 1080, STEP = 1.8 * Math.PI / 180;
const name = (k) => String(((k % 200) + 200) % 200).padStart(3, '0');
const gray = (f) => execFileSync('magick', [f, '-colorspace', 'gray', '-depth', '8', 'gray:-'], { maxBuffer: W * H * 2 });
const camOf = (k) => { const phi = o.phi0 + STEP * k, C = [o.ox + o.radius * Math.sin(phi), o.height, o.oz + o.radius * Math.cos(phi)], cam = { f: o.f, cx: W / 2, cy: H / 2, C, R0: M.lookAt(C, [o.tx, o.ty, o.tz]), w: [0, 0, 0] }; return { cam, C, R: M.rotationOf(cam) }; };
const proj = (c, X) => { const d = [X[0] - c.C[0], X[1] - c.C[1], X[2] - c.C[2]], R = c.R, z = R[2][0] * d[0] + R[2][1] * d[1] + R[2][2] * d[2]; return [W / 2 + o.f * (R[0][0] * d[0] + R[0][1] * d[1] + R[0][2] * d[2]) / z, H / 2 + o.f * (R[1][0] * d[0] + R[1][1] * d[1] + R[1][2] * d[2]) / z]; };
const OFF = [-6, -4, -2, 2, 4, 6], c0 = camOf(K), I0 = gray(path.join(spin, `spin-${name(K)}.jpg`)), mask = gray(path.join(masks, `spin-${name(K)}.png`));
const others = OFF.map((d) => ({ c: camOf(K + d), I: gray(path.join(spin, `spin-${name(K + d)}.jpg`)) }));
const at = (I, u, v) => { const x = Math.floor(u), y = Math.floor(v); if (x < 0 || y < 0 || x >= W - 1 || y >= H - 1) return NaN; const a = u - x, b = v - y, i = y * W + x; return (I[i] * (1 - a) + I[i + 1] * a) * (1 - b) + (I[i + W] * (1 - a) + I[i + W + 1] * a) * b; };
// the frame's upright edges, well inside the car's outline (so never the outline itself), thinned along the row
const inside = (u, v, r) => mask[v * W + u] > 128 && mask[v * W + u - r] > 128 && mask[v * W + u + r] > 128 && mask[(v - r) * W + u] > 128 && mask[(v + r) * W + u] > 128;
const picks = [];
for (let v = 12; v < H - 12; v += 2) for (let u = 12; u < W - 12; u++) { if (!inside(u, v, 10)) continue; const i = v * W + u;
  const gx = (I0[i - W + 1] + 2 * I0[i + 1] + I0[i + W + 1]) - (I0[i - W - 1] + 2 * I0[i - 1] + I0[i + W - 1]), gy = (I0[i + W - 1] + 2 * I0[i + W] + I0[i + W + 1]) - (I0[i - W - 1] + 2 * I0[i - W] + I0[i - W + 1]);
  const g = Math.abs(gx); if (g < 90 || g < 2 * Math.abs(gy)) continue;
  const gl = Math.abs((I0[i - W] + 2 * I0[i] + I0[i + W]) - (I0[i - W - 2] + 2 * I0[i - 2] + I0[i + W - 2])), gr = Math.abs((I0[i - W + 2] + 2 * I0[i + 2] + I0[i + W + 2]) - (I0[i - W] + 2 * I0[i] + I0[i + W]));
  if (g >= gl && g > gr) picks.push([u, v]); }
// the ray through a pixel of the reference frame
const Rt = c0.R, rayOf = (u, v) => { const q = [(u - W / 2) / o.f, (v - H / 2) / o.f, 1]; return M.unit([0, 1, 2].map((j) => Rt[0][j] * q[0] + Rt[1][j] * q[1] + Rt[2][j] * q[2])); };
const HALF = 4, N = (2 * HALF + 1) ** 2, t0 = Date.now(), found = [];
const fwd = M.unit([o.tx - c0.C[0], 0, o.tz - c0.C[2]]), reach = Math.hypot(c0.C[0] - o.tx, c0.C[2] - o.tz);
for (const [u, v] of picks) { const d = rayOf(u, v), along = d[0] * fwd[0] + d[2] * fwd[2];
  // depth: from 1,250 mm on the camera's side of the car's middle to 300 mm beyond it, along the view
  const tA = (reach - 1250) / along, tB = (reach + 300) / along, P0 = new Float32Array(N); let m0 = 0, k = 0;
  for (let b = -HALF; b <= HALF; b++) for (let a = -HALF; a <= HALF; a++) { P0[k] = I0[(v + b) * W + u + a]; m0 += P0[k++]; } m0 /= N; let s0 = 0; for (let i = 0; i < N; i++) { P0[i] -= m0; s0 += P0[i] * P0[i]; } if (s0 < 1) continue;
  const S = []; for (let t = tA; t <= tB; t += 3) { const X = [c0.C[0] + d[0] * t, c0.C[1] + d[1] * t, c0.C[2] + d[2] * t], sc = [];
    for (const ot of others) { const q = proj(ot.c, X); let m = 0, bad = false; const P = new Float32Array(N); k = 0; for (let b = -HALF; b <= HALF && !bad; b++) for (let a = -HALF; a <= HALF; a++) { const x = at(ot.I, q[0] + a, q[1] + b); if (isNaN(x)) { bad = true; break; } P[k++] = x; m += x; }
      if (bad) continue; m /= N; let s = 0, cc = 0; for (let i = 0; i < N; i++) { const x = P[i] - m; s += x * x; cc += x * P0[i]; } sc.push(s < 1 ? 0 : cc / Math.sqrt(s * s0)); }
    sc.sort((a, b) => b - a); S.push(sc.length >= 4 ? (sc[0] + sc[1] + sc[2] + sc[3]) / 4 : -1); }
  let bi = 0; for (let i = 1; i < S.length; i++) if (S[i] > S[bi]) bi = i; if (bi < 1 || bi >= S.length - 1 || S[bi] < 0.8) continue;
  const sorted = S.slice().sort((a, b) => a - b), med = sorted[sorted.length >> 1]; if (S[bi] - med < 0.3) continue;
  let rival = -1; for (let i = 0; i < S.length; i++) if (Math.abs(i - bi) > 8 && S[i] > rival) rival = S[i]; if (S[bi] - rival < 0.06) continue;   // one clear answer, not two
  const den = S[bi - 1] - 2 * S[bi] + S[bi + 1], sub = den < 0 ? 0.5 * (S[bi - 1] - S[bi + 1]) / den : 0, t = tA + (bi + sub) * 3;
  found.push({ u, v, X: [c0.C[0] + d[0] * t, c0.C[1] + d[1] * t, c0.C[2] + d[2] * t], score: S[bi] }); }
console.log(`Frame ${name(K)}: ${picks.length} upright edge points inside the outline; ${found.length} placed in space by six neighbours (${((Date.now() - t0) / 1000).toFixed(1)} s).`);
// against phase 1's points on this side of the car
const pts = meas.points, WB = meas.fixed.WB, WCY = meas.fixed.WCY, truth = { 'front door handle, front end': [pts.DHF.x.v, pts.DHF.y.v, pts.DHF.z.v, pts.DHF.z.sigma], 'rear door handle, rear end': [pts.DHR.x.v, pts.DHR.y.v, pts.DHR.z.v, pts.DHR.z.sigma], 'side glass, rear tip': [pts.QW.x.v, pts.QW.y.v, pts.QW.z.v, pts.QW.z.sigma] };
const med = (A) => { const s = A.slice().sort((a, b) => a - b); return s[s.length >> 1]; };
const view = M.unit([c0.C[0] - o.tx, 0, c0.C[2] - o.tz]);   // toward the camera: 'out' from the car in this frame
for (const [label, [x, y, z, sg]] of Object.entries(truth)) { const q = proj(c0, [x, y, z]), near = found.filter((f) => Math.hypot(f.u - q[0], f.v - q[1]) < 14);
  if (!near.length) { console.log(`  ${label}: no placed edge within 14 px of where phase 1 puts it`); continue; }
  const out = near.map((f) => (f.X[0] - x) * view[0] + (f.X[2] - z) * view[2]); console.log(`  ${label}: ${near.length} edge points near it; along the view they lie ${med(out).toFixed(1)} mm from phase 1's point (its own ± ${sg.toFixed(0)}); spread ${(Math.max(...out) - Math.min(...out)).toFixed(0)} mm`); }
fs.writeFileSync(path.join(path.dirname(masks), `edges-${name(K)}.json`), JSON.stringify(found.map((f) => [f.u, f.v, ...f.X.map((x) => +x.toFixed(1)), +f.score.toFixed(3)])));
// a picture: the placed points over the frame, coloured by how far out they lie
const lo = Math.min(...found.map((f) => f.X[0] * view[0] + f.X[2] * view[2])), hi = Math.max(...found.map((f) => f.X[0] * view[0] + f.X[2] * view[2]));
const draw = found.map((f) => { const s = ((f.X[0] * view[0] + f.X[2] * view[2]) - lo) / (hi - lo || 1), r = Math.round(255 * s), b = Math.round(255 * (1 - s)); return `fill rgb(${r},60,${b}) circle ${f.u},${f.v} ${f.u + 1.6},${f.v}`; }).join(' ');
fs.writeFileSync(path.join(path.dirname(masks), 'draw.mvg'), draw);
execFileSync('magick', [path.join(spin, `spin-${name(K)}.jpg`), '-colorspace', 'gray', '-brightness-contrast', '25x-45', '-colorspace', 'sRGB', '-draw', `@${path.join(path.dirname(masks), 'draw.mvg')}`, '-crop', '1500x520+200+330', '+repage', path.join(path.dirname(masks), `edges-${name(K)}.jpg`)]);
console.log(`  depth along the view runs from ${lo.toFixed(0)} to ${hi.toFixed(0)} mm out from the car's middle`);
