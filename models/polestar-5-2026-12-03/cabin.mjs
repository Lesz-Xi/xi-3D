// The cabin, as the top picture sees it through the glass roof (5 December, the ledger's #1: theirs shows seats and a
// console through tinted glass, ours an empty shell). The parts' outlines are read by eye on the top picture (gallery
// 06, a crop of x 1,230–2,930, y 600–1,600 shown at 0.6), ±10 px there, about ±30 mm on the car. Each corner is taken
// back into the car through 06's solved camera at the part's top height, so the plan is true to that camera. Heights are
// EST (a low saloon's: cushions' tops 500–520, backrests' tops 1,000–1,050, the console's 620, the floor 250): the top
// picture can't see them, and through tinted glass they only need to read. Writes cabin.json.   node cabin.mjs
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const here = path.dirname(new URL(import.meta.url).pathname);
(0, eval)(fs.readFileSync(path.join(here, '../../kit/measure.js'), 'utf8')); const M = globalThis.XI3D_MEASURE;
const { galleryCamera } = await import(pathToFileURL(path.join(here, 'views.mjs')).href);
const meas = JSON.parse(fs.readFileSync(path.join(here, 'measured.json'), 'utf8')), c0 = galleryCamera(meas, '06'), cam = { ...c0, R0: c0.R, w: [0, 0, 0] };
const px = (x, y) => [1230 + x / 0.6, 600 + y / 0.6];   // the crop's display pixels → the picture's
function back(u, v, h) {   // the point at height h that the camera sees at pixel (u, v): Newton on (X, Z)
  let X = 0, Z = 0; for (let it = 0; it < 30; it++) { const p = M.project(cam, [X, h, Z]), e = 1, px1 = M.project(cam, [X + e, h, Z]), pz1 = M.project(cam, [X, h, Z + e]);
    const a = px1[0] - p[0], b = pz1[0] - p[0], c = px1[1] - p[1], d = pz1[1] - p[1], ru = u - p[0], rv = v - p[1], det = a * d - b * c;
    X += (d * ru - b * rv) / det; Z += (-c * ru + a * rv) / det; } return [X, Z]; }
// [name, the crop's x0, x1, y0, y1 (display px), the part's bottom and top (mm, EST), its corner radius]
const READ = [
  ['seat front right · cushion', 375, 490, 125, 240, 280, 500, 60], ['seat front right · back', 490, 545, 125, 240, 420, 1050, 50],
  ['seat front left · cushion', 375, 490, 330, 445, 280, 500, 60], ['seat front left · back', 490, 545, 330, 445, 420, 1050, 50],
  ['seat rear right · cushion', 575, 725, 135, 240, 280, 520, 60], ['seat rear right · back', 735, 835, 135, 240, 440, 1000, 50],
  ['seat rear left · cushion', 575, 725, 330, 440, 280, 520, 60], ['seat rear left · back', 735, 835, 330, 440, 440, 1000, 50],
  ['console', 380, 640, 250, 322, 250, 620, 40],
];
const parts = READ.map(([name, x0, x1, y0, y1, bot, top, r]) => {
  const P = [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(([x, y]) => back(...px(x, y), top));
  const xs = P.map((p) => p[0]), zs = P.map((p) => p[1]);
  return { name, x: [Math.min(...xs), Math.max(...xs)].map((v) => +v.toFixed(0)), z: [Math.min(...zs), Math.max(...zs)].map((v) => +v.toFixed(0)), y: [bot, top], r };
});
// the floor under them and the dashboard under the windscreen: EST, the floor across the cabin from the windscreen's
// base (figures › WS_BASE_X, −1,145) to behind the rear seats, the dashboard from 80 mm behind that base to 120 mm ahead
// of the front cushions
const WS = -1145, fx = Math.min(...parts.map((p) => p.x[0])), rx = Math.max(...parts.map((p) => p.x[1]));
parts.push({ name: 'floor', x: [WS, rx + 60], z: [-760, 760], y: [230, 260], r: 10 });
parts.push({ name: 'dashboard', x: [WS + 80, fx - 120], z: [-760, 760], y: [560, 820], r: 60 });
const J = { about: 'cabin.mjs: the cabin\'s parts as boxes, mm, the car\'s frame (x along, y up, z across): plans from the top picture through its camera, heights EST', when: new Date().toISOString().slice(0, 10), parts };
fs.writeFileSync(path.join(here, 'cabin.json'), JSON.stringify(J, null, 1));
for (const p of parts) console.log(p.name.padEnd(28), 'x', p.x.join('…'), 'z', p.z.join('…'), 'y', p.y.join('…'));
