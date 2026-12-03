// Yours: the sentence, the address (written, read, cleared, a bad one ignored), the copy's receipt both ways, and the line itself.
import { createRequire } from 'node:module';
const require = createRequire('/Users/lesz/Developer/xi_pro_lab/');
const puppeteer = require('puppeteer-core');
const [page_, out] = process.argv.slice(2);
const browser = await puppeteer.launch({ headless: true, executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', args: ['--no-sandbox', '--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const wait = ms => new Promise(r => setTimeout(r, ms)); const log = {}; const errs = [];
const open = async hash => { const page = await browser.newPage(); page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); }); page.on('pageerror', e => errs.push('pageerror: ' + e.message)); await page.setViewport({ width: 1760, height: 1100, deviceScaleFactor: 2 }); await page.goto('file://' + page_ + hash, { waitUntil: 'load' }); await wait(700); return page; };
const read = page => page.evaluate(() => ({ hash: location.hash, said: document.querySelector('p.yours').textContent, ground: getComputedStyle(document.documentElement).getPropertyValue('--paper').trim(), d: [...document.querySelectorAll('#d-cards .picked, #d-cards-r .picked')].map(p => p.textContent), shell: document.querySelector('#d-cards .words [aria-checked="true"]').textContent, sheet: document.querySelector('#f-sheet [aria-checked="true"]').textContent }));
// 1. the first phone has no address
let page = await open(''); log.first = await read(page);
// 2. choosing writes it; going back to the first clears it
await page.click('.lookrow:nth-of-type(1) > button'); await wait(200); await page.click('.lookrow.open .swatch:nth-child(6)'); await wait(150); log.afterPaint = await read(page);
await page.click('.lookrow.open .swatch:nth-child(1)'); await wait(150); log.backToFirst = (await read(page)).hash;
log.historyLength = await page.evaluate(() => history.length); await page.close();
// 3. an address opens its phone
page = await open('#ink.titanium.turned.bloom'); log.fromAddress = await read(page);
const h = await page.$('#h-stack'); await page.click('.lookrow:nth-of-type(7) > button'); await wait(1500);
log.pose = await page.evaluate(() => ({ yaw: +window.__h.cur.yaw.toFixed(1), zoom: +Math.exp(window.__h.cur.z).toFixed(2), open: window.__h.open() })); await h.screenshot({ path: `${out}/yours-ink-titanium-turned.png` });
// 4. the copy's receipt, refused and allowed
await page.click('.linkbtn'); await wait(300); log.copyRefused = await page.$eval('p.receipt', p => p.textContent);
await page.close();
const ctx = browser.defaultBrowserContext(); let granted = true; try { await ctx.overridePermissions('file://', ['clipboard-read', 'clipboard-write']); } catch (e) { granted = 'could not grant: ' + e.message; }
page = await open('#slate.ceramic.flax.spectrum'); await page.bringToFront(); await page.click('.lookrow:nth-of-type(7) > button'); await wait(1500);
await page.click('.linkbtn'); await wait(300); log.copyAllowed = { granted, receipt: await page.$eval('p.receipt', p => p.textContent), clip: await page.evaluate(() => navigator.clipboard.readText().catch(e => 'unreadable: ' + e.message)) };
log.sentence2 = (await read(page)).said; await (await page.$('#h-stack')).screenshot({ path: `${out}/yours-slate-ceramic-flax.png` }); await page.close();
// 5. sentences across the cases, and an address it doesn't know
for (const hash of ['#beige.paint.glass.hairline', '#mist.anodised.ash.hairline', '#haze.silicone.aluminium.bloom', '#chalk.titanium.glass.hairline', '#lichen.titanium.carbon.spectrum', '#nonsense.titanium.wood', '#ink']) { page = await open(hash); const r = await read(page); log[hash] = [r.said, r.hash]; await page.close(); }
// 6. a pasted address on an open page
page = await open(''); await page.evaluate(() => { location.hash = '#ink.ceramic.carbon.bloom'; }); await wait(400); log.pasted = await read(page); await page.close();
console.log(JSON.stringify({ errs, log }, null, 1));
await browser.close();
