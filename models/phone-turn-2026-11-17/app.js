/* Turn — the page's own frames, drawn over the engine cut from the reservoir (engine.js: the model, the drawing, the
   turntable, the surfaces, the paints, shells and interiors, and LOOK, what you have chosen).
   One easing for everything that moves (styles.css --ease); nothing runs off screen; reduced motion gives each end at once. */
'use strict';
document.documentElement.classList.add('js');
const $ = id => document.getElementById(id);
const STILL = matchMedia('(prefers-reduced-motion: reduce)');
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

/* ── Statements read in as you reach them: each line rises through its own mask, once. ── */
(function reveal() {
  const all = [...document.querySelectorAll('.st')];
  if (STILL.matches || !('IntersectionObserver' in window)) return;          // the plain text is the still page
  const split = el => {
    const text = el.dataset.text || (el.dataset.text = el.textContent.trim().replace(/\s+/g, ' '));
    el.textContent = '';
    const words = text.split(' ').map(w => { const s = document.createElement('span'); s.textContent = w + ' '; el.appendChild(s); return s; });
    const lines = []; let top = null;
    for (const w of words) { if (w.offsetTop !== top) { lines.push([]); top = w.offsetTop; } lines[lines.length - 1].push(w.textContent); }
    el.textContent = '';
    lines.forEach((ws, i) => { const ln = document.createElement('span'), inner = document.createElement('span'); ln.className = 'ln'; inner.textContent = ws.join('').trimEnd(); inner.style.transitionDelay = (i * 0.08).toFixed(2) + 's'; ln.appendChild(inner); el.appendChild(ln); });
  };
  const settle = el => setTimeout(() => { el.textContent = el.dataset.text; }, 1600);   // once read in, it is plain text again and wraps as text does
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); settle(e.target); }), { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
  const go = () => { all.forEach(split); all.forEach(el => io.observe(el)); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(go, go);
  let t = 0; addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => all.filter(el => !el.classList.contains('in')).forEach(split), 150); });
})();

/* ── What you have chosen. The paint is the film's ground (the hero and the stages), not the whole page. ── */
applyLook = function () {
  const p = LOOK.paint, light = p.ink === 'light', root = document.documentElement;
  root.style.setProperty('--film', p.ground);
  root.style.setProperty('--film-ink', light ? '#f1f0ed' : p.key === 'beige' ? '#2a231b' : '#1b1b1c');
  root.style.setProperty('--film-soft', light ? 'rgba(241,240,237,.66)' : 'rgba(27,27,28,.6)');
  root.dataset.film = p.ink;
  const power = LOOK.on ? LOOK.gain : 0, markPower = LOOK.on || LOOK.markSelf ? LOOK.gain : 0;   // the lamp off is the lamp at nothing; the mark may keep its own
  for (const s of LOOK.stages) { s.dress(p, LOOK.shell, LOOK.inner); s.light(LOOK.mode, power, markPower); }
  if (window.__e) window.__e.gain(markPower);
  LOOK.repaint.forEach(fn => fn());
  writeHash();
};

/* ── The lamp your pointer carries over a surface, and the mark's own light when nobody carries a lit one. ── */
function rig(surface, ask) {
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, set: false, over: false, px: 0, py: 0, last: 0 }, own = { w: 0, idle: 0, x: 0, y: 0 };
  surface.addEventListener('pointermove', e => { const r = surface.getBoundingClientRect(); lamp.px = e.clientX - r.left; lamp.py = e.clientY - r.top; lamp.over = e.pointerType !== 'touch'; ask(); });
  surface.addEventListener('pointerleave', () => { lamp.over = false; ask(); });
  // one step for a view R at scale s whose origin sits at (cx, cy) in the surface: says where both lights are, and whether to go on
  const step = (now, R, s, cx, cy, seen, busy) => {
    const dt = Math.min(0.05, (now - (lamp.last || now)) / 1000); lamp.last = now;
    const rest = restLamp(R), mark = markInView(R), facing = depth(R, FACE_N.back) > 0.35;
    if (lamp.over && !busy) { lamp.tx = (lamp.px - cx) / s; lamp.ty = (cy - lamp.py) / s; } else { lamp.tx = rest[0]; lamp.ty = rest[1]; }
    if (!lamp.set) { lamp.x = lamp.tx; lamp.y = lamp.ty; lamp.set = true; }
    const k = STILL.matches ? 1 : 1 - Math.exp(-dt / 0.11);                    // the lamp has a little weight
    lamp.x += (lamp.tx - lamp.x) * k; lamp.y += (lamp.ty - lamp.y) * k;
    const mine = LOOK.markSelf && !(LOOK.on && lamp.over), turning = mine && facing && seen && !STILL.matches && !busy;
    if (turning) own.idle += dt;                                                // once round the mark in seven seconds
    const b = own.idle * (Math.PI * 2 / 7) + 2.25; own.w += ((mine ? 1 : 0) - own.w) * (STILL.matches ? 1 : 1 - Math.exp(-dt / 0.25));
    own.x = lamp.x + (mark[0] + Math.cos(b) * 12 - lamp.x) * own.w; own.y = lamp.y + (mark[1] + Math.sin(b) * 12 - lamp.y) * own.w;
    const more = turning || Math.abs((mine ? 1 : 0) - own.w) > 0.01 || Math.hypot(lamp.tx - lamp.x, lamp.ty - lamp.y) > 0.02;
    if (!more) lamp.last = 0;
    return { more, lampAt: [lamp.x, lamp.y, LAMP_Z], markAt: [own.x, own.y, LAMP_Z] };
  };
  return { lamp, own, step };
}

/* ── Choosers: a row of swatches or of words, one radio group, kept in step with the rest of the page. ── */
const SYNC = [];
function radios(host, label, items, kind, make, picked, pick, named) {
  const g = document.createElement('div'); g.className = kind; g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', label);
  const btns = items.map(it => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', it.name); if (kind === 'swatches') b.className = 'swatch'; make(b, it); b.addEventListener('click', () => { pick(it); applyLook(); }); g.appendChild(b); return b; });
  g.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); const j = clamp(items.indexOf(picked()) + d, 0, items.length - 1); pick(items[j]); applyLook(); btns[j].focus(); });
  host.appendChild(g);
  let name = null; if (named) { name = document.createElement('p'); name.className = 'picked'; name.setAttribute('aria-live', 'polite'); host.appendChild(name); }
  SYNC.push(() => { btns.forEach((b, i) => { const on = items[i] === picked(); b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); if (name) name.textContent = picked().name; });
  return btns;
}
const ARC = 'M9 8 A30 30 0 0 0 39 38';
const lightPic = i => [
  `<path d="${ARC}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`,
  `<path d="${ARC}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28" style="filter:blur(3px)"/><path d="${ARC}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`,
  `<defs><linearGradient id="spec${i}x" x1="9" y1="8" x2="39" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6ea8ff"/><stop offset=".35" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><path d="${ARC}" fill="none" stroke="url(#spec${i}x)" stroke-width="1.6" stroke-linecap="round"/>`,
][i];
let lightSeq = 0;
const drawLight = (b, l) => { b.style.background = '#161617'; b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${lightPic(l.key).replace(/spec(\d)x/g, `spec$1x${lightSeq}`)}</svg>`; lightSeq++; };
const glassChips = [];
const drawInner = (b, it) => { if (it.key === 'glass') glassChips.push(b); else b.style.background = `url(${chip(it)}) center / cover`; };
SYNC.push(() => glassChips.forEach(b => { b.style.background = glassTone(LOOK.paint); }));

/* ── Hero: one picture to the edges. The name stays small in its corner; the lamp is yours to carry. ── */
(function hero() {
  const host = $('top'), canvas = $('hero-gl'), surface = $('hero-surface');
  const stage = makeStage(canvas, $('hero-note')); if (!stage) return;
  const st = { w: 0, h: 0, raf: 0, seen: false }, R = rot(-146, 12);
  const ask = () => { if (!st.raf && st.seen) st.raf = requestAnimationFrame(draw); };
  const r = rig(surface, ask);
  function draw(now) {
    st.raf = 0; if (!st.w) return;
    const wide = st.w > 900, s = Math.min(st.h * (wide ? 0.84 : 0.62) / L, st.w * (wide ? 0.42 : 0.7) / W);
    const cx = st.w * (wide ? 0.6 : 0.5), cy = st.h * (wide ? 0.5 : 0.4);
    const o = r.step(now, R, s, cx, cy, st.seen, false);
    stage.draw([{ R, s, cx, cy }], st.w, st.h, o.lampAt, o.markAt);
    if (o.more) ask();
  }
  new ResizeObserver(() => { const b = host.getBoundingClientRect(); st.w = b.width; st.h = b.height; ask(); }).observe(host);
  new IntersectionObserver(es => { st.seen = es[0].isIntersecting; ask(); }).observe(host);   // nothing runs off screen
  LOOK.stages.push(stage); LOOK.repaint.push(ask);
  window.__hero = { stage, st, rig: r };
})();

/* ── A closer look: the rail picks the part; the stage turns the phone and brings that part close.
   Gesture after the closer look on Apple's iPhone pages; the rows, words, poses and code are ours. ── */
const LOOKAT = (function closerLook() {
  const stack = $('look-stage'), canvas = $('look-gl'), svg = $('look-svg'), rail = $('look-rail');
  const stage = makeStage(canvas, $('look-note')); defs(svg);
  const view = new View(el('g', {}, svg), null);
  const REST = { yaw: -142, pitch: 18, zoom: 1.1, at: [W / 2, L / 2, 0] };
  const mm = v => v.toFixed(2), count = n => ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n);
  const TOPICS = [
    { key: 'paint', name: 'Paint', pose: { yaw: -156, pitch: 8, zoom: 1.24, at: [W / 2, L / 2, 0] }, say: `${count(PAINTS.length)} paints, each with the ground it stands on.` },
    { key: 'shell', name: 'Shell', pose: { yaw: -114, pitch: 10, zoom: 2.1, at: [W, 58, 0] }, say: 'What the body is made of. Titanium is the one that takes no paint.' },
    { key: 'interior', name: 'Interior', pose: { yaw: 180, pitch: 0, zoom: 1.36, at: [W / 2, 98, ZB] }, say: `${count(INNERS.length)} things the back's panel can be made of.` },
    { key: 'mark', name: 'Mark', pose: { yaw: 170, pitch: 6, zoom: 4, at: [W / 2, TURN.cy, ZB] }, say: `Turn, ${mm(TURN.size)}\u00a0mm across. Its edges carry the lamp's light.` },
    { key: 'camera', name: 'Camera', pose: { yaw: -150, pitch: 18, zoom: 2.4, at: [W - 23, 24, ZP] }, say: `Three lenses, ${mm(LENS.r * 2)}\u00a0mm across, on a plateau ${mm(PLATEAU.h)}\u00a0mm proud of the back.` },
    { key: 'drawing', name: 'Drawing', pose: { yaw: 180, pitch: 0, zoom: 1.12, at: [W / 2, L / 2 - 4, 0] }, lines: true, say: `One model, ${mm(W)} × ${mm(L)} × ${mm(T)} mm. Every view here is drawn from it.` },
  ];
  const CONTROL = {
    paint: h => radios(h, 'Paint', PAINTS, 'swatches', (b, p) => { b.style.background = p.paint; }, () => LOOK.paint, p => { LOOK.paint = p; }, true),
    shell: h => radios(h, 'Shell', SHELLS, 'words-pick', (b, s) => { b.textContent = s.name; }, () => LOOK.shell, s => { LOOK.shell = s; }, false),
    interior: h => radios(h, 'Interior', INNERS, 'swatches', drawInner, () => LOOK.inner, it => { LOOK.inner = it; }, true),
    mark: h => radios(h, 'Light', LIGHTS, 'swatches', drawLight, () => LIGHTS[LOOK.mode], l => { LOOK.mode = l.key; }, true),
  };
  const list = document.createElement('div'); list.className = 'rows'; rail.appendChild(list);
  let open = -1;
  const rows = TOPICS.map((t, i) => {
    const row = document.createElement('div'); row.className = 'row';
    row.innerHTML = `<button type="button" aria-expanded="false">${t.name}</button><div class="more" inert><div><p>${t.say}</p></div></div>`;
    const btn = row.querySelector('button'), more = row.querySelector('.more'); if (CONTROL[t.key]) CONTROL[t.key](more.firstElementChild);
    btn.addEventListener('click', () => set(open === i ? -1 : i)); list.appendChild(row); return { row, btn, more };
  });
  const nav = document.createElement('div'); nav.className = 'stepnav';
  nav.innerHTML = '<button type="button" aria-label="The line above"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 14V2.5M3 7.5l5-5 5 5"/></svg></button><button type="button" aria-label="The line below"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v11.5M3 8.5l5 5 5-5"/></svg></button>';
  const [up, down] = nav.children; rail.appendChild(nav);
  up.addEventListener('click', () => set(open < 0 ? TOPICS.length - 1 : open - 1));
  down.addEventListener('click', () => set(open + 1));
  rail.addEventListener('keydown', e => { if (e.key === 'Escape' && open >= 0) { const i = open; set(-1); rows[i].btn.focus(); } });
  const cur = { yaw: REST.yaw, pitch: REST.pitch, z: Math.log(REST.zoom), at: REST.at.slice() }, st = { w: 0, h: 0, raf: 0, anim: null, seen: false };
  const norm = a => ((a + 180) % 360 + 360) % 360 - 180;
  const go = p => {
    const to = { yaw: cur.yaw + norm(p.yaw - cur.yaw), pitch: p.pitch, z: Math.log(p.zoom), at: p.at };
    if (STILL.matches) { Object.assign(cur, { yaw: norm(to.yaw), pitch: to.pitch, z: to.z, at: to.at.slice() }); st.anim = null; }
    else st.anim = { t0: performance.now(), ms: 1050, from: { yaw: cur.yaw, pitch: cur.pitch, z: cur.z, at: cur.at.slice() }, to };
    ask();
  };
  function set(i) {
    open = clamp(i, -1, TOPICS.length - 1);
    rows.forEach((r, j) => { const on = j === open; r.row.classList.toggle('open', on); r.btn.setAttribute('aria-expanded', String(on)); r.more.inert = !on; });
    list.classList.toggle('has-open', open >= 0);
    up.disabled = open === 0; down.disabled = open === TOPICS.length - 1;
    svg.classList.toggle('off', !(open >= 0 && TOPICS[open].lines));
    go(open < 0 ? REST : TOPICS[open].pose);
  }
  const ask = () => { if (!st.raf) st.raf = requestAnimationFrame(draw); };
  const r = rig(svg, ask);
  function draw(now) {
    st.raf = 0; if (!st.w) return; let more = false;
    if (st.anim) {
      const a = st.anim, k = Math.min(1, (now - a.t0) / a.ms), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, mix = (p, q) => p + (q - p) * e;   // it leaves gently and arrives gently
      cur.yaw = mix(a.from.yaw, a.to.yaw); cur.pitch = mix(a.from.pitch, a.to.pitch); cur.z = mix(a.from.z, a.to.z); cur.at = a.from.at.map((v, n) => mix(v, a.to.at[n]));
      if (k >= 1) { cur.yaw = norm(cur.yaw); st.anim = null; } else more = true;
    }
    const R = rot(cur.yaw, cur.pitch), s = Math.min(st.h / (L + 70), st.w / (W + 110)) * Math.exp(cur.z), m = M(cur.at[0], cur.at[1], cur.at[2]);
    const cx = st.w / 2 - (R[0] * m[0] + R[1] * m[1] + R[2] * m[2]) * s, cy = st.h / 2 + (R[3] * m[0] + R[4] * m[1] + R[5] * m[2]) * s;   // that point of the phone, at the middle of the stage
    const o = r.step(now, R, s, cx, cy, st.seen, !!st.anim);
    if (stage) stage.draw([{ R, s, cx, cy }], st.w, st.h, o.lampAt, o.markAt);
    if (!svg.classList.contains('off')) view.render(R, s, cx, cy);
    if (more || o.more) ask();
  }
  new ResizeObserver(() => { const b = stack.getBoundingClientRect(); st.w = b.width; st.h = b.height; svg.setAttribute('viewBox', `0 0 ${b.width} ${b.height}`); ask(); }).observe(stack);
  new IntersectionObserver(es => { st.seen = es[0].isIntersecting; if (st.seen) ask(); }).observe(stack);
  if (stage) LOOK.stages.push(stage);
  LOOK.repaint.push(ask);
  set(-1);
  window.__look = { set, stage, cur, state: st, open: () => open, rig: r };
  return { open: key => set(TOPICS.findIndex(t => t.key === key)) };
})();
// "Make yours" and "Change it" take you to the closer look with its first line open
document.addEventListener('click', e => { const a = e.target.closest('[data-open]'); if (a) LOOKAT.open(a.dataset.open); });

/* ── C · Rendered sheet: the four views under one light, laid out in cells so they hold together at any width. ── */
(function renderedSheet() {
  const host = $('c-host'), canvas = $('c-gl'), cells = [...host.querySelectorAll('.cells i')];
  const stage = makeStage(canvas, $('c-note')); if (!stage) return;
  const POSE = [90, 0, -90, 180];
  let raf = 0, seen = false;
  const draw = () => {
    raf = 0; const H = host.getBoundingClientRect(); if (!H.width) return;
    const rs = cells.map(c => c.getBoundingClientRect()), s = Math.min(...rs.map(b => Math.min((b.width - 8) / (W + 6), (b.height - 8) / (L + 6))));
    stage.draw(rs.map((b, i) => ({ R: rot(POSE[i], 0), s, cx: b.left - H.left + b.width / 2, cy: b.top - H.top + b.height / 2 })), H.width, H.height);
  };
  const ask = () => { if (!raf && seen) raf = requestAnimationFrame(draw); };
  new ResizeObserver(ask).observe(host);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; ask(); }).observe(host);
  LOOK.stages.push(stage); LOOK.repaint.push(ask);
  window.__c = { stage, draw };
})();

/* ── D · Rendered, turning: a drag turns it; the pointer carries the lamp; the words beside it say what the light is. ── */
(function renderedTurning() {
  const svg = $('d-svg'), canvas = $('d-gl'), words = $('d-words');
  const stage = makeStage(canvas, $('d-note'));
  let seen = false, last = null, t = null;
  const r = rig(svg, () => t && t.ask());
  const tick = now => { const st = t.state, o = r.step(now, rot(st.yaw, st.pitch), t.scale(), st.w / 2, st.h / 2, seen, st.dragging || !!st.anim); last = o; return o.more; };
  t = turntable(svg, stationsOf('d'), stage ? (v, w, h) => stage.draw(v, w, h, last && last.lampAt, last && last.markAt) : null, stage ? tick : null);
  new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) t.ask(); }).observe(svg);
  if (stage) LOOK.stages.push(stage);
  LOOK.repaint.push(() => t.ask());

  // the words: the light said in full, its three strengths, the lamp, the mark's own light, how bright
  const lead = document.createElement('p'); lead.className = 'lead'; lead.setAttribute('aria-live', 'polite'); words.appendChild(lead);
  const pick = document.createElement('div'); words.appendChild(pick);
  radios(pick, 'Light', LIGHTS, 'swatches', drawLight, () => LIGHTS[LOOK.mode], l => { LOOK.mode = l.key; }, false);
  const flip = (label, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'flip'; b.setAttribute('aria-pressed', String(on)); b.innerHTML = `<span class="box" aria-hidden="true"></span>${label}`; return b; };
  const sw = flip('Lamp', LOOK.on), ms = flip('Mark plays by itself', LOOK.markSelf);
  const dial = document.createElement('label'); dial.className = 'dial';
  dial.innerHTML = '<span>Brightness</span><input type="range" min="0" max="2" step="0.01" value="1">';
  const range = dial.querySelector('input');
  words.append(sw, ms, dial);
  range.addEventListener('input', e => { LOOK.gain = +e.target.value; applyLook(); });
  const lit = () => { const any = LOOK.on || LOOK.markSelf; range.disabled = !any; dial.classList.toggle('off', !any); applyLook(); };
  sw.addEventListener('click', () => { LOOK.on = !LOOK.on; sw.setAttribute('aria-pressed', String(LOOK.on)); lit(); });
  ms.addEventListener('click', () => { LOOK.markSelf = !LOOK.markSelf; ms.setAttribute('aria-pressed', String(LOOK.markSelf)); lit(); });
  SYNC.push(() => {
    const how = LOOK.on ? ', carried by your pointer.' : LOOK.markSelf ? ', kept by the mark itself.' : '. The lamp is off.';
    lead.textContent = capital(LIGHT_SAID[LOOK.mode]) + how;
    range.style.setProperty('--v', (range.value / 2 * 100).toFixed(1) + '%');
  });
  range.addEventListener('input', () => range.style.setProperty('--v', (range.value / 2 * 100).toFixed(1) + '%'));
  window.__d = { ...t, stage, rig: r, lamp: sw, mark: ms, range };
})();

/* ── E · The mark, close: one specimen on its plate. The light is the inlay's rounded edge reflecting the lamp. ── */
(function markClose() {
  const canvas = $('e-gl'), note = $('e-note'), said = $('e-light');
  SYNC.push(() => { said.textContent = capital(LIGHT_SAID[LOOK.mode]) + '.'; });
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) { note.hidden = false; return; }
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uLamp; uniform float uH, uGain, uMode;
out vec4 o;
${TURN_GLSL}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;
  vec2 p = (uv - .5) * vec2(34. * uRes.x / uRes.y, 34.), L = uLamp;     // 34 mm from the plate's top to its foot
  float sd, rim; vec3 gl, bloom; turn(p, L, uH, uMode, max(.11, .7 * length(fwidth(p))), sd, rim, gl, bloom);
  vec2 vp = (L - p) / uH; float d = length(L - p);
  vec3 plate = vec3(.082, .082, .078);                                   // the plate's own near-black
  vec3 col = plate + vec3(.15, .152, .156) * pow(smoothstep(16., 2., d), 1.6) * uGain;
  float aa = fwidth(sd), inside = smoothstep(aa, -aa, sd);
  vec3 face = vec3(.125, .125, .13) + vec3(.55) * exp(-dot(vp, vp) / .045) * uGain;
  col = mix(col, face, inside) + vec3(rim * .07) + gl * 1.3 * uGain;
  if (uMode > .5 && uMode < 1.5) col += min(bloom, vec3(1.5)) * .3 * uGain;
  o = vec4(clamp(col, 0., 1.), 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
  catch (err) { note.hidden = false; console.error('The mark, close:', err.message); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(prog); const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), uRes = U('uRes'), uLamp = U('uLamp'), uH = U('uH'), uGain = U('uGain'), uMode = U('uMode');
  const REST = [-12, -15], st = { x: REST[0], y: REST[1], tx: REST[0], ty: REST[1], over: false, seen: false, lost: false, raf: 0, last: 0, idle: 0, gain: 1 };
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * k), h = Math.round(r.height * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const paint = () => { if (st.lost) return; size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform2f(uLamp, st.x, st.y); gl.uniform1f(uH, 26); gl.uniform1f(uGain, st.gain); gl.uniform1f(uMode, LOOK.mode); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const frame = now => {
    st.raf = 0; const dt = Math.min(.05, (now - (st.last || now)) / 1000); st.last = now;
    const carried = st.over && LOOK.on, playing = !carried && LOOK.markSelf && !STILL.matches && st.seen;
    if (playing) { st.idle += dt; const a = st.idle * (Math.PI * 2 / 9); st.tx = Math.cos(a - 2.25) * 19; st.ty = Math.sin(a - 2.25) * 19; }   // once round in nine seconds
    else if (!carried) { st.tx = REST[0]; st.ty = REST[1]; }
    const k = STILL.matches ? 1 : 1 - Math.exp(-dt / .11);
    st.x += (st.tx - st.x) * k; st.y += (st.ty - st.y) * k;
    paint();
    if (playing || Math.hypot(st.tx - st.x, st.ty - st.y) > .02) ask(); else st.last = 0;
  };
  const ask = () => { if (!st.raf && !st.lost && st.seen) st.raf = requestAnimationFrame(frame); };
  const aim = e => { if (e.pointerType === 'touch') return; const r = canvas.getBoundingClientRect(), mmPx = 34 / r.height; st.tx = (e.clientX - r.left - r.width / 2) * mmPx; st.ty = (e.clientY - r.top - r.height / 2) * mmPx; st.over = true; ask(); };
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerleave', () => { st.over = false; st.idle = 0; ask(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.lost = true; note.hidden = false; });
  new IntersectionObserver(es => { st.seen = es[0].isIntersecting; if (st.seen) ask(); }).observe(canvas);
  new ResizeObserver(() => { if (!st.raf) paint(); }).observe(canvas);
  LOOK.repaint.push(() => { if (!st.raf) paint(); ask(); });
  window.__e = { gain: v => { st.gain = v; if (!st.raf) paint(); }, at: (x, y) => { st.over = true; st.x = st.tx = x; st.y = st.ty = y; paint(); }, state: st };
})();

/* ── Yours: the phone you made, said once, and the address that brings it back. ── */
(function yours() {
  const said = $('yours-sentence'), copy = $('copy-link'), receipt = $('copy-receipt'); let t = 0;
  SYNC.push(() => { said.textContent = lookSentence(); });
  copy.addEventListener('click', async () => {          // it says Copied only once the address is really on the clipboard
    let ok = false; try { await navigator.clipboard.writeText(location.href); ok = true; } catch (err) { ok = false; }
    receipt.textContent = ok ? 'Copied.' : 'Not copied: this browser kept the clipboard closed. The address bar holds the same link.';
    clearTimeout(t); t = setTimeout(() => { receipt.textContent = ''; }, ok ? 2200 : 6000);
  });
})();

/* ── The bar: the chapter you are in is underlined. ── */
(function whereYouAre() {
  const links = [...document.querySelectorAll('.chapters a')], parts = [...document.querySelectorAll('[data-chapter]')];
  let raf = 0;
  const mark = () => {
    raf = 0; const line = innerHeight * 0.42; let here = parts[0].dataset.chapter;
    for (const p of parts) if (p.getBoundingClientRect().top <= line) here = p.dataset.chapter;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) here = 'yours';     // the last chapter, once the page has ended
    links.forEach(a => { if (a.dataset.for === here) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(mark); }, { passive: true });
  addEventListener('resize', mark); mark();
})();

LOOK.repaint.push(() => SYNC.forEach(fn => fn()));
readHash(); applyLook();
addEventListener('hashchange', () => { readHash(); applyLook(); });
