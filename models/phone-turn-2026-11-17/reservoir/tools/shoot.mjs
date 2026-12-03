// Renders the sketch in headless Chrome: screenshots, console errors, and measurements of the drawing.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const fs = require('node:fs');
const [page_, out] = process.argv.slice(2);
const exe = ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser', '/Applications/Chromium.app/Contents/MacOS/Chromium'].find(p => fs.existsSync(p));
const browser = await puppeteer.launch({ headless: true, executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
await page.goto('file://' + page_, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await new Promise(r => setTimeout(r, 400));
const shot = async (sel, name) => { const h = await page.$(sel); await h.screenshot({ path: `${out}/${name}.png` }); };
await shot('#sheet', 'sheet');
for (const [name, yaw, pitch] of [['turn-34', -142, 24], ['turn-front', 0, 0], ['turn-right', -90, 0], ['turn-back', 180, 0], ['turn-left', 90, 0], ['turn-mid', -40, 18], ['turn-backleft', 120, 14]]) {
  await page.evaluate((y, p) => window.__turn.go(y, p), yaw, pitch);
  await new Promise(r => setTimeout(r, 120));
  await shot('#turn', name);
}
// measure: the hull of each solid in each flat view, back in millimetres
const m = await page.evaluate(() => {
  const out = {}, s = 3.7;
  for (const [face, v] of Object.entries(window.__views)) {
    const walk = n => { const b = n.path.getBBox(); out[face + '.' + n.id] = [+(b.width / s).toFixed(3), +(b.height / s).toFixed(3)]; n.kids.forEach(walk); };
    walk(v.root);
  }
  return out;
});
console.log(JSON.stringify({ font: await page.evaluate(() => document.fonts.check('11px "Paper Mono"')), errs, m }, null, 1));
await browser.close();
