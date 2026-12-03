'use strict';
/* The fitting room, with the template on a device of ours: the laptop (Desktop) or the phone (Phone).
   Its words come from the store's shelf (templates.js), as the fitting room's do. The devices come from devices.js,
   which build.py wraps from their sources. The template is a real page, opened where it lives and never changed. */
(function () {
  const S = window.ODYSXI_STORE, SHOP = window.ODYSXI, $ = id => document.getElementById(id);
  const root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  if (!S || !S.ready || !SHOP) { $('pv-empty').hidden = false; return; }

  /* ───── the template, from the shelf ───── */
  const SHELF = new URL('file:///Users/lesz/Developer/xi_pro_lab/odysxi/', location.href);   // the shelf writes its paths from the store's own folder
  const slug = new URLSearchParams(location.search).get('slug') || 'alcove';
  const t = SHOP.templates.find(x => x.slug === slug);
  if (!t) { $('pv-empty').hidden = false; document.title = 'Odysxi — Not on the shelf'; return; }
  const PAGE = new URL(t.preview, SHELF).href;
  document.title = 'Odysxi — ' + t.name + ', on its devices';
  $('pv-name').textContent = t.name;
  $('pv-line').textContent = t.line;
  $('pv-inside').textContent = (t.tier === 'flagship' ? 'A flagship. ' : '') + t.pages + (t.packaged ? '. Day and night, a /system page, SKILL.md and AGENTS.md.' : '.');
  $('pv-buy').innerHTML = S.buyOf(t);
  $('pv-raw').href = $('dev-alone').href = PAGE;
  if (t.system) { $('pv-system').href = new URL(t.system, SHELF).href; $('pv-system').hidden = false; }
  $('room').hidden = false;
  const reveal = () => S.reveal();
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise(d => setTimeout(d, 1500))]).then(reveal); else reveal();

  /* ───── day and night: the page's exposure is the devices' and the template's ───── */
  const night = () => root.getAttribute('data-theme') === 'dark';
  // A template that keeps its own exposure says where. Alcove keeps it in storage and has its own switch.
  const EXPOSURE = { alcove: { key: 'alcove-exposure', ground: { day: '#ECE6DC', night: '#25211D' } } };
  const own = EXPOSURE[slug];
  const want = () => (night() ? 'night' : 'day');
  function docOf(frame) { try { const d = frame.contentDocument; return d && d.documentElement ? d : null; } catch (e) { return null; } }
  function beforeLoad() { if (own) try { localStorage.setItem(own.key, want()); } catch (e) { /* storage closed: the template follows its own */ } }
  function tellTemplate(frame) {
    if (!own || !frame.getAttribute('src')) return;
    const d = docOf(frame);
    if (d) {                                  // the same site: press the template's own switch, as a visitor would
      if (d.documentElement.dataset.exposure !== want()) { const b = d.querySelector('.exposure'); if (b) b.click(); }
    } else {                                  // from files the frame can't be reached: its stored choice is set, and it opens again
      let had = null; try { had = localStorage.getItem(own.key); localStorage.setItem(own.key, want()); } catch (e) { return; }
      if (had !== want()) frame.src = PAGE;
    }
    paintStrip();
  }
  function paintStrip() {                     // the phone's strip takes the ground of the template as it shows now
    const d = docOf($('phone-frame')), meta = d && d.querySelector('meta[name=theme-color]');
    const ex = d ? d.documentElement.dataset.exposure : want();
    $('phone-strip').style.background = (meta && meta.content) || (own ? own.ground[ex === 'night' ? 'night' : 'day'] : '');
  }

  /* ───── the devices ───── */
  const LK = window.LaptopKit, PK = window.PhoneKit, find = (list, key) => list.find(x => x.key === key);
  const dev = $('dev'), gone = () => { $('dev-gone').hidden = false; dev.querySelectorAll('.rig').forEach(r => { r.hidden = true; }); };
  let laptop = null, phone = null;
  if (!window.THREE || !LK || !PK) gone();
  else {
    try { laptop = new LK.Stage($('gl-laptop')); } catch (e) { console.warn('No laptop:', e.message); }
    phone = PK.makeStage($('gl-phone'), $('dev-gone'));
    if (!laptop || !phone) gone();
    for (const c of ['gl-laptop', 'gl-phone']) $(c).addEventListener('stage-lost', gone);
    // The phone's display is dark glass. As the laptop's does, it shows the room only faintly, so a page at night stays dark
    // under it (given the room directly: three.js leaves a material's share of the scene's room at full otherwise).
    if (phone) { const g = phone.mats.glass; g.envMap = phone.env; g.envMapIntensity = 0.12; g.needsUpdate = true; }
  }
  // Two looks, one for each exposure: the laptop's titanium and dark keys by day, slate by night; the phone after it.
  const LOOKS = laptop && phone && {
    day: { laptop: find(LK.PAINTS, 'titanium'), phone: [find(PK.PAINTS, 'chalk'), find(PK.SHELLS, 'titanium'), PK.INNERS[0]] },
    night: { laptop: Object.assign({}, find(LK.PAINTS, 'slate'), { keys: '#1d1d1f' }), phone: [find(PK.PAINTS, 'slate'), find(PK.SHELLS, 'anodised'), PK.INNERS[0]] },
  };
  function dress() {
    if (!LOOKS) return; const k = want();
    laptop.paint(LOOKS[k].laptop); laptop.light(0.6);
    phone.dress(...LOOKS[k].phone); phone.light(0, 1, 1);
    ask();
  }

  // where each device stands; a drag turns it from there, and it comes back
  const POSE = { desktop: { yaw: -16, pitch: 12 }, mobile: { yaw: -14, pitch: 4 } };
  const OPEN = 108;                           // the laptop's lid, open
  const st = { w: 0, h: 0, raf: 0, device: 'desktop', lid: still.matches ? OPEN : 0, turn: { yaw: 0, pitch: 0 }, tweens: [], fit: null, loaded: {} };
  const ask = () => { if (!st.raf) st.raf = requestAnimationFrame(draw); };
  const ease = k => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function tween(name, from, to, ms, set) {   // one at a time per name; none at all under reduced motion
    st.tweens = st.tweens.filter(x => x.name !== name);
    if (still.matches || !ms) { set(to); ask(); return; }
    st.tweens.push({ name, from, to, ms, set, t0: performance.now() }); ask();
  }

  /* The laptop is framed once for its open lid at rest, so the lid opens into the frame and a turn never rescales it.
     Every part's box corners are projected on the camera's own axes; the frame holds them with room to spare. */
  function laptopFit() {
    if (st.fit && st.fit.w === st.w && st.fit.h === st.h) return st.fit;
    const p = POSE.desktop, ya = p.yaw * Math.PI / 180, pa = p.pitch * Math.PI / 180, keep = laptop.angle;
    const dir = new THREE.Vector3(Math.sin(ya) * Math.cos(pa), Math.sin(pa), Math.cos(ya) * Math.cos(pa));
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize(), up = new THREE.Vector3().crossVectors(dir, right);
    laptop.open(OPEN); let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; const v = new THREE.Vector3();
    for (const g of [laptop.base, laptop.lid]) { g.updateMatrixWorld(true); g.traverse(m => {
      if (!m.isMesh || m === laptop.markMesh) return; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(m.matrixWorld);
        const x = v.dot(right), y = v.dot(up); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }); }
    laptop.open(keep);
    const aspect = st.w / st.h, half = Math.max((y1 - y0) / 2 / 0.8, (x1 - x0) / 2 / (aspect * 0.84));
    const c = right.multiplyScalar((x0 + x1) / 2).add(up.multiplyScalar((y0 + y1) / 2));
    return (st.fit = { w: st.w, h: st.h, half, target: [c.x, c.y, c.z] });
  }

  // the laptop's page: 1204 × 753, the display's 2408 × 1506 at two device pixels to one, so a template shows its desktop layout
  const LW = 1204, LH = 753, BRIGHT = 0.55, lScreen = $('laptop-screen'), lDim = $('laptop-dim'), lFrame = $('laptop-frame');
  for (const el of [lScreen, lDim]) { el.style.width = LW + 'px'; el.style.height = LH + 'px'; }
  if (LK) { const r = (LK.SCREEN.r / (LK.SCREEN.w / LW)).toFixed(1) + 'px'; lScreen.style.borderRadius = lDim.style.borderRadius = r + ' ' + r + ' 0 0'; }
  function show(screen, dim, k) {
    if (k <= 0) { screen.style.visibility = dim.style.visibility = 'hidden'; return false; }
    screen.style.visibility = dim.style.visibility = 'visible'; screen.style.opacity = k.toFixed(3); dim.style.opacity = (BRIGHT * k).toFixed(3); return true;
  }
  function load(frame, which) { if (st.loaded[which]) return; st.loaded[which] = true; beforeLoad(); frame.src = PAGE; }
  function drawLaptop() {
    const f = laptopFit(), pitch = clamp(POSE.desktop.pitch + st.turn.pitch, -8, 70), yaw = POSE.desktop.yaw + st.turn.yaw;
    laptop.open(st.lid);
    laptop.draw({ yaw, pitch, target: f.target, half: f.half }, st.w, st.h, [-0.6 * f.half * st.w / st.h, 1.15 * f.half, 120]);
    const q = laptop.screenOnPage(), k = clamp((q.facing - 0.2) / 0.15, 0, 1) * clamp(pitch / 3, 0, 1);   // the glass facing you, and you above the deck
    if (!show(lScreen, lDim, k)) return;
    const m = [(q.tr[0] - q.tl[0]) / LW, (q.tr[1] - q.tl[1]) / LW, (q.bl[0] - q.tl[0]) / LH, (q.bl[1] - q.tl[1]) / LH, q.tl[0], q.tl[1]];
    lScreen.style.transform = lDim.style.transform = 'matrix(' + m.map(x => x.toFixed(5)).join(',') + ')';
    load(lFrame, 'laptop');                   // the page loads the first time the glass faces you
  }

  // the phone's page: 402 across, its own outline and island, from Turn's figures; the strip keeps the page below the island
  const pScreen = $('phone-screen'), pDim = $('phone-dim'), pFrame = $('phone-frame');
  let K = 1, PH = 874, STRIP = 65;
  if (PK) {
    K = (PK.W - 2 * PK.ACTIVE) / 402; PH = Math.round((PK.L - 2 * PK.ACTIVE) / K);
    const out = PK.inset(PK.ACTIVE).map(([x, y]) => [(x - PK.ACTIVE) / K, (y - PK.ACTIVE) / K]);
    const clip = 'path("M' + out.map(p => p[0].toFixed(2) + ' ' + p[1].toFixed(2)).join('L') + 'Z")';
    const top = (PK.ISLAND.cy - PK.ISLAND.h / 2 - PK.ACTIVE) / K, ih = PK.ISLAND.h / K; STRIP = Math.round(2 * top + ih);
    for (const el of [pScreen, pDim]) { el.style.width = '402px'; el.style.height = PH + 'px'; el.style.clipPath = clip; }
    $('phone-strip').style.height = (STRIP + 2) + 'px';   // it laps two pixels over the page: on a turned glass that edge falls between pixels
    Object.assign(pFrame.style, { position: 'absolute', left: 0, top: STRIP + 'px', height: (PH - STRIP) + 'px' });
    Object.assign($('phone-island').style, { left: ((PK.ISLAND.x0 - PK.ACTIVE) / K) + 'px', top: top + 'px', width: ((PK.W - 2 * PK.ISLAND.x0) / K) + 'px', height: ih + 'px', borderRadius: (ih / 2) + 'px' });
  }
  function drawPhone() {
    const yaw = POSE.mobile.yaw + st.turn.yaw, pitch = clamp(POSE.mobile.pitch + st.turn.pitch, -42, 42);
    const R = PK.rot(yaw, pitch), s = Math.min(st.h * 0.88 / PK.L, st.w * 0.8 / PK.W), cx = st.w / 2, cy = st.h / 2;
    phone.draw([{ R, s, cx, cy }], st.w, st.h);
    if (!show(pScreen, pDim, clamp((R[8] - 0.2) / 0.15, 0, 1))) return;
    const x0 = PK.ACTIVE - PK.W / 2, y0 = PK.L / 2 - PK.ACTIVE, z = PK.ZF;   // the display's top-left corner, in the phone's own space
    const m = [s * K * R[0], -s * K * R[3], -s * K * R[1], s * K * R[4], cx + s * (R[0] * x0 + R[1] * y0 + R[2] * z), cy - s * (R[3] * x0 + R[4] * y0 + R[5] * z)];
    pScreen.style.transform = pDim.style.transform = 'matrix(' + m.join(',') + ')';
    load(pFrame, 'phone');
  }

  function draw(now) {
    st.raf = 0; if (!st.w || !LOOKS) return;
    for (const x of st.tweens) { const k = Math.min(1, (now - x.t0) / x.ms); x.set(x.from + (x.to - x.from) * ease(k)); x.done = k >= 1; }
    st.tweens = st.tweens.filter(x => !x.done);
    if (st.device === 'desktop') { drawLaptop(); show(pScreen, pDim, 0); } else { drawPhone(); show(lScreen, lDim, 0); }
    if (st.tweens.length) ask();
  }
  new ResizeObserver(() => { const r = dev.getBoundingClientRect(); st.w = r.width; st.h = r.height; ask(); }).observe(dev);

  /* ───── the hand: drag off the screen to turn the device; let go and it comes back to face you ───── */
  let drag = null;
  const back = () => { const a = { ...st.turn }; tween('turn', 1, 0, 900, k => { st.turn.yaw = a.yaw * k; st.turn.pitch = a.pitch * k; }); };
  for (const c of [$('gl-laptop'), $('gl-phone')]) {
    c.addEventListener('pointerdown', e => {
      if (e.button) return; st.tweens = st.tweens.filter(x => x.name !== 'turn');
      drag = { x: e.clientX, y: e.clientY, yaw: st.turn.yaw, pitch: st.turn.pitch }; c.setPointerCapture(e.pointerId); dev.classList.add('turning');
    });
    c.addEventListener('pointermove', e => { if (!drag) return; st.turn.yaw = drag.yaw - (e.clientX - drag.x) * 0.4; st.turn.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.3, -50, 50); ask(); });
    const drop = () => { if (!drag) return; drag = null; dev.classList.remove('turning'); back(); };
    c.addEventListener('pointerup', drop); c.addEventListener('pointercancel', drop);
    c.addEventListener('keydown', e => { const d = { ArrowLeft: [10, 0], ArrowRight: [-10, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (!d) return;
      e.preventDefault(); st.tweens = st.tweens.filter(x => x.name !== 'turn'); st.turn.yaw += d[0]; st.turn.pitch = clamp(st.turn.pitch + d[1], -50, 50); ask(); });
    c.addEventListener('keyup', e => { if (/^Arrow/.test(e.key)) back(); });
  }

  /* ───── Desktop or Phone: the fitting room's own switch, now naming a device ───── */
  const buttons = [...document.querySelectorAll('.pv-dev')];
  buttons.forEach(b => b.addEventListener('click', () => {
    const d = b.getAttribute('data-device'); if (d === st.device) return;
    buttons.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
    st.device = dev.dataset.device = d; st.turn.yaw = st.turn.pitch = 0; st.tweens = st.tweens.filter(x => x.name !== 'turn');
    $('gl-laptop').tabIndex = d === 'desktop' ? 0 : -1; $('gl-phone').tabIndex = d === 'mobile' ? 0 : -1;
    ask();
  }));

  /* ───── the lid opens once, the first time the laptop is in view; under reduced motion it is open already ───── */
  if (laptop && !still.matches) {
    const io = new IntersectionObserver(es => { if (!es.some(e => e.isIntersecting)) return; io.disconnect();
      setTimeout(() => tween('lid', 0, OPEN, 1500, v => { st.lid = v; }), 350); }, { threshold: 0.35 });
    io.observe(dev);
  }

  for (const [f, which] of [[lFrame, 'laptop'], [pFrame, 'phone']]) f.addEventListener('load', () => { if (!f.getAttribute('src')) return; tellTemplate(f); const d = docOf(f);
    if (d && which === 'phone') new MutationObserver(paintStrip).observe(d.documentElement, { attributes: true, attributeFilter: ['data-exposure'] }); });
  new MutationObserver(() => { dress(); tellTemplate(lFrame); tellTemplate(pFrame); paintStrip(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  dress(); paintStrip();

  window.__dp = { laptop, phone, st, PAGE, frames: { laptop: lFrame, phone: pFrame }, ask, LOOKS };
})();
