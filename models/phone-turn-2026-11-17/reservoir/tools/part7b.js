
/* The interior: what the back's panel is made of. A car has a paint outside and a material inside; so has this.
   Six structures after cabin materials the operator brought (a knit, a reconstructed wood, a flax composite,
   aluminium, steel, ash). Each is drawn here in code, as a colour and a height, from how the stuff is made:
   no photograph, no file, and nothing of a car maker's. Glass is the panel as it was.
   The shell: Anodised and Silicone are after what Apple says this phone and its case are made of
   (an aluminium unibody; a silicone case with a soft-touch finish). The response only: no colour or finish of Apple's. */
const hash2 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const wrapi = (a, p) => ((a % p) + p) % p;
// value noise that repeats every px by py cells, so a sheet of it tiles
const vnoise = (x, y, px, py, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = (a, b) => hash2(wrapi(a, px), wrapi(b, py), s); return (w(xi, yi) * (1 - u) + w(xi + 1, yi) * u) * (1 - v) + (w(xi, yi + 1) * (1 - u) + w(xi + 1, yi + 1) * u) * v; };
const fbm = (x, y, px, py, s, oct = 4) => { let a = 0, f = 1, w = 0.5, t = 0; for (let i = 0; i < oct; i++) { a += w * vnoise(x * f, y * f, px * f, py * f, s + i * 17); t += w; f *= 2; w *= 0.5; } return a / t; };
// one square of a material: fn(u, v) gives its colour and its height there, both 0 to 1
function sheet(N, fn, after) {
  const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
  const col = mk(), hgt = mk(), cc = col.getContext('2d'), hc = hgt.getContext('2d'), ci = cc.createImageData(N, N), hi = hc.createImageData(N, N), mean = [0, 0, 0];
  for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i += 4) {
    const o = fn((x + 0.5) / N, (y + 0.5) / N), h = clamp(o[3], 0, 1) * 255;
    for (let k = 0; k < 3; k++) { const c = clamp(o[k], 0, 1); ci.data[i + k] = c * 255; mean[k] += c; hi.data[i + k] = h; }
    ci.data[i + 3] = hi.data[i + 3] = 255;
  }
  cc.putImageData(ci, 0, 0); hc.putImageData(hi, 0, 0); if (after) after(cc, hc, N);
  return { col, hgt, mean: mean.map(v => v / (N * N)) };
}
const INNER_DRAW = {
  // two families of yarn crossing as diamonds, one over the other by turns; the openings fall away dark
  knit: () => sheet(512, (u, v) => {
    const a = (u + v) * 8, b = (u - v) * 8, over = (Math.round(a) + Math.round(b)) & 1;
    const ha = Math.pow(Math.abs(Math.cos(Math.PI * a)), 5) * (over ? 1 : 0.78), hb = Math.pow(Math.abs(Math.cos(Math.PI * b)), 5) * (over ? 0.78 : 1);
    const t = Math.max(ha, hb) * (0.9 + 0.1 * Math.sin((ha > hb ? b : a) * Math.PI * 10)), c = 0.3 + 0.56 * t;   // the yarn's own twist, along its run
    return [c * 0.975, c, c * 1.03, t];
  }),
  // thin layers of wood pressed together and cut across: each layer its own tone, a dark line where two meet
  birch: () => sheet(768, (u, v) => {
    const x = u * 64 + (fbm(u * 4, v * 2, 4, 2, 21, 3) - 0.5) * 9, li = Math.floor(x), f = x - li;
    const t0 = hash2(wrapi(li, 64), 0, 22), t1 = hash2(wrapi(li + 1, 64), 0, 22), t = t0 + (t1 - t0) * f * f * (3 - 2 * f);
    const seam = Math.pow(Math.abs(Math.cos(Math.PI * x)), 14), fibre = vnoise(u * 260, v * 7, 260, 7, 23);
    const k = 0.28 + 0.6 * t + 0.16 * (fibre - 0.5) - 0.22 * seam;
    return [0.33 + 0.38 * k, 0.305 + 0.365 * k, 0.265 + 0.33 * k, 0.5 + 0.3 * (t - 0.5) - 0.3 * seam + 0.14 * (fibre - 0.5)];
  }),
  // tows of flax in a two-over, two-under twill: each tow round across its width, its fibres running along it
  flax: () => sheet(512, (u, v) => {
    const x = u * 8, y = v * 8, i = Math.floor(x), j = Math.floor(y), up = wrapi(i - j, 4) < 2;
    const crown = Math.sin(Math.PI * (up ? x - i : y - j)), fibre = up ? fbm(x * 12, y, 96, 8, 61, 3) : fbm(y * 12, x, 96, 8, 62, 3);
    const k = (0.5 + 0.5 * Math.sqrt(crown)) * (0.78 + 0.44 * fibre) * (up ? 1 : 0.88);
    return [0.78 * k, 0.7 * k, 0.53 * k, Math.pow(crown, 0.7) * (0.7 + 0.3 * fibre)];
  }),
  // cast aluminium, etched: the metal's own grains, each lying its own way, a fine seam between them
  aluminium: () => {
    const G = 8, site = (i, j) => [i + 0.15 + 0.7 * hash2(wrapi(i, G), wrapi(j, G), 31), j + 0.15 + 0.7 * hash2(wrapi(i, G), wrapi(j, G), 32)];
    return sheet(768, (u, v) => {
      const x = u * G, y = v * G, xi = Math.floor(x), yi = Math.floor(y); let d1 = 9, d2 = 9, bi = 0, bj = 0, bx = 0, by = 0;
      for (let j = yi - 1; j <= yi + 1; j++) for (let i = xi - 1; i <= xi + 1; i++) { const s = site(i, j), dx = x - s[0], dy = y - s[1], d = Math.hypot(dx, dy); if (d < d1) { d2 = d1; d1 = d; bi = i; bj = j; bx = dx; by = dy; } else if (d < d2) d2 = d; }
      const gi = wrapi(bi, G), gj = wrapi(bj, G), tone = hash2(gi, gj, 33), ang = hash2(gi, gj, 34) * Math.PI, ca = Math.cos(ang), sa = Math.sin(ang);
      const streak = fbm((bx * ca + by * sa) * 3, (by * ca - bx * sa) * 46, 4096, 4096, 35 + gi * 8 + gj, 3);
      const seam = clamp((d2 - d1) / 0.05, 0, 1), c = (0.66 + 0.2 * (tone - 0.5) + 0.12 * (streak - 0.5)) * (0.86 + 0.14 * seam);
      return [c * 0.985, c, c * 1.02, (0.5 + 0.4 * (streak - 0.5) + 0.3 * (tone - 0.5)) * (0.7 + 0.3 * seam)];
    });
  },
  // a milled face: the cutter's arcs, one pass over another, and a few pits. One sheet for the whole panel.
  steel: () => sheet(1536, (u, v) => {
    const T = 110, a = 0.5 + 0.5 * Math.cos(Math.hypot(u + 0.55, v - 0.3) * T / 0.7 * 2 * Math.PI), b = 0.5 + 0.5 * Math.cos(Math.hypot(u - 1.7, v - 0.75) * T / 0.7 * 2 * Math.PI);
    const chat = fbm(u * 9, v * 9, 64, 64, 41, 3), fine = vnoise(u * 400, v * 400, 512, 512, 44), line = a * a * 0.75 + b * b * 0.25;
    const c = 0.36 + 0.09 * line + 0.1 * (chat - 0.5) + 0.03 * (fine - 0.5);
    return [c * 0.99, c, c * 1.03, 0.25 + 0.55 * line + 0.15 * chat];
  }, (cc, hc, N) => {
    for (let n = 0; n < 30; n++) { const x = hash2(n, 1, 45) * N, y = hash2(n, 2, 45) * N, r = 1.5 + 4 * hash2(n, 3, 45); for (const [ctx, style] of [[cc, 'rgba(22,22,24,.7)'], [hc, 'rgba(0,0,0,.9)']]) { ctx.fillStyle = style; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); } }
  }),
  // pale ash, its pores left open: short dark strokes along the grain, crowding where each year's growth began
  ash: () => {
    const band = (u, v) => { const x = u * 5 + (fbm(u * 3, v * 2, 3, 2, 51, 3) - 0.5) * 1.5; return x - Math.floor(x); };
    return sheet(768, (u, v) => {
      const early = clamp(1 - band(u, v) / 0.3, 0, 1), fibre = vnoise(u * 180, v * 5, 180, 5, 52), c = 0.86 - 0.05 * early + 0.035 * (fibre - 0.5);
      return [c * 0.99, c, c * 1.012, 0.72 - 0.1 * early + 0.08 * (fibre - 0.5)];
    }, (cc, hc, N) => {
      const mm = N / 24; cc.lineCap = hc.lineCap = 'round';
      for (let n = 0; n < 5200; n++) {
        const u = hash2(n, 1, 53), v = hash2(n, 2, 53); if (hash2(n, 3, 53) > (band(u, v) < 0.3 ? 1 : 0.1)) continue;
        const len = (0.5 + 2 * hash2(n, 4, 53)) * mm, w = (0.06 + 0.09 * hash2(n, 5, 53)) * mm, al = 0.35 + 0.5 * hash2(n, 6, 53), lean = (hash2(n, 7, 53) - 0.5) * 0.08 * len;
        for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
          const x = u * N + ox, y = v * N + oy; if (x < -len || x > N + len || y < -len || y > N + len) continue;
          for (const [ctx, style] of [[cc, `rgba(52,54,58,${al})`], [hc, `rgba(0,0,0,${al})`]]) { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, y + len); ctx.stroke(); }
        }
      }
    });
  },
};
// tile: how many millimetres one square of the sheet covers
const INNERS = [
  { key: 'glass', name: 'Glass' },
  { key: 'knit', name: 'Knit', tile: 12, rough: 0.9, sheen: 0.5, bump: 1.6 },
  { key: 'birch', name: 'Birch', tile: 24, rough: 0.66, bump: 1 },
  { key: 'flax', name: 'Flax', tile: 12, rough: 0.55, clear: 0.6, bump: 1.4 },
  { key: 'aluminium', name: 'Aluminium', tile: 24, metal: 1, rough: 0.36, bump: 0.6 },
  { key: 'steel', name: 'Steel', tile: 110, metal: 1, rough: 0.42, bump: 0.5 },
  { key: 'ash', name: 'Ash', tile: 24, rough: 0.72, bump: 1 },
];
const SHELLS = [{ key: 'paint', name: 'Paint' }, { key: 'anodised', name: 'Anodised' }, { key: 'silicone', name: 'Silicone' }];
const lum = c => (c[0] + c[1] + c[2]) / 3;
const glassTone = p => toward(p.paint, 1, lum(rgb(p.paint)) < 0.2 ? 0.02 : 0.07);   // the glass panel, a tone lighter than the metal
const innerSheet = it => it.sheet || (it.sheet = INNER_DRAW[it.key]());
const innerMaps = it => {
  if (!it.maps) {
    const s = innerSheet(it), tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / it.tile, 1 / it.tile); t.offset.set(0.5, 0.5); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
    it.maps = { map: tex(s.col, true), bump: tex(s.hgt, false) };
  }
  return it.maps;
};
// a few millimetres of a material, as a picture for its swatch
const chip = (it, mm = 9, px = 132) => { const s = innerSheet(it), N = s.col.width, w = mm / it.tile * N, c = document.createElement('canvas'); c.width = c.height = px; c.getContext('2d').drawImage(s.col, (N - w) / 2, (N - w) / 2, w, w, 0, 0, px, px); return c.toDataURL(); };
// make a material the panel's; answers with the panel's own tone, for the mark that sits on it
function dressBack(mat, inner, p) {
  if (inner.key === 'glass') {
    const F = FINISH[p.finish], tone = glassTone(p);
    mat.map = null; mat.bumpMap = null; mat.color.set(tone); mat.metalness = 0; mat.roughness = F.back; mat.clearcoat = F.clear; mat.clearcoatRoughness = 0.5; mat.sheen = 0; mat.needsUpdate = true;
    return rgb(tone);
  }
  const t = innerMaps(inner);
  mat.map = t.map; mat.bumpMap = t.bump; mat.bumpScale = inner.bump; mat.color.set('#ffffff'); mat.metalness = inner.metal || 0; mat.roughness = inner.rough;
  mat.clearcoat = inner.clear || 0; mat.clearcoatRoughness = 0.3; mat.sheen = inner.sheen || 0; mat.sheenRoughness = 0.6; mat.sheenColor.set('#ffffff'); mat.needsUpdate = true;
  return inner.sheet.mean;
}
// the mark is a polished inlay: darker than a light panel, a little lighter than a dark one, until the lamp is on it
const markFace = (tone, key, p) => key === 'glass' ? rgb(lum(rgb(p.paint)) < 0.2 ? toward(p.paint, 1, 0.07) : toward(hex(tone), 0, 0.42)) : rgb(lum(tone) < 0.3 ? toward(hex(tone), 1, 0.14) : toward(hex(tone), 0, 0.45));
