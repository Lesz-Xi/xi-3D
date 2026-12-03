// A picture of a page of this model, in headless Chrome with Metal (real WebGL): node shoot.mjs <page.html> <out.png> [width] [height] [--full] [--clip=#id]
import { createRequire } from 'node:module'; import { pathToFileURL, fileURLToPath } from 'node:url'; import path from 'node:path'; import fs from 'node:fs';
const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(here, '../../package.json')); const puppeteer = require('puppeteer-core');
const pos = process.argv.slice(2).filter((a) => !a.startsWith('--')), flag = (k) => { const f = process.argv.find((a) => a.startsWith('--' + k)); if (!f) return null; const i = f.indexOf('='); return i < 0 ? true : f.slice(i + 1); };
const [pageName, out, w = '1440', h = '900'] = pos;
const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist', '--allow-file-access-from-files'] });
const page = await browser.newPage(); await page.setViewport({ width: +w, height: +h, deviceScaleFactor: +(flag('dpr') || 1) });
page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') console.log(m.type() + ': ' + m.text()); }); page.on('pageerror', (e) => console.log('pageerror: ' + e.message));
await page.goto(pathToFileURL(path.join(here, pageName)).href + (flag('hash') ? '#' + flag('hash') : ''));
await new Promise((r) => setTimeout(r, +(flag('wait') || 1500)));
const js = flag('js'); if (js) { await page.evaluate(js); await new Promise((r) => setTimeout(r, 500)); }
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const clip = flag('clip');
if (clip) { const el = await page.$(clip); await el.screenshot({ path: out }); } else await page.screenshot({ path: out, fullPage: !!flag('full') });
await browser.close();
