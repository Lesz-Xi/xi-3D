/* xi-3D kit · measure.js — measuring a thing from pictures of it (2026-12-03, the Polestar 5's phase 1).

   A picture is a camera's view: where it stood, which way it looked, its lens. Given points read off several pictures
   (a wheel's centre, a window's corner) and a few published figures that fix the scale (a wheelbase, a width across the
   mirrors), it solves every camera and every point together (a bundle adjustment: Levenberg–Marquardt on the distance
   in pixels between where each point is read and where its camera puts it), then says how sure it is of each point, in
   millimetres. Once the cameras are solved, any point seen in two pictures can be found in space (triangulate).
   A classic script, as core.js is, so a model opens by double-click: it sets globalThis.XI3D_MEASURE. In Node, read it
   and evaluate it once: (0, eval)(fs.readFileSync('kit/measure.js', 'utf8')).

   What it takes from a picture is numbers: where a point lies on it. Never its pixels, never its lines (METHOD.md › 0).

   The pinhole: x_c = R (X − C); u = cx + f·x_c/z_c, v = cy + f·y_c/z_c (image y runs down; the camera looks along +z_c).
   A camera is { f, cx, cy, C: [x, y, z], R0: rows, w: [3] }: its rotation R = exp([w]×) · R0, so w starts at 0 and the
   solver turns the camera from where it was first stood. */
(function (root) {
  'use strict';
  /* ───── vectors and 3×3 matrices (rows) ───── */
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / (norm(a) || 1));
  const mv = (M, v) => [dot(M[0], v), dot(M[1], v), dot(M[2], v)];
  const mm = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  /** exp([w]×): the rotation by |w| radians about w (Rodrigues). */
  function rot(w) {
    const t = norm(w);
    if (t < 1e-12) return [[1, -w[2], w[1]], [w[2], 1, -w[0]], [-w[1], w[0], 1]];
    const k = mul(w, 1 / t), c = Math.cos(t), s = Math.sin(t), v = 1 - c;
    return [
      [c + k[0] * k[0] * v, k[0] * k[1] * v - k[2] * s, k[0] * k[2] * v + k[1] * s],
      [k[1] * k[0] * v + k[2] * s, c + k[1] * k[1] * v, k[1] * k[2] * v - k[0] * s],
      [k[2] * k[0] * v - k[1] * s, k[2] * k[1] * v + k[0] * s, c + k[2] * k[2] * v],
    ];
  }
  /** A camera standing at C and looking at T, the world's up kept up: rows are its right, its down and its forward. */
  function lookAt(C, T, up = [0, 1, 0], roll = 0) {
    const f = unit(sub(T, C)); let r = cross(f, up);
    if (norm(r) < 1e-9) r = cross(f, [0, 0, -1]);   // looking straight down: the picture's right is the world's +x
    r = unit(r); const d = cross(f, r);
    const R = [r, d, f];
    return roll ? mm(rot([0, 0, roll]), R) : R;
  }
  const rotationOf = (cam) => mm(rot(cam.w || [0, 0, 0]), cam.R0);
  /** Where a camera puts a point: [u, v, depth]. */
  function project(cam, X) {
    const c = mv(rotationOf(cam), sub(X, cam.C));
    return [cam.cx + cam.f * c[0] / c[2], cam.cy + cam.f * c[1] / c[2], c[2]];
  }
  /** Millimetres a pixel is worth at a point (for this camera, across its line of sight). */
  const mmPerPx = (cam, X) => project(cam, X)[2] / cam.f;

  /* ───── dense linear algebra, small (a hundred unknowns) ───── */
  function solveLinear(A, b) {   // Gaussian elimination with partial pivoting; A is n×n (array of rows), destroyed
    const n = b.length;
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      if (Math.abs(A[p][i]) < 1e-300) return null;
      [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]];
      for (let r = i + 1; r < n; r++) { const k = A[r][i] / A[i][i]; if (!k) continue; for (let c = i; c < n; c++) A[r][c] -= k * A[i][c]; b[r] -= k * b[i]; }
    }
    const x = new Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = b[i]; for (let c = i + 1; c < n; c++) s -= A[i][c] * x[c]; x[i] = s / A[i][i]; }
    return x;
  }
  function inverse(M) {
    const n = M.length, A = M.map((r, i) => r.concat(Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))));
    for (let i = 0; i < n; i++) {
      let p = i; for (let r = i + 1; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r;
      [A[i], A[p]] = [A[p], A[i]]; const d = A[i][i]; if (Math.abs(d) < 1e-300) return null;
      for (let c = 0; c < 2 * n; c++) A[i][c] /= d;
      for (let r = 0; r < n; r++) if (r !== i) { const k = A[r][i]; if (k) for (let c = 0; c < 2 * n; c++) A[r][c] -= k * A[i][c]; }
    }
    return A.map((r) => r.slice(n));
  }

  /** Levenberg–Marquardt: the parameters that make the residuals smallest. `steps` are each parameter's difference step
      for its numeric derivative (its own units: a millimetre for a position, a microradian for a turn). */
  function leastSquares(p0, residuals, steps, opts = {}) {
    let p = p0.slice(), r = residuals(p), cost = r.reduce((a, x) => a + x * x, 0), lambda = opts.lambda || 1e-3;
    const n = p.length, iters = opts.iters || 200;
    let J = null;
    for (let it = 0; it < iters; it++) {
      J = r.map(() => new Array(n).fill(0));
      for (let j = 0; j < n; j++) {
        const q = p.slice(); q[j] += steps[j]; const rq = residuals(q);
        for (let i = 0; i < r.length; i++) J[i][j] = (rq[i] - r[i]) / steps[j];
      }
      const JtJ = Array.from({ length: n }, () => new Array(n).fill(0)), Jtr = new Array(n).fill(0);
      for (let i = 0; i < r.length; i++) { const Ji = J[i]; for (let a = 0; a < n; a++) { if (!Ji[a]) continue; Jtr[a] += Ji[a] * r[i]; for (let b = a; b < n; b++) JtJ[a][b] += Ji[a] * Ji[b]; } }
      for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) JtJ[a][b] = JtJ[b][a];
      let improved = false;
      for (let tries = 0; tries < 12 && !improved; tries++) {
        const A = JtJ.map((row, a) => row.map((x, b) => (a === b ? x + lambda * (x || 1) : x)));
        const d = solveLinear(A, Jtr.map((x) => -x));
        if (!d) { lambda *= 10; continue; }
        const q = p.map((x, i) => x + d[i]), rq = residuals(q), c = rq.reduce((a, x) => a + x * x, 0);
        if (c < cost) { const rel = (cost - c) / cost; p = q; r = rq; cost = c; lambda = Math.max(1e-9, lambda / 4); improved = true; if (rel < 1e-10) it = iters; }
        else lambda *= 8;
      }
      if (!improved) break;
    }
    // the parameters' uncertainty: (JᵀJ)⁻¹ scaled by the residuals' own spread
    const dof = Math.max(1, r.length - n), s2 = cost / dof;
    const JtJ = Array.from({ length: n }, (_, a) => Array.from({ length: n }, (_, b) => J.reduce((acc, Ji) => acc + Ji[a] * Ji[b], 0)));
    const inv = inverse(JtJ);
    const sigma = inv ? inv.map((row, i) => Math.sqrt(Math.max(0, row[i] * s2))) : null;
    return { p, r, cost, rms: Math.sqrt(cost / r.length), sigma, s: Math.sqrt(s2) };
  }

  /** A point from two or more solved cameras: linear first (DLT), then the pixels' own distance made least. */
  function triangulate(cams, uvs) {
    const rows = [];
    cams.forEach((cam, i) => {
      const R = rotationOf(cam), t = mv(R, cam.C).map((x) => -x), [u, v] = uvs[i];
      // rows of K[R|t] with the principal point: P0 = f·r0 + cx·r2, P1 = f·r1 + cy·r2, P2 = r2
      const r0 = [...R[0], t[0]], r1 = [...R[1], t[1]], r2 = [...R[2], t[2]];
      const P0 = r0.map((x, j) => cam.f * x + cam.cx * r2[j]), P1 = r1.map((x, j) => cam.f * x + cam.cy * r2[j]);
      rows.push(P0.map((x, j) => u * r2[j] - x), P1.map((x, j) => v * r2[j] - x));
    });
    // least squares on the first three columns: A·X = −b
    const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
    for (const row of rows) for (let a = 0; a < 3; a++) { b[a] -= row[a] * row[3]; for (let c = 0; c < 3; c++) A[a][c] += row[a] * row[c]; }
    let X = solveLinear(A, b);
    const fit = leastSquares(X, (q) => cams.flatMap((cam, i) => { const pr = project(cam, q); return [pr[0] - uvs[i][0], pr[1] - uvs[i][1]]; }), [0.5, 0.5, 0.5], { iters: 50 });
    X = fit.p;
    return { X, rms: fit.rms, sigma: fit.sigma };
  }

  root.XI3D_MEASURE = { sub, add, mul, dot, cross, norm, unit, rot, lookAt, rotationOf, project, mmPerPx, leastSquares, triangulate, solveLinear, inverse };
})(typeof globalThis !== 'undefined' ? globalThis : this);
