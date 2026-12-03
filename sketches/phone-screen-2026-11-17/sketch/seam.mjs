// Look closely at the seam between the safe strip and the page while the page is scrolled: is anything showing through?
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi-3D/');
const puppeteer = require('puppeteer-core');
const [page_, out, tag] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const res = {};
for (const [w, h] of [[1440, 1000], [1288, 836], [1513, 911]]) {          // three window sizes, so the seam falls on different fractions of a pixel
  const page = await browser.newPage(); await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: 'dark' }]);
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 2 }); await page.goto('file://' + page_, { waitUntil: 'load' }); await wait(2400);
  const g = await page.evaluate(() => { const p = window.__s.phones[1], m = new DOMMatrix(getComputedStyle(p.screen).transform), r = p.stageEl.getBoundingClientRect(); return { a: m.a, e: m.e + r.left, f: m.f + r.top, strip: window.__s.STRIP }; });
  const seamY = g.f + g.a * g.strip, x0 = g.e, wpx = g.a * 402;
  await page.mouse.move(x0 + wpx / 2, seamY + 300);
  let worst = 0, shot = null;
  for (let i = 0; i < 14; i++) {
    await page.mouse.wheel({ deltaY: 90 + i * 7 }); await wait(260);
    const clip = { x: x0 + 8, y: seamY - 4, width: wpx - 16, height: 8 };
    const png = await page.screenshot({ clip, encoding: 'binary' });
    // how uneven is each row across its width? a clean seam is flat along every row; glyph tops make one row jump
    const rows = await page.evaluate(async b64 => { const img = new Image(); img.src = 'data:image/png;base64,' + b64; await img.decode(); const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data, out = []; for (let y = 0; y < c.height; y++) { let lo = 255, hi = 0; for (let px = 0; px < c.width; px++) { const v = d[(y * c.width + px) * 4 + 1]; if (v < lo) lo = v; if (v > hi) hi = v; } out.push(hi - lo); } return out; }, Buffer.from(png).toString('base64'));
    const m = Math.max(...rows); if (m > worst) { worst = m; shot = png; res[`${w}-rows`] = rows; }
  }
  res[`${w}`] = { seamY: +seamY.toFixed(2), scale: +g.a.toFixed(4), worstRowSpread: worst };
  if (shot) (await import('node:fs')).writeFileSync(`${out}/seam-${tag}-${w}.png`, shot);
  await page.close();
}
console.log(JSON.stringify(res));
await browser.close();
