/* xi-3D kit · compare.js — a model held against photographs, through their solved cameras (2026-12-03).

   Until this file, a model here was checked against published figures and against our own curves. Neither says
   whether it looks like the thing. This draws the model as a photograph's own camera would see it (kit/measure.js
   solves the camera) and says how far its outline lies from the photograph's, in pixels, with a picture of the
   difference to look at. It was the Polestar 5's lesson: a body fitted closer in millimetres looked worse, and
   nothing we had could see that (research/precision-2026-12-03/).

   A camera is { f, cx, cy, C: [x, y, z], R } with R the rotation from the model's frame to the camera's (its rows
   are the camera's right, down and forward: measure.js › rotationOf). A mask is a Uint8Array, w × h, 1 inside.

   A classic script, as core.js and measure.js are: it sets globalThis.XI3D_COMPARE. In Node:
   (0, eval)(fs.readFileSync('kit/compare.js', 'utf8')). Pure JavaScript; no three.js, no GPU, so the same model
   scored twice gives the same numbers. */
(function (root) {
  'use strict';
  /** Every point of pos (x, y, z, …) as the camera sees it: u, v in pixels and its depth along the view. */
  function project(pos, cam) {
    const n = pos.length / 3, out = new Float32Array(n * 3), R = cam.R, C = cam.C, f = cam.f;
    for (let i = 0; i < n; i++) {
      const x = pos[3 * i] - C[0], y = pos[3 * i + 1] - C[1], z = pos[3 * i + 2] - C[2];
      const d = R[2][0] * x + R[2][1] * y + R[2][2] * z;
      out[3 * i] = cam.cx + f * (R[0][0] * x + R[0][1] * y + R[0][2] * z) / d;
      out[3 * i + 1] = cam.cy + f * (R[1][0] * x + R[1][1] * y + R[1][2] * z) / d;
      out[3 * i + 2] = d;
    }
    return out;
  }
  /** Calls hit(pixel index, w0, w1, w2) for every pixel centre a triangle covers (w: its weights at that pixel). */
  function fill(P, a, b, c, w, h, hit) {
    const za = P[3 * a + 2], zb = P[3 * b + 2], zc = P[3 * c + 2]; if (za <= 1 || zb <= 1 || zc <= 1) return;   // behind the camera
    const x0 = P[3 * a], y0 = P[3 * a + 1], x1 = P[3 * b], y1 = P[3 * b + 1], x2 = P[3 * c], y2 = P[3 * c + 1];
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (area > -1e-9 && area < 1e-9) return;
    const i0 = Math.max(0, Math.floor(Math.min(x0, x1, x2) - 0.5)), i1 = Math.min(w - 1, Math.ceil(Math.max(x0, x1, x2) - 0.5));
    const j0 = Math.max(0, Math.floor(Math.min(y0, y1, y2) - 0.5)), j1 = Math.min(h - 1, Math.ceil(Math.max(y0, y1, y2) - 0.5));
    const k = 1 / area;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = i + 0.5, py = j + 0.5;
      const w0 = ((x1 - px) * (y2 - py) - (x2 - px) * (y1 - py)) * k, w1 = ((x2 - px) * (y0 - py) - (x0 - px) * (y2 - py)) * k, w2 = 1 - w0 - w1;
      if (w0 >= -1e-6 && w1 >= -1e-6 && w2 >= -1e-6) hit(j * w + i, w0, w1, w2);
    }
  }
  /** The model's silhouette: every pixel any of its triangles covers. meshes: [{ pos, idx }] (idx may be absent). */
  function silhouette(meshes, cam, w, h) {
    const mask = new Uint8Array(w * h), mark = (p) => { mask[p] = 1; };
    for (const m of meshes) {
      const P = project(m.pos, cam), n = m.idx ? m.idx.length : m.pos.length / 3;
      for (let t = 0; t < n; t += 3) m.idx ? fill(P, m.idx[t], m.idx[t + 1], m.idx[t + 2], w, h, mark) : fill(P, t, t + 1, t + 2, w, h, mark);
    }
    return mask;
  }
  /** The model shaded as the camera sees it, nearest surface in front: { rgb (w × h × 3), mask }.
      meshes: [{ pos, idx, nrm, colour: [r, g, b] 0–1 }]. One lamp beside the camera and a level of fill: enough to
      read the form beside a photograph, and not a rendering of its materials or its light. */
  function shade(meshes, cam, w, h, { ground = [238, 238, 238], lamp = [-0.35, -0.6, -0.72], fill: amb = 0.34 } = {}) {
    const rgb = new Uint8Array(w * h * 3), depth = new Float32Array(w * h).fill(Infinity), mask = new Uint8Array(w * h);
    for (let p = 0; p < w * h; p++) { rgb[3 * p] = ground[0]; rgb[3 * p + 1] = ground[1]; rgb[3 * p + 2] = ground[2]; }
    const R = cam.R, ll = Math.hypot(lamp[0], lamp[1], lamp[2]), L = [0, 1, 2].map((j) => -(R[0][j] * lamp[0] + R[1][j] * lamp[1] + R[2][j] * lamp[2]) / ll);   // toward the lamp, in the model's frame
    for (const m of meshes) {
      const P = project(m.pos, cam), N = m.nrm, col = m.colour || [0.7, 0.7, 0.7], n = m.idx ? m.idx.length : m.pos.length / 3;
      for (let t = 0; t < n; t += 3) {
        const a = m.idx ? m.idx[t] : t, b = m.idx ? m.idx[t + 1] : t + 1, c = m.idx ? m.idx[t + 2] : t + 2;
        const za = P[3 * a + 2], zb = P[3 * b + 2], zc = P[3 * c + 2];
        const la = Math.abs(N[3 * a] * L[0] + N[3 * a + 1] * L[1] + N[3 * a + 2] * L[2]), lb = Math.abs(N[3 * b] * L[0] + N[3 * b + 1] * L[1] + N[3 * b + 2] * L[2]), lc = Math.abs(N[3 * c] * L[0] + N[3 * c + 1] * L[1] + N[3 * c + 2] * L[2]);
        fill(P, a, b, c, w, h, (p, w0, w1, w2) => {
          const z = 1 / (w0 / za + w1 / zb + w2 / zc); if (z >= depth[p]) return; depth[p] = z; mask[p] = 1;
          const s = amb + (1 - amb) * (w0 * la + w1 * lb + w2 * lc), g = (x) => Math.max(0, Math.min(255, Math.round(255 * Math.pow(Math.max(0, x * s), 1 / 2.2))));
          rgb[3 * p] = g(col[0]); rgb[3 * p + 1] = g(col[1]); rgb[3 * p + 2] = g(col[2]);
        });
      }
    }
    return { rgb, mask };
  }
  /** A mask with its holes filled: whatever the picture's border cannot reach through the outside. A photograph's
      mask and a model's silhouette are then compared by their outer outlines alone. */
  function solid(mask, w, h) {
    const out = new Uint8Array(w * h).fill(1), stack = [];
    const push = (p) => { if (!mask[p] && out[p]) { out[p] = 0; stack.push(p); } };
    for (let i = 0; i < w; i++) { push(i); push((h - 1) * w + i); }
    for (let j = 0; j < h; j++) { push(j * w); push(j * w + w - 1); }
    while (stack.length) { const p = stack.pop(), i = p % w; if (i > 0) push(p - 1); if (i < w - 1) push(p + 1); if (p >= w) push(p - w); if (p < (h - 1) * w) push(p + w); }
    return out;
  }
  /** The mask's outline: its pixels that touch the outside. Pixels on the picture's own border are left out, since
      there the outline is the picture's edge and not the thing's. */
  function outline(mask, w, h) {
    const out = new Uint8Array(w * h);
    for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const p = j * w + i; if (mask[p] && !(mask[p - 1] && mask[p + 1] && mask[p - w] && mask[p + w])) out[p] = 1; }
    return out;
  }
  /** For every pixel, its distance to the nearest marked pixel (exact; Felzenszwalb and Huttenlocher's two passes). */
  function distance(marks, w, h) {
    const INF = 1e20, D = new Float32Array(w * h), n = Math.max(w, h), f = new Float32Array(n), d = new Float32Array(n), v = new Int32Array(n), z = new Float32Array(n + 1);
    const pass = (len) => { let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < len; q++) { let s; do { const p = v[k]; s = ((f[q] + q * q) - (f[p] + p * p)) / (2 * q - 2 * p); } while (s <= z[k] && --k >= 0); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
      k = 0; for (let q = 0; q < len; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + f[p]; } };
    for (let i = 0; i < w; i++) { for (let j = 0; j < h; j++) f[j] = marks[j * w + i] ? 0 : INF; pass(h); for (let j = 0; j < h; j++) D[j * w + i] = d[j]; }
    for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) f[i] = D[j * w + i]; pass(w); for (let i = 0; i < w; i++) D[j * w + i] = Math.sqrt(d[i]); }
    return D;
  }
  /** How far a model's silhouette lies from a photograph's mask, both taken solid. Distances are in pixels, from each
      outline to the other, pooled: mean, the 95th in a hundred, and the worst. over and under are the areas where the
      model stands outside the photograph's outline and where it falls short, as shares of the photograph's area.
      apart (optional) is a mask of where the outlines are not to be trusted (a photograph's mask is least sure where
      a tyre stands in its own shadow): `clear` then repeats mean, p95 and worst for the outline outside it. */
  function score(model, photo, w, h, apart) {
    const A = solid(model, w, h), B = solid(photo, w, h), oa = outline(A, w, h), ob = outline(B, w, h), da = distance(oa, w, h), db = distance(ob, w, h);
    let both = 0, either = 0, over = 0, under = 0, areaB = 0; const ds = [], dc = [];
    for (let p = 0; p < w * h; p++) { const a = A[p], b = B[p]; if (a && b) both++; if (a || b) either++; if (a && !b) over++; if (b && !a) under++; if (b) areaB++;
      if (oa[p]) { ds.push(db[p]); if (apart && !apart[p]) dc.push(db[p]); } if (ob[p]) { ds.push(da[p]); if (apart && !apart[p]) dc.push(da[p]); } }
    if (!ds.length || !areaB) return { iou: 0, mean: Infinity, p95: Infinity, worst: Infinity, over: 0, under: 0, empty: true };
    const stats = (L) => { L.sort((x, y) => x - y); let sum = 0; for (const x of L) sum += x; return { mean: sum / L.length, p95: L[Math.floor(L.length * 0.95)], worst: L[L.length - 1], points: L.length }; };
    return { iou: both / either, ...stats(ds), clear: apart && dc.length ? stats(dc) : null, over: over / areaB, under: under / areaB, solidModel: A, solidPhoto: B };
  }
  /** A box as a mesh, for marking a zone of space in a picture: box([x0, y0, z0], [x1, y1, z1]). */
  function box(a, b) {
    const pos = []; for (const x of [a[0], b[0]]) for (const y of [a[1], b[1]]) for (const z of [a[2], b[2]]) pos.push(x, y, z);
    return { pos: new Float32Array(pos), idx: [0, 1, 3, 0, 3, 2, 4, 6, 7, 4, 7, 5, 0, 4, 5, 0, 5, 1, 2, 3, 7, 2, 7, 6, 0, 2, 6, 0, 6, 4, 1, 5, 7, 1, 7, 3] };
  }
  /** A picture of the difference, over the photograph in grey: red where the model stands outside the photograph's
      outline, blue where it falls short of it, each outline drawn (the photograph's in ink, the model's in red). */
  function difference(grey, A, B, w, h) {
    const rgb = new Uint8Array(w * h * 3), oa = outline(A, w, h), ob = outline(B, w, h);
    for (let p = 0; p < w * h; p++) { const g = 70 + grey[p] * 0.62; let r = g, gg = g, b = g;
      if (A[p] && !B[p]) { r = 0.45 * g + 140; gg = 0.45 * g + 20; b = 0.45 * g + 20; } else if (B[p] && !A[p]) { r = 0.45 * g + 15; gg = 0.45 * g + 50; b = 0.45 * g + 140; }
      rgb[3 * p] = r; rgb[3 * p + 1] = gg; rgb[3 * p + 2] = b; }
    const dot = (p, c) => { for (const q of [p, p - 1, p + 1, p - w, p + w]) if (q >= 0 && q < w * h) { rgb[3 * q] = c[0]; rgb[3 * q + 1] = c[1]; rgb[3 * q + 2] = c[2]; } };
    for (let p = 0; p < w * h; p++) if (ob[p]) dot(p, [18, 18, 18]);
    for (let p = 0; p < w * h; p++) if (oa[p]) dot(p, [225, 30, 30]);
    return rgb;
  }
  /** The box round everything marked in the masks, grown by a margin and kept inside the picture: [x, y, w, h]. */
  function frame(masks, w, h, margin = 40) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (const m of masks) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (m[j * w + i]) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    if (x1 < 0) return [0, 0, w, h];
    x0 = Math.max(0, x0 - margin); y0 = Math.max(0, y0 - margin); x1 = Math.min(w - 1, x1 + margin); y1 = Math.min(h - 1, y1 + margin);
    return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }
  root.XI3D_COMPARE = { project, silhouette, shade, solid, outline, distance, score, box, difference, frame };
})(typeof globalThis !== 'undefined' ? globalThis : this);
