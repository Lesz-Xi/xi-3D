// Phase 1 · the cameras and the points: every reading in readings.json (the gallery's six pictures and eight frames of
// the 360°), the cameras and the car's points solved together (kit/measure.js), the scale fixed by published figures.
// The 360° is one camera going round the car: it stands on a circle about a vertical axis, at one height, always
// looking at one point, turned 1.8° a frame; so nine numbers place all 200 of its frames.
// Writes measured.json; prints the report (and keeps it in solve-report.txt).        node solve.mjs [--gallery-only]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
(0, eval)(fs.readFileSync(path.join(here, '../../kit/measure.js'), 'utf8'));
const M = globalThis.XI3D_MEASURE;
const R = JSON.parse(fs.readFileSync(path.join(here, 'readings.json'), 'utf8'));
const SPIN = !process.argv.includes('--gallery-only'), GALLERY = !process.argv.includes('--spin-only');
// HL and TL are left out by default: the lamp blade's highest point and the red's outer top corner are not one point of
// the car seen from every side (the blade's top moves with the view; the red wraps round the body's corner), and with
// them the readings disagree by four times their uncertainty, without them by less than one. Kept in readings.json.
const DROP = (process.argv.find((a) => a.startsWith('--drop=')) || '--drop=HL,TL').slice(7).split(',').filter(Boolean);
// Where the 360°'s camera looks. 'centre' (2026-12-03): at a point on its circle's own axis, as a rig that turns about
// what it looks at does. Left free, 35 readings in eight frames put the circle 85 mm forward of that point, and the
// envelope carved through such cameras disagreed with its own outlines by 2% of its size in the front views
// (research/precision-2026-12-03/PLAN.md › A1b); Object Capture's own solve of all 200 frames has them look at the
// circle's middle. 'free' gives the first solve back.
const AIM = (process.argv.find((a) => a.startsWith('--aim=')) || '--aim=centre').slice(6), OUT = (process.argv.find((a) => a.startsWith('--out=')) || '').slice(6);
if (!['centre', 'free'].includes(AIM)) throw new Error('--aim=centre or --aim=free');

// ---- what is fixed (SPECS, and three EST) ----
const WB = 3054, MIRRORS = 2063;                                   // SPECS: wheelbase, width across the mirrors
const LOADED = 6;                                                   // EST: a tyre's centre stands this much lower under the car's weight
const WCY = { F: (21 * 25.4 + 2 * 255 * 0.40) / 2 - LOADED, R: (21 * 25.4 + 2 * 295 * 0.35) / 2 - LOADED };
const G = { w: 3840, h: 2160 }, Sz = R.spin.size, STEP = R.spin.step_deg * Math.PI / 180;   // EST: principal points at the middle
const SIGMA = { gallery: 2, loose: 8, spin: 1.5 };                  // how well a reading is taken, in its picture's pixels

// ---- the unknowns, in one vector ----
const VIEWS = GALLERY ? Object.keys(R.readings) : [], FRAMES = SPIN ? Object.keys(R.spin.readings) : [];
const START = {   // where each gallery camera was first stood, and what it looked at (the car's frame, mm)
  '01': [[72, 1140, 12640], [72, 760, 0]], '02': [[-9500, 1400, -7500], [-300, 650, 0]], '03': [[-13500, 1150, 0], [0, 700, 0]],
  '04': [[9500, 1400, 7500], [300, 650, 0]], '05': [[13500, 1150, 0], [0, 700, 0]], '06': [[0, 15000, 0], [0, 0, 0]],
};
const ORBIT = AIM === 'centre' ? ['f', 'radius', 'height', 'ox', 'oz', 'phi0', 'ty'] : ['f', 'radius', 'height', 'ox', 'oz', 'phi0', 'tx', 'ty', 'tz'];
const ORBIT0 = AIM === 'centre' ? [2400, 11000, 1200, 0, 0, 0, 600] : [2400, 11000, 1200, 0, 0, 0, 0, 600, 0];
const POINTS = {   // each point's unknowns and its first guess (from the first sketch's model)
  WC_F: { keys: ['z'], start: [950] }, WC_R: { keys: ['z'], start: [945] },
  MT: { keys: ['x', 'y'], start: [-560, 1062] }, HL: { keys: ['x', 'y', 'z'], start: [-2100, 760, 800] },
  TL: { keys: ['x', 'y', 'z'], start: [2400, 980, 830] }, QW: { keys: ['x', 'y', 'z'], start: [1760, 1120, 700] },
  DHF: { keys: ['x', 'y', 'z'], start: [-100, 830, 900] }, DHR: { keys: ['x', 'y', 'z'], start: [1170, 870, 880] },
  BF: { keys: ['x', 'y'], start: [-2300, 600] }, BR: { keys: ['x', 'y'], start: [2500, 1040] },
};
const layout = []; let at = 0;
if (VIEWS.length) layout.push({ kind: 'f', at: at++ });   // the gallery's lens: an unknown only when gallery readings are solved (else the solve is singular and gives no uncertainties)
for (const v of VIEWS) { layout.push({ kind: 'cam', view: v, at }); at += 6; }
if (SPIN) { layout.push({ kind: 'orbit', at }); at += ORBIT.length; }
for (const k of Object.keys(POINTS)) if (DROP.includes(k)) delete POINTS[k];
if (!GALLERY) { delete POINTS.BF; }
for (const [k, p] of Object.entries(POINTS)) { layout.push({ kind: 'pt', key: k, at }); at += p.keys.length; }
const p0 = VIEWS.length ? [6600] : [], steps = VIEWS.length ? [1] : [];
for (const v of VIEWS) { p0.push(...START[v][0], 0, 0, 0); steps.push(1, 1, 1, 1e-6, 1e-6, 1e-6); }
if (SPIN) { p0.push(...ORBIT0); steps.push(...(AIM === 'centre' ? [0.5, 1, 1, 1, 1, 1e-6, 1] : [0.5, 1, 1, 1, 1, 1e-6, 1, 1, 1])); }
for (const p of Object.values(POINTS)) { p0.push(...p.start); steps.push(...p.keys.map(() => 0.5)); }
const R0 = Object.fromEntries(VIEWS.map((v) => [v, M.lookAt(START[v][0], START[v][1])]));

/** The 360°'s camera at frame k: on its circle, looking at its point. */
function spinCamera(o, k) {
  const phi = o.phi0 + STEP * k, C = [o.ox + o.radius * Math.sin(phi), o.height, o.oz + o.radius * Math.cos(phi)];
  return { f: o.f, cx: Sz[0] / 2, cy: Sz[1] / 2, C, R0: M.lookAt(C, [o.tx, o.ty, o.tz]), w: [0, 0, 0] };
}
function unpack(p) {
  const cams = {}, pts = {}; let orbit = null;
  for (const l of layout) {
    if (l.kind === 'cam') cams[l.view] = { f: p[0], cx: G.w / 2, cy: G.h / 2, C: p.slice(l.at, l.at + 3), R0: R0[l.view], w: p.slice(l.at + 3, l.at + 6) };
    if (l.kind === 'orbit') { orbit = Object.fromEntries(ORBIT.map((k, i) => [k, p[l.at + i]])); if (AIM === 'centre') Object.assign(orbit, { tx: orbit.ox, tz: orbit.oz }); }
    if (l.kind === 'pt') { const keys = POINTS[l.key].keys; pts[l.key] = Object.fromEntries(keys.map((k, i) => [k, p[l.at + i]])); }
  }
  if (orbit) for (const fr of FRAMES) cams['s' + fr] = spinCamera(orbit, +fr);
  return { cams, pts, orbit };
}
/** A named point in the car's frame: _L on the left (+Z), _R on the right; wheels and mirrors by their fixed figures. */
function where(name, pts) {
  const [base, side] = name.split('_'), s = side === 'R' ? -1 : 1;
  if (name.startsWith('WC_')) { const axle = name[3]; return [axle === 'F' ? -WB / 2 : WB / 2, WCY[axle], (name[4] === 'R' ? -1 : 1) * pts['WC_' + axle].z]; }
  if (base === 'MT') return [pts.MT.x, pts.MT.y, s * MIRRORS / 2];
  if (base === 'BF' || base === 'BR') return [pts[base].x, pts[base].y, 0];
  const q = pts[base]; return [q.x, q.y, s * q.z];
}
const obs = [];
for (const v of VIEWS) for (const [name, r] of Object.entries(R.readings[v])) if (!DROP.includes(name.split('_')[0])) obs.push({ v, name, uv: [r[0], r[1]], sigma: r[2] === '*' ? SIGMA.loose : SIGMA.gallery });
for (const fr of FRAMES) for (const [name, r] of Object.entries(R.spin.readings[fr])) if (!DROP.includes(name.split('_')[0])) obs.push({ v: 's' + fr, name, uv: [r[0], r[1]], sigma: SIGMA.spin });
// each residual in units of its reading's own uncertainty, so the gallery's and the 360°'s weigh as well as they are read
const residuals = (p) => { const { cams, pts } = unpack(p); return obs.flatMap((o) => { const q = M.project(cams[o.v], where(o.name, pts)); return [(q[0] - o.uv[0]) / o.sigma, (q[1] - o.uv[1]) / o.sigma]; }); };

const t0 = Date.now(), fit = M.leastSquares(p0, residuals, steps, { iters: 500 });
const { cams, pts, orbit } = unpack(fit.p);
// ---- the report ----
const lines = [], say = (s) => { lines.push(s); console.log(s); };
say(`Solved ${obs.length} readings (${obs.filter((o) => o.v[0] !== 's').length} in the gallery's six pictures, ${obs.filter((o) => o.v[0] === 's').length} in ${FRAMES.length} frames of the 360°): ${fit.p.length} unknowns, ${Date.now() - t0} ms.`);
say(`The readings agree to ${fit.rms.toFixed(2)} of their own uncertainty (RMS; 1 means as well as they were read).`);
if (VIEWS.length) say(`Gallery lens: f = ${fit.p[0].toFixed(0)} px.`);
for (const v of [...VIEWS, ...FRAMES.map((f) => 's' + f)]) {
  const c = cams[v], mine = obs.filter((o) => o.v === v);
  const e = mine.map((o) => { const q = M.project(c, where(o.name, pts)); return Math.hypot(q[0] - o.uv[0], q[1] - o.uv[1]); });
  const label = v[0] === 's' ? `360° frame ${v.slice(1)}` : `${v} ${R.pictures[v].view}`;
  say(`  ${label}: camera at (${c.C.map((x) => (x / 1000).toFixed(2)).join(', ')}) m, ${M.mmPerPx(c, [0, 700, 0]).toFixed(2)} mm a px at the car; readings off by ${e.map((x) => x.toFixed(1)).join(', ')} px`);
}
if (orbit) say(`360°: a circle ${(orbit.radius / 1000).toFixed(2)} m round (${(orbit.ox).toFixed(0)}, ${(orbit.oz).toFixed(0)}), ${(orbit.height / 1000).toFixed(2)} m up, looking at (${[orbit.tx, orbit.ty, orbit.tz].map((x) => x.toFixed(0)).join(', ')}); frame 0 at ${(orbit.phi0 * 180 / Math.PI).toFixed(2)}°; lens f = ${orbit.f.toFixed(0)} px.`);
say('Points (mm, the car\'s frame: X along it, front −X; Y up; Z to its left), each ± one standard deviation:');
for (const l of layout.filter((x) => x.kind === 'pt')) {
  const keys = POINTS[l.key].keys;
  say(`  ${l.key.padEnd(5)} ${keys.map((k, i) => `${k} ${fit.p[l.at + i].toFixed(0)} ± ${fit.sigma ? (fit.sigma[l.at + i] * fit.s / fit.s).toFixed(0) : '?'}`).join('   ')}`);
}
fs.writeFileSync(OUT || path.join(here, 'measured.json'), JSON.stringify({
  about: 'Solved by solve.mjs from readings.json (2026-12-03). Cameras in the car\'s frame, mm; f in px; principal point at the picture\'s middle. The 360°\'s camera at frame k: spinCamera(orbit, k) in solve.mjs.',
  rms: fit.rms, f: VIEWS.length ? fit.p[0] : null, aim: AIM, orbit,
  cameras: Object.fromEntries(Object.entries(cams).map(([v, c]) => [v, { ...c, R: M.rotationOf(c) }])),
  points: Object.fromEntries(layout.filter((x) => x.kind === 'pt').map((l) => [l.key, Object.fromEntries(POINTS[l.key].keys.map((k, i) => [k, { v: fit.p[l.at + i], sigma: fit.sigma ? fit.sigma[l.at + i] : null }]))])),
  fixed: { WB, MIRRORS, WCY, SIGMA },
}, null, 2));
fs.writeFileSync(OUT ? OUT.replace(/\.json$/, '') + '-report.txt' : path.join(here, 'solve-report.txt'), lines.join('\n') + '\n');
