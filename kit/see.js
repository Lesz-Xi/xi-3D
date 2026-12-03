/* xi-3D kit · see.js — what a picture shows, measured (2026-12-03).

   Stage A of research/precision-2026-12-03/PLAN.md. A1b: a subject's outline, from the soft mask macOS's Vision gives
   (kit/tools/mask.swift), moved onto the picture's own edge nearby. Vision draws its mask at a lower resolution and
   scales it up, so its edge is soft, sits a few pixels off, and wanders from one picture to the next; the picture's own
   edge does not.

   How: the mask's outline is traced at a level (marching squares, to a fraction of a pixel); at each point of it the
   picture is read along the outline's normal, a few pixels either way, and the point moves to the strongest edge there,
   nearest the mask's own place winning a close call. A point with no clear edge, or one that disagrees with its
   neighbours, moves as they do. The outline is then filled again, with its fraction of a pixel kept as grey.

   Classic script with no dependencies: sets globalThis.XI3D_SEE. A picture is RGB, three bytes a pixel; a mask one byte
   a pixel, 255 inside. Pixel (i, j) covers [i, i + 1) × [j, j + 1) and its centre is (i + 0.5, j + 0.5), as in
   compare.js. */
(function () {
'use strict';

/** The closed loops where a soft mask crosses a level, as [x, y] points (marching squares over the pixel centres). */
function contours(soft, w, h, level = 127.5) {
  const W2 = w + 2, val = (a, b) => (a < 1 || b < 1 || a > w || b > h ? 0 : soft[(b - 1) * w + a - 1]);
  const pt = new Map(), link = new Map();
  const cross = (id, a0, b0, a1, b1) => {
    if (!pt.has(id)) { const v0 = val(a0, b0), v1 = val(a1, b1), t = (level - v0) / (v1 - v0); pt.set(id, [a0 + (a1 - a0) * t - 0.5, b0 + (b1 - b0) * t - 0.5]); }
    return id;
  };
  const join = (p, q) => { (link.get(p) || link.set(p, []).get(p)).push(q); (link.get(q) || link.set(q, []).get(q)).push(p); };
  for (let b = 0; b <= h; b++) for (let a = 0; a <= w; a++) {
    const v00 = val(a, b), v10 = val(a + 1, b), v11 = val(a + 1, b + 1), v01 = val(a, b + 1);
    const c = (v00 > level ? 1 : 0) | (v10 > level ? 2 : 0) | (v11 > level ? 4 : 0) | (v01 > level ? 8 : 0);
    if (c === 0 || c === 15) continue;
    const T = () => cross((b * W2 + a) * 2, a, b, a + 1, b), B = () => cross(((b + 1) * W2 + a) * 2, a, b + 1, a + 1, b + 1);
    const L = () => cross((b * W2 + a) * 2 + 1, a, b, a, b + 1), R = () => cross((b * W2 + a + 1) * 2 + 1, a + 1, b, a + 1, b + 1);
    switch (c) {
      case 1: case 14: join(L(), T()); break;
      case 2: case 13: join(T(), R()); break;
      case 3: case 12: join(L(), R()); break;
      case 4: case 11: join(R(), B()); break;
      case 6: case 9: join(T(), B()); break;
      case 7: case 8: join(L(), B()); break;
      default: { const mid = (v00 + v10 + v11 + v01) / 4 > level;            // a saddle: the cell's middle decides
        if ((c === 5) === mid) { join(L(), B()); join(T(), R()); } else { join(L(), T()); join(R(), B()); } }
    }
  }
  const loops = [], seen = new Set();
  for (const start of link.keys()) {
    if (seen.has(start)) continue;
    const loop = []; let prev = -1, cur = start;
    while (!seen.has(cur)) { seen.add(cur); loop.push(pt.get(cur)); const nb = link.get(cur), next = nb[0] !== prev ? nb[0] : nb[1]; prev = cur; cur = next; }
    loops.push(loop);
  }
  return loops;
}

const area = (loop) => { let a = 0; for (let i = 0; i < loop.length; i++) { const p = loop[i], q = loop[(i + 1) % loop.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };

/** Each point's unit normal pointing out of the loop's enclosed region, from the loop's direction over ±k points. */
function normals(loop, k = 2) {
  const n = loop.length, s = area(loop) < 0 ? -1 : 1;
  return loop.map((p, i) => { const a = loop[(i - k + n * k) % n], b = loop[(i + k) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [s * ty / l, -s * tx / l]; });
}

/** Bilinear reading of a one-byte image at a point (pixel centres at i + 0.5); NaN off the picture. */
function readAt(img, w, h, x, y) {
  const u = x - 0.5, v = y - 0.5, i = Math.floor(u), j = Math.floor(v);
  if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return NaN;
  const a = u - i, b = v - j, p = j * w + i;
  return (img[p] * (1 - a) + img[p + 1] * a) * (1 - b) + (img[p + w] * (1 - a) + img[p + w + 1] * a) * b;
}

/** The loops of a mask that bound the subject (holes and specks left out), each with its outward normals. */
function outlines(soft, w, h, { level = 127.5, minArea = 400 } = {}) {
  return contours(soft, w, h, level).filter((l) => l.length > 8 && Math.abs(area(l)) >= minArea).map((loop) => {
    const nrm = normals(loop); let out = 0;
    // does the mask fall away along these normals (an outline) or rise (the edge of a hole)?
    for (let i = 0; i < loop.length; i += Math.max(1, loop.length >> 6)) {
      const p = loop[i], q = nrm[i], a = readAt(soft, w, h, p[0] + 1.5 * q[0], p[1] + 1.5 * q[1]), b = readAt(soft, w, h, p[0] - 1.5 * q[0], p[1] - 1.5 * q[1]);
      if (!isNaN(a) && !isNaN(b)) out += a < b ? 1 : -1;
    }
    return out > 0 ? { loop, nrm } : null;
  }).filter(Boolean);
}

/** A picture a little softened ([1, 2, 1] each way), as three float planes. */
function soften(rgb, w, h) {
  const planes = [0, 1, 2].map(() => new Float32Array(w * h)), tmp = new Float32Array(w * h);
  for (let c = 0; c < 3; c++) {
    const P = planes[c];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = rgb[3 * (y * w + Math.max(0, x - 1)) + c], m = rgb[3 * (y * w + x) + c], r = rgb[3 * (y * w + Math.min(w - 1, x + 1)) + c]; tmp[y * w + x] = (l + 2 * m + r) / 4; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) P[y * w + x] = (tmp[Math.max(0, y - 1) * w + x] + 2 * tmp[y * w + x] + tmp[Math.min(h - 1, y + 1) * w + x]) / 4;
  }
  return planes;
}

/** The loops filled (even–odd), each pixel's grey the share of it they cover (4 × 4 samples a pixel). */
function fill(loops, w, h, ss = 4) {
  const rows = Array.from({ length: h * ss }, () => []), cov = new Uint16Array(w * h);
  for (const loop of loops) for (let i = 0; i < loop.length; i++) {
    const p = loop[i], q = loop[(i + 1) % loop.length]; if (p[1] === q[1]) continue;
    const y0 = Math.min(p[1], q[1]), y1 = Math.max(p[1], q[1]);
    for (let r = Math.max(0, Math.ceil(y0 * ss - 0.5)); r < h * ss && (r + 0.5) / ss < y1; r++) { const y = (r + 0.5) / ss; if (y < y0) continue; rows[r].push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); }
  }
  for (let r = 0; r < h * ss; r++) {
    const X = rows[r]; if (!X.length) continue; X.sort((a, b) => a - b); const row = Math.floor(r / ss) * w;
    for (let k = 0; k + 1 < X.length; k += 2) {
      // sub-columns whose centre (c + 0.5) / ss lies in [xa, xb)
      const c0 = Math.max(0, Math.ceil(X[k] * ss - 0.5)), c1 = Math.min(w * ss, Math.ceil(X[k + 1] * ss - 0.5));
      for (let c = c0; c < c1;) { const px = Math.floor(c / ss), end = Math.min(c1, (px + 1) * ss); cov[row + px] += end - c; c = end; }
    }
  }
  const out = new Uint8Array(w * h), full = ss * ss;
  for (let i = 0; i < w * h; i++) out[i] = Math.round(255 * Math.min(cov[i], full) / full);
  return out;
}

const median = (A) => { const s = Float64Array.from(A).sort(); return s.length ? s[s.length >> 1] : NaN; };

/** A1b: the mask's outline moved onto the picture's own edge. Returns the new mask (grey = share covered), the moved
    loops, and what happened: how many points found an edge, how far the outline moved, and its bias. */
function sharpen(rgb, soft, w, h, opts = {}) {
  const reach = opts.reach ?? 6, step = 0.25, minEdge = opts.minEdge ?? 6, ratio = opts.ratio ?? 0.75, near = opts.near ?? 3;
  const planes = soften(rgb, w, h), lines = outlines(soft, w, h, opts), K = Math.round((reach + 1) / step), D = Math.round(1 / step);
  // the picture's colour along each point's normal, from −reach − 1 to reach + 1 pixels (outward is +)
  const prof = lines.map(({ loop, nrm }) => loop.map((p, i) => {
    const q = nrm[i], C = new Float32Array(3 * (2 * K + 1));
    for (let k = -K; k <= K; k++) for (let c = 0; c < 3; c++) C[3 * (k + K) + c] = readAt(planes[c], w, h, p[0] + k * step * q[0], p[1] + k * step * q[1]);
    const g = new Float32Array(2 * K + 1).fill(NaN);   // how fast the colour changes, per pixel, along the normal
    for (let k = -K + D; k <= K - D; k++) { let s = 0; for (let c = 0; c < 3; c++) { const d = C[3 * (k + D + K) + c] - C[3 * (k - D + K) + c]; s += d * d; } g[k + K] = Math.sqrt(s) / 2; }
    return g;
  }));
  // the edge on one normal: its strongest local peak, weighted toward where the mask expects it; null when not clear
  const pick = (g, t0) => {
    const peaks = [], lim = Math.round(reach / step);
    for (let k = -lim; k <= lim; k++) {
      const v = g[k + K]; if (!(v >= g[k + K - 1] && v > g[k + K + 1])) continue;
      peaks.push({ k, t: k * step, v, s: v * Math.exp(-((k * step - t0) ** 2) / (2 * near * near)) });
    }
    if (!peaks.length) return null;
    const best = peaks.reduce((a, p) => (p.s > a.s ? p : a)), second = peaks.reduce((a, p) => (Math.abs(p.t - best.t) > 1.5 ? Math.max(a, p.s) : a), 0);
    if (best.v < minEdge || second > ratio * best.s) return null;
    const a = g[best.k + K - 1], b = g[best.k + K], c = g[best.k + K + 1], den = a - 2 * b + c;
    return best.t + (den < 0 ? 0.5 * (a - c) / den : 0) * step;
  };
  // pass 1 finds the mask's bias (Vision's outline sits a little outside the picture's); pass 2 expects it
  const first = []; prof.forEach((P) => P.forEach((g) => { const t = pick(g, 0); if (t !== null) first.push(t); }));
  const bias = first.length ? median(first) : 0;
  let points = 0, found = 0, kept = 0; const moves = [], loops = [];
  lines.forEach(({ loop, nrm }, li) => {
    const n = loop.length, d = prof[li].map((g) => pick(g, bias)), ok = d.map((t) => t !== null);
    points += n; found += ok.filter(Boolean).length;
    // a found edge that disagrees with its neighbours' is let go (a reflection, a line inside the body, the background)
    const win = 6, good = d.map((t, i) => { if (t === null) return false; const nb = []; for (let j = -win; j <= win; j++) { const u = d[(i + j + n) % n]; if (u !== null) nb.push(u); } return nb.length >= 4 && Math.abs(t - median(nb)) <= 1; });
    kept += good.filter(Boolean).length;
    // every point then moves as the nearest kept points on either side do, or by the bias when none is near
    const at = good.map((g, i) => (g ? d[i] : null)), fillv = new Float64Array(n);
    const idx = []; for (let i = 0; i < n; i++) if (at[i] !== null) idx.push(i);
    for (let i = 0; i < n; i++) {
      if (at[i] !== null) { fillv[i] = at[i]; continue; }
      if (!idx.length) { fillv[i] = bias; continue; }
      let lo = -1, hi = -1; for (let s = 1; s <= 40 && (lo < 0 || hi < 0); s++) { if (lo < 0 && at[(i - s + n) % n] !== null) lo = s; if (hi < 0 && at[(i + s) % n] !== null) hi = s; }
      fillv[i] = lo > 0 && hi > 0 ? (at[(i - lo + n) % n] * hi + at[(i + hi) % n] * lo) / (lo + hi) : lo > 0 ? at[(i - lo + n) % n] : hi > 0 ? at[(i + hi) % n] : bias;
    }
    const sm = fillv.map((_, i) => (fillv[(i - 1 + n) % n] + 2 * fillv[i] + fillv[(i + 1) % n]) / 4);
    loops.push(loop.map((p, i) => { moves.push(sm[i]); return [p[0] + sm[i] * nrm[i][0], p[1] + sm[i] * nrm[i][1]]; }));
  });
  const abs = moves.map(Math.abs);
  return { mask: fill(loops, w, h), loops, report: { points, found, kept, bias: +bias.toFixed(2), move: +(abs.reduce((a, x) => a + x, 0) / (abs.length || 1)).toFixed(2), moveMedian: +median(moves).toFixed(2) } };
}

/** A4: one picture's edges placed in space by its neighbours. Each strong edge inside the subject (not the outline
    itself) is followed along its ray, and kept at the depth where the neighbouring pictures agree best on the patch round
    it, if they agree strongly and on one depth only. A crease, a shut line or a lamp's edge is fixed to the thing, so
    its neighbours agree on it; a reflection slides over the surface as the camera moves, and an outline's edge slides
    round the body, so neither does.
      ref    { grey, cam, mask }   the picture (one byte a pixel), its camera ({ f, cx, cy, C, R }, R from the subject's
                                   frame to the camera's: x right, y down, z ahead) and its subject's mask
      others [{ grey, cam }]       its neighbours
      opts.range(C, d)             the stretch of the ray (from C, unit direction d) worth searching: [t0, t1] or null
    Returns [{ u, v, X, score, agree, gx, gy }]: where in the picture, where in space, how well they agree (normalised
    cross-correlation, 1 the best), how many neighbours agreed, and the edge's gradient. */
function placeEdges(ref, others, w, h, opts = {}) {
  const half = opts.half ?? 4, coarse = opts.step ?? 6, fine = coarse / 4, minEdge = opts.minEdge ?? 90, upright = opts.upright ?? 1, inset = opts.inset ?? 10;
  const accept = opts.accept ?? 0.8, lift = opts.lift ?? 0.3, clear = opts.clear ?? 0.06, apart = opts.apart ?? 25, need = opts.need ?? Math.min(4, others.length), rowStep = opts.rowStep ?? 2;
  const range = opts.range || (() => [opts.near ?? 0, opts.far ?? 1e5]);
  const G = ref.grey, mask = ref.mask, N = (2 * half + 1) ** 2;
  const sob = (i, j) => { const p = j * w + i; return [(G[p - w + 1] + 2 * G[p + 1] + G[p + w + 1]) - (G[p - w - 1] + 2 * G[p - 1] + G[p + w - 1]), (G[p + w - 1] + 2 * G[p + w] + G[p + w + 1]) - (G[p - w - 1] + 2 * G[p - w] + G[p - w + 1])]; };
  const inside = (i, j) => [[0, 0], [-inset, 0], [inset, 0], [0, -inset], [0, inset]].every(([a, b]) => { const x = i + a, y = j + b; return x >= 0 && y >= 0 && x < w && y < h && mask[y * w + x] > 127; });
  // the edges: strong, upright enough to be placed by cameras that move sideways, and the strongest on their row across
  // the whole patch (a weaker edge beside a strong one would be placed by the strong one's match, at its own pixel)
  const picks = [], mag = new Float32Array(w), GX = new Float32Array(w), GY = new Float32Array(w);
  for (let j = inset + 2; j < h - inset - 2; j += rowStep) {
    for (let i = 1; i < w - 1; i++) { const [a, b] = sob(i, j); GX[i] = a; GY[i] = b; mag[i] = Math.hypot(a, b); }
    for (let i = Math.max(inset + 2, half + 1); i < w - Math.max(inset + 2, half + 1); i++) {
      const g = mag[i]; if (g < minEdge || Math.abs(GX[i]) < upright * Math.abs(GY[i])) continue;
      let top = true; for (let a = 1; a <= half && top; a++) if (mag[i - a] > g || mag[i + a] >= g) top = false;
      if (!top || !inside(i, j)) continue;
      const den = mag[i - 1] - 2 * g + mag[i + 1], sub = den < 0 ? 0.5 * (mag[i - 1] - mag[i + 1]) / den : 0;   // its place along the row, to a fraction of a pixel
      picks.push({ i, j, u: i + 0.5 + sub, v: j + 0.5, gx: GX[i], gy: GY[i] });
    }
  }
  const R = ref.cam.R, C = ref.cam.C, rayOf = (u, v) => { const q = [(u - ref.cam.cx) / ref.cam.f, (v - ref.cam.cy) / ref.cam.f, 1], d = [0, 1, 2].map((k) => R[0][k] * q[0] + R[1][k] * q[1] + R[2][k] * q[2]), l = Math.hypot(...d); return d.map((x) => x / l); };
  const proj = (cam, X) => { const d = [X[0] - cam.C[0], X[1] - cam.C[1], X[2] - cam.C[2]], z = cam.R[2][0] * d[0] + cam.R[2][1] * d[1] + cam.R[2][2] * d[2]; return z <= 0 ? null : [cam.cx + cam.f * (cam.R[0][0] * d[0] + cam.R[0][1] * d[1] + cam.R[0][2] * d[2]) / z, cam.cy + cam.f * (cam.R[1][0] * d[0] + cam.R[1][1] * d[1] + cam.R[1][2] * d[2]) / z]; };
  const P = new Float32Array(N), Q = new Float32Array(N), found = [];
  // how well the neighbours agree that the point lies t along the ray: the mean of the best `need` correlations
  const agreeAt = (d, t, count) => {
    const X = [C[0] + d[0] * t, C[1] + d[1] * t, C[2] + d[2] * t], sc = [];
    for (const o of others) {
      const q = proj(o.cam, X); if (!q) continue; let m = 0, k = 0, bad = false;
      for (let b = -half; b <= half && !bad; b++) for (let a = -half; a <= half; a++) { const x = readAt(o.grey, w, h, q[0] + a, q[1] + b); if (Number.isNaN(x)) { bad = true; break; } Q[k++] = x; m += x; }
      if (bad) continue; m /= N; let s = 0, c = 0; for (let k2 = 0; k2 < N; k2++) { const x = Q[k2] - m; s += x * x; c += x * P[k2]; } sc.push(s < 1 ? 0 : c / Math.sqrt(s * P.s0));
    }
    if (sc.length < need) return -1; sc.sort((a, b) => b - a);
    if (count) return sc.filter((x) => x > 0.7).length;
    let s = 0; for (let k = 0; k < need; k++) s += sc[k]; return s / need;
  };
  for (const pk of picks) {
    const d = rayOf(pk.u, pk.v), span = range(C, d); if (!span) continue;
    let m = 0, k = 0; for (let b = -half; b <= half; b++) for (let a = -half; a <= half; a++) { P[k] = readAt(G, w, h, pk.u + a, pk.v + b); m += P[k++]; }
    m /= N; let s0 = 0; for (let i = 0; i < N; i++) { P[i] -= m; s0 += P[i] * P[i]; } if (s0 < 1) continue; P.s0 = s0;
    const S = [], T = []; for (let t = span[0]; t <= span[1]; t += coarse) { T.push(t); S.push(agreeAt(d, t)); }
    if (S.length < 5) continue;
    let bi = 0; for (let i = 1; i < S.length; i++) if (S[i] > S[bi]) bi = i;
    if (bi < 1 || bi >= S.length - 1 || S[bi] < accept) continue;
    const med = Float64Array.from(S).sort()[S.length >> 1]; if (S[bi] - med < lift) continue;
    let rival = -1; for (let i = 0; i < S.length; i++) if (Math.abs(T[i] - T[bi]) > apart && S[i] > rival) rival = S[i]; if (S[bi] - rival < clear) continue;   // one clear answer, not two
    // then finer, round the best
    let bt = T[bi], bs = S[bi], f0 = NaN, f1 = NaN;
    for (let t = T[bi] - coarse; t <= T[bi] + coarse + 1e-9; t += fine) { const s = agreeAt(d, t); if (s > bs) { bs = s; bt = t; } }
    f0 = agreeAt(d, bt - fine); f1 = agreeAt(d, bt + fine); const den = f0 - 2 * bs + f1, t = bt + (den < 0 ? 0.5 * (f0 - f1) / den : 0) * fine;
    found.push({ u: pk.u, v: pk.v, X: [C[0] + d[0] * t, C[1] + d[1] * t, C[2] + d[2] * t], score: bs, agree: agreeAt(d, t, true), gx: pk.gx, gy: pk.gy });
  }
  return { points: found, edges: picks.length };
}

/** A picture's edges, thinned: for each pixel on an edge (its gradient a local peak across the edge and at least `min`),
    where the edge lies to a fraction of a pixel and which way it faces. The picture is softened first (a Gaussian of
    `sigma` px). Returns { w, h, flag (1 on an edge), x, y (the edge's place, pixel centres at i + 0.5), nx, ny (its
    unit normal), mag }. A5 matches a solved camera's projections to these. */
function edgeMap(grey, w, h, opts = {}) {
  const sigma = opts.sigma ?? 1, min = opts.min ?? 30, r = Math.max(1, Math.ceil(3 * sigma));
  const k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma))), ks = k.reduce((a, x) => a + x, 0);
  const a = new Float32Array(w * h), b = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * grey[y * w + Math.min(w - 1, Math.max(0, x + i))]; a[y * w + x] = s / ks; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * a[Math.min(h - 1, Math.max(0, y + i)) * w + x]; b[y * w + x] = s / ks; }
  const gx = new Float32Array(w * h), gy = new Float32Array(w * h), mag = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const p = y * w + x, X = (b[p - w + 1] + 2 * b[p + 1] + b[p + w + 1]) - (b[p - w - 1] + 2 * b[p - 1] + b[p + w - 1]), Y = (b[p + w - 1] + 2 * b[p + w] + b[p + w + 1]) - (b[p - w - 1] + 2 * b[p - w] + b[p - w + 1]);
    gx[p] = X; gy[p] = Y; mag[p] = Math.hypot(X, Y);
  }
  const bil = (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= w - 1 || j >= h - 1) return 0; const s = x - i, t = y - j, q = j * w + i; return (mag[q] * (1 - s) + mag[q + 1] * s) * (1 - t) + (mag[q + w] * (1 - s) + mag[q + w + 1] * s) * t; };
  const flag = new Uint8Array(w * h), ex = new Float32Array(w * h), ey = new Float32Array(w * h), nx = new Float32Array(w * h), ny = new Float32Array(w * h);
  for (let y = 2; y < h - 2; y++) for (let x = 2; x < w - 2; x++) {
    const p = y * w + x, m = mag[p]; if (m < min) continue;
    const ux = gx[p] / m, uy = gy[p] / m, m1 = bil(x - ux, y - uy), m2 = bil(x + ux, y + uy);
    if (!(m >= m1 && m > m2)) continue;
    const den = m1 - 2 * m + m2, off = den < 0 ? Math.max(-0.5, Math.min(0.5, 0.5 * (m1 - m2) / den)) : 0;
    flag[p] = 1; ex[p] = x + 0.5 + off * ux; ey[p] = y + 0.5 + off * uy; nx[p] = ux; ny[p] = uy;
  }
  return { w, h, flag, x: ex, y: ey, nx, ny, mag };
}

/** The nearest edge to (u, v) along a line's normal (nu, nv), within `reach` px either way, facing the same way within
    `maxAngle` (either sign: a picture's contrast may be the other way round). Null when none, or when two lie at nearly
    the same distance (`ambig` px), since then the match is a guess. Returns { x, y, nx, ny, s } (s: signed distance). */
function matchEdge(map, u, v, nu, nv, opts = {}) {
  const reach = opts.reach ?? 6, cosMax = Math.cos((opts.maxAngle ?? 25) * Math.PI / 180), ambig = opts.ambig ?? 1.5, { w, h, flag } = map, seen = new Set(), found = [];
  for (let s = -reach; s <= reach; s += 0.5) {
    const qx = u + s * nu - 0.5, qy = v + s * nv - 0.5, i0 = Math.floor(qx), j0 = Math.floor(qy);
    for (let j = j0; j <= j0 + 1; j++) for (let i = i0; i <= i0 + 1; i++) {
      if (i < 0 || j < 0 || i >= w || j >= h) continue; const p = j * w + i; if (!flag[p] || seen.has(p)) continue; seen.add(p);
      const dx = map.x[p] - u, dy = map.y[p] - v, along = dx * nu + dy * nv, side = Math.abs(dy * nu - dx * nv), c = map.nx[p] * nu + map.ny[p] * nv;
      if (side > 1 || Math.abs(along) > reach || Math.abs(c) < cosMax) continue;
      found.push({ p, s: along, c });
    }
  }
  if (!found.length) return null;
  found.sort((a, b) => Math.abs(a.s) - Math.abs(b.s));
  const best = found[0], rival = found.find((f) => Math.abs(f.s - best.s) > 1);
  if (rival && Math.abs(rival.s) - Math.abs(best.s) < ambig) return null;
  const sg = best.c < 0 ? -1 : 1;
  return { x: map.x[best.p], y: map.y[best.p], nx: sg * map.nx[best.p], ny: sg * map.ny[best.p], s: best.s };
}

/** A5: cameras solved from points known in space with their tangents (a curve's direction there), against pictures'
    edges. Each round projects every point, finds the nearest edge along its projected normal that faces its way
    (matchEdge), and solves the camera that brings each point onto its edge's line (Levenberg–Marquardt on the signed
    distance in pixels, Huber-weighted, with points more than 3 robust deviations off left out); then matches again,
    until nothing moves. Needs kit/measure.js (globalThis.XI3D_MEASURE).
      views  [{ X, T, map, cam, scale, anchors }]: X, T Float64Array(3n) (positions; unit tangents); map an edgeMap of
             the picture shrunk `scale` times; cam { f, cx, cy, C, R0, w } in the full picture's pixels; anchors, if
             any, { X: Float64Array(3m), uv: Float64Array(2m), sigma: Float64Array(m) }: points known in space and where
             they lie on the full picture, to sigma px. Edges only face one way, so a picture of upright edges holds a
             camera side to side and hardly up and down; a few anchors hold it there. Each weighs as an edge point
             would at its own uncertainty.
      opts   { lens: 'fixed' | 'shared' | 'each', centre: 'fixed' | 'each' (the principal point), anchorWeight (1: an
             anchor weighs as one edge point at its uncertainty), rounds, reach, maxAngle, ambig, iters }
    Returns { cams, views: [{ matched, inliers, rms, median, used, res, anchors }], rounds, lens } (rms, median and each
    anchor's distance in the full picture's pixels). */
function fitCameras(views, opts = {}) {
  const M = globalThis.XI3D_MEASURE; if (!M) throw new Error('fitCameras needs kit/measure.js loaded first');
  const lens = opts.lens ?? 'fixed', centre = opts.centre ?? 'fixed', rounds = opts.rounds ?? 12, iters = opts.iters ?? 30, cams = views.map((v) => ({ ...v.cam, C: v.cam.C.slice(), w: (v.cam.w || [0, 0, 0]).slice() }));
  // the parameters: [f] if shared, then each camera's [f if each] [cx cy if the centre is free] C(3) w(3)
  const pack = () => { const p = lens === 'shared' ? [cams[0].f] : []; cams.forEach((c) => { if (lens === 'each') p.push(c.f); if (centre === 'each') p.push(c.cx, c.cy); p.push(...c.C, ...c.w); }); return p; };
  const unpack = (p, into) => { let i = 0; const fs = lens === 'shared' ? p[i++] : null; return into.map((c) => { const f = lens === 'each' ? p[i++] : (fs ?? c.f), cx = centre === 'each' ? p[i++] : c.cx, cy = centre === 'each' ? p[i++] : c.cy, C = p.slice(i, i + 3), w = p.slice(i + 3, i + 6); i += 6; return { ...c, f, cx, cy, C, w }; }); };
  const steps = (() => { const s = lens === 'shared' ? [0.5] : []; cams.forEach(() => { if (lens === 'each') s.push(0.5); if (centre === 'each') s.push(0.25, 0.25); s.push(0.5, 0.5, 0.5, 1e-6, 1e-6, 1e-6); }); return s; })();
  // project a view's points with a camera, at the view's scale: u, v, and the projected normal
  const projectAll = (v, cam) => {
    const R = M.rotationOf(cam), n = v.X.length / 3, U = new Float64Array(n), V = new Float64Array(n), N = new Float64Array(2 * n), ok = new Uint8Array(n), s = v.scale || 1, f = cam.f / s, cx = cam.cx / s, cy = cam.cy / s;
    const pr = (x, y, z) => { const dx = x - cam.C[0], dy = y - cam.C[1], dz = z - cam.C[2], zc = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz; return zc <= 0 ? null : [cx + f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / zc, cy + f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / zc]; };
    for (let i = 0; i < n; i++) {
      const X = v.X, T = v.T, a = pr(X[3 * i], X[3 * i + 1], X[3 * i + 2]), b = pr(X[3 * i] + 5 * T[3 * i], X[3 * i + 1] + 5 * T[3 * i + 1], X[3 * i + 2] + 5 * T[3 * i + 2]);
      if (!a || !b) continue; const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); if (l < 0.05) continue;   // a curve seen end on has no normal
      U[i] = a[0]; V[i] = a[1]; N[2 * i] = -ty / l; N[2 * i + 1] = tx / l; ok[i] = 1;
    }
    return { U, V, N, ok };
  };
  const out = views.map(() => null); let round = 0;
  for (; round < rounds; round++) {
    // match every view's points to its picture's edges
    const corr = views.map((v, k) => {
      const { U, V, N, ok } = projectAll(v, cams[k]), m = [];
      for (let i = 0; i < ok.length; i++) { if (!ok[i]) continue; const e = matchEdge(v.map, U[i], V[i], N[2 * i], N[2 * i + 1], opts); if (e) m.push({ i, e }); }
      const abs = Float64Array.from(m.map((c) => Math.abs(c.e.s))).sort(), sd = Math.max(0.25, 1.4826 * (abs[abs.length >> 1] || 0)), keep = m.filter((c) => Math.abs(c.e.s) <= 3 * sd);
      for (const c of keep) { const a = Math.abs(c.e.s); c.wt = Math.sqrt(a <= 1.345 * sd ? 1 : 1.345 * sd / a); }
      out[k] = { matched: m.length, inliers: keep.length, sd };
      return keep;
    });
    const before = cams.map((c, k) => projectAll(views[k], c));
    const residuals = (p) => {
      const cs = unpack(p, cams), r = [];
      views.forEach((v, k) => {
        const cam = cs[k], R = M.rotationOf(cam), s = v.scale || 1, f = cam.f / s, cx = cam.cx / s, cy = cam.cy / s;
        const pr = (x, y, z) => { const dx = x - cam.C[0], dy = y - cam.C[1], dz = z - cam.C[2], zc = R[2][0] * dx + R[2][1] * dy + R[2][2] * dz; return [cx + f * (R[0][0] * dx + R[0][1] * dy + R[0][2] * dz) / zc, cy + f * (R[1][0] * dx + R[1][1] * dy + R[1][2] * dz) / zc]; };
        for (const c of corr[k]) { const i = c.i, [u, w2] = pr(v.X[3 * i], v.X[3 * i + 1], v.X[3 * i + 2]); r.push(c.wt * ((u - c.e.x) * c.e.nx + (w2 - c.e.y) * c.e.ny)); }
        // an anchor's two residuals, in the edges' units: its distance over its own uncertainty, times the edges' spread
        // opts.anchorWeight: points along one curve share its errors (a whole curve matched one edge over moves together),
        // so they are fewer independent observations than their count; this says by how much an anchor counts for more
        const A = v.anchors, sd = out[k].sd, aw = Math.sqrt(opts.anchorWeight ?? 1);
        if (A) for (let j = 0; j < A.sigma.length; j++) { const [u, w2] = pr(A.X[3 * j], A.X[3 * j + 1], A.X[3 * j + 2]), g = aw * sd / (A.sigma[j] / s); r.push(g * (u - A.uv[2 * j] / s), g * (w2 - A.uv[2 * j + 1] / s)); }
      });
      return r;
    };
    if (!corr.some((c, k) => c.length >= 12 || views[k].anchors)) break;
    const fit = M.leastSquares(pack(), residuals, steps, { iters });
    const next = unpack(fit.p, cams);
    // how far the points moved on the pictures, at their own scale
    let moved = 0; views.forEach((v, k) => { const a = before[k], b = projectAll(v, next[k]); for (let i = 0; i < a.ok.length; i += 7) if (a.ok[i] && b.ok[i]) moved = Math.max(moved, Math.hypot(a.U[i] - b.U[i], a.V[i] - b.V[i])); });
    next.forEach((c, k) => { cams[k] = c; });
    if (moved < (opts.still ?? 0.02)) { round++; break; }
  }
  // the last word: every point's distance to its edge under the solved cameras, in the full picture's pixels
  views.forEach((v, k) => {
    const { U, V, N, ok } = projectAll(v, cams[k]), s = v.scale || 1, res = [];
    for (let i = 0; i < ok.length; i++) { if (!ok[i]) continue; const e = matchEdge(v.map, U[i], V[i], N[2 * i], N[2 * i + 1], { ...opts, reach: Math.min(opts.reach ?? 6, 3 * (out[k]?.sd ?? 2)) }); if (e) res.push([i, s * ((U[i] - e.x) * e.nx + (V[i] - e.y) * e.ny)]); }
    const abs = Float64Array.from(res.map((r) => Math.abs(r[1]))).sort();
    const A = v.anchors, anchors = [];
    if (A) for (let j = 0; j < A.sigma.length; j++) { const q = M.project(cams[k], [A.X[3 * j], A.X[3 * j + 1], A.X[3 * j + 2]]); anchors.push(Math.hypot(q[0] - A.uv[2 * j], q[1] - A.uv[2 * j + 1])); }
    out[k] = { ...out[k], used: res.length, rms: Math.sqrt(res.reduce((a, r) => a + r[1] * r[1], 0) / (res.length || 1)), median: abs[abs.length >> 1] ?? NaN, res, anchors };
  });
  return { cams, views: out, rounds: round, lens };
}

// centripetal Catmull–Rom through P (its ends extended straight), sampled every `step` px
function splineThrough(P, step) {
  if (P.length < 2) return P.map((p) => p.slice());
  const Q = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], ...P, [2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]]], out = [];
  const tj = (t, a, b) => t + Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9), mix = (a, b, ta, tb, t) => { const k = (t - ta) / (tb - ta); return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; };
  for (let i = 0; i + 3 < Q.length; i++) {
    const [p0, p1, p2, p3] = [Q[i], Q[i + 1], Q[i + 2], Q[i + 3]], t0 = 0, t1 = tj(t0, p0, p1), t2 = tj(t1, p1, p2), t3 = tj(t2, p2, p3), n = Math.max(1, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let k = 0; k < n; k++) { const t = t1 + (t2 - t1) * k / n, a1 = mix(p0, p1, t0, t1, t), a2 = mix(p1, p2, t1, t2, t), a3 = mix(p2, p3, t2, t3, t); out.push(mix(mix(a1, a2, t0, t2, t), mix(a2, a3, t1, t3, t), t1, t2, t)); }
  }
  out.push(P[P.length - 1].slice()); return out;
}
// the shared walk: a curve through the seeds, each point moved by `snap(point, normal, reach)` (or dropped), drawn again
// through what moved and snapped closer; then points standing off their neighbours by more than `kink` px left out
function traceWith(seeds, snap, opts) {
  const step = opts.step ?? 2, reach = opts.reach ?? 8, fine = opts.fine ?? Math.min(reach, 4), kink = opts.kink ?? 1.5, passes = opts.passes ?? 2;
  const along = (C, r) => C.map((p, i) => { const a = C[Math.max(0, i - 2)], b = C[Math.min(C.length - 1, i + 2)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return snap(p, -ty / l, tx / l, r); });
  let pts = along(splineThrough(seeds, step), reach);
  for (let pass = 1; pass < passes; pass++) { const kept = pts.filter(Boolean); if (kept.length < 4) break; pts = along(splineThrough(kept.filter((_, i) => i % 6 === 0 || i === kept.length - 1), step), fine); }
  const kept = pts.filter(Boolean), n = kept.length;
  return kept.filter((p, i) => {
    // against the line its neighbours make: both sides, or at an end, the side it has (an end may run past the line)
    let a = kept[Math.max(0, i - 3)], b = kept[Math.min(n - 1, i + 3)];
    if (i < 3) { a = kept[Math.min(n - 1, i + 1)]; b = kept[Math.min(n - 1, i + 4)]; } else if (i > n - 4) { a = kept[Math.max(0, i - 4)]; b = kept[Math.max(0, i - 1)]; }
    if (a === p || b === p || a === b) return true;
    const tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return Math.abs((p[0] - a[0]) * ty - (p[1] - a[1]) * tx) / l <= kink;
  });
}

/** A6: an edge on a picture (a step: a panel against the sky, a lamp against paint), from a few points read by eye. A
    smooth curve is drawn through the seeds and each point along it, every `step` px, moves onto the nearest edge facing
    the same way within `reach` px (matchEdge); then again through what moved, within `fine` px. Points where no edge is
    found, or that stand off their neighbours by more than `kink` px, are left out. Returns [[u, v], …], seeds' order. */
function traceEdge(map, seeds, opts = {}) {
  return traceWith(seeds, (p, nx, ny, reach) => { const e = matchEdge(map, p[0], p[1], nx, ny, { reach, maxAngle: opts.maxAngle ?? 30, ambig: opts.ambig ?? 1.5 }); return e ? [e.x, e.y] : null; }, opts);
}

/** A6: a thin line on a picture (a shut line, dark; a lamp's blade, light), from a few points read by eye: as traceEdge,
    but each point moves to the middle of the line across it, the darkest (or lightest) place on the softened picture
    within `reach` px, to a fraction of a pixel. A line two edges wide is one line here, where traceEdge would wander
    between its two sides. The nearest such place wins; it must stand `contrast` grey levels from the picture `reach`
    px either side. grey: one byte a pixel. */
function traceLine(grey, w, h, seeds, opts = {}) {
  const sign = (opts.kind ?? 'dark') === 'dark' ? -1 : 1, contrast = opts.contrast ?? 12, sigma = opts.sigma ?? 1.2, r = Math.max(1, Math.ceil(3 * sigma));
  const k = Array.from({ length: 2 * r + 1 }, (_, i) => Math.exp(-((i - r) ** 2) / (2 * sigma * sigma))), ks = k.reduce((a, x) => a + x, 0), t = new Float32Array(w * h), g = new Float32Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * grey[y * w + Math.min(w - 1, Math.max(0, x + i))]; t[y * w + x] = s / ks; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += k[i + r] * t[Math.min(h - 1, Math.max(0, y + i)) * w + x]; g[y * w + x] = s / ks; }
  return traceWith(seeds, (p, nx, ny, reach) => {
    const dq = 0.25, n = Math.round(reach / dq), prof = [];
    for (let i = -n; i <= n; i++) { const v = readAt(g, w, h, p[0] + i * dq * nx, p[1] + i * dq * ny); if (Number.isNaN(v)) return null; prof.push(sign * v); }
    let best = -1;
    for (let i = 1; i < prof.length - 1; i++) { if (!(prof[i] > prof[i - 1] && prof[i] >= prof[i + 1])) continue;
      const m = Math.round(1.5 / dq), lo = prof[Math.max(0, i - 3 * m)], hi = prof[Math.min(prof.length - 1, i + 3 * m)];
      if (prof[i] - Math.max(lo, hi) < contrast) continue;
      if (best < 0 || Math.abs(i - n) < Math.abs(best - n)) best = i; }
    if (best < 0) return null;
    const a = prof[best - 1], b = prof[best], c = prof[best + 1], den = a - 2 * b + c, off = ((best - n) + (den < 0 ? 0.5 * (a - c) / den : 0)) * dq;
    return [p[0] + off * nx, p[1] + off * ny];
  }, opts);
}

/** A6: a line in space, from its traces in two pictures whose cameras look at it from crossing directions. Each point
    of trace B is a ray; the ray from trace A that passes closest to it is the same point of the line if it passes within
    `maxGap` mm, and the two are crossed (measure.js › triangulate). A line that lies in the plane through both cameras and
    the point (a line along the two cameras' baseline) cannot be crossed: such points are left out, by `minAngle`, the
    least angle between the trace and the other camera's line of sight through it, in degrees. Needs kit/measure.js.
    Returns [{ X, px }] (px: how far the two readings lie from where the crossing projects, RMS). */
function crossTraces(camA, A, camB, B, opts = {}) {
  const M = globalThis.XI3D_MEASURE; if (!M) throw new Error('crossTraces needs kit/measure.js loaded first');
  const maxGap = opts.maxGap ?? 15, minAngle = (opts.minAngle ?? 10) * Math.PI / 180;
  const ray = (c, [u, v]) => { const R = M.rotationOf(c), q = [(u - c.cx) / c.f, (v - c.cy) / c.f, 1]; return { o: c.C, d: M.unit([0, 1, 2].map((j) => R[0][j] * q[0] + R[1][j] * q[1] + R[2][j] * q[2])) }; };
  const gapOf = (a, b) => { const n = M.cross(a.d, b.d), l = M.norm(n); return l < 1e-9 ? Infinity : Math.abs(M.dot(M.sub(b.o, a.o), n)) / l; };
  const rA = A.map((p) => ray(camA, p)), out = [];
  B.forEach((pb, j) => {
    const rb = ray(camB, pb); let best = -1, bd = Infinity;
    rA.forEach((ra, i) => { const g = gapOf(ra, rb); if (g < bd) { bd = g; best = i; } });
    if (best < 0 || bd > maxGap) return;
    // how well this point is crossed: the angle in picture A between trace A's direction and the line along which B's
    // ray runs on picture A (its epipolar line); near 0 the two run together and the crossing slides along them
    const a0 = A[Math.max(0, best - 2)], a1 = A[Math.min(A.length - 1, best + 2)], ta = [a1[0] - a0[0], a1[1] - a0[1]];
    const P1 = M.project(camA, M.add(rb.o, M.mul(rb.d, 5000))), P2 = M.project(camA, M.add(rb.o, M.mul(rb.d, 15000))), te = [P2[0] - P1[0], P2[1] - P1[1]];
    const ang = Math.acos(Math.min(1, Math.abs(ta[0] * te[0] + ta[1] * te[1]) / ((Math.hypot(...ta) * Math.hypot(...te)) || 1)));
    if (ang < minAngle) return;
    const t = M.triangulate([camA, camB], [A[best], pb]);
    out.push({ X: t.X, px: t.rms, a: best, b: j, angle: +(ang * 180 / Math.PI).toFixed(1) });
  });
  // both traces follow one line, so along trace B its partner on trace A moves one way: the longest run that does is kept
  // (a stretch paired across a gap in one trace jumps back and is left out, however smooth it is in itself)
  const ordered = (() => {
    if (out.length < 3) return out;
    const mb = out.reduce((s, p) => s + p.b, 0) / out.length, ma = out.reduce((s, p) => s + p.a, 0) / out.length, up = out.reduce((s, p) => s + (p.b - mb) * (p.a - ma), 0) >= 0;
    const key = out.map((p) => (up ? p.a : -p.a)), tails = [], tailAt = [], prev = new Array(out.length).fill(-1);
    for (let i = 0; i < key.length; i++) { let lo = 0, hi = tails.length; while (lo < hi) { const m = (lo + hi) >> 1; if (tails[m] <= key[i]) lo = m + 1; else hi = m; } tails[lo] = key[i]; tailAt[lo] = i; prev[i] = lo ? tailAt[lo - 1] : -1; }
    const keep = []; for (let i = tailAt[tails.length - 1]; i >= 0; i = prev[i]) keep.push(out[i]); return keep.reverse();
  })();
  // a line in space is smooth: a crossing that stands off the curve its neighbours make, by more than `smooth` mm, is
  // left out
  const smooth = opts.smooth ?? 6, n = ordered.length;
  return ordered.filter((p, i, out) => {
    let a = out[Math.max(0, i - 3)], b = out[Math.min(n - 1, i + 3)];
    if (i < 3) { a = out[Math.min(n - 1, i + 1)]; b = out[Math.min(n - 1, i + 4)]; } else if (i > n - 4) { a = out[Math.max(0, i - 4)]; b = out[Math.max(0, i - 1)]; }
    if (a === p || b === p || a === b) return true;
    const d = M.sub(b.X, a.X), t = Math.max(0, Math.min(1, M.dot(M.sub(p.X, a.X), d) / (M.dot(d, d) || 1)));
    return M.norm(M.sub(p.X, M.add(a.X, M.mul(d, t)))) <= smooth;
  });
}

globalThis.XI3D_SEE = { contours, outlines, normals, area, readAt, fill, sharpen, placeEdges, edgeMap, matchEdge, fitCameras, traceEdge, traceLine, crossTraces };
})();
