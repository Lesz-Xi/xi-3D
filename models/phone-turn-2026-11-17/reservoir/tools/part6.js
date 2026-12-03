/* ───────────────────────── 6. Turning ─────────────────────────
   One authority over the view at a time: a drag, the keys, or a station you chose.
   onFrame, when given, is told each view so a render can be drawn under the lines. */
function turntable(svg, buttons, onFrame) {
  defs(svg);
  const view = new View(el('g', {}, svg), null);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const st = { yaw: -142, pitch: 24, w: 0, h: 0, raf: 0, anim: null };
  const norm = a => ((a + 180) % 360 + 360) % 360 - 180;
  const draw = () => {
    st.raf = 0;
    if (st.anim) {
      const k = Math.min(1, (performance.now() - st.anim.t0) / st.anim.ms), e = 1 - Math.pow(1 - k, 4);
      st.yaw = st.anim.y0 + st.anim.dy * e; st.pitch = st.anim.p0 + (st.anim.p1 - st.anim.p0) * e;
      if (k >= 1) st.anim = null; else ask();
    }
    if (!st.w) return;
    const s = Math.min(st.h / (L + 96), st.w / (W + 150)), R = rot(st.yaw, st.pitch);
    view.render(R, s, st.w / 2, st.h / 2);
    if (onFrame) onFrame([{ R, s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h);
    for (const b of buttons) b.setAttribute('aria-pressed', String(Math.abs(norm(st.yaw - +b.dataset.yaw)) < 0.5 && Math.abs(st.pitch - +b.dataset.pitch) < 0.5));
  };
  const ask = () => { if (!st.raf) st.raf = requestAnimationFrame(draw); };
  const go = (yaw, pitch, ms = 700) => {
    const dy = norm(yaw - st.yaw);
    if (still.matches || ms === 0) { st.anim = null; st.yaw = norm(yaw); st.pitch = pitch; }
    else st.anim = { t0: performance.now(), ms, y0: st.yaw, dy, p0: st.pitch, p1: pitch };
    ask();
  };
  buttons.forEach(b => b.addEventListener('click', () => go(+b.dataset.yaw, +b.dataset.pitch)));
  let drag = null;
  svg.addEventListener('pointerdown', e => { if (e.button) return; st.anim = null; drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => { if (!drag) return; st.yaw = drag.yaw - (e.clientX - drag.x) * 0.42; st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.3, -42, 42); ask(); });
  const drop = () => {
    if (!drag) return; drag = null;
    const face = Math.round(st.yaw / 90) * 90;       // let go near a face, and it comes square to you
    if (Math.abs(st.yaw - face) < 16 && Math.abs(st.pitch) < 14) go(face, 0, 420); else { st.yaw = norm(st.yaw); ask(); }
  };
  svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);
  svg.addEventListener('keydown', e => {
    const k = e.key; if (!k.startsWith('Arrow')) return; e.preventDefault();
    const face = Math.round(st.yaw / 90) * 90;
    if (k === 'ArrowLeft') go(face + 90, 0); else if (k === 'ArrowRight') go(face - 90, 0);
    else go(st.yaw, clamp(Math.round(st.pitch / 12) * 12 + (k === 'ArrowUp' ? 12 : -12), -36, 36), 300);
  });
  new ResizeObserver(() => { const r = svg.getBoundingClientRect(); st.w = r.width; st.h = r.height; svg.setAttribute('viewBox', `0 0 ${f(r.width)} ${f(r.height)}`); ask(); }).observe(svg);
  return { go: (y, p) => go(y, p, 0), state: st, drawNow: draw, view };
}
const stationsOf = id => [...document.querySelectorAll(`.stations[data-for="${id}"] button[data-yaw]`)];
window.__turn = turntable(document.getElementById('turn'), stationsOf('turn'));

/* ───────────────────────── 7. The same model as surfaces ─────────────────────────
   The drawing reads the model's edges. A render reads its surfaces: the same generators,
   emitting triangles with normals. What Apple gives no figure for is authored here and
   named so: the bevels, the lens barrels and their glass, the back's glass panel. */
class Mesher {
  constructor() { this.P = []; this.N = []; this.I = []; }
  v(p, n) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); return this.P.length / 3 - 1; }
  tri(a, b, c) {                                     // wound to agree with its normals
    const P = this.P, N = this.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
    if (cx * nx + cy * ny + cz * nz < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  }
  strip(A, B) { const n = A.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; this.tri(A[i], A[j], B[j]); this.tri(A[i], B[j], B[i]); } }
  fan(Rg, c) { const n = Rg.length; for (let i = 0; i < n; i++) this.tri(c, Rg[i], Rg[(i + 1) % n]); }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setIndex(this.I); return g; }
}
const loopNormals = pts => { const c = [0, 0]; pts.forEach(p => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; }); return pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; let nx = b[1] - a[1], ny = -(b[0] - a[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; return nx * (p[0] - c[0]) + ny * (p[1] - c[1]) < 0 ? [-nx, -ny] : [nx, ny]; }); };
const mid2 = pts => { const c = [0, 0]; pts.forEach(p => { c[0] += p[0] / pts.length; c[1] += p[1] / pts.length; }); return c; };
// extruded along z (the back's parts) or along x (the buttons)
const zPlace = (x, y, h) => M(x, y, h), zN = (nx, ny) => [nx, -ny, 0], xPlace = (y, z, h) => M(h, y, z), xN = (ny, nz) => [0, -ny, nz];
function prism(m, loop, place, nplace, axisN, h0, h1, bevel) {
  const n2 = loopNormals(loop), hb = h1 - Math.sign(h1 - h0) * bevel;
  m.strip(loop.map((p, i) => m.v(place(p[0], p[1], h0), nplace(...n2[i]))), loop.map((p, i) => m.v(place(p[0], p[1], hb), nplace(...n2[i]))));
  const top = loop.map((p, i) => [p[0] - n2[i][0] * bevel, p[1] - n2[i][1] * bevel]);
  const bn = i => { const q = nplace(...n2[i]), v = [q[0] + axisN[0], q[1] + axisN[1], q[2] + axisN[2]], l = Math.hypot(...v); return v.map(x => x / l); };
  m.strip(loop.map((p, i) => m.v(place(p[0], p[1], hb), bn(i))), top.map((p, i) => m.v(place(p[0], p[1], h1), bn(i))));
  const c = mid2(top); m.fan(top.map(p => m.v(place(p[0], p[1], h1), axisN)), m.v(place(c[0], c[1], h1), axisN));
}
// a flat face; dome leans its normals outward toward the rim, as a lens's glass curves
function face(m, loop, place, nplace, axisN, h, dome = 0) {
  const c = mid2(loop), cs = Math.cos(dome), sn = Math.sin(dome);
  m.fan(loop.map(p => { const dx = p[0] - c[0], dy = p[1] - c[1], l = Math.hypot(dx, dy) || 1, r = nplace(dx / l, dy / l); return m.v(place(p[0], p[1], h), [axisN[0] * cs + r[0] * sn, axisN[1] * cs + r[1] * sn, axisN[2] * cs + r[2] * sn]); }), m.v(place(c[0], c[1], h), axisN));
}
function buildMeshers() {
  const ms = {}, use = k => ms[k] || (ms[k] = new Mesher()), n = PROF.length, GI = 45;   // PROF[45] is the glass's edge
  const ring = (m, i) => {
    const [d, z] = PROF[i], a = PROF[Math.max(i - 1, 0)], b = PROF[Math.min(i + 1, n - 1)], dd = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dd, dz) || 1;
    return inset(d).map((p, j) => m.v(M(p[0], p[1], z), [dz / l * ON[j][0], -dz / l * ON[j][1], dd / l]));
  };
  const cap = (m, i, nz) => { const [d, z] = PROF[i]; m.fan(inset(d).map(p => m.v(M(p[0], p[1], z), [0, 0, nz])), m.v(M(W / 2, L / 2, z), [0, 0, nz])); };
  { const m = use('frame'); let prev = ring(m, 0); for (let i = 1; i <= GI; i++) { const cur = ring(m, i); m.strip(prev, cur); prev = cur; } cap(m, 0, -1); }
  { const m = use('glass'); let prev = ring(m, GI); for (let i = GI + 1; i < n; i++) { const cur = ring(m, i); m.strip(prev, cur); prev = cur; } cap(m, n - 1, 1); }
  const back = [0, 0, -1], e = 0.012;                // faces laid on a surface sit a hair proud of it
  prism(use('frame'), plateauLoop, zPlace, zN, back, ZB, ZP, 0.5);
  face(use('back'), rrect(4.3, 50.4, W - 4.3, L - 4.3, 10), zPlace, zN, back, ZB - e);
  for (const [cx, cy] of CAMS) {
    prism(use('ring'), circle(cx, cy, LENS.r, 96), zPlace, zN, back, ZP, ZL, 0.45);
    face(use('dark'), circle(cx, cy, 6.95), zPlace, zN, back, ZL - e);
    face(use('lens'), circle(cx, cy, 6.3), zPlace, zN, back, ZL - 2 * e, 0.30);
    face(use('iris'), circle(cx, cy, 3.5), zPlace, zN, back, ZL - 3 * e, 0.5);
    face(use('pupil'), circle(cx, cy, 1.5, 32), zPlace, zN, back, ZL - 4 * e);
  }
  face(use('flash'), circle(...FLASH.c, FLASH.r), zPlace, zN, back, ZP - e, 0.35);
  face(use('flashCore'), circle(...FLASH.c, 1.5, 32), zPlace, zN, back, ZP - 2 * e);
  face(use('lens'), circle(...SENSOR.c, SENSOR.r), zPlace, zN, back, ZP - e, 0.3);
  face(use('pupil'), circle(...MIC.c, MIC.r, 24), zPlace, zN, back, ZP - e);
  for (const b of LEFT_BTNS) prism(use('frame'), stadium(b.cy, 0, b.half, b.w), xPlace, xN, [-1, 0, 0], 0, -PROUD, 0.15);
  prism(use('frame'), stadium(SIDE_BTN.cy, 0, SIDE_BTN.half, SIDE_BTN.w), xPlace, xN, [1, 0, 0], W, W + PROUD, 0.15);
  face(use('ctrl'), stadium(CAM_CTRL.cy, 0, CAM_CTRL.half, CAM_CTRL.w), xPlace, xN, [1, 0, 0], W + e);
  return ms;
}
/* A colourway is a table: one row a material. Beige is ours; Apple sells none. */
const BEIGE = {
  frame: { color: '#cbb89d', metalness: 1, roughness: 0.44 },
  ring: { color: '#d3c2a8', metalness: 1, roughness: 0.2 },
  back: { color: '#e3d7c3', metalness: 0, roughness: 0.6 },
  glass: { color: '#050505', metalness: 0, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 },
  dark: { color: '#1b1915', metalness: 0, roughness: 0.55 },
  lens: { color: '#07070a', metalness: 0, roughness: 0.03, clearcoat: 1, clearcoatRoughness: 0.02 },
  iris: { color: '#0d0e16', metalness: 0, roughness: 0.1, clearcoat: 1 },
  pupil: { color: '#020202', metalness: 0, roughness: 0.35 },
  flash: { color: '#f0e9d8', metalness: 0, roughness: 0.35 },
  flashCore: { color: '#e6d39b', metalness: 0, roughness: 0.4 },
  ctrl: { color: '#b9a68c', metalness: 0, roughness: 0.12, clearcoat: 1 },
};
/* The studio, drawn in code: soft lights round the camera's axis, tall strips to the sides.
   The phone turns under it, as on a turntable; the lights and the camera stay. */
function studio() {
  const s = new THREE.Scene(), lamp = (w, h, x, y, z, i, t = [1, 0.97, 0.93]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(i * t[0], i * t[1], i * t[2]); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(70, 70, 70), new THREE.MeshBasicMaterial({ side: THREE.BackSide })); room.material.color.setRGB(0.5, 0.48, 0.44); s.add(room);
  lamp(14, 24, -12, 2, 17, 3.0); lamp(14, 24, 12, 2, 17, 3.0);     // either side of the camera
  lamp(30, 8, 0, 19, 8, 3.6);                                      // above
  lamp(4, 28, -24, 0, -1, 6.5); lamp(4, 28, 24, 0, -1, 6.5);       // strips
  lamp(34, 22, 0, 0, -26, 1.1);                                    // behind, for the far edges
  lamp(44, 44, 0, -22, 0, 0.85);                                   // floor
  return s;
}
class Stage {
  constructor(canvas, theme) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.autoClear = false; r.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(studio(), 0.02).texture; pm.dispose(); this.scene.environment = this.env;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000); this.cam.position.z = 500;
    this.model = new THREE.Group(); this.model.matrixAutoUpdate = false; this.scene.add(this.model);
    const ms = buildMeshers(); this.mats = {};
    for (const k in ms) { const mat = this.mats[k] = new THREE.MeshPhysicalMaterial(theme[k]); this.model.add(new THREE.Mesh(ms[k].geometry(), mat)); }
    this.w = this.h = 0; this.lost = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new Event('stage-lost')); });
  }
  draw(views, w, h) {
    if (this.lost || !w || !h) return; const r = this.r;
    if (w !== this.w || h !== this.h) { r.setSize(w, h, false); this.w = w; this.h = h; }
    r.clear();
    for (const { R, s, cx, cy } of views) {
      this.model.matrix.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1); this.model.matrixWorldNeedsUpdate = true;
      const c = this.cam; c.left = -cx / s; c.right = (w - cx) / s; c.top = cy / s; c.bottom = -(h - cy) / s; c.updateProjectionMatrix();
      r.clearDepth(); r.render(this.scene, c);
    }
  }
  bounds(views, w, h) {                              // where the render actually put the phone, in css pixels
    this.draw(views, w, h); const gl = this.r.getContext(), W2 = gl.drawingBufferWidth, H2 = gl.drawingBufferHeight, px = new Uint8Array(W2 * H2 * 4);
    gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let x0 = W2, y0 = H2, x1 = -1, y1 = -1;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (px[(y * W2 + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = W2 / w; return [x0 / k, (H2 - 1 - y1) / k, (x1 + 1) / k, (H2 - y0) / k];
  }
}
function makeStage(canvas, note) {                   // a render, or a plain sentence where one can't be made
  try { if (!window.THREE) throw new Error('three.js did not load'); const s = new Stage(canvas, BEIGE); canvas.addEventListener('stage-lost', () => { note.hidden = false; }); return s; }
  catch (err) { note.hidden = false; console.warn('No render:', err.message); return null; }
}
const linesSwitch = (btn, svg, on) => { const set = v => { btn.setAttribute('aria-pressed', String(v)); svg.classList.toggle('off', !v); }; set(on); btn.addEventListener('click', () => set(btn.getAttribute('aria-pressed') !== 'true')); };

/* ───────────────────────── 8. C · the sheet, rendered ───────────────────────── */
(function renderedSheet() {
  const svg = document.getElementById('c-svg'), canvas = document.getElementById('c-gl'), stack = document.getElementById('c-stack'); defs(svg);
  const { s, top } = SHEET, cy = top + s * L / 2, list = [['left', 90, 262], ['front', 0, 622], ['right', -90, 1084], ['back', 180, 1404]];
  for (const [face, yaw, cx] of list) new View(el('g', {}, svg), face).render(rot(yaw, 0), s, cx, cy);
  linesSwitch(document.getElementById('c-lines'), svg, false);
  const stage = makeStage(canvas, document.getElementById('c-note')); if (!stage) return;
  const views = k => list.map(([, yaw, cx]) => ({ R: rot(yaw, 0), s: s * k, cx: cx * k, cy: cy * k }));
  const paint = () => { const r = stack.getBoundingClientRect(); stage.draw(views(r.width / 1720), r.width, r.height); };
  new ResizeObserver(paint).observe(stack);
  window.__c = { stage, paint };
})();

/* ───────────────────────── 9. D · rendered, turning ───────────────────────── */
(function renderedTurning() {
  const svg = document.getElementById('d-svg'), canvas = document.getElementById('d-gl');
  const stage = makeStage(canvas, document.getElementById('d-note'));
  const t = turntable(svg, stationsOf('d'), stage ? (v, w, h) => stage.draw(v, w, h) : null);
  linesSwitch(document.getElementById('d-lines'), svg, true);
  window.__d = { ...t, stage, bounds: () => { const st = t.state, s = Math.min(st.h / (L + 96), st.w / (W + 150)); return stage.bounds([{ R: rot(st.yaw, st.pitch), s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h); } };
})();
