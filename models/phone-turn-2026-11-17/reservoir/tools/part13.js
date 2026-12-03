
/* ───────────────────────── 13. A closer look ─────────────────────────
   One stage and a short list. Open a line and the phone turns and comes close to that part, with what can be chosen there.
   Gesture after the "closer look" on Apple's iPhone pages: a list whose open line moves the object. The gesture only:
   the lines, the words, the poses and the code are ours; nothing here is Apple's picture, wording or interface.
   One hand on the phone at a time: a line sets where it stands; your pointer only carries the lamp. */
(function closerLook() {
  const stack = document.getElementById('h-stack'), canvas = document.getElementById('h-gl'), svg = document.getElementById('h-svg'), list = document.getElementById('h-list');
  const stage = makeStage(canvas, document.getElementById('h-note')); defs(svg);
  const view = new View(el('g', {}, svg), null), still = matchMedia('(prefers-reduced-motion: reduce)');
  // where the phone stands for each line: how it is turned, how close, and the point of it (sheet x, y and depth) that comes to the middle
  const REST = { yaw: -142, pitch: 18, zoom: 1, at: [W / 2, L / 2, 0] };
  const mm = v => v.toFixed(2);
  const TOPICS = [
    { key: 'paint', name: 'Paint', pose: { yaw: -154, pitch: 10, zoom: 1.14, at: [W / 2, L / 2, 0] }, say: `${PAINTS.length} paints, each with the ground it stands on.` },
    { key: 'shell', name: 'Shell', pose: { yaw: -114, pitch: 10, zoom: 2.2, at: [W, 58, 0] }, say: 'What the body is made of. Titanium is the one that takes no paint.' },
    { key: 'interior', name: 'Interior', pose: { yaw: 180, pitch: 0, zoom: 1.42, at: [W / 2, 98, ZB] }, say: `What the back's panel is made of. ${INNERS.length}, each drawn in code as a colour and a height.` },
    { key: 'mark', name: 'Mark', pose: { yaw: 170, pitch: 6, zoom: 4.2, at: [W / 2, TURN.cy, ZB] }, say: `Turn, ${mm(TURN.size)} mm across, ${mm(TURN.cy)} from the top. Its edges carry the lamp's light.` },
    { key: 'camera', name: 'Camera', pose: { yaw: -150, pitch: 18, zoom: 2.5, at: [W - 23, 24, ZP] }, say: `Three lenses, ${mm(LENS.r * 2)} mm across, on a plateau ${mm(PLATEAU.h)} mm proud of the back.` },
    { key: 'drawing', name: 'Drawing', pose: { yaw: 180, pitch: 0, zoom: 1.06, at: [W / 2, L / 2, 0] }, lines: true, say: `One model in millimetres, ${mm(W)} × ${mm(L)} × ${mm(T)}. Every view on this page is drawn from it.` },
  ];
  // what can be chosen in a line: a row of swatches or of words, kept in step with the rest of the page
  const sync = [];
  const radios = (host, label, items, cls, make, picked, pick, named) => {
    const g = document.createElement('div'); g.className = cls; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label); if (cls === 'swatches') g.style.gridTemplateColumns = `repeat(${items.length}, 1fr)`;
    const btns = items.map(it => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', it.name); if (cls === 'swatches') b.className = 'swatch'; make(b, it); b.addEventListener('click', () => { pick(it); applyLook(); }); g.appendChild(b); return b; });
    g.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const j = clamp(items.indexOf(picked()) + d, 0, items.length - 1); pick(items[j]); applyLook(); btns[j].focus(); });
    host.appendChild(g);
    let name = null; if (named) { name = document.createElement('p'); name.className = 'picked'; name.setAttribute('aria-live', 'polite'); host.appendChild(name); }
    sync.push(() => { btns.forEach((b, i) => { const on = items[i] === picked(); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); if (name) name.textContent = picked().name; });
    return btns;
  };
  const CONTROL = {
    paint: h => radios(h, 'Paint', PAINTS, 'swatches', (b, p) => { b.style.background = p.paint; }, () => LOOK.paint, p => { LOOK.paint = p; }, true),
    shell: h => radios(h, 'Shell', SHELLS, 'words', (b, s) => { b.textContent = s.name; }, () => LOOK.shell, s => { LOOK.shell = s; }, false),
    interior: h => { const btns = radios(h, 'Interior', INNERS, 'swatches', (b, it) => { if (it.key !== 'glass') b.style.background = `url(${chip(it)}) center / cover`; }, () => LOOK.inner, it => { LOOK.inner = it; }, true); sync.push(() => { btns[0].style.background = glassTone(LOOK.paint); }); },
    mark: h => radios(h, 'Light', LIGHTS, 'swatches', (b, l) => l.draw(b), () => LIGHTS[LOOK.mode], l => { LOOK.mode = l.key; }, true),
  };
  // the list
  let open = -1;
  const rows = TOPICS.map((t, i) => {
    const row = document.createElement('div'); row.className = 'lookrow';
    row.innerHTML = `<button type="button" aria-expanded="false"><span class="plus" aria-hidden="true"></span>${t.name}</button><div class="more" inert><div><p>${t.say}</p></div></div>`;
    const btn = row.querySelector('button'), more = row.querySelector('.more'); if (CONTROL[t.key]) CONTROL[t.key](more.firstElementChild);
    btn.addEventListener('click', () => set(open === i ? -1 : i)); list.appendChild(row); return { row, btn, more };
  });
  const nav = document.createElement('div'); nav.className = 'looknav';
  nav.innerHTML = '<button type="button" aria-label="The line above">↑</button><button type="button" aria-label="The line below">↓</button><button type="button" aria-label="Step back">×</button>';
  const [up, down, shut] = nav.children; list.appendChild(nav);
  up.addEventListener('click', () => set(open - 1)); down.addEventListener('click', () => set(open + 1)); shut.addEventListener('click', () => set(-1));
  list.addEventListener('keydown', e => { if (e.key === 'Escape' && open >= 0) { const i = open; set(-1); rows[i].btn.focus(); } });
  // where the phone is, and where it is going
  const cur = { yaw: REST.yaw, pitch: REST.pitch, z: 0, at: REST.at.slice() }, st = { w: 0, h: 0, raf: 0, anim: null, seen: false, last: 0 };
  const norm = a => ((a + 180) % 360 + 360) % 360 - 180;
  const go = p => {
    const to = { yaw: cur.yaw + norm(p.yaw - cur.yaw), pitch: p.pitch, z: Math.log(p.zoom), at: p.at };
    if (still.matches) { Object.assign(cur, { yaw: norm(to.yaw), pitch: to.pitch, z: to.z, at: to.at.slice() }); st.anim = null; }
    else st.anim = { t0: performance.now(), ms: 1050, from: { yaw: cur.yaw, pitch: cur.pitch, z: cur.z, at: cur.at.slice() }, to };
    ask();
  };
  function set(i) {
    open = clamp(i, -1, TOPICS.length - 1);
    rows.forEach((r, j) => { const on = j === open; r.row.classList.toggle('open', on); r.btn.setAttribute('aria-expanded', String(on)); r.more.inert = !on; });
    nav.classList.toggle('on', open >= 0); up.disabled = open <= 0; down.disabled = open < 0 || open === TOPICS.length - 1; shut.disabled = open < 0;
    svg.classList.toggle('off', !(open >= 0 && TOPICS[open].lines));
    go(open < 0 ? REST : TOPICS[open].pose);
  }
  // the lamp your pointer carries, and the mark's own light, as in D
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, set: false, over: false, px: 0, py: 0 }, own = { w: 0, idle: 0, x: 0, y: 0 };
  const draw = now => {
    st.raf = 0; if (!st.w) return; let more = false;
    const dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now;
    if (st.anim) {
      const a = st.anim, k = Math.min(1, (now - a.t0) / a.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, mix = (p, q) => p + (q - p) * e;   // it leaves gently and arrives gently
      cur.yaw = mix(a.from.yaw, a.to.yaw); cur.pitch = mix(a.from.pitch, a.to.pitch); cur.z = mix(a.from.z, a.to.z); cur.at = a.from.at.map((v, n) => mix(v, a.to.at[n]));
      if (k >= 1) { cur.yaw = norm(cur.yaw); st.anim = null; } else more = true;
    }
    const R = rot(cur.yaw, cur.pitch), s = Math.min(st.h / (L + 96), st.w * 0.6 / (W + 96)) * Math.exp(cur.z), m = M(cur.at[0], cur.at[1], cur.at[2]);
    const cx = st.w * 0.63 - (R[0] * m[0] + R[1] * m[1] + R[2] * m[2]) * s, cy = st.h / 2 + (R[3] * m[0] + R[4] * m[1] + R[5] * m[2]) * s;   // that point of the phone, at the middle of the stage's open side
    const rest = restLamp(R), mark = markInView(R), facing = depth(R, FACE_N.back) > 0.35;
    if (lamp.over) { lamp.tx = (lamp.px - cx) / s; lamp.ty = (cy - lamp.py) / s; } else { lamp.tx = rest[0]; lamp.ty = rest[1]; }
    if (!lamp.set) { lamp.x = lamp.tx; lamp.y = lamp.ty; lamp.set = true; }
    const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.11); lamp.x += (lamp.tx - lamp.x) * k; lamp.y += (lamp.ty - lamp.y) * k;
    const mine = LOOK.markSelf && !(LOOK.on && lamp.over), turning = mine && facing && st.seen && !still.matches;
    if (turning) own.idle += dt;
    const b = own.idle * (Math.PI * 2 / 7) + 2.25; own.w += ((mine ? 1 : 0) - own.w) * (still.matches ? 1 : 1 - Math.exp(-dt / 0.25));
    own.x = lamp.x + (mark[0] + Math.cos(b) * 12 - lamp.x) * own.w; own.y = lamp.y + (mark[1] + Math.sin(b) * 12 - lamp.y) * own.w;
    if (stage) stage.draw([{ R, s, cx, cy }], st.w, st.h, [lamp.x, lamp.y, LAMP_Z], [own.x, own.y, LAMP_Z]);
    if (!svg.classList.contains('off')) view.render(R, s, cx, cy);
    st.pose = { s, cx, cy };
    if (more || turning || Math.abs((mine ? 1 : 0) - own.w) > 0.01 || Math.hypot(lamp.tx - lamp.x, lamp.ty - lamp.y) > 0.02) ask(); else st.last = 0;
  };
  const ask = () => { if (!st.raf) st.raf = requestAnimationFrame(draw); };
  svg.addEventListener('pointermove', e => { const r = svg.getBoundingClientRect(); lamp.px = e.clientX - r.left; lamp.py = e.clientY - r.top; lamp.over = e.pointerType !== 'touch'; ask(); });
  svg.addEventListener('pointerleave', () => { lamp.over = false; ask(); });
  new ResizeObserver(() => { const r = stack.getBoundingClientRect(); st.w = r.width; st.h = r.height; svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`); ask(); }).observe(stack);
  new IntersectionObserver(es => { st.seen = es[0].isIntersecting; if (st.seen) ask(); }).observe(stack);   // nothing runs off screen
  if (stage) LOOK.stages.push(stage);
  LOOK.repaint.push(() => { sync.forEach(fn => fn()); ask(); });
  set(-1);
  window.__h = { set, stage, lamp, own, state: st, cur, open: () => open, drawNow: () => draw(performance.now()) };
})();
