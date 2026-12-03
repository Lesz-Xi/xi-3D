// Does the close-up's lamp behave: plays by itself in view, follows the pointer, returns to rest, holds still under reduced motion?
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = ms => new Promise(r => setTimeout(r, ms));
const run = async reduce => {
  const page = await browser.newPage(); const errs = [];
  page.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); page.on('pageerror', e => errs.push(e.message));
  if (reduce) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.setViewport({ width: 1500, height: 1000 });
  await page.goto('file://' + page_, { waitUntil: 'load' });
  const lamp = () => page.evaluate(() => [+window.__e.state.x.toFixed(2), +window.__e.state.y.toFixed(2)]);
  const out = { reduce };
  out.offscreen = [await lamp(), (await wait(700), await lamp())];              // above the fold: nothing should run
  const h = await page.$('#e-gl'); await h.scrollIntoView(); await wait(900);
  out.playing = [await lamp(), (await wait(900), await lamp())];
  const b = await h.boundingBox();
  await page.mouse.move(b.x + b.width / 6 * 1.5, b.y + b.height / 4 * 1.5); await wait(700);   // a quarter of the way into the first square, right and down of centre
  out.pointer = await lamp();
  await page.mouse.move(5, 5); await wait(300);
  await page.click('#e-self'); await wait(1200);                                // plays by itself: off -> back to rest
  out.rest = await lamp(); out.errs = errs;
  await page.close(); return out;
};
console.log(JSON.stringify([await run(false), await run(true)], null, 1));
await browser.close();
