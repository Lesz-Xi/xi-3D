// Close crops of the mark on the phone, lines off: does the edge light read at the phone's own size?
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage(); const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 3 });
await page.goto('file://' + page_, { waitUntil: 'load' });
const wait = ms => new Promise(r => setTimeout(r, ms));
const h = await page.$('.stack:has(#d-svg)'); await h.scrollIntoView(); await wait(500);
await page.evaluate(() => { window.__d.go(180, 0); window.__d.drawNow(); }); await wait(150);
const b = await h.boundingBox(), pick = async n => { await page.click(`#d-cards .swatch[aria-label="${n}"]`); await wait(150); };
const cx = b.x + b.width / 2, cy = b.y + b.height / 2 + 71;     // the mark's place on the back, about
const crop = async name => { await page.mouse.move(cx - 48, cy + 30); await wait(160); await h.screenshot({ path: `${out}/${name}.png` }); };
for (const paint of ['Haze matte', 'Ink', 'Chalk']) { await pick(paint); for (const light of ['Hairline', 'With bloom', 'With a faint spectrum']) { await pick(light); await crop(`z-${paint.split(' ')[0].toLowerCase()}-${light.split(' ').pop().toLowerCase()}`); } }
await pick('Slate matte'); await pick('Hairline'); await page.mouse.move(cx - 48, cy + 30); await wait(160); await h.screenshot({ path: `${out}/z-slate-full.png` });
console.log(JSON.stringify({ errs, box: [b.width, b.height] }));
await browser.close();
