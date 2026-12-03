
/* The interior's choices, wherever they are shown: one radio group, kept in step by whoever repaints. */
function innerChoices(host, cls, inside) {
  const btns = INNERS.map(it => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', it.name); b.innerHTML = inside(it); b.addEventListener('click', () => { LOOK.inner = it; applyLook(); }); host.appendChild(b); return b; });
  host.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = clamp(INNERS.indexOf(LOOK.inner) + d, 0, INNERS.length - 1); LOOK.inner = INNERS[j]; applyLook(); btns[j].focus(); });
  return { btns, sync: () => btns.forEach((b, i) => { const on = INNERS[i] === LOOK.inner; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }) };
}

/* ───────────────────────── 11. F · the interior, as a sheet ─────────────────────────
   The back, seven times: once for each thing its panel can be made of. The same model, the same light. */
(function interiorSheet() {
  const host = document.getElementById('f-sheet'), canvas = document.getElementById('f-gl'), VW = 1720, S = 3, n = INNERS.length;
  const { btns, sync } = innerChoices(host, 'pick', it => `<span>${it.name}</span>`);
  btns.forEach((b, i) => { b.style.left = (i / n * 100) + '%'; b.style.width = (100 / n) + '%'; });
  const stage = makeStage(canvas, document.getElementById('f-note'));
  const views = k => INNERS.map((it, i) => ({ R: rot(180, 0), s: S * k, cx: VW / n * (i + 0.5) * k, cy: (34 + S * L / 2) * k, inner: it }));
  const paint = () => { if (!stage) return; const r = host.getBoundingClientRect(); stage.draw(views(r.width / VW), r.width, r.height); };
  if (stage) { new ResizeObserver(paint).observe(host); LOOK.stages.push(stage); }
  LOOK.repaint.push(() => { sync(); paint(); });
  window.__f = { stage, paint };
})();

/* ───────────────────────── 12. G · the interior, close ─────────────────────────
   Twenty-six millimetres of each, under the lamp your pointer carries: where it is in one square, it is in all seven. */
(function interiorClose() {
  const host = document.getElementById('g-tiles'), canvas = document.getElementById('g-gl'), note = document.getElementById('g-note'), SPAN = 26, Z = 14, POWER = 200;
  const { btns, sync } = innerChoices(host, 'tile', it => `<i></i><span>${it.name}</span>`);
  let r = null;
  try { if (!window.THREE) throw new Error('three.js did not load'); r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
  catch (err) { note.hidden = false; console.warn('No render:', err.message); }
  if (!r) { LOOK.repaint.push(sync); return; }
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000, 0); r.setScissorTest(true);
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); scene.environment = pm.fromScene(studio(), 0.02).texture; pm.dispose();
  const h = SPAN / 2, geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute([-h, -h, 0, h, -h, 0, h, h, 0, -h, h, 0], 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute([-h, -h, h, -h, h, h, -h, h], 2)); geo.setIndex([0, 1, 2, 0, 2, 3]);   // the square's own millimetres
  const mats = INNERS.map(() => new THREE.MeshPhysicalMaterial(KIT.back)), mesh = new THREE.Mesh(geo, mats[0]); scene.add(mesh);
  const light = new THREE.PointLight(0xffffff, 0, 0, 2); scene.add(light);
  const cam = new THREE.OrthographicCamera(-h, h, h, -h, 1, 100); cam.position.z = 50;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), REST = [-8, 9], st = { x: REST[0], y: REST[1], tx: REST[0], ty: REST[1], over: false, lost: false, raf: 0, last: 0 };
  const paint = () => {
    if (st.lost) return; const R = host.getBoundingClientRect(), sq = btns[0].firstElementChild.getBoundingClientRect(); if (!R.width || !sq.height) return;
    canvas.style.height = sq.height + 'px'; r.setSize(R.width, sq.height, false);
    light.position.set(st.x, st.y, Z); light.intensity = LOOK.on ? POWER * LOOK.gain : 0;
    btns.forEach((b, i) => { const q = b.firstElementChild.getBoundingClientRect(), x = q.left - R.left; r.setViewport(x, 0, q.width, q.height); r.setScissor(x, 0, q.width, q.height); mesh.material = mats[i]; r.render(scene, cam); });
  };
  const frame = now => {
    st.raf = 0; const dt = Math.min(0.05, (now - (st.last || now)) / 1000); st.last = now;
    if (!st.over) { st.tx = REST[0]; st.ty = REST[1]; }
    const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.11); st.x += (st.tx - st.x) * k; st.y += (st.ty - st.y) * k;
    paint(); if (Math.hypot(st.tx - st.x, st.ty - st.y) > 0.02) ask(); else st.last = 0;
  };
  const ask = () => { if (!st.raf && !st.lost) st.raf = requestAnimationFrame(frame); };
  host.addEventListener('pointermove', e => { const t = e.target.closest('.tile'); if (!t || e.pointerType === 'touch') return; const q = t.firstElementChild.getBoundingClientRect(); st.tx = ((e.clientX - q.left) / q.width - 0.5) * SPAN; st.ty = (0.5 - (e.clientY - q.top) / q.height) * SPAN; st.over = true; ask(); });
  host.addEventListener('pointerleave', () => { st.over = false; ask(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.lost = true; note.hidden = false; });
  new ResizeObserver(() => { if (!st.raf) paint(); }).observe(host);
  LOOK.repaint.push(() => { sync(); INNERS.forEach((it, i) => dressBack(mats[i], it, LOOK.paint)); ask(); });
  window.__g = { at: (x, y) => { st.over = true; st.x = st.tx = x; st.y = st.ty = y; paint(); }, state: st, paint };
})();
