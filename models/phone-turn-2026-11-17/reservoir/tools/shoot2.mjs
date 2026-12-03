// Renders the sketch's lit frames in headless Chrome (GPU via ANGLE/Metal): screenshots, errors,
// and the registration test: does the render's silhouette sit where the drawing's does?
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
const errs = [];
page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message));
await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 });
await page.goto('file://' + page_, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
const wait = ms => new Promise(r => setTimeout(r, ms));
await wait(600);
const shot = async (sel, name) => { const h = await page.$(sel); await h.scrollIntoView(); await wait(150); await h.screenshot({ path: `${out}/${name}.png` }); };
const info = await page.evaluate(() => { const gl = window.__d && window.__d.stage && window.__d.stage.r.getContext(); const ext = gl && gl.getExtension('WEBGL_debug_renderer_info'); return { three: !!window.THREE, rev: window.THREE && window.THREE.REVISION, c: !!(window.__c), d: !!(window.__d && window.__d.stage), gpu: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null }; });
await shot('#c-stack', 'c-render');
await page.click('#c-lines'); await shot('#c-stack', 'c-render-lines'); await page.click('#c-lines');
const reg = {};
for (const [name, yaw, pitch] of [['front', 0, 0], ['right', -90, 0], ['back', 180, 0], ['left', 90, 0], ['34', -142, 24], ['mid', -40, 18], ['backleft', 120, 14]]) {
  await page.evaluate((y, p) => { window.__d.go(y, p); window.__d.drawNow(); }, yaw, pitch);
  await wait(120);
  reg[name] = await page.evaluate(() => {
    const b = window.__d.bounds(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (const p of document.querySelectorAll('#d-svg .hull')) { const r = p.getBBox(); if (!r.width) continue; x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.width); y1 = Math.max(y1, r.y + r.height); }
    return [b[0] - x0, b[1] - y0, b[2] - x1, b[3] - y1].map(v => +v.toFixed(2));   // render minus drawing, css px: left, top, right, bottom
  });
  await shot('.stack:has(#d-svg)', 'd-' + name);
}
await page.click('#d-lines');
for (const [name, yaw, pitch] of [['34', -142, 24], ['mid', -40, 18], ['back', 180, 0]]) { await page.evaluate((y, p) => { window.__d.go(y, p); window.__d.drawNow(); }, yaw, pitch); await wait(120); await shot('.stack:has(#d-svg)', 'd-' + name + '-bare'); }
console.log(JSON.stringify({ info, errs, registration_px: reg }, null, 1));
await browser.close();
