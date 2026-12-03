// The figures' own check (kit/core.js › figures): node kit/figures.test.mjs
// core.js asks for three.js when it loads; figures() never uses it, so a stand-in will do here.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
globalThis.window = { THREE: {} }; (0, eval)(fs.readFileSync(path.join(here, 'core.js'), 'utf8'));
const { figures, SOURCES } = globalThis.window.XI3D; let pass = 0, fail = 0;
const ok = (name, cond, got) => { cond ? pass++ : fail++; console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}${got === undefined ? '' : ' (' + got + ')'}`); };
const refuses = (table) => { try { figures(table); return null; } catch (e) { return e.message; } };
const F = figures({ L: [5087, 'SPECS', 'length'], WB: [3110, 'SPECS'], HOOD: [912, 'RECON', 'the hood line at the A-pillar, 360° frames 40–60', 4] });
ok('a table of figures reads as its values', F.L === 5087 && F.HOOD === 912);
ok('each keeps its source and note', F.list[2].source === 'RECON' && F.list[2].note.startsWith('the hood'));
ok('a RECON figure keeps its accuracy', F.list[2].accuracy === 4, F.list[2].accuracy);
ok('RECON is a known source, with its meaning', !!SOURCES.RECON, SOURCES.RECON);
{ const m = refuses({ X: [10, 'RECON', 'no accuracy'] }); ok('a RECON figure without its accuracy is refused', !!m && /must say how accurate/.test(m), m); }
{ const m = refuses({ X: [10, 'RECON', 'no accuracy', 0] }); ok('an accuracy of 0 is refused', !!m, m); }
{ const m = refuses({ X: [10, 'SCALED', 'by eye', 'a few tenths'] }); ok('an accuracy that is not a number is refused', !!m, m); }
ok('any other source may give its accuracy, or not', refuses({ X: [3.7, 'SCALED', 'the lid', 0.2], Y: [1, 'EST'] }) === null);
{ const m = refuses({ X: [10, 'GUESS'] }); ok('an unknown source is still refused', !!m && /unknown source/.test(m), m); }
console.log(`\n${pass} of ${pass + fail}${fail ? ' — FAILED' : ''}`); process.exit(fail ? 1 : 0);
