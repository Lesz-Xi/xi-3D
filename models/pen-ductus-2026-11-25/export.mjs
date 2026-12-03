// The model's own frames, for a page that shows the pen without running the model.
// node export.mjs <folder>     writes lit stills (with their own transparency), drawings as ink alone, the frames of the
// pen turning and coming apart, small frames for an index, and pen-data.js: every path, and what the page needs to
// place things on them (the pen's extent in a frame, where each part's leader meets it, the nib's tip).
// Needs cwebp and magick on the PATH.
import { createRequire } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs'; import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../package.json')); const puppeteer = require('puppeteer-core');
const out = path.resolve(process.argv[2] || path.join(here, 'frames')); fs.mkdirSync(out, { recursive: true });
const REL = process.argv[3] || 'assets/pen';
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: 1700, height: 1700, deviceScaleFactor: 1 });
page.on('pageerror', (e) => { console.log('pageerror: ' + e.message); process.exitCode = 1; });
await page.goto(pathToFileURL(path.join(here, 'export.html')).href); await page.waitForFunction('document.title === "ready"');
const ease = (t) => t * t * (3 - 2 * t), lerp = (a, b, k) => a + (b - a) * k;
async function snap(name, spec, lossless) {
  const r = await page.evaluate((s) => window.snap(s), spec), png = path.join(out, name + '.png'), webp = path.join(out, name + '.webp');
  fs.writeFileSync(png, Buffer.from(r.png.split(',')[1], 'base64'));
  execFileSync('cwebp', lossless ? ['-quiet', '-lossless', '-exact', '-z', '9', png, '-o', webp] : ['-quiet', '-q', '92', '-alpha_q', '100', '-m', '6', png, '-o', webp]);
  fs.unlinkSync(png); return r.info;
}
// a small frame for an index: trimmed to what is drawn, turned to lie along the frame if asked, its line made heavier to survive the size
const thumb = (from, to, o = {}) => execFileSync('magick', [path.join(out, from + '.webp'), '-trim', '+repage', ...(o.turn ? ['-rotate', '90'] : []), '-resize', '148x80', '-background', 'none', '-gravity', 'center', '-extent', '168x106',
  ...(o.ink ? ['-channel', 'A', '-evaluate', 'multiply', '2.6', '+channel'] : []), '-define', 'webp:lossless=true', path.join(out, to + '.webp')]);
const W = 1600, H = 1000, data = { frame: [W, H] };
// 1. the pen upright, capped: lit, and drawn (the same view, so one lies exactly over the other)
const up = { w: W, h: H, half: 82 };
const litInfo = await snap('lit', { ...up, mode: 'render' });
await snap('drawn', { ...up, mode: 'drawing' }, true);
data.upright = { top: +((82 - 67) / 164).toFixed(4), bottom: +((82 + 67) / 164).toFixed(4), halfWidth: +(6.6 * litInfo.pxPerMm / W).toFixed(4), pxPerMm: litInfo.pxPerMm };
// 2. turning from upright to lying across, three-quarter on; then coming apart
const TURN = 14, APART = 22; data.turn = []; data.apart = [];
for (let i = 0; i <= TURN; i++) { const k = ease(i / TURN), n = 't' + String(i).padStart(2, '0'); await snap(n, { ...up, mode: 'drawing', turn: k, yaw: 18 * k, pitch: 24 * k, half: lerp(82, 96, k) }, true); data.turn.push(n); }
let last = null;
for (let i = 1; i <= APART; i++) { const k = ease(i / APART), n = 'a' + String(i).padStart(2, '0'); last = await snap(n, { ...up, mode: 'drawing', turn: 1, yaw: 18, pitch: 24, apart: k, half: lerp(96, 110, k), names: i === APART }, true); data.apart.push(n); }
data.names = last.names; data.rows = last.rows;
await snap('apart-lit', { ...up, mode: 'render', turn: 1, yaw: 18, pitch: 24, apart: 1, half: 110, lamp: 7000 });
// 3. the pen posted, nib up, lit: the pen that writes. And the nib, close
const PW = 360, PH = 1560, posted = await snap('writing', { w: PW, h: PH, half: 86.7, target: [0, -18, 0], cap: 'posted', mode: 'render', lamp: 7000 });
data.writing = { size: [PW, PH], tip: [0.5, +((86.7 - 79) / 173.4).toFixed(4)], pxPerMm: posted.pxPerMm, length: 158 };
await snap('nib', { w: 1200, h: 1000, half: 17, yaw: -20, pitch: 22, target: [0, 48, 0], cap: 'off', mode: 'render', lamp: 9000 });
// 4. the desk: the whole of it in the frame, and from straight above
const desk = await snap('desk', { w: W, h: H, yaw: 32, pitch: 30, desk: true, fit: 0.08, mode: 'drawing', weight: 1.4 }, true); data.desk = { pen: desk.pen };
await snap('desk-plan', { w: W, h: H, yaw: 0, pitch: 89.9, desk: true, fit: 0.08, mode: 'drawing', weight: 1.4 }, true);
// 5. small frames, for an index
thumb('lit', 'i-lit', { turn: true }); thumb('t' + String(TURN).padStart(2, '0'), 'i-drawn', { ink: true }); thumb('a' + String(APART).padStart(2, '0'), 'i-apart', { ink: true }); thumb('desk', 'i-desk', { ink: true });
execFileSync('magick', [path.join(out, 'nib.webp'), '-resize', '168x', path.join(out, 'i-nib.webp')]);
await browser.close();
// every path as a literal, so a build that inlines files can find them
const P = (n) => "'" + REL + '/' + n + ".webp'";
const js = '// Written by the model (export.mjs): the pen\'s frames, and what the page needs to place things on them. Do not edit by hand.\n' +
  'window.DuctusPenData = {\n  frame: ' + JSON.stringify(data.frame) + ',\n  lit: ' + P('lit') + ', drawn: ' + P('drawn') + ', apartLit: ' + P('apart-lit') + ', writing: ' + P('writing') + ', nib: ' + P('nib') + ', desk: ' + P('desk') + ', deskPlan: ' + P('desk-plan') + ',\n' +
  '  turn: [' + data.turn.map(P).join(', ') + '],\n  apart: [' + data.apart.map(P).join(', ') + '],\n' +
  '  index: { lit: ' + P('i-lit') + ', drawn: ' + P('i-drawn') + ', apart: ' + P('i-apart') + ', nib: ' + P('i-nib') + ', desk: ' + P('i-desk') + ' },\n' +
  '  upright: ' + JSON.stringify(data.upright) + ',\n  writingAt: ' + JSON.stringify(data.writing) + ',\n  deskAt: ' + JSON.stringify(data.desk) + ',\n  rows: ' + JSON.stringify(data.rows) + ',\n  names: ' + JSON.stringify(data.names, null, 1).replace(/\n\s*/g, ' ') + ',\n};\n';
fs.writeFileSync(path.join(out, 'pen-data.js'), js);
const files = fs.readdirSync(out).filter((f) => f.endsWith('.webp')), bytes = files.reduce((a, f) => a + fs.statSync(path.join(out, f)).size, 0);
console.log(files.length + ' frames, ' + Math.round(bytes / 1024) + ' KB, in ' + out);
