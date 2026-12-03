/* xi-3D kit · core.js — what every model built from its figures shares.

   Taken from the laptop (models/laptop-macbook-neo-2026-11-17/model.js) and made general: the mesher, faces and prisms,
   the studio drawn in code, the orthographic stage, measuring, and OBJ. Added for buildings: walls with openings, a sun
   placed by latitude, date and hour, line drawings, and plan and section cuts.

   Space: X to the right (east, for a building), Y up, Z toward the viewer (south, for a building). A plan loop is a list
   of [x, z]. Units are the model's own: millimetres for an object, metres for a building; the stage reads the size.

   Needs three.js (kit/three.bundle.js, r179, MIT) loaded first. Exposes window.XI3D. */
(function () {
'use strict';
const THREE = window.THREE;
if (!THREE) throw new Error('xi-3D core: three.js is not loaded');

/* ───────────── 1. Numbers ───────────── */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rad = d => d * Math.PI / 180;

/* A figure and where it came from. Every number a model uses should be one of these, so the README's table and the
   checks can be written from the model itself. */
const SOURCES = {
  SHEET: 'printed on the maker\'s or architect\'s drawing',
  SPECS: 'from a published specification',
  DERIVED: 'worked out from SHEET or SPECS figures',
  SCALED: 'measured off a drawing where it prints no figure',
  RECON: 'reconstructed from photographs through solved cameras, to a stated accuracy',
  EST: 'our estimate, not a published figure',
};
// [value, source, note, accuracy]: accuracy is ± in the model's units. A RECON figure must say it (2026-12-03,
// research/precision-2026-12-03/PLAN.md › A3), since a number worked out from pictures is only as good as its cameras.
function figures(table) {
  const out = {}, list = [];
  for (const [key, [value, source, note, accuracy]] of Object.entries(table)) {
    if (!SOURCES[source]) throw new Error(`figure ${key}: unknown source "${source}" (use ${Object.keys(SOURCES).join(', ')})`);
    if (accuracy !== undefined && !(Number.isFinite(accuracy) && accuracy > 0)) throw new Error(`figure ${key}: its accuracy must be a number above 0 (± in the model's units), not ${accuracy}`);
    if (source === 'RECON' && accuracy === undefined) throw new Error(`figure ${key}: a RECON figure must say how accurate it is ([value, 'RECON', note, ± accuracy])`);
    out[key] = value; list.push({ key, value, source, note: note || '', ...(accuracy === undefined ? {} : { accuracy }) });
  }
  Object.defineProperty(out, 'list', { value: list });
  return out;
}

/* ───────────── 2. Curves and outlines (plan loops are [x, z]) ───────────── */
// centripetal Catmull–Rom through P[1]…P[n−2]; P[0] and P[n−1] only set the end tangents
function spline(P, per) {
  const out = [], tj = (t, p, q) => t + Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1]) || 1e-9);
  const mix = (p, q, ta, tb, t) => { const k = (t - ta) / (tb - ta); return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
  for (let i = 0; i + 3 < P.length; i++) {
    const p0 = P[i], p1 = P[i + 1], p2 = P[i + 2], p3 = P[i + 3], t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3);
    for (let k = 0; k < per; k++) {
      const t = t1 + (t2 - t1) * k / per, a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t);
      out.push(mix(mix(a1, a2, t0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t));
    }
  }
  out.push(P[P.length - 2].slice()); return out;
}
const area = loop => { let a = 0; loop.forEach((p, i) => { const q = loop[(i + 1) % loop.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a / 2; };
// outward normals of a closed loop, whichever way it runs
function loopNormals(pts) {
  const s = area(pts) < 0 ? -1 : 1;
  return pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const n0 = b[1] - a[1], n1 = -(b[0] - a[0]), l = Math.hypot(n0, n1) || 1; return [s * n0 / l, s * n1 / l]; });
}
const offset = (loop, d) => { const ns = loopNormals(loop); return loop.map((p, i) => [p[0] + ns[i][0] * d, p[1] + ns[i][1] * d]); };   // + grows, − shrinks (good for gentle loops)
const circle = (cx, cz, r, n = 48) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
function rrect(x0, z0, x1, z1, r, n = 6) {
  const pts = [], arc = (cx, cz, a0) => { for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } };
  arc(x0 + r, z0 + r, Math.PI); arc(x1 - r, z0 + r, -Math.PI / 2); arc(x1 - r, z1 - r, 0); arc(x0 + r, z1 - r, Math.PI / 2);
  return pts;
}

/* ───────────── 3. Surfaces ───────────── */
class Mesher {
  constructor() { this.P = []; this.N = []; this.I = []; }
  v(p, n) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0], n[1], n[2]); return this.P.length / 3 - 1; }
  tri(a, b, c) {                                       // wound to agree with its normals
    const P = this.P, N = this.N, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2];
    const vx = P[c * 3] - P[a * 3], vy = P[c * 3 + 1] - P[a * 3 + 1], vz = P[c * 3 + 2] - P[a * 3 + 2];
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    const nx = N[a * 3] + N[b * 3] + N[c * 3], ny = N[a * 3 + 1] + N[b * 3 + 1] + N[c * 3 + 1], nz = N[a * 3 + 2] + N[b * 3 + 2] + N[c * 3 + 2];
    if (cx * nx + cy * ny + cz * nz < 0) this.I.push(a, c, b); else this.I.push(a, b, c);
  }
  strip(A, B, closed = true) { const n = A.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; this.tri(A[i], A[j], B[j]); this.tri(A[i], B[j], B[i]); } }
  fan(R, c) { const n = R.length; for (let i = 0; i < n; i++) this.tri(c, R[i], R[(i + 1) % n]); }
  get empty() { return this.I.length === 0; }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); g.setIndex(this.I); return g; }
}
// a flat face from any closed loop, with holes; place(p) gives each point its place in space
function face(m, loop, place, n, holes = []) {
  const clean = l => l.filter((p, i) => { const q = l[(i + l.length - 1) % l.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-9; });
  const outer = clean(loop), hs = holes.map(clean), all = [outer, ...hs].flat();
  const ids = all.map(p => m.v(place(p), n));
  const V = l => l.map(p => new THREE.Vector2(p[0], p[1]));
  for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V(outer), hs.map(V))) m.tri(ids[a], ids[b], ids[c]);
}
const faceY = (m, loop, y, up, holes) => face(m, loop, p => [p[0], y, p[1]], [0, up, 0], holes);
// a prism standing on a plan loop, y0 to y1, with optional holes (a courtyard, a stair well)
function prism(m, loop, y0, y1, holes = []) {
  const side = (l, flip) => { const ns = loopNormals(l).map(n => (flip ? [-n[0], -n[1]] : n)); m.strip(l.map((p, i) => m.v([p[0], y0, p[1]], [ns[i][0], 0, ns[i][1]])), l.map((p, i) => m.v([p[0], y1, p[1]], [ns[i][0], 0, ns[i][1]]))); };
  side(loop, false); holes.forEach(h => side(h, true));
  faceY(m, loop, y1, 1, holes); faceY(m, loop, y0, -1, holes);
}
// an axis-aligned box: flat-shaded, so its edges read as edges
function box(m, x0, y0, z0, x1, y1, z1) {
  const q = (a, b, c, d, n) => { const i = [a, b, c, d].map(p => m.v(p, n)); m.tri(i[0], i[1], i[2]); m.tri(i[0], i[2], i[3]); };
  q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]); q([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1]);
  q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0]); q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0]);
  q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0]); q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
}
/* A wall from a to b (plan points), t thick, centred on the line, from y0 to y1, with openings along it.
   An opening is { at, width, sill, head }: at is its centre's distance from a; sill and head are heights above y0.
   The wall is built as the solid pieces around its openings (piers, under sills, over heads), so the openings are true
   holes; what fills them (glass, frames) is the model's to add, using wallOpenings() for their boxes. */
function wall(m, a, b, t, y0, y1, openings = []) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = -uz, nz = ux;
  const piece = (s0, s1, h0, h1) => {                 // along the wall s0..s1, heights h0..h1 above y0
    if (s1 - s0 < 1e-9 || h1 - h0 < 1e-9) return;
    const P = (s, h, k) => [a[0] + ux * s + nx * k * t / 2, y0 + h, a[1] + uz * s + nz * k * t / 2];
    const quad = (p, n) => { const i = p.map(x => m.v(x, n)); m.tri(i[0], i[1], i[2]); m.tri(i[0], i[2], i[3]); };
    quad([P(s0, h0, 1), P(s1, h0, 1), P(s1, h1, 1), P(s0, h1, 1)], [nx, 0, nz]);
    quad([P(s1, h0, -1), P(s0, h0, -1), P(s0, h1, -1), P(s1, h1, -1)], [-nx, 0, -nz]);
    quad([P(s0, h1, 1), P(s1, h1, 1), P(s1, h1, -1), P(s0, h1, -1)], [0, 1, 0]);
    quad([P(s0, h0, -1), P(s1, h0, -1), P(s1, h0, 1), P(s0, h0, 1)], [0, -1, 0]);
    quad([P(s0, h0, -1), P(s0, h0, 1), P(s0, h1, 1), P(s0, h1, -1)], [-ux, 0, -uz]);
    quad([P(s1, h0, 1), P(s1, h0, -1), P(s1, h1, -1), P(s1, h1, 1)], [ux, 0, uz]);
  };
  const H = y1 - y0, ops = openings.map(o => ({ s0: o.at - o.width / 2, s1: o.at + o.width / 2, sill: o.sill, head: o.head })).sort((p, q) => p.s0 - q.s0);
  let s = 0;
  for (const o of ops) {
    if (o.s0 < s - 1e-9 || o.s1 > L + 1e-9 || o.sill < 0 || o.head > H + 1e-9 || o.head <= o.sill) throw new Error('wall: an opening does not fit its wall');
    piece(s, o.s0, 0, H); piece(o.s0, o.s1, 0, o.sill); piece(o.s0, o.s1, o.head, H); s = o.s1;
  }
  piece(s, L, 0, H);
  return { length: L, along: [ux, uz], normal: [nx, nz] };
}
// the openings of a wall as boxes in space: for glass, frames, or counting
function wallOpenings(a, b, t, y0, openings) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L;
  return openings.map(o => ({ centre: [a[0] + ux * o.at, y0 + (o.sill + o.head) / 2, a[1] + uz * o.at], width: o.width, height: o.head - o.sill, along: [ux, uz], thickness: t }));
}
// a thin pane standing in an opening (glass), set back from the wall's outer face by `back`
function pane(m, op, depth = 0.02, back = 0) {
  const [ux, uz] = op.along, nx = -uz, nz = ux, c = op.centre, w = op.width / 2, h = op.height / 2, k = -back;
  const P = (s, y, d) => [c[0] + ux * s + nx * (k + d), c[1] + y, c[2] + uz * s + nz * (k + d)];
  const quad = (p, n) => { const i = p.map(x => m.v(x, n)); m.tri(i[0], i[1], i[2]); m.tri(i[0], i[2], i[3]); };
  quad([P(-w, -h, depth / 2), P(w, -h, depth / 2), P(w, h, depth / 2), P(-w, h, depth / 2)], [nx, 0, nz]);
  quad([P(w, -h, -depth / 2), P(-w, -h, -depth / 2), P(-w, h, -depth / 2), P(w, h, -depth / 2)], [-nx, 0, -nz]);
}

/* ───────────── 4. Light ───────────── */
// The studio, drawn in code (as for the phone and the laptop): soft lights round the camera's axis, tall strips to the sides.
// It lights reflections, not the model: three.js turns it into the room every material sees.
function studio() {
  const s = new THREE.Scene(), lamp = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })); m.material.color.setRGB(i, i * 0.985, i * 0.965); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const room = new THREE.Mesh(new THREE.BoxGeometry(70, 70, 70), new THREE.MeshBasicMaterial({ side: THREE.BackSide })); room.material.color.setRGB(0.5, 0.49, 0.475); s.add(room);
  lamp(14, 24, -12, 2, 17, 3.0); lamp(14, 24, 12, 2, 17, 3.0); lamp(30, 8, 0, 19, 8, 3.6);
  lamp(4, 28, -24, 0, -1, 6.5); lamp(4, 28, 24, 0, -1, 6.5); lamp(34, 22, 0, 0, -26, 1.1); lamp(44, 44, 0, -22, 0, 0.85);
  return s;
}
/* Where the sun stands: latitude in degrees (north +), day of the year (1–365), solar hour (12 is noon), and how far the
   plan's north is turned from true north (degrees, clockwise). Returns the direction toward the sun in the model's space
   (−Z is the plan's north) and its altitude and azimuth in degrees. Cooper's declination and the textbook solar angles:
   good to about a degree, which is enough to place a shadow; not an ephemeris. */
function sun(lat, day, hour, north = 0) {
  const decl = rad(23.44) * Math.sin(2 * Math.PI * (284 + day) / 365), H = rad(15 * (hour - 12)), phi = rad(lat);
  const alt = Math.asin(Math.sin(phi) * Math.sin(decl) + Math.cos(phi) * Math.cos(decl) * Math.cos(H));
  const azS = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(decl) * Math.cos(phi));   // from south, west +
  const az = azS + Math.PI - rad(north);                                                                  // from the plan's north, clockwise
  const dir = [Math.cos(alt) * Math.sin(az), Math.sin(alt), -Math.cos(alt) * Math.cos(az)];
  return { dir, altitude: alt * 180 / Math.PI, azimuth: ((az * 180 / Math.PI) % 360 + 360) % 360 };
}
const dayOf = (month, date = 21) => Math.round(new Date(Date.UTC(2026, month - 1, date)) - new Date(Date.UTC(2026, 0, 0))) / 864e5;

/* ───────────── 5. The stage ───────────── */
/* new Stage(canvas, { materials, sunlit, background })
     materials: { key: MeshPhysicalMaterial options }, one per part the model builds
     sunlit: true for a building (a sun with shadows); false for an object (the studio and a lamp the pointer carries)
   stage.set(parts): parts is { key: Mesher } (or { key: [Mesher, …] }); keys must be in materials.
   stage.draw(view, w, h): view is { yaw, pitch, target: [x, y, z], half } (half: how much of the height shows, in units).
   stage.mode('render' | 'drawing'); stage.cut(null | { axis: 'x'|'y'|'z', at, keep: -1|1 }); stage.setSun(dir) or stage.lampAt(p). */
class Stage {
  constructor(canvas, opts = {}) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.keepFrame });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000, 0);
    r.localClippingEnabled = true; r.shadowMap.enabled = !!opts.sunlit; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = this.scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r); this.room = pm.fromScene(studio(), 0.02).texture; pm.dispose();
    scene.environment = this.room;
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.01, 1);
    this.mats = {}; for (const k in (opts.materials || {})) { this.mats[k] = new THREE.MeshPhysicalMaterial(opts.materials[k]); this.mats[k].envMap = this.room; }
    this.ink = new THREE.LineBasicMaterial({ color: opts.ink || 0x141414 });
    this.paper = new THREE.MeshBasicMaterial({ color: opts.paper || 0xffffff, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
    // poché: every solid's inside, in ink. Hidden until a cut opens a solid; then the cut reads as a filled section
    this.pocheMat = new THREE.MeshBasicMaterial({ color: opts.poche || 0x2b2926, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });   // pulled forward: where a wall stands on a slab, the two faces meet exactly
    this.root = new THREE.Group(); scene.add(this.root);
    this.poche = new THREE.Group(); this.poche.visible = false; scene.add(this.poche);
    this.lines = new THREE.Group(); this.lines.visible = false; scene.add(this.lines);
    this.sunlit = !!opts.sunlit;
    if (this.sunlit) { this.sunLight = new THREE.DirectionalLight(0xfff6ea, 2.6); this.sunLight.castShadow = true; this.sunLight.shadow.mapSize.set(4096, 4096); this.sunLight.shadow.bias = -0.0004; this.sunLight.shadow.normalBias = 0.02; scene.add(this.sunLight, this.sunLight.target); this.sky = new THREE.HemisphereLight(0xdfe8f2, 0x8a8378, 0.55); scene.add(this.sky); this.sunDir = new THREE.Vector3(0.4, 0.8, 0.4).normalize(); }
    else { this.lamp = new THREE.PointLight(0xffffff, 0, 0, 2); scene.add(this.lamp); }
    this.plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e9); this.cutting = null; this.drawn = 'render';
    this.w = this.h = 0; this.lost = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; canvas.dispatchEvent(new Event('stage-lost')); });
  }
  set(parts) {
    for (const g of [this.root, this.lines, this.poche]) for (const c of [...g.children]) { g.remove(c); if (g !== this.poche) c.geometry.dispose(); }
    for (const [key, list] of Object.entries(parts)) {
      if (!this.mats[key]) throw new Error(`stage: no material named "${key}"`);
      for (const m of [].concat(list)) {
        if (!m || m.empty) continue;
        const g = m.geometry(), mesh = new THREE.Mesh(g, this.mats[key]); mesh.name = key; mesh.castShadow = mesh.receiveShadow = this.sunlit; this.root.add(mesh);
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 20), this.ink); e.name = key; this.lines.add(e);
        const p = new THREE.Mesh(g, this.pocheMat); p.name = key; this.poche.add(p);
      }
    }
    this.bounds = new THREE.Box3().setFromObject(this.root); this.size = this.bounds.getSize(new THREE.Vector3()); this.centre = this.bounds.getCenter(new THREE.Vector3());
    this.span = Math.max(this.size.x, this.size.y, this.size.z) || 1; this.cam.near = this.span * 0.01; this.cam.far = this.span * 20;
    if (this.lamp) this.lamp.power = 0;
    this.mode(this.drawn); this.cut(this.cutting);
  }
  // render: lit materials. drawing: white faces and the edges in ink (hidden edges stay hidden behind the faces)
  mode(kind) {
    this.drawn = kind; const draw = kind === 'drawing';
    for (const m of this.root.children) { m.material = draw ? this.paper : this.mats[m.name]; m.castShadow = m.receiveShadow = this.sunlit && !draw; }
    this.lines.visible = draw;
  }
  // a cut keeps what lies on one side of a plane: { axis: 'y', at: 1.2, keep: -1 } is a plan cut at 1.2 (keeps below)
  cut(c) {
    this.cutting = c || null; const planes = c ? [this.plane] : [];
    if (c) { const n = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[c.axis], k = -(c.keep || -1); this.plane.normal.set(n[0] * -k, n[1] * -k, n[2] * -k); this.plane.constant = k * c.at; }
    // a cut solid shows its poché through the opening; shadows are cut too (three.js casts uncut shadows unless told)
    for (const mat of [...Object.values(this.mats), this.paper, this.ink, this.pocheMat]) { mat.clippingPlanes = planes; mat.clipShadows = true; mat.needsUpdate = true; }
    this.poche.visible = !!c;
  }
  setSun(dir) { if (this.sunDir) this.sunDir.set(dir[0], dir[1], dir[2]).normalize(); }
  draw(view, w, h, lamp) {
    if (this.lost || !w || !h) return; const r = this.r;
    if (w !== this.w || h !== this.h) { r.setSize(w, h, false); this.w = w; this.h = h; }
    const ya = rad(view.yaw), pa = rad(view.pitch), dir = new THREE.Vector3(Math.sin(ya) * Math.cos(pa), Math.sin(pa), Math.cos(ya) * Math.cos(pa));
    const c = this.cam, t = new THREE.Vector3(...view.target); c.position.copy(t).addScaledVector(dir, this.span * 6); c.up.set(0, 1, 0); c.lookAt(t);
    c.left = -view.half * w / h; c.right = view.half * w / h; c.top = view.half; c.bottom = -view.half; c.updateProjectionMatrix(); c.updateMatrixWorld();
    this.dir = dir;
    if (this.sunLight) {                               // the sun's shadow box covers the model and its shadow on the ground
      const L = this.sunLight, d = this.sunDir, s = this.span; L.position.copy(this.centre).addScaledVector(d, s * 4); L.target.position.copy(this.centre); L.target.updateMatrixWorld();
      const sc = L.shadow.camera; sc.left = sc.bottom = -s * 1.6; sc.right = sc.top = s * 1.6; sc.near = s * 0.5; sc.far = s * 9; sc.updateProjectionMatrix();
      L.intensity = this.drawn === 'drawing' ? 0 : 2.6 * smooth(-0.02, 0.12, d.y);
    }
    if (this.lamp && lamp) {                           // lamp: where it is on the view's plane, from the target: [right, up, toward you]
      const right = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1);
      this.lamp.position.copy(t).addScaledVector(right, lamp[0]).addScaledVector(up, lamp[1]).addScaledVector(dir, lamp[2]); this.lamp.power = lamp[3] || 0;
    }
    r.render(this.scene, c);
  }
  // a point of the model on the page, in CSS pixels, as the last draw left it
  onPage(p) { const v = new THREE.Vector3(...p).project(this.cam); return [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  // what the model measures, for the checks: the whole box, and each part's
  measure() {
    const size = b => [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].map(v => +v.toFixed(4)), parts = {};
    for (const m of this.root.children) { const b = new THREE.Box3().setFromObject(m); parts[m.name] = parts[m.name] ? parts[m.name].union(b) : b; }
    const tris = this.root.children.reduce((a, m) => a + m.geometry.index.count / 3, 0), bad = this.root.children.some(m => Array.from(m.geometry.attributes.position.array).some(v => !Number.isFinite(v)));
    return { size: size(this.bounds), min: this.bounds.min.toArray().map(v => +v.toFixed(4)), max: this.bounds.max.toArray().map(v => +v.toFixed(4)), parts: Object.fromEntries(Object.entries(parts).map(([k, b]) => [k, { min: b.min.toArray().map(v => +v.toFixed(4)), max: b.max.toArray().map(v => +v.toFixed(4)) }])), triangles: tris, finite: !bad };
  }
  // the model as an OBJ file, one object per part, in the model's own units
  obj(head = []) {
    const out = head.map(l => '# ' + l); let base = 1; const v = new THREE.Vector3(), n = new THREE.Vector3(), nm = new THREE.Matrix3(), count = {};
    for (const m of this.root.children) {
      m.updateMatrixWorld(true); nm.getNormalMatrix(m.matrixWorld); const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, I = m.geometry.index.array;
      count[m.name] = (count[m.name] || 0) + 1; out.push('o ' + m.name + (count[m.name] > 1 ? '_' + count[m.name] : ''));
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(m.matrixWorld); out.push('v ' + v.x.toFixed(5) + ' ' + v.y.toFixed(5) + ' ' + v.z.toFixed(5)); }
      for (let i = 0; i < N.count; i++) { n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); out.push('vn ' + n.x.toFixed(4) + ' ' + n.y.toFixed(4) + ' ' + n.z.toFixed(4)); }
      for (let i = 0; i < I.length; i += 3) { const a = I[i] + base, b = I[i + 1] + base, c = I[i + 2] + base; out.push('f ' + a + '//' + a + ' ' + b + '//' + b + ' ' + c + '//' + c); }
      base += P.count;
    }
    return out.join('\n') + '\n';
  }
}

/* ───────────── 6. The viewer's hands: drag to turn, wheel to come closer, arrows ───────────── */
function hands(canvas, view, onChange, still) {
  let drag = null;
  canvas.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: view.yaw, pitch: view.pitch }; canvas.setPointerCapture(e.pointerId); canvas.classList.add('turning'); onChange('grab'); });
  canvas.addEventListener('pointermove', e => { if (drag) { view.yaw = drag.yaw - (e.clientX - drag.x) * 0.4; view.pitch = clamp(drag.pitch + (e.clientY - drag.y) * 0.3, -89, 89); onChange('turn'); } else onChange('move', e); });
  const drop = () => { drag = null; canvas.classList.remove('turning'); };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  canvas.addEventListener('wheel', e => { e.preventDefault(); view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * 0.0015), 0.4, 12); onChange('zoom'); }, { passive: false });
  canvas.addEventListener('keydown', e => { const d = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (!d) return; e.preventDefault(); view.yaw += d[0]; view.pitch = clamp(view.pitch + d[1], -89, 89); onChange('turn'); });
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  // go to a place to stand; returns a step function the viewer's loop calls until it says done
  return function go(to, ms = 900) {
    const from = { yaw: view.yaw, pitch: view.pitch }, dy = ((to.yaw - from.yaw + 540) % 360) - 180, t0 = performance.now(); if (still && still.matches) ms = 0;
    return now => { const k = ms ? Math.min(1, (now - t0) / ms) : 1, e = ease(k); view.yaw = from.yaw + dy * e; view.pitch = from.pitch + (to.pitch - from.pitch) * e; return k >= 1; };
  };
}

window.XI3D = { clamp, smooth, lerp, rad, SOURCES, figures, spline, area, loopNormals, offset, circle, rect, rrect, Mesher, face, faceY, prism, box, wall, wallOpenings, pane, studio, sun, dayOf, Stage, hands };
})();
