/* xi-3D kit · subd.js — a surface as a cage of faces, subdivided (2026-12-03; research/precision-2026-12-03/PLAN.md › C1).

   Catmull–Clark subdivision over a cage of faces that may meet three, four or five at a corner, with creases: each edge
   may carry a sharpness (Infinity: an edge, held all the way down; 0.5: softened; 0: smooth), after DeRose, Kass and
   Truong (1998). A border is an edge. surface.js could carry a crease only along a whole row of its grid; a cage carries
   it along any path, and a part's outline needn't be a rectangle.

   Every point of the surface is a fixed mix of the cage's points: the cage is refined as weights, not positions, and the
   last level's vertices are taken to the limit surface by its exact stencils (the smooth valence-n mask, 1-4-1 along a
   crease, a corner held). So fitting a cage to measured points is linear least squares, as with surface.js, and on a
   regular grid, away from its border, the surface is the same uniform bicubic B-spline surface.js makes.

   A cage may be half of a symmetric thing: mirror 'z' reflects it in the plane z = 0, points on the plane shared. The
   whole is subdivided as one (so it is smooth across the plane unless an edge there is creased), and its weights fold
   back onto the half's points, z with its sign, so fitting the half fits the whole.

   A classic script with no dependencies: sets globalThis.XI3D_SUBD. In Node: (0, eval)(fs.readFileSync('kit/subd.js',
   'utf8')).
     const c = cage({ points, faces, creases: [[a, b, sharpness], …], corners: [i, …], mirror: 'z' | null })
     const L = limit(c, levels)        the surface's vertices, each a row of weights over the cage's points
     positions(L, points)              where they are, for these cage points (Float64Array, 3 a vertex)
     mesh(L, points)                   { pos, nrm, idx }: triangles, normals split along creases (compare.js, three.js)
     design(L)                         the rows as arrays, for fitting: { idx, w, wz } a vertex (wz carries z's sign) */
(function (root) {
'use strict';
const KEY = 2097152;   // vertex counts below 2²¹
const key = (a, b) => (a < b ? a * KEY + b : b * KEY + a);

/** A cage, checked: faces of known points, each edge in at most two faces and walked opposite ways by them (so every
    face turns the same way), creases on edges the cage has. With mirror 'z', points within `plane` of z = 0 are on the
    plane and shared; the rest are reflected, faces reversed. */
function cage(spec) {
  const P = spec.points.map((p, i) => { if (!Array.isArray(p) || p.length !== 3 || !p.every(Number.isFinite)) throw new Error(`cage: point ${i} is not [x, y, z]`); return p.slice(); });
  const n = P.length, mirror = spec.mirror || null, tol = spec.plane ?? 1e-9;
  if (mirror && mirror !== 'z') throw new Error(`cage: mirror '${mirror}' (only 'z')`);
  (spec.faces || []).forEach((f, i) => { if (f.length < 3) throw new Error(`cage: face ${i} has ${f.length} corners`); for (const v of f) if (!(Number.isInteger(v) && v >= 0 && v < n)) throw new Error(`cage: face ${i} names point ${v}, which the cage hasn't`); if (new Set(f).size !== f.length) throw new Error(`cage: face ${i} names a point twice`); });
  const of = [], zs = [], twin = new Int32Array(n), plane = [];
  for (let i = 0; i < n; i++) { of.push(i); zs.push(1); twin[i] = i; }
  if (mirror) for (let i = 0; i < n; i++) { if (Math.abs(P[i][2]) <= tol) { plane.push(i); continue; } if (P[i][2] < 0) throw new Error(`cage: point ${i} lies on the mirrored side (z ${P[i][2]}); a mirrored cage is the half at z ≥ 0`); twin[i] = of.length; of.push(i); zs.push(-1); }
  const faces = spec.faces.map((f) => f.slice());
  if (mirror) for (const f of spec.faces) faces.push(f.map((v) => twin[v]).reverse());
  // edges: each walked once each way at most
  const walked = new Set(), count = new Map();
  faces.forEach((f, fi) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], d = a * KEY + b;
    if (walked.has(d)) throw new Error(`cage: the edge ${of[a]}–${of[b]} is walked the same way by two faces (a face turned the other way round${fi >= spec.faces.length ? ', or a face crossing the mirror plane' : ''})`);
    walked.add(d); const k = key(a, b); count.set(k, (count.get(k) || 0) + 1); if (count.get(k) > 2) throw new Error(`cage: the edge ${of[a]}–${of[b]} is in more than two faces`); }));
  const sharp = new Map(), addCrease = (a, b, s) => { const k = key(a, b); if (!count.has(k)) throw new Error(`cage: the crease ${of[a]}–${of[b]} is not an edge of the cage`); if (!(s >= 0)) throw new Error(`cage: the crease ${of[a]}–${of[b]} has sharpness ${s}`); sharp.set(k, Math.max(sharp.get(k) || 0, s)); };
  for (const [a, b, s = Infinity] of spec.creases || []) { if (!(a >= 0 && a < n && b >= 0 && b < n)) throw new Error(`cage: the crease ${a}–${b} names a point the cage hasn't`); addCrease(a, b, s); if (mirror) addCrease(twin[a], twin[b], s); }
  const corners = new Set(); for (const c of spec.corners || []) { corners.add(c); if (mirror) corners.add(twin[c]); }
  return { points: P, n, mirror, plane, full: { n: of.length, of, zs, faces, sharp, corners } };
}

// a sparse row of weights: Map(vertex → weight)
const unit = (i) => new Map([[i, 1]]);
function mix(terms) { const m = new Map(); for (const [row, c] of terms) { if (!c) continue; for (const [i, w] of row) m.set(i, (m.get(i) || 0) + c * w); } return m; }
const lerp = (a, b, t) => mix([[a, 1 - t], [b, t]]);

// the cage's topology at one level: each edge's faces, each vertex's edges and faces
function topology(nV, faces) {
  const edges = new Map(), vEdges = Array.from({ length: nV }, () => []), vFaces = Array.from({ length: nV }, () => []);
  faces.forEach((f, fi) => f.forEach((a, i) => { const b = f[(i + 1) % f.length], k = key(a, b); let e = edges.get(k); if (!e) { e = { a: Math.min(a, b), b: Math.max(a, b), faces: [] }; edges.set(k, e); vEdges[a].push(k); vEdges[b].push(k); } e.faces.push(fi); vFaces[a].push(fi); }));
  return { edges, vEdges, vFaces };
}

/** One step of Catmull–Clark with creases. A level: { V: rows, faces, sharp: Map(edge → s), corners: Set }. */
function refine(lv) {
  const { V, faces, sharp, corners } = lv, nV = V.length, T = topology(nV, faces);
  const sOf = (k) => (T.edges.get(k).faces.length < 2 ? Infinity : sharp.get(k) || 0);
  const FP = faces.map((f) => mix(f.map((v) => [V[v], 1 / f.length])));
  // edge points
  const eIndex = new Map(), EP = [];
  for (const [k, e] of T.edges) {
    const s = sOf(k), mid = mix([[V[e.a], 0.5], [V[e.b], 0.5]]);
    let p = mid;
    if (s < 1) { const smooth = mix([[V[e.a], 0.25], [V[e.b], 0.25], [FP[e.faces[0]], 0.25], [FP[e.faces[1]], 0.25]]); p = s > 0 ? lerp(smooth, mid, s) : smooth; }
    eIndex.set(k, nV + EP.length); EP.push(p);
  }
  // vertex points
  const VP = V.map((row, v) => {
    const ks = T.vEdges[v], nE = ks.length, sharpKs = ks.filter((k) => sOf(k) > 0), other = (k) => { const e = T.edges.get(k); return e.a === v ? e.b : e.a; };
    if (corners.has(v) || T.vFaces[v].length === 1) return new Map(row);   // a corner, or a border's corner (one face)
    const smooth = () => { const fs = T.vFaces[v], F = mix(fs.map((f) => [FP[f], 1 / fs.length])), R = mix(ks.map((k) => [mix([[row, 0.5], [V[other(k)], 0.5]]), 1 / nE])); return mix([[F, 1 / nE], [R, 2 / nE], [row, (nE - 3) / nE]]); };
    if (sharpKs.length < 2) return smooth();
    const rule = sharpKs.length === 2 ? mix([[V[other(sharpKs[0])], 1 / 8], [row, 6 / 8], [V[other(sharpKs[1])], 1 / 8]]) : new Map(row);
    const vs = sharpKs.reduce((a, k) => a + sOf(k), 0) / sharpKs.length;
    return vs >= 1 ? rule : lerp(smooth(), rule, vs);
  });
  // the new level: vertex points, then edge points, then face points; each face becomes as many quads as it has corners
  const fBase = nV + EP.length, nf = [], ns = new Map();
  faces.forEach((f, fi) => f.forEach((v, i) => { const w = f[(i + 1) % f.length], u = f[(i + f.length - 1) % f.length]; nf.push([v, eIndex.get(key(v, w)), fBase + fi, eIndex.get(key(u, v))]); }));
  for (const [k, e] of T.edges) { const s = sharp.get(k) || 0; if (s <= 0 || T.edges.get(k).faces.length < 2) continue; const c = s - 1; if (c > 0) { ns.set(key(e.a, eIndex.get(k)), c); ns.set(key(eIndex.get(k), e.b), c); } }
  return { V: [...VP, ...EP, ...FP], faces: nf, sharp: ns, corners: new Set(corners) };
}

/** The surface: the cage refined `levels` times and its vertices taken to the limit. Semi-sharp creases must have spent
    their sharpness by then (levels ≥ the largest finite sharpness). Returns { rows (over the cage's own points, z with
    its sign), faces (quads), creases (edges still sharp), corners, levels }. */
function limit(c, levels = 3) {
  const finite = [...c.full.sharp.values()].filter(Number.isFinite), most = finite.length ? Math.max(...finite) : 0;
  if (levels < Math.ceil(most)) throw new Error(`limit: a crease of sharpness ${most} needs ${Math.ceil(most)} levels at least, not ${levels}`);
  let lv = { V: Array.from({ length: c.full.n }, (_, i) => unit(i)), faces: c.full.faces, sharp: c.full.sharp, corners: c.full.corners };
  // a border's corner (a point in one face only) is held at every level, as a corner
  { const T0 = topology(c.full.n, c.full.faces), held = new Set(lv.corners); T0.vFaces.forEach((fs, v) => { if (fs.length === 1) held.add(v); }); lv = { ...lv, corners: held }; }
  for (let l = 0; l < levels; l++) lv = refine(lv);
  const nV = lv.V.length, T = topology(nV, lv.faces), sOf = (k) => (T.edges.get(k).faces.length < 2 ? Infinity : lv.sharp.get(k) || 0);
  const creases = [...T.edges.keys()].filter((k) => sOf(k) > 0);
  const rows = lv.V.map((row, v) => {
    const ks = T.vEdges[v], nE = ks.length, sharpKs = ks.filter((k) => sOf(k) > 0), other = (k) => { const e = T.edges.get(k); return e.a === v ? e.b : e.a; };
    if (lv.corners.has(v) || sharpKs.length > 2 || T.vFaces[v].length === 1) return row;
    if (sharpKs.length === 2) return mix([[lv.V[other(sharpKs[0])], 1 / 6], [row, 4 / 6], [lv.V[other(sharpKs[1])], 1 / 6]]);
    // the smooth limit: (n² v + 4 Σ edge neighbours + Σ face diagonals) / n(n + 5); every face a quad by now
    const diag = T.vFaces[v].map((fi) => { const f = lv.faces[fi], i = f.indexOf(v); return lv.V[f[(i + 2) % 4]]; });
    const t = nE * (nE + 5);
    return mix([[row, nE * nE / t], ...ks.map((k) => [lv.V[other(k)], 4 / t]), ...diag.map((d) => [d, 1 / t])]);
  });
  // fold the whole cage's weights back onto the given points: x and y as they are, z with its sign
  const of = c.full.of, zs = c.full.zs;
  const folded = rows.map((row) => { const w = new Map(), wz = new Map(); for (const [i, x] of row) { if (Math.abs(x) < 1e-15) continue; const h = of[i]; w.set(h, (w.get(h) || 0) + x); wz.set(h, (wz.get(h) || 0) + x * zs[i]); } return { w, wz }; });
  const cornerSet = new Set([...lv.corners].filter((v) => v < nV));
  return { rows: folded, faces: lv.faces, creases: creases.map((k) => [Math.floor(k / KEY), k % KEY]), corners: cornerSet, levels, n: c.n, plane: c.plane };
}

/** Where the surface's vertices are, for these cage points. */
function positions(L, points) {
  const out = new Float64Array(L.rows.length * 3);
  L.rows.forEach(({ w, wz }, v) => { let x = 0, y = 0, z = 0; for (const [i, a] of w) { x += a * points[i][0]; y += a * points[i][1]; } for (const [i, a] of wz) z += a * points[i][2]; out[3 * v] = x; out[3 * v + 1] = y; out[3 * v + 2] = z; });
  return out;
}

/** The surface as triangles, each quad split along one diagonal, with normals: one per vertex where the surface is
    smooth, one for each side where creases meet it (so an edge shades as an edge). */
function mesh(L, points) {
  const X = positions(L, points), nV = L.rows.length, breaks = new Set(L.creases.map(([a, b]) => key(a, b)));
  const fn = L.faces.map((f) => { const p = f.map((v) => [X[3 * v], X[3 * v + 1], X[3 * v + 2]]), d1 = [p[2][0] - p[0][0], p[2][1] - p[0][1], p[2][2] - p[0][2]], d2 = [p[3][0] - p[1][0], p[3][1] - p[1][1], p[3][2] - p[1][2]]; return [d1[1] * d2[2] - d1[2] * d2[1], d1[2] * d2[0] - d1[0] * d2[2], d1[0] * d2[1] - d1[1] * d2[0]]; });
  const vFaces = Array.from({ length: nV }, () => []); L.faces.forEach((f, fi) => f.forEach((v) => vFaces[v].push(fi)));
  // the faces round each vertex, grouped: two share a group when they share an edge at the vertex that isn't a crease
  const slot = new Map(), pos = [], nrm = [];
  for (let v = 0; v < nV; v++) {
    const fs = vFaces[v], parent = fs.map((_, i) => i), find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) { const a = L.faces[fs[i]], b = L.faces[fs[j]]; for (const u of a) if (u !== v && b.includes(u) && !breaks.has(key(u, v))) parent[find(i)] = find(j); }
    const groups = new Map(); fs.forEach((f, i) => { const g = find(i); (groups.get(g) || groups.set(g, []).get(g)).push(f); });
    for (const list of groups.values()) { const s = [0, 0, 0]; for (const f of list) for (let k = 0; k < 3; k++) s[k] += fn[f][k]; const l = Math.hypot(...s) || 1; const id = pos.length / 3; pos.push(X[3 * v], X[3 * v + 1], X[3 * v + 2]); nrm.push(s[0] / l, s[1] / l, s[2] / l); for (const f of list) slot.set(v * 4194304 + f, id); }
  }
  const idx = []; L.faces.forEach((f, fi) => { const q = f.map((v) => slot.get(v * 4194304 + fi)); idx.push(q[0], q[1], q[2], q[0], q[2], q[3]); });
  return { pos: new Float32Array(pos), nrm: new Float32Array(nrm), idx };
}

/** The rows as arrays, for fitting: a vertex's position is Σ w·P (x, y) and Σ wz·P (z) over the cage's points idx. */
function design(L) { return L.rows.map(({ w, wz }) => { const idx = [...new Set([...w.keys(), ...wz.keys()])].sort((a, b) => a - b); return { idx: Int32Array.from(idx), w: Float64Array.from(idx.map((i) => w.get(i) || 0)), wz: Float64Array.from(idx.map((i) => wz.get(i) || 0)) }; }); }

root.XI3D_SUBD = { cage, limit, positions, mesh, design, refine };
})(typeof globalThis !== 'undefined' ? globalThis : this);
