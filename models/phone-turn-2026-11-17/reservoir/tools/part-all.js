/* ───────────────────────── 6. Turning ─────────────────────────
   One authority over the view at a time: a drag, the keys, or a station you chose.
   onFrame, when given, is told each view so a render can be drawn under the lines.
   tick, when given, runs before each frame and says whether it needs another (a lamp still moving). */
function turntable(svg, buttons, onFrame, tick) {
  defs(svg);
  const view = new View(el('g', {}, svg), null);
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const st = { yaw: -142, pitch: 24, w: 0, h: 0, raf: 0, anim: null, dragging: false };
  const norm = a => ((a + 180) % 360 + 360) % 360 - 180;
  const scale = () => Math.min(st.h / (L + 96), st.w / (W + 150));
  const draw = now => {
    st.raf = 0; if (typeof now !== 'number') now = performance.now();
    if (st.anim) {
      const k = Math.min(1, (now - st.anim.t0) / st.anim.ms), e = 1 - Math.pow(1 - k, 4);
      st.yaw = st.anim.y0 + st.anim.dy * e; st.pitch = st.anim.p0 + (st.anim.p1 - st.anim.p0) * e;
      if (k >= 1) st.anim = null; else ask();
    }
    if (!st.w) return;
    const more = tick ? tick(now) : false;
    const s = scale(), R = rot(st.yaw, st.pitch);
    view.render(R, s, st.w / 2, st.h / 2);
    if (onFrame) onFrame([{ R, s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h);
    for (const b of buttons) b.setAttribute('aria-pressed', String(Math.abs(norm(st.yaw - +b.dataset.yaw)) < 0.5 && Math.abs(st.pitch - +b.dataset.pitch) < 0.5));
    if (more) ask();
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
  svg.addEventListener('pointerdown', e => { if (e.button) return; st.anim = null; st.dragging = true; drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', e => { if (!drag) return; st.yaw = drag.yaw - (e.clientX - drag.x) * 0.42; st.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.3, -42, 42); ask(); });
  const drop = () => {
    if (!drag) return; drag = null; st.dragging = false;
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
  return { go: (y, p) => go(y, p, 0), state: st, drawNow: draw, ask, scale, view };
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
    face(use('lens'), circle(cx, cy, 6.3), zPlace, zN, back, ZL - 2 * e, 0.14);
    face(use('iris'), circle(cx, cy, 3.5), zPlace, zN, back, ZL - 3 * e, 0.22);
    face(use('pupil'), circle(cx, cy, 1.5, 32), zPlace, zN, back, ZL - 4 * e);
  }
  face(use('flash'), circle(...FLASH.c, FLASH.r), zPlace, zN, back, ZP - e, 0.35);
  face(use('flashCore'), circle(...FLASH.c, 1.5, 32), zPlace, zN, back, ZP - 2 * e);
  face(use('lens'), circle(...SENSOR.c, SENSOR.r), zPlace, zN, back, ZP - e, 0.1);
  face(use('pupil'), circle(...MIC.c, MIC.r, 24), zPlace, zN, back, ZP - e);
  for (const b of LEFT_BTNS) prism(use('frame'), stadium(b.cy, 0, b.half, b.w), xPlace, xN, [-1, 0, 0], 0, -PROUD, 0.15);
  prism(use('frame'), stadium(SIDE_BTN.cy, 0, SIDE_BTN.half, SIDE_BTN.w), xPlace, xN, [1, 0, 0], W, W + PROUD, 0.15);
  face(use('ctrl'), stadium(CAM_CTRL.cy, 0, CAM_CTRL.half, CAM_CTRL.w), xPlace, xN, [1, 0, 0], W + e);
  return ms;
}
/* The kit that never changes with the paint: glass, lenses, flash. */
const KIT = {
  frame: { color: '#cbc1b1', metalness: 1, roughness: 0.44 },
  ring: { color: '#d3cabb', metalness: 1, roughness: 0.22 },
  back: { color: '#ddd5c7', metalness: 0, roughness: 0.6, clearcoat: 0, clearcoatRoughness: 0.08 },
  glass: { color: '#050505', metalness: 0, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03 },
  dark: { color: '#1b1915', metalness: 0, roughness: 0.55 },
  lens: { color: '#07070a', metalness: 0, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.16 },
  iris: { color: '#101219', metalness: 0, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 },
  pupil: { color: '#020202', metalness: 0, roughness: 0.35 },
  flash: { color: '#f0e9d8', metalness: 0, roughness: 0.35 },
  flashCore: { color: '#e6d39b', metalness: 0, roughness: 0.4 },
  ctrl: { color: '#b4aa9a', metalness: 0, roughness: 0.14, clearcoat: 1 },
};
/* A paint is a body colour, a finish, and the page it stands on: the ground takes the paint's family.
   Beige is ours. The other six are sampled from the operator's six car pictures (each paint from the
   door panels, each ground the picture's own), and carry our names, not the car maker's. */
const PAINTS = [
  { key: 'beige', name: 'Beige', paint: '#cbc1b1', finish: 'satin', ground: '#efe7d8', ink: 'dark' },
  { key: 'chalk', name: 'Chalk', paint: '#d4d4d4', finish: 'gloss', ground: '#fdfdfc', ink: 'dark' },
  { key: 'mist', name: 'Mist', paint: '#a9aaac', finish: 'gloss', ground: '#dadada', ink: 'dark' },
  { key: 'lichen', name: 'Lichen', paint: '#8b8d85', finish: 'gloss', ground: '#a7a89d', ink: 'dark' },
  { key: 'haze', name: 'Haze matte', paint: '#7b808d', finish: 'matte', ground: '#b9becb', ink: 'dark' },
  { key: 'slate', name: 'Slate matte', paint: '#3f4447', finish: 'matte', ground: '#5a5a5a', ink: 'light' },
  { key: 'ink', name: 'Ink', paint: '#111112', finish: 'gloss', ground: '#201f1f', ink: 'light' },
];
const FINISH = { matte: { frame: 0.62, back: 0.85, clear: 0 }, satin: { frame: 0.44, back: 0.6, clear: 0 }, gloss: { frame: 0.26, back: 0.16, clear: 1 } };
const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255);
const hex = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const toward = (h, target, k) => hex(rgb(h).map(v => v + (target - v) * k));
const LIGHTS = [{ key: 0, name: 'Hairline' }, { key: 1, name: 'With bloom' }, { key: 2, name: 'With a faint spectrum' }];

/* Turn's light, in GLSL, shared by the close study and by the mark on the phone.
   p and L are millimetres from the mark's centre, as seen on the back (u right, v down); h is the lamp's height. */
const TURN_GLSL = `
const float A = ${TURN.a.toFixed(4)}, G = ${TURN.g.toFixed(4)};
float glint(vec2 v, vec2 n, float off) {             // a rounded edge's reflection of the lamp, at one point of the edge
  float tang = dot(v, vec2(-n.y, n.x)) + off, along = dot(v, n);
  return exp(-pow(tang / .13, 2.)) * smoothstep(-.1, .28, along) / pow(1. + dot(v, v), 1.15);
}
// one edge: c is its nearest point to this pixel, n its outward normal there
void edge(vec2 q, vec2 c, vec2 n, vec2 Lq, float h, float mode, float sg, inout float rim, inout vec3 gl, inout vec3 bloom) {
  float d = length(q - c); vec2 v = (Lq - c) / h;
  vec3 g = mode > 1.5 ? vec3(glint(v, n, -.055), glint(v, n, 0.), glint(v, n, .055)) : vec3(glint(v, n, 0.));   // a faint spectrum at the reflection's ends
  float w = exp(-pow(d / sg, 2.));
  rim = max(rim, w); gl = max(gl, w * g); bloom += exp(-pow(d / 1.1, 2.)) * g;
}
void turn(vec2 p, vec2 L, float h, float mode, float sg, out float sd, out float rim, out vec3 gl, out vec3 bloom) {
  sd = 1e3; rim = 0.; gl = vec3(0.); bloom = vec3(0.); vec2 pi = p, Li = L;
  for (int i = 0; i < 4; i++) {                      // each quarter is the last, a quarter-turn round
    // in the top-left cell's own frame the quarter's disc is centred on the cell's top-right corner
    vec2 c0 = vec2(-G * .5, -G * .5 - A), q = pi - c0, Lq = Li - c0;
    sd = min(sd, max(length(q) - A, max(q.x, -q.y)));
    vec2 ca = (q.x <= 0. && q.y >= 0.) ? A * normalize(q) : (distance(q, vec2(-A, 0.)) < distance(q, vec2(0., A)) ? vec2(-A, 0.) : vec2(0., A));
    edge(q, ca, ca / A, Lq, h, mode, sg, rim, gl, bloom);                                   // the arc
    edge(q, vec2(0., clamp(q.y, 0., A)), vec2(1., 0.), Lq, h, mode, sg, rim, gl, bloom);    // the upright edge
    edge(q, vec2(clamp(q.x, -A, 0.), 0.), vec2(0., -1.), Lq, h, mode, sg, rim, gl, bloom);  // the level edge
    pi = vec2(pi.y, -pi.x); Li = vec2(Li.y, -Li.x);
  }
}`;
/* The studio, drawn in code: soft lights round the camera's axis, tall strips to the sides.
   The phone turns under it, as on a turntable; the lights and the camera stay. */
function studio() {
  const s = new THREE.Scene(), lamp = (w, h, x, y, z, i, t = [1, 0.985, 0.965]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(i * t[0], i * t[1], i * t[2]); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(70, 70, 70), new THREE.MeshBasicMaterial({ side: THREE.BackSide })); room.material.color.setRGB(0.5, 0.49, 0.475); s.add(room);
  lamp(14, 24, -12, 2, 17, 3.0); lamp(14, 24, 12, 2, 17, 3.0);     // either side of the camera
  lamp(30, 8, 0, 19, 8, 3.6);                                      // above
  lamp(4, 28, -24, 0, -1, 6.5); lamp(4, 28, 24, 0, -1, 6.5);       // strips
  lamp(34, 22, 0, 0, -26, 1.1);                                    // behind, for the far edges
  lamp(44, 44, 0, -22, 0, 0.85);                                   // floor
  return s;
}
const LAMP_Z = 30, LAMP_POWER = 950;                 // the lamp you carry: 30 mm in front of the phone's middle
// where the lamp rests for a view: up and to the left of the mark, as that view sees it
const markInView = R => { const m = M(W / 2, TURN.cy, ZB); return [R[0] * m[0] + R[1] * m[1] + R[2] * m[2], R[3] * m[0] + R[4] * m[1] + R[5] * m[2]]; };
const restLamp = R => { const m = markInView(R); return [m[0] - 12, m[1] + 15, LAMP_Z]; };
class Stage {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1; r.autoClear = false; r.setClearColor(0x000000, 0);
    this.scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(r); this.env = pm.fromScene(studio(), 0.02).texture; pm.dispose(); this.scene.environment = this.env;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1000); this.cam.position.z = 500;
    this.model = new THREE.Group(); this.model.matrixAutoUpdate = false; this.scene.add(this.model);
    const ms = buildMeshers(); this.mats = {};
    for (const k in ms) { const mat = this.mats[k] = new THREE.MeshPhysicalMaterial(KIT[k]); this.model.add(new THREE.Mesh(ms[k].geometry(), mat)); }
    this.lamp = new THREE.PointLight(0xffffff, LAMP_POWER, 0, 2); this.scene.add(this.lamp);
    // the mark: a square of the back's plane that draws Turn's polished face and the lamp on its edges
    const h = 13, z = ZB - 0.03, quad = new THREE.BufferGeometry();
    quad.setAttribute('position', new THREE.Float32BufferAttribute([[-h, -h], [h, -h], [h, h], [-h, h]].flatMap(([dx, dy]) => M(W / 2 + dx, TURN.cy + dy, z)), 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
    this.mark = new THREE.ShaderMaterial({
      uniforms: { uLamp: { value: new THREE.Vector2() }, uH: { value: 26 }, uMode: { value: 0 }, uGain: { value: 1 }, uFace: { value: new THREE.Vector3(0.3, 0.3, 0.3) } },
      vertexShader: `varying vec2 vP; void main(){ vP = vec2(-position.x, ${(L / 2 - TURN.cy).toFixed(3)} - position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `varying vec2 vP; uniform vec2 uLamp; uniform float uH, uMode, uGain; uniform vec3 uFace;${TURN_GLSL}
void main(){
  float sd, rim; vec3 gl, bloom; float h = max(uH, 1.), lit = smoothstep(2., 9., uH) * uGain;   // a lamp behind the phone lights nothing here
  float sg = max(.13, .6 * length(fwidth(vP)));                                                   // never thinner than the screen can draw
  turn(vP, uLamp, h, uMode, sg, sd, rim, gl, bloom);
  vec2 vp = (uLamp - vP) / h; float aa = fwidth(sd), inside = smoothstep(aa, -aa, sd);
  vec3 col = (uFace + vec3(.55) * exp(-dot(vp, vp) / .045) * lit) * inside + vec3(rim * .07) + gl * 1.3 * lit;
  if (uMode > .5 && uMode < 1.5) col += min(bloom, vec3(1.5)) * .3 * lit;
  gl_FragColor = vec4(col, inside);
}`,
      transparent: true, premultipliedAlpha: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor,
    });
    const markMesh = new THREE.Mesh(quad, this.mark); markMesh.renderOrder = 2; this.model.add(markMesh);
    this.w = this.h = 0; this.lost = false; this.gain = 1;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new Event('stage-lost')); });
  }
  paint(p) {                                          // one paint: the body's parts take it, the kit stays
    const m = this.mats, F = FINISH[p.finish], dark = rgb(p.paint).reduce((a, b) => a + b) / 3 < 0.2;
    m.frame.color.set(p.paint); m.frame.roughness = F.frame;
    m.ring.color.set(toward(p.paint, 1, 0.06)); m.ctrl.color.set(toward(p.paint, 0, 0.1));
    const back = toward(p.paint, 1, dark ? 0.02 : 0.12);                        // the glass panel, a tone lighter than the metal
    m.back.color.set(back); m.back.roughness = F.back; m.back.clearcoat = F.clear; m.back.needsUpdate = true;
    this.mark.uniforms.uFace.value.set(...rgb(dark ? toward(p.paint, 1, 0.07) : toward(back, 0, 0.42)));   // polished: it shows the dark room until the lamp is on it
  }
  light(mode, gain) { this.mark.uniforms.uMode.value = mode; this.mark.uniforms.uGain.value = gain; this.gain = gain; this.lamp.intensity = LAMP_POWER * gain; }
  draw(views, w, h, lamp) {
    if (this.lost || !w || !h) return; const r = this.r;
    if (w !== this.w || h !== this.h) { r.setSize(w, h, false); this.w = w; this.h = h; }
    r.clear();
    for (const v of views) {
      const { R, s, cx, cy } = v, lp = v.lamp || lamp || restLamp(R);
      this.model.matrix.set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1); this.model.matrixWorldNeedsUpdate = true;
      this.lamp.position.set(lp[0], lp[1], lp[2]);
      const lm = [R[0] * lp[0] + R[3] * lp[1] + R[6] * lp[2], R[1] * lp[0] + R[4] * lp[1] + R[7] * lp[2], R[2] * lp[0] + R[5] * lp[1] + R[8] * lp[2]];   // the lamp, in the phone's own space
      this.mark.uniforms.uLamp.value.set(-lm[0], (L / 2 - TURN.cy) - lm[1]); this.mark.uniforms.uH.value = ZB - lm[2];
      const c = this.cam; c.left = -cx / s; c.right = (w - cx) / s; c.top = cy / s; c.bottom = -(h - cy) / s; c.updateProjectionMatrix();
      r.clearDepth(); r.render(this.scene, c);
    }
  }
  bounds(views, w, h, lamp) {                         // where the render actually put the phone, in css pixels
    this.draw(views, w, h, lamp); const gl = this.r.getContext(), W2 = gl.drawingBufferWidth, H2 = gl.drawingBufferHeight, px = new Uint8Array(W2 * H2 * 4);
    gl.readPixels(0, 0, W2, H2, gl.RGBA, gl.UNSIGNED_BYTE, px);
    let x0 = W2, y0 = H2, x1 = -1, y1 = -1;
    for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) if (px[(y * W2 + x) * 4 + 3] > 127) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const k = W2 / w; return [x0 / k, (H2 - 1 - y1) / k, (x1 + 1) / k, (H2 - y0) / k];
  }
}
function makeStage(canvas, note) {                   // a render, or a plain sentence where one can't be made
  try { if (!window.THREE) throw new Error('three.js did not load'); const s = new Stage(canvas); canvas.addEventListener('stage-lost', () => { note.hidden = false; }); return s; }
  catch (err) { note.hidden = false; console.warn('No render:', err.message); return null; }
}
const linesSwitch = (btn, svg, on) => { const set = v => { btn.setAttribute('aria-pressed', String(v)); svg.classList.toggle('off', !v); }; set(on); btn.addEventListener('click', () => set(btn.getAttribute('aria-pressed') !== 'true')); };

/* What you have chosen, for every frame on the page. */
const LOOK = { paint: PAINTS[0], mode: 0, gain: 1, stages: [], repaint: [] };
function applyLook() {
  const p = LOOK.paint, root = document.documentElement.style, light = p.ink === 'light';
  root.setProperty('--paper', p.ground);              // the paint is the page: the ground and the ink follow it
  root.setProperty('--ink', light ? '#f1f0ed' : p.key === 'beige' ? '#2a231b' : '#1b1b1c');
  root.setProperty('--soft', light ? 'rgba(241,240,237,.66)' : 'rgba(27,27,28,.62)');
  root.setProperty('--rule', light ? 'rgba(241,240,237,.24)' : 'rgba(27,27,28,.2)');
  document.documentElement.dataset.ink = p.ink;
  for (const s of LOOK.stages) { s.paint(p); s.light(LOOK.mode, LOOK.gain); }
  LOOK.repaint.forEach(fn => fn());
}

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
  LOOK.stages.push(stage); LOOK.repaint.push(paint);
  window.__c = { stage, paint };
})();

/* ───────────────────────── 9. D · rendered, turning ─────────────────────────
   Hover carries the lamp; a drag turns the phone. Let go of the lamp and it comes back to rest. */
function card(host, title, items, picked, onPick) {
  const c = document.createElement('div'); c.className = 'card';
  c.innerHTML = `<h3>${title}</h3><div class="swatches" role="radiogroup" aria-label="${title}"></div><p class="picked" aria-live="polite"></p>`;
  const grid = c.querySelector('.swatches'), name = c.querySelector('.picked');
  const set = (i, fire) => { btns.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; }); name.textContent = items[i].name; if (fire) onPick(items[i]); };
  const btns = items.map((it, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.setAttribute('role', 'radio'); b.setAttribute('aria-label', it.name); it.draw(b); b.addEventListener('click', () => set(i, true)); grid.appendChild(b); return b; });
  grid.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 3, ArrowLeft: -1, ArrowUp: -3 }[e.key]; if (!d) return; e.preventDefault(); const j = clamp(btns.findIndex(b => b.getAttribute('aria-checked') === 'true') + d, 0, btns.length - 1); set(j, true); btns[j].focus(); });
  set(Math.max(0, items.findIndex(it => it === picked)), false); host.appendChild(c); return c;
}
(function renderedTurning() {
  const svg = document.getElementById('d-svg'), canvas = document.getElementById('d-gl'), self = document.getElementById('d-self');
  const stage = makeStage(canvas, document.getElementById('d-note'));
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const lamp = { x: 0, y: 0, tx: 0, ty: 0, set: false, over: false, px: 0, py: 0, self: true, seen: false, last: 0, idle: 0 };
  const tick = now => {
    const st = t.state, R = rot(st.yaw, st.pitch), s = t.scale(), dt = Math.min(0.05, (now - (lamp.last || now)) / 1000); lamp.last = now;
    const rest = restLamp(R), mark = markInView(R), facing = depth(R, FACE_N.back) > 0.35;
    const playing = lamp.self && !lamp.over && facing && lamp.seen && !still.matches && !st.dragging && !st.anim;
    if (lamp.over && !st.dragging) { lamp.tx = (lamp.px - st.w / 2) / s; lamp.ty = (st.h / 2 - lamp.py) / s; }
    else if (playing) { lamp.idle += dt; const a = lamp.idle * (Math.PI * 2 / 9) + 2.25; lamp.tx = mark[0] + Math.cos(a) * 19; lamp.ty = mark[1] + Math.sin(a) * 19; }   // once round the mark in nine seconds
    else if (!lamp.over) { lamp.tx = rest[0]; lamp.ty = rest[1]; }
    if (!lamp.set) { lamp.x = lamp.tx; lamp.y = lamp.ty; lamp.set = true; }
    const k = still.matches ? 1 : 1 - Math.exp(-dt / 0.11);                    // the lamp has a little weight
    lamp.x += (lamp.tx - lamp.x) * k; lamp.y += (lamp.ty - lamp.y) * k;
    const more = playing || Math.hypot(lamp.tx - lamp.x, lamp.ty - lamp.y) > 0.02; if (!more) lamp.last = 0; return more;
  };
  const t = turntable(svg, stationsOf('d'), stage ? (v, w, h) => stage.draw(v, w, h, [lamp.x, lamp.y, LAMP_Z]) : null, stage ? tick : null);
  linesSwitch(document.getElementById('d-lines'), svg, true);
  const aim = e => { const r = svg.getBoundingClientRect(); lamp.px = e.clientX - r.left; lamp.py = e.clientY - r.top; lamp.over = e.pointerType !== 'touch'; t.ask(); };
  svg.addEventListener('pointermove', aim);
  svg.addEventListener('pointerleave', () => { lamp.over = false; lamp.idle = 0; t.ask(); });
  self.addEventListener('click', () => { lamp.self = self.getAttribute('aria-pressed') !== 'true'; self.setAttribute('aria-pressed', String(lamp.self)); lamp.idle = 0; t.ask(); });
  new IntersectionObserver(es => { lamp.seen = es[0].isIntersecting; if (lamp.seen) t.ask(); }).observe(svg);
  if (stage) { LOOK.stages.push(stage); LOOK.repaint.push(() => t.ask()); }

  // the cards: Body, as a paint chart; Light, the three you kept, and how bright the lamp is
  const host = document.getElementById('d-cards');
  card(host, 'Body', PAINTS.map(p => Object.assign(p, { draw: b => { b.style.background = p.paint; } })), LOOK.paint, p => { LOOK.paint = p; applyLook(); });
  const arc = 'M9 8 A30 30 0 0 0 39 38', pic = inner => b => { b.style.background = '#161617'; b.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true">${inner}</svg>`; };
  const lights = [
    pic(`<path d="${arc}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`),
    pic(`<path d="${arc}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28" style="filter:blur(3px)"/><path d="${arc}" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`),
    pic(`<defs><linearGradient id="spectrum" x1="9" y1="8" x2="39" y2="38" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#6ea8ff"/><stop offset=".35" stop-color="#fff"/><stop offset=".65" stop-color="#fff"/><stop offset="1" stop-color="#ff9a4d"/></linearGradient></defs><path d="${arc}" fill="none" stroke="url(#spectrum)" stroke-width="1.6" stroke-linecap="round"/>`),
  ];
  const lc = card(host, 'Light', LIGHTS.map((l, i) => Object.assign(l, { draw: lights[i] })), LIGHTS[0], l => { LOOK.mode = l.key; applyLook(); });
  const dial = document.createElement('label'); dial.className = 'dial';
  dial.innerHTML = '<span>Brightness</span><input type="range" min="0" max="2" step="0.01" value="1">';
  dial.querySelector('input').addEventListener('input', e => { LOOK.gain = +e.target.value; if (window.__e) window.__e.gain(LOOK.gain); applyLook(); });
  lc.appendChild(dial);
  window.__d = { ...t, stage, lamp, bounds: () => { const st = t.state, s = t.scale(); return stage.bounds([{ R: rot(st.yaw, st.pitch), s, cx: st.w / 2, cy: st.h / 2 }], st.w, st.h, [lamp.x, lamp.y, LAMP_Z]); } };
})();

/* ───────────────────────── 10. E · the mark, close ─────────────────────────
   Turn as a polished inlay with a fine rounded edge, under one near lamp that your pointer carries.
   The light is the edge's own reflection: on an arc it sits where the arc faces the lamp, so it
   runs round the arc as the lamp moves; on a straight edge it slides to stay abeam of the lamp.
   Gesture after a clip of light running a flower's edges, petal by petal (the operator's reference).
   The mechanism is ours: no glow is painted on; three strengths of it are shown to choose from. */
(function markClose() {
  const canvas = document.getElementById('e-gl'), note = document.getElementById('e-note'), hold = document.getElementById('e-self');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) { note.hidden = false; return; }
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uLamp; uniform float uH, uGain;
out vec4 o;
const float SPAN = 30.0;${TURN_GLSL}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;
  vec2 tile = floor(uv * vec2(3., 2.)), f = fract(uv * vec2(3., 2.));
  vec2 p = (f - .5) * SPAN, L = uLamp;
  bool gloss = tile.y > .5; float mode = tile.x;
  float sd, rim; vec3 gl, bloom; turn(p, L, uH, mode, .13, sd, rim, gl, bloom);
  vec2 vp = (L - p) / uH; float d = length(L - p);
  // the back's glass under the lamp: a broad pool on matte, a tighter one on gloss, neither with an edge
  vec3 panel = gloss ? vec3(.020, .020, .022) : vec3(.565, .578, .595);
  vec3 col = gloss ? panel + vec3(.17, .172, .176) * pow(smoothstep(16., 2., d), 1.6) * uGain
                   : panel * (.86 + .34 * uGain / pow(1. + dot(vp, vp) * 1.6, 1.6));
  // the inlay's face: polished, so it shows the lamp only when the lamp is over it
  float aa = fwidth(sd), inside = smoothstep(aa, -aa, sd);
  vec3 face = (gloss ? vec3(.105, .105, .11) : vec3(.40, .41, .425)) + vec3(.55) * exp(-dot(vp, vp) / .045) * uGain;
  col = mix(col, face, inside) + vec3(rim * .07) + gl * 1.3 * uGain;    // a hairline on the outline: a faint rim at rest, the reflection on it
  if (mode > .5 && mode < 1.5) col += min(bloom, vec3(1.5)) * .3 * uGain;   // bloom: light spilling off the edge
  vec2 e = min(f, 1. - f) * uRes / vec2(3., 2.);     // a hairline of paper between the six
  if (min(e.x, e.y) < 1.) col = vec3(.937, .906, .847);
  o = vec4(clamp(col, 0., 1.), 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
  catch (err) { note.hidden = false; console.error('The mark, close:', err.message); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(prog); const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), uRes = U('uRes'), uLamp = U('uLamp'), uH = U('uH'), uGain = U('uGain');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const REST = [-12, -15], st = { x: REST[0], y: REST[1], tx: REST[0], ty: REST[1], over: false, self: true, seen: false, lost: false, raf: 0, last: 0, idle: 0, gain: 1 };
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * k), h = Math.round(r.height * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const paint = () => { if (st.lost) return; size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform2f(uLamp, st.x, st.y); gl.uniform1f(uH, 26); gl.uniform1f(uGain, st.gain); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  const frame = now => {
    st.raf = 0; const dt = Math.min(.05, (now - (st.last || now)) / 1000); st.last = now;
    const playing = st.self && !st.over && !still.matches && st.seen;
    if (playing) { st.idle += dt; const a = st.idle * (Math.PI * 2 / 9); st.tx = Math.cos(a - 2.25) * 19; st.ty = Math.sin(a - 2.25) * 19; }   // once round in nine seconds
    else if (!st.over) { st.tx = REST[0]; st.ty = REST[1]; }
    const k = still.matches ? 1 : 1 - Math.exp(-dt / .11);                       // the lamp has a little weight
    st.x += (st.tx - st.x) * k; st.y += (st.ty - st.y) * k;
    paint();
    if (playing || Math.hypot(st.tx - st.x, st.ty - st.y) > .02) ask(); else st.last = 0;
  };
  const ask = () => { if (!st.raf && !st.lost) st.raf = requestAnimationFrame(frame); };
  const aim = e => {                                  // wherever the pointer is in a square, the lamp is there in all six
    const r = canvas.getBoundingClientRect(), fx = ((e.clientX - r.left) / r.width * 3) % 1, fy = ((e.clientY - r.top) / r.height * 2) % 1;
    st.tx = (fx - .5) * 30; st.ty = (fy - .5) * 30; st.over = true; ask();
  };
  canvas.addEventListener('pointermove', aim); canvas.addEventListener('pointerdown', aim);
  canvas.addEventListener('pointerleave', () => { st.over = false; st.idle = 0; ask(); });
  hold.addEventListener('click', () => { st.self = hold.getAttribute('aria-pressed') !== 'true'; hold.setAttribute('aria-pressed', String(st.self)); st.idle = 0; ask(); });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); st.lost = true; note.hidden = false; });
  new IntersectionObserver(es => { st.seen = es[0].isIntersecting; if (st.seen) ask(); }).observe(canvas);   // nothing runs off screen
  new ResizeObserver(() => { if (!st.raf) paint(); }).observe(canvas);
  window.__e = { at: (x, y) => { st.over = true; st.x = st.tx = x; st.y = st.ty = y; paint(); }, gain: v => { st.gain = v; if (!st.raf) paint(); }, state: st };
})();
applyLook();
