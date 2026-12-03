/* xi-3D kit · surface.js — a body as a control cage (2026-12-03, the Polestar 5's phase 2).

   A bicubic B-spline surface over a grid of control points: rows along the object (u), points round its half-section
   (v). On a regular grid this is exactly what Catmull–Clark subdivision converges to, and a crease is a row repeated
   (a knot of multiplicity 2 softens the surface's curvature across it, 3 makes an edge), so the cage can carry an
   object's character lines without a subdivision engine. Every point of the surface is a fixed linear combination of
   the control points (weights), so fitting the cage to measured points is linear least squares.

   A classic script, as core.js and measure.js are: it sets globalThis.XI3D_SURFACE. In Node, read it and evaluate it
   once: (0, eval)(fs.readFileSync('kit/surface.js', 'utf8')). Pure JavaScript, no three.js. */
(function (root) {
  'use strict';
  /** A clamped cubic knot vector for n control points, uniform inside; `creases` lists interior knot positions (0–1)
      to repeat: { at, mult } (mult 2 or 3). */
  function knots(n, creases = []) {
    const inner = n - 4, K = [0, 0, 0, 0];
    const base = []; for (let i = 1; i <= inner; i++) base.push(i / (inner + 1));
    K.push(...base, 1, 1, 1, 1);
    for (const c of creases) for (let m = 1; m < c.mult; m++) { K.push(c.at); }
    K.sort((a, b) => a - b);
    // a repeated knot adds control points: the caller sizes n so that K.length − 4 equals its control count
    return K;
  }
  /** The cubic basis functions that are not zero at t: { span, N: [4 values] } (Cox–de Boor). */
  function basis(K, t) {
    const n = K.length - 4;
    if (t >= K[n]) t = K[n] - 1e-12;
    let span = 3; while (span < n - 1 && t >= K[span + 1]) span++;
    const N = [1, 0, 0, 0], left = [0, 0, 0, 0], right = [0, 0, 0, 0];
    for (let j = 1; j <= 3; j++) {
      left[j] = t - K[span + 1 - j]; right[j] = K[span + j] - t; let saved = 0;
      for (let r = 0; r < j; r++) { const d = right[r + 1] + left[j - r]; const tmp = d ? N[r] / d : 0; N[r] = saved + right[r + 1] * tmp; saved = left[j - r] * tmp; }
      N[j] = saved;
    }
    return { span, N };
  }
  /** The derivative's basis at t, by a small difference (enough for normals). */
  function weights(Ku, Kv, nv, u, v) {   // the control points (index i·nv + j) and weights giving S(u, v)
    const bu = basis(Ku, u), bv = basis(Kv, v), out = [];
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
      const w = bu.N[a] * bv.N[b]; if (w) out.push([(bu.span - 3 + a) * nv + (bv.span - 3 + b), w]);
    }
    return out;
  }
  /** A surface: { nu, nv, Ku, Kv, P: [[x, y, z], …] (row-major, i·nv + j) }. */
  function at(S, u, v) {
    const w = weights(S.Ku, S.Kv, S.nv, u, v), p = [0, 0, 0];
    for (const [k, c] of w) { p[0] += c * S.P[k][0]; p[1] += c * S.P[k][1]; p[2] += c * S.P[k][2]; }
    return p;
  }
  function normal(S, u, v) {
    const e = 1e-4, du = [at(S, Math.min(1, u + e), v), at(S, Math.max(0, u - e), v)], dv = [at(S, u, Math.min(1, v + e)), at(S, u, Math.max(0, v - e))];
    const a = du[0].map((x, i) => x - du[1][i]), b = dv[0].map((x, i) => x - dv[1][i]);
    const n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1;
    return n.map((x) => x / l);
  }
  /** The surface sampled on a U × V grid of parameters: positions, row-major. */
  function grid(S, us, vs) { return us.map((u) => vs.map((v) => at(S, u, v))); }
  /** The u where the surface's rows put X (rows each at one X, so X depends on u alone): by bisection. */
  function uOfX(S, X, v = 0.5) {
    let lo = 0, hi = 1; const x0 = at(S, 0, v)[0], dir = at(S, 1, v)[0] > x0 ? 1 : -1;
    for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if ((at(S, m, v)[0] - X) * dir < 0) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  root.XI3D_SURFACE = { knots, basis, weights, at, normal, grid, uOfX };
})(typeof globalThis !== 'undefined' ? globalThis : this);
