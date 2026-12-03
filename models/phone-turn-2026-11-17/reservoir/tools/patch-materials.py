import sys, pathlib
root = pathlib.Path(sys.argv[1]); f = root / 'iphone-17-pro-drawing/index.html'; s = f.read_text()
def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:70])
    s = s.replace(old, new)
p7b = (root / 'tools/part7b.js').read_text(); p11 = (root / 'tools/part11.js').read_text()

# css
rep(""".dial input:focus-visible{outline:1.5px solid #141414;outline-offset:3px}
""", """.dial input:focus-visible{outline:1.5px solid #141414;outline-offset:3px}
.cards.right{left:auto;right:18px}
.lampswitch+.lampswitch{margin-top:9px;padding-top:0;border-top:0}
.words{display:flex;justify-content:space-between;margin-top:13px;padding-top:11px;border-top:1px solid rgba(20,20,20,.12)}
.words button{font:inherit;font-size:13px;color:rgba(20,20,20,.5);background:none;border:0;border-bottom:1px solid transparent;border-radius:0;padding:0 0 2px;cursor:pointer}
.words button[aria-checked="true"]{color:#141414;border-bottom-color:#141414}
.words button:focus-visible{outline:1.5px solid #141414;outline-offset:3px}
/* the interior, as a sheet and close */
.sheet7{position:relative;aspect-ratio:1720 / 548;min-width:1180px}
.sheet7 canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.pick{position:absolute;top:0;bottom:0;display:flex;align-items:flex-end;justify-content:center;border:0;border-radius:0;background:none;padding:0 0 15px;font:inherit;font-size:13px;color:var(--soft);cursor:pointer}
.pick span{padding-bottom:3px;border-bottom:1px solid transparent}
.pick[aria-checked="true"] span{color:var(--ink);border-bottom-color:var(--ink)}
.pick:focus-visible,.tile:focus-visible{outline:1.5px solid var(--ink);outline-offset:-3px}
.tiles{position:relative;display:grid;grid-template-columns:repeat(7,1fr);gap:1px;max-width:1240px}
.tiles canvas{position:absolute;left:0;top:0;width:100%;display:block;pointer-events:none}
.tile{position:relative;border:0;border-radius:0;background:none;padding:0;font:inherit;font-size:13px;color:var(--soft);text-align:left;cursor:crosshair}
.tile i{display:block;aspect-ratio:1}
.tile span{display:inline-block;margin-top:8px;padding-bottom:3px;border-bottom:1px solid transparent}
.tile[aria-checked="true"] span{color:var(--ink);border-bottom-color:var(--ink)}
""")

# html
rep("""    <div class="cards" id="d-cards"></div>
""", """    <div class="cards" id="d-cards"></div>
    <div class="cards right" id="d-cards-r"></div>
""")
rep("""  </div></div>
</section>

<section>
  <div class="bar">
    <h2>E · The mark, close</h2>""", """  </div></div>
  <ul class="notes">
    <li>Anodised and Silicone are after what Apple says this phone and its case are made of: an aluminium body, a silicone case. How each answers light is ours; no colour or finish of Apple's is used.</li>
  </ul>
</section>

<section>
  <div class="bar">
    <h2>E · The mark, close</h2>""")
rep("""
<script src="three.bundle.js"></script>""", """
<section>
  <div class="bar"><h2>F · Interior sheet</h2></div>
  <div class="frame"><div class="sheet7" id="f-sheet" role="radiogroup" aria-label="Interior">
    <canvas id="f-gl" aria-hidden="true"></canvas>
    <p class="gone" id="f-note" hidden>No render here: this browser gave no WebGL.</p>
  </div></div>
  <ul class="notes">
    <li>The back, once for each thing its panel can be made of.</li>
    <li>Six are after cabin materials you brought: a knit, a reconstructed birch, a flax composite, aluminium, steel, ash. Each is drawn in code from how the stuff is made, a colour and a height: no photograph, and nothing of a car maker's.</li>
  </ul>
</section>

<section>
  <div class="bar"><h2>G · The interior, close</h2></div>
  <div class="tiles" id="g-tiles" role="radiogroup" aria-label="Interior, close"><canvas id="g-gl" aria-hidden="true"></canvas></div>
  <p class="gone" id="g-note" hidden style="position:static">No render here: this browser gave no WebGL.</p>
  <ul class="notes">
    <li>Twenty-six millimetres of each, under the lamp your pointer carries.</li>
  </ul>
</section>

<script src="three.bundle.js"></script>""")

# materials
rep("""const LIGHTS = [{ key: 0, name: 'Hairline' }, { key: 1, name: 'With bloom' }, { key: 2, name: 'With a faint spectrum' }];
""", """const LIGHTS = [{ key: 0, name: 'Hairline' }, { key: 1, name: 'With bloom' }, { key: 2, name: 'With a faint spectrum' }];
""" + p7b)

# stage
rep("""    for (const k in ms) { const mat = this.mats[k] = new THREE.MeshPhysicalMaterial(KIT[k]); this.model.add(new THREE.Mesh(ms[k].geometry(), mat)); }
""", """    for (const k in ms) { const mat = this.mats[k] = new THREE.MeshPhysicalMaterial(KIT[k]), mesh = new THREE.Mesh(ms[k].geometry(), mat); this.model.add(mesh); if (k === 'back') this.panel = mesh; }
    { const g = this.panel.geometry, P = g.getAttribute('position'), uv = []; for (let i = 0; i < P.count; i++) uv.push(P.getX(i), P.getY(i)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }   // the panel's own millimetres, for a material's structure
    this.backs = new Map(); this.p = PAINTS[0]; this.inner = INNERS[0];   // one panel material for each interior this stage has shown
""")
rep("this.w = this.h = 0; this.lost = false; this.gain = 1;", "this.w = this.h = 0; this.lost = false; this.gain = 1; this.markGain = 1;")
a = s.index("  paint(p) {                                          // one paint:"); b = s.index("  draw(views, w, h, lamp) {")
s = s[:a] + """  dress(p, shell, inner) {                            // a paint, what the shell is made of, what the panel is made of; the kit stays
    const m = this.mats, f = m.frame; this.p = p; this.inner = inner;
    f.color.set(p.paint); f.metalness = 0.55; f.roughness = FINISH[p.finish].frame; f.sheen = 0;
    if (shell.key === 'anodised') { f.color.set(toward(p.paint, 1, 0.05)); f.metalness = 0.95; f.roughness = 0.5; }   // blasted, then anodised: all metal, no gloss
    if (shell.key === 'silicone') { f.metalness = 0; f.roughness = 0.88; f.sheen = 0.7; f.sheenRoughness = 0.55; f.sheenColor.set(toward(p.paint, 1, 0.45)); }   // soft to the touch: no mirror, a pale bloom toward its edges
    m.ring.color.set(toward(p.paint, 1, 0.06)); m.ctrl.color.set(toward(p.paint, 0, 0.1));
    for (const [k, b] of this.backs) b.face = markFace(dressBack(b.mat, INNERS.find(it => it.key === k), p), k, p);
  }
  backFor(inner) { let b = this.backs.get(inner.key); if (!b) { b = { mat: new THREE.MeshPhysicalMaterial(KIT.back) }; b.face = markFace(dressBack(b.mat, inner, this.p), inner.key, this.p); this.backs.set(inner.key, b); } return b; }
  light(mode, gain, markGain) { this.mark.uniforms.uMode.value = mode; this.mark.uniforms.uGain.value = this.markGain = markGain; this.gain = gain; this.lamp.intensity = LAMP_POWER * gain; }
""" + s[b:]
rep("  draw(views, w, h, lamp) {", "  draw(views, w, h, lamp, markLamp) {                  // markLamp: where the mark's own light is, when it is not the lamp's")
rep("      const { R, s, cx, cy } = v, lp = v.lamp || lamp || restLamp(R);\n", """      const { R, s, cx, cy } = v, lp = v.lamp || lamp || restLamp(R), mp = !v.lamp && markLamp || lp, b = this.backFor(v.inner || this.inner);
      this.panel.material = b.mat; this.mark.uniforms.uFace.value.set(...b.face);
""")
rep("const lm = [R[0] * lp[0] + R[3] * lp[1] + R[6] * lp[2], R[1] * lp[0] + R[4] * lp[1] + R[7] * lp[2], R[2] * lp[0] + R[5] * lp[1] + R[8] * lp[2]];   // the lamp, in the phone's own space",
    "const lm = [R[0] * mp[0] + R[3] * mp[1] + R[6] * mp[2], R[1] * mp[0] + R[4] * mp[1] + R[7] * mp[2], R[2] * mp[0] + R[5] * mp[1] + R[8] * mp[2]];   // the mark's light, in the phone's own space")
rep("  bounds(views, w, h, lamp) {", "  bounds(views, w, h, lamp, markLamp) {")
rep("    this.draw(views, w, h, lamp); const gl", "    this.draw(views, w, h, lamp, markLamp); const gl")

# look
rep("const LOOK = { paint: PAINTS[0], mode: 0, gain: 1, on: true, stages: [], repaint: [] };", "const LOOK = { paint: PAINTS[0], shell: SHELLS[0], inner: INNERS[0], mode: 0, gain: 1, on: true, markSelf: true, stages: [], repaint: [] };")
rep("""  const power = LOOK.on ? LOOK.gain : 0;              // the lamp off is the lamp at nothing: the studio's own light stays
  for (const s of LOOK.stages) { s.paint(p); s.light(LOOK.mode, power); }
  if (window.__e) window.__e.gain(power);
""", """  const power = LOOK.on ? LOOK.gain : 0;              // the lamp off is the lamp at nothing: the studio's own light stays
  const markPower = LOOK.on || LOOK.markSelf ? LOOK.gain : 0;   // the mark can keep its light when the lamp is off
  for (const s of LOOK.stages) { s.dress(p, LOOK.shell, LOOK.inner); s.light(LOOK.mode, power, markPower); }
  if (window.__e) window.__e.gain(markPower);
""")

# card: let others set what is picked
rep("  set(Math.max(0, items.findIndex(it => it === picked)), false); host.appendChild(c); return c;", "  set(Math.max(0, items.findIndex(it => it === picked)), false); host.appendChild(c); c.pick = it => set(Math.max(0, items.indexOf(it)), false); return c;")

# D: the mark's own light
rep("  const lamp = { x: 0, y: 0, tx: 0, ty: 0, set: false, over: false, px: 0, py: 0, self: true, seen: false, last: 0, idle: 0 };\n",
    "  const lamp = { x: 0, y: 0, tx: 0, ty: 0, set: false, over: false, px: 0, py: 0, self: true, seen: false, last: 0, idle: 0 };\n  const own = { w: 0, idle: 0, x: 0, y: 0 };            // the mark's own light, and how far the mark has gone over to it\n")
rep("    const more = playing || Math.hypot(lamp.tx - lamp.x, lamp.ty - lamp.y) > 0.02; if (!more) lamp.last = 0; return more;\n", """    // the mark's own light: when nobody is carrying a lit lamp, it goes round the mark by itself, once in seven seconds
    const mine = LOOK.markSelf && !(LOOK.on && (lamp.over || playing)), turning = mine && facing && lamp.seen && !still.matches && !st.dragging && !st.anim;
    if (turning) own.idle += dt;
    const b = own.idle * (Math.PI * 2 / 7) + 2.25; own.w += ((mine ? 1 : 0) - own.w) * (still.matches ? 1 : 1 - Math.exp(-dt / 0.25));
    own.x = lamp.x + (mark[0] + Math.cos(b) * 12 - lamp.x) * own.w; own.y = lamp.y + (mark[1] + Math.sin(b) * 12 - lamp.y) * own.w;
    const more = playing || turning || Math.abs((mine ? 1 : 0) - own.w) > 0.01 || Math.hypot(lamp.tx - lamp.x, lamp.ty - lamp.y) > 0.02; if (!more) lamp.last = 0; return more;
""")
rep("stage ? (v, w, h) => stage.draw(v, w, h, [lamp.x, lamp.y, LAMP_Z]) : null", "stage ? (v, w, h) => stage.draw(v, w, h, [lamp.x, lamp.y, LAMP_Z], [own.x, own.y, LAMP_Z]) : null")
a = s.index("  // the cards: Body, as a paint chart;"); b = s.index("  window.__d = { ...t, stage, lamp,")
s = s[:a] + """  // the cards. Left: Body, a paint chart, and what the shell is made of; Interior, what the panel is made of.
  // Right: Light, the three you kept, the lamp, the mark's own light, and how bright.
  const host = document.getElementById('d-cards'), hostR = document.getElementById('d-cards-r');
  const bc = card(host, 'Body', PAINTS.map(p => Object.assign(p, { draw: b => { b.style.background = p.paint; } })), LOOK.paint, p => { LOOK.paint = p; applyLook(); });
  const words = document.createElement('div'); words.className = 'words'; words.setAttribute('role', 'radiogroup'); words.setAttribute('aria-label', 'Shell');
  const wb = SHELLS.map(sh => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.textContent = sh.name; b.addEventListener('click', () => { LOOK.shell = sh; applyLook(); }); words.appendChild(b); return b; });
  words.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = clamp(SHELLS.indexOf(LOOK.shell) + d, 0, SHELLS.length - 1); LOOK.shell = SHELLS[j]; applyLook(); wb[j].focus(); });
  bc.appendChild(words);
  let glassChip = null;
  const ic = card(host, 'Interior', INNERS.map(it => Object.assign(it, { draw: b => { if (it.key === 'glass') glassChip = b; else b.style.background = `url(${chip(it)}) center / cover`; } })), LOOK.inner, it => { LOOK.inner = it; applyLook(); });
  LOOK.repaint.push(() => { wb.forEach((b, i) => { const on = SHELLS[i] === LOOK.shell; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }); ic.pick(LOOK.inner); glassChip.style.background = glassTone(LOOK.paint); });
  const arc = 'M9 8 A30 30 0 0 0 39 38', pic = inner => b => { b.style.background = '#161617'; b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`; };
  const lights = [
    pic(`<path d="${arc}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`),
    pic(`<path d="${arc}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28" style="filter:blur(3px)"/><path d="${arc}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`),
    pic(`<defs><linearGradient id="spectrum" x1="9" y1="8" x2="39" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6ea8ff"/><stop offset=".35" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><path d="${arc}" fill="none" stroke="url(#spectrum)" stroke-width="1.6" stroke-linecap="round"/>`),
  ];
  const lc = card(hostR, 'Light', LIGHTS.map((l, i) => Object.assign(l, { draw: lights[i] })), LIGHTS[0], l => { LOOK.mode = l.key; applyLook(); });
  const flip = (label, on) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'lampswitch'; b.setAttribute('aria-pressed', String(on)); b.innerHTML = `<span class="box"></span>${label}`; return b; };
  const sw = flip('Lamp', LOOK.on), ms = flip('Mark plays by itself', LOOK.markSelf);
  const dial = document.createElement('label'); dial.className = 'dial';
  dial.innerHTML = '<span>Brightness</span><input type="range" min="0" max="2" step="0.01" value="1">';
  const range = dial.querySelector('input');
  range.addEventListener('input', e => { LOOK.gain = +e.target.value; applyLook(); });
  const lit = () => { const any = LOOK.on || LOOK.markSelf; range.disabled = !any; dial.classList.toggle('off', !any); own.idle = 0; applyLook(); };   // the slider has something to set while either is on
  sw.addEventListener('click', () => { LOOK.on = !LOOK.on; sw.setAttribute('aria-pressed', String(LOOK.on)); lit(); });
  ms.addEventListener('click', () => { LOOK.markSelf = !LOOK.markSelf; ms.setAttribute('aria-pressed', String(LOOK.markSelf)); lit(); });
  lc.append(sw, ms, dial);
""" + s[b:]
rep("window.__d = { ...t, stage, lamp, bounds: () => { const st = t.state, s = t.scale(); return stage.bounds([{ R: rot(st.yaw, st.pitch), s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h, [lamp.x, lamp.y, LAMP_Z]); } };",
    "window.__d = { ...t, stage, lamp, own, bounds: () => { const st = t.state, s = t.scale(); return stage.bounds([{ R: rot(st.yaw, st.pitch), s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h, [lamp.x, lamp.y, LAMP_Z]); } };")

# F and G
rep("})();\napplyLook();\n</script>", "})();\n" + p11 + "applyLook();\n</script>")
f.write_text(s); print('ok', len(s))
