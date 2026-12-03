// The mark, close: screenshots at chosen lamp positions, and any shader or console error.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.setViewport({ width: 1500, height: 1000, deviceScaleFactor: 2 });
await page.goto('file://' + page_, { waitUntil: 'load' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const h = await page.$('#e-gl'); await h.scrollIntoView(); await wait(500);
const ok = await page.evaluate(() => !!window.__e);
for (const [name, x, y] of [['rest', -12, -15], ['left', -19, 2], ['below', 3, 19], ['right', 19, -3], ['over', -4, -4], ['far', -30, -30]]) {
  if (ok) await page.evaluate((x, y) => window.__e.at(x, y), x, y);
  await wait(80); await h.screenshot({ path: `${out}/e-${name}.png` });
}
console.log(JSON.stringify({ ok, errs }));
await browser.close();
