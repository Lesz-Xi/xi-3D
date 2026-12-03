// A feasibility probe: Apple Object Capture's mesh of the 360°, laid into the car's frame by its own camera places
// against phase 1's solved orbit, then measured against the published figures and phase 1's points and lines.
// node oc.mjs <object capture dir> <out dir>
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const HOME = process.env.HOME, MODEL = path.join(HOME, 'Developer/xi-3D/models/polestar-5-2026-12-03');
const [dir, out] = process.argv.slice(2), say = (s) => console.log(s);
const meas = JSON.parse(fs.readFileSync(path.join(MODEL, 'measured.json'), 'utf8')), o = meas.orbit, STEP = 1.8 * Math.PI / 180;
const files = Object.fromEntries(fs.readFileSync(path.join(dir, 'pose-files.txt'), 'utf8').trim().split('\n').map((l) => l.split(' ')));
const P = [], Q = [];
for (const l of fs.readFileSync(path.join(dir, 'poses.txt'), 'utf8').trim().split('\n').slice(1)) { const a = l.split(' '), f = files[a[0]]; if (!f) continue;
  const k = +f.slice(5, 8), phi = o.phi0 + STEP * k; P.push([+a[1], +a[2], +a[3]]); Q.push([o.ox + o.radius * Math.sin(phi), o.height, o.oz + o.radius * Math.cos(phi)]); }
// the similarity that lays P on Q: scale, rotation (polar factor of the cross-covariance), translation
const mean = (A) => A.reduce((s, p) => [s[0] + p[0] / A.length, s[1] + p[1] / A.length, s[2] + p[2] / A.length], [0, 0, 0]);
const mp = mean(P), mq = mean(Q), H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let vp = 0;
P.forEach((p, i) => { const a = p.map((x, j) => x - mp[j]), b = Q[i].map((x, j) => x - mq[j]); vp += a[0] * a[0] + a[1] * a[1] + a[2] * a[2]; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) H[r][c] += b[r] * a[c]; });
const det = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
const inv = (M) => { const d = det(M), c = (a, b, e, f) => (M[a][b] * M[e][f] - M[a][f] * M[e][b]) / d; return [[c(1, 1, 2, 2), -c(0, 1, 2, 2), c(0, 1, 1, 2)], [-c(1, 0, 2, 2), c(0, 0, 2, 2), -c(0, 0, 1, 2)], [c(1, 0, 2, 1), -c(0, 0, 2, 1), c(0, 0, 1, 1)]]; };
// the cameras lie in one plane, so H has rank 2: give it the missing direction (the two planes' normals) before the polar iteration
const nrm = (A, m) => { let best = null, bl = 0; for (let i = 0; i < A.length; i += 7) for (let j = i + 20; j < A.length; j += 31) { const a = A[i].map((x, t) => x - m[t]), b = A[j].map((x, t) => x - m[t]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n); if (l > bl) { bl = l; best = n.map((x) => x / l); } } return best; };
let np = nrm(P, mp), nq = nrm(Q, mq); if (nq[1] < 0) nq = nq.map((x) => -x);
function solve(sign) { const n = np.map((x) => x * sign), G = H.map((r, i) => r.map((x, j) => x + vp * nq[i] * n[j])); let R = G.map((r) => r.slice());
  for (let it = 0; it < 80; it++) { const Ri = inv(R), T = [[Ri[0][0], Ri[1][0], Ri[2][0]], [Ri[0][1], Ri[1][1], Ri[2][1]], [Ri[0][2], Ri[1][2], Ri[2][2]]]; R = R.map((r, i) => r.map((x, j) => (x + T[i][j]) / 2)); }
  let tr = 0; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tr += R[r][c] * H[r][c]; const s = tr / vp;
  const t = mq.map((x, i) => x - s * (R[i][0] * mp[0] + R[i][1] * mp[1] + R[i][2] * mp[2])); const to = (p) => [0, 1, 2].map((i) => s * (R[i][0] * p[0] + R[i][1] * p[1] + R[i][2] * p[2]) + t[i]);
  const e = P.map((p, i) => Math.hypot(...to(p).map((x, j) => x - Q[i][j]))); return { R, s, to, rms: Math.sqrt(e.reduce((a, x) => a + x * x, 0) / e.length), worst: Math.max(...e), d: det(R) }; }
const fit = [solve(1), solve(-1)].filter((f) => f.d > 0).sort((a, b) => a.rms - b.rms)[0];
say(`Object Capture placed ${P.length} of 200 frames. Its camera places laid on phase 1's orbit: 1 unit = ${fit.s.toFixed(1)} mm; they agree to ${fit.rms.toFixed(1)} mm RMS (worst ${fit.worst.toFixed(1)}) on a circle ${(o.radius / 1000).toFixed(2)} m round.`);
// the mesh, in the car's frame
const obj = fs.readdirSync(dir).find((f) => f.endsWith('.obj')), V = [], F = [];
for (const l of fs.readFileSync(path.join(dir, obj), 'utf8').split('\n')) { if (l.startsWith('v ')) { const a = l.split(/\s+/); V.push(fit.to([+a[1], +a[2], +a[3]])); } else if (l.startsWith('f ')) { const a = l.trim().split(/\s+/).slice(1).map((x) => parseInt(x) - 1); for (let i = 1; i + 1 < a.length; i++) F.push([a[0], a[i], a[i + 1]]); } }
const ext = (A, j) => [Math.min(...A.map((p) => p[j])), Math.max(...A.map((p) => p[j]))];
say(`Mesh: ${V.length} points, ${F.length} triangles. All of it: X ${ext(V, 0).map((x) => x.toFixed(0))}, Y ${ext(V, 1).map((x) => x.toFixed(0))}, Z ${ext(V, 2).map((x) => x.toFixed(0))}.`);
// ground: the mesh's lowest wide band; the car: what stands 40 mm above it
const ys = V.map((p) => p[1]).sort((a, b) => a - b), ground = ys[Math.floor(ys.length * 0.02)];
// rasterise the triangles into three depth maps (2.5 → 6 mm a pixel) for extents, lines and reliefs
const PX = 6, X0 = -2900, X1 = 2900, Y0 = -100, Y1 = 1600, Z0 = -1300, Z1 = 1300, nx = (X1 - X0) / PX | 0, ny = (Y1 - Y0) / PX | 0, nz = (Z1 - Z0) / PX | 0;
function raster(n1, n2, ax, bx, dx, sign) { const D = new Float32Array(n1 * n2).fill(-Infinity);
  for (const f of F) { const [A, B, C] = f.map((i) => [ax(V[i]), bx(V[i]), sign * dx(V[i])]);
    const a0 = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))), a1 = Math.min(n1 - 1, Math.ceil(Math.max(A[0], B[0], C[0]))), b0 = Math.max(0, Math.floor(Math.min(A[1], B[1], C[1]))), b1 = Math.min(n2 - 1, Math.ceil(Math.max(A[1], B[1], C[1])));
    const den = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]); if (Math.abs(den) < 1e-9) continue;
    for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const w0 = ((B[1] - C[1]) * (a - C[0]) + (C[0] - B[0]) * (b - C[1])) / den, w1 = ((C[1] - A[1]) * (a - C[0]) + (A[0] - C[0]) * (b - C[1])) / den, w2 = 1 - w0 - w1;
      if (w0 < -1e-3 || w1 < -1e-3 || w2 < -1e-3) continue; const d = w0 * A[2] + w1 * B[2] + w2 * C[2]; if (d > D[b * n1 + a]) D[b * n1 + a] = d; } }
  return D; }
const top = raster(nx, nz, (p) => (p[0] - X0) / PX, (p) => (p[2] - Z0) / PX, (p) => p[1], 1);           // height seen from above
const side = raster(nx, ny, (p) => (p[0] - X0) / PX, (p) => (Y1 - p[1]) / PX, (p) => p[2], 1);          // from the car's left
const front = raster(nz, ny, (p) => (p[2] - Z0) / PX, (p) => (Y1 - p[1]) / PX, (p) => p[0], -1);        // from ahead of the nose
const car = (y) => y > ground + 60;
let xa = Infinity, xb = -Infinity, yb = -Infinity, za = Infinity, zb = -Infinity;
for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) { const y = top[b * nx + a]; if (!car(y)) continue; const x = X0 + a * PX, z = Z0 + b * PX; if (Math.abs(z) > 1150 || Math.abs(x) > 2750) continue; xa = Math.min(xa, x); xb = Math.max(xb, x); yb = Math.max(yb, y); za = Math.min(za, z); zb = Math.max(zb, z); }
say(`Ground at Y ${ground.toFixed(0)}. The car on it: length ${(xb - xa).toFixed(0)} (X ${xa.toFixed(0)} to ${xb.toFixed(0)}; published 5,087) · height ${(yb - ground).toFixed(0)} above the ground, top at Y ${yb.toFixed(0)} (published 1,419) · width ${(zb - za).toFixed(0)} (Z ${za.toFixed(0)} to ${zb.toFixed(0)}; published 2,063 across the mirrors).`);
// against phase 1: profile on the centre plane, half-width at the shoulder (Y 680), and the points measured in space
const L = JSON.parse(fs.readFileSync(path.join(MODEL, 'lines.json'), 'utf8')), Cv = JSON.parse(fs.readFileSync(path.join(MODEL, 'curves.json'), 'utf8'));
const interp = (T) => { const S = T.slice().sort((a, b) => a[0] - b[0]); return (x) => { if (x <= S[0][0]) return S[0][1]; for (let i = 1; i < S.length; i++) if (x <= S[i][0]) { const [a, b] = [S[i - 1], S[i]]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); } return S[S.length - 1][1]; }; };
const prof = interp(L.profile), plan = interp(L.plan), dP = [], dW = [], rows = [], kz0 = Math.round((0 - Z0) / PX);
const widthAt = (a) => { let w = NaN; for (let b = 0; b < nz; b++) if (top[b * nx + a] >= 680) { const z = Math.abs(Z0 + b * PX); if (isNaN(w) || z > w) w = z; } return w; };
for (let X = -2300; X <= 2400; X += 50) { const a = Math.round((X - X0) / PX), y = Math.max(top[kz0 * nx + a], top[(kz0 + 1) * nx + a], top[(kz0 - 1) * nx + a]), w = widthAt(a);
  if (isFinite(y) && car(y)) dP.push(y - prof(X)); if (!isNaN(w) && !(X > -750 && X < -250)) dW.push(w - plan(X));
  if (X % 400 === 100 || X % 400 === -300) rows.push(`${String(X).padStart(6)}  top ${y.toFixed(0).padStart(5)} vs ${prof(X).toFixed(0).padStart(5)} (${(y - prof(X)).toFixed(0).padStart(4)})   half-width at the shoulder ${w.toFixed(0).padStart(5)} vs ${plan(X).toFixed(0).padStart(5)} (${(w - plan(X)).toFixed(0).padStart(4)})`); }
const rms = (A) => Math.sqrt(A.reduce((s, x) => s + x * x, 0) / A.length), avg = (A) => A.reduce((s, x) => s + x, 0) / A.length;
say('     X   the mesh against phase 1\'s measured lines (mm)'); say(rows.join('\n'));
say(`Profile: mesh − measured, mean ${avg(dP).toFixed(1)}, RMS ${rms(dP).toFixed(1)} mm over ${dP.length} stations. Plan at the shoulder (mirrors left out): mean ${avg(dW).toFixed(1)}, RMS ${rms(dW).toFixed(1)} mm over ${dW.length}.`);
// distance from a point to the mesh (exact, to its triangles)
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function toTri(p, a, b, c) { const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return Math.hypot(...ap);
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return Math.hypot(...bp); const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return Math.hypot(...sub(ap, ab.map((x) => x * v))); }
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return Math.hypot(...cp); const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return Math.hypot(...sub(ap, ac.map((x) => x * w))); }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return Math.hypot(...sub(bp, sub(c, b).map((x) => x * w))); }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return Math.hypot(...sub(ap, ab.map((x, i) => x * v + ac[i] * w))); }
const dist = (p) => { let d = Infinity; for (const f of F) { const a = V[f[0]]; if (Math.abs(a[0] - p[0]) > d + 400) continue; d = Math.min(d, toTri(p, a, V[f[1]], V[f[2]])); } return d; };
const pts = meas.points, named = { 'front door handle, front end': ['DHF', 1], 'rear door handle, rear end': ['DHR', 1], 'side glass rear tip': ['QW', 1] };
for (const [label, [k]] of Object.entries(named)) { const q = pts[k]; if (!q) continue; const p = [q.x.v, q.y.v, q.z.v]; say(`  ${label} (${p.map((x) => x.toFixed(0))}; ± ${[q.x.sigma, q.y.sigma, q.z.sigma].map((x) => x.toFixed(0))}): ${dist(p).toFixed(1)} mm from the mesh`); }
const bd = Cv.belt.filter((_, i) => i % 3 === 0).map((b) => dist([b.X, b.Y, b.Z])); say(`  the side glass's lower edge (${bd.length} of phase 1's points): ${avg(bd).toFixed(1)} mm from the mesh on average, worst ${Math.max(...bd).toFixed(1)}`);
// reliefs, lit from the upper left
function relief(D, n1, n2, file, crop) { const px = Buffer.alloc(n1 * n2); const g = (a, b) => { const d = D[Math.max(0, Math.min(n2 - 1, b)) * n1 + Math.max(0, Math.min(n1 - 1, a))]; return isFinite(d) ? d : null; };
  for (let a = 0; a < n1; a++) for (let b = 0; b < n2; b++) { const d = g(a, b); if (d === null) { px[b * n1 + a] = 238; continue; } const dx = ((g(a + 1, b) ?? d) - (g(a - 1, b) ?? d)) / (2 * PX), dy = ((g(a, b + 1) ?? d) - (g(a, b - 1) ?? d)) / (2 * PX), l = Math.hypot(dx, dy, 1), s = (dx * 0.35 + dy * 0.55 + 0.76) / l; px[b * n1 + a] = Math.max(15, Math.min(240, 30 + 215 * Math.max(0, s))); }
  fs.writeFileSync(file + '.gray', px); execFileSync('magick', ['-size', `${n1}x${n2}`, '-depth', '8', `gray:${file}.gray`, ...(crop ? ['-crop', crop, '+repage'] : []), file]); fs.unlinkSync(file + '.gray'); }
relief(front, nz, ny, path.join(out, 'oc-front.png')); relief(side, nx, ny, path.join(out, 'oc-side.png')); relief(top, nx, nz, path.join(out, 'oc-top.png'));
fs.writeFileSync(path.join(out, 'oc.json'), JSON.stringify({ unit_mm: fit.s, cameras_rms_mm: fit.rms, ground, extents: { x: [xa, xb], top: yb, z: [za, zb] }, profile_rms: rms(dP), plan_rms: rms(dW) }));
