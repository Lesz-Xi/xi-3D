import sys, pathlib
root = pathlib.Path(sys.argv[1]); f = root / 'iphone-17-pro-drawing/index.html'; s = f.read_text()
def rep(old, new, count=1):
    global s
    assert s.count(old) == count, (s.count(old), old[:70])
    s = s.replace(old, new)
# knit: softer yarn, shallower openings
rep("""    const ha = Math.pow(Math.abs(Math.cos(Math.PI * a)), 5) * (over ? 1 : 0.78), hb = Math.pow(Math.abs(Math.cos(Math.PI * b)), 5) * (over ? 0.78 : 1);
    const t = Math.max(ha, hb) * (0.9 + 0.1 * Math.sin((ha > hb ? b : a) * Math.PI * 10)), c = 0.3 + 0.56 * t;   // the yarn's own twist, along its run
    return [c * 0.975, c, c * 1.03, t];""", """    const ha = Math.pow(Math.abs(Math.cos(Math.PI * a)), 3) * (over ? 1 : 0.78), hb = Math.pow(Math.abs(Math.cos(Math.PI * b)), 3) * (over ? 0.78 : 1);
    const t = Math.max(ha, hb) * (0.88 + 0.12 * Math.sin((ha > hb ? b : a) * Math.PI * 10));   // the yarn's own twist, along its run
    const c = 0.45 + 0.4 * t + 0.05 * (vnoise(u * 96, v * 96, 96, 96, 11) - 0.5);
    return [c * 0.975, c, c * 1.03, t];""")
# birch: finer, straighter
rep("""  birch: () => sheet(768, (u, v) => {
    const x = u * 64 + (fbm(u * 4, v * 2, 4, 2, 21, 3) - 0.5) * 9, li = Math.floor(x), f = x - li;
    const t0 = hash2(wrapi(li, 64), 0, 22), t1 = hash2(wrapi(li + 1, 64), 0, 22), t = t0 + (t1 - t0) * f * f * (3 - 2 * f);
    const seam = Math.pow(Math.abs(Math.cos(Math.PI * x)), 14), fibre = vnoise(u * 260, v * 7, 260, 7, 23);""", """  birch: () => sheet(1024, (u, v) => {
    const x = u * 128 + (fbm(u * 3, v * 2, 3, 2, 21, 3) - 0.5) * 5, li = Math.floor(x), f = x - li;
    const t0 = hash2(wrapi(li, 128), 0, 22), t1 = hash2(wrapi(li + 1, 128), 0, 22), t = t0 + (t1 - t0) * f * f * (3 - 2 * f);
    const seam = Math.pow(Math.abs(Math.cos(Math.PI * x)), 14), fibre = vnoise(u * 520, v * 10, 520, 10, 23);""")
# flax: the fibre's own dull tan
rep("""    const k = (0.5 + 0.5 * Math.sqrt(crown)) * (0.78 + 0.44 * fibre) * (up ? 1 : 0.88);
    return [0.78 * k, 0.7 * k, 0.53 * k, Math.pow(crown, 0.7) * (0.7 + 0.3 * fibre)];""", """    const k = (0.42 + 0.58 * Math.sqrt(crown)) * (0.78 + 0.44 * fibre) * (up ? 1 : 0.88);
    return [0.7 * k, 0.645 * k, 0.535 * k, Math.pow(crown, 0.7) * (0.7 + 0.3 * fibre)];""")
# aluminium: a sheet wide enough that the grains do not come round again across the panel
rep("    const G = 8, site = (i, j) =>", "    const G = 18, site = (i, j) =>")
rep("    return sheet(768, (u, v) => {\n      const x = u * G, y = v * G, xi", "    return sheet(1024, (u, v) => {\n      const x = u * G, y = v * G, xi")
# steel: finer pits
rep("for (let n = 0; n < 30; n++) { const x = hash2(n, 1, 45) * N, y = hash2(n, 2, 45) * N, r = 1.5 + 4 * hash2(n, 3, 45); for (const [ctx, style] of [[cc, 'rgba(22,22,24,.7)'], [hc, 'rgba(0,0,0,.9)']])",
    "for (let n = 0; n < 16; n++) { const x = hash2(n, 1, 45) * N, y = hash2(n, 2, 45) * N, r = 0.8 + 1.6 * hash2(n, 3, 45); for (const [ctx, style] of [[cc, 'rgba(26,26,28,.5)'], [hc, 'rgba(0,0,0,.7)']])")
# ash: paler, the pores finer and fewer
a = s.index("  ash: () => {"); b = s.index("// tile: how many millimetres one square of the sheet covers")
s = s[:a] + """  ash: () => {
    const band = (u, v) => { const x = u * 10 + (fbm(u * 5, v * 3, 5, 3, 51, 3) - 0.5) * 1.2; return x - Math.floor(x); };
    return sheet(1024, (u, v) => {
      const early = clamp(1 - band(u, v) / 0.26, 0, 1), fibre = vnoise(u * 360, v * 10, 360, 10, 52), c = 0.875 - 0.035 * early + 0.03 * (fibre - 0.5);
      return [c * 0.99, c, c * 1.012, 0.72 - 0.08 * early + 0.08 * (fibre - 0.5)];
    }, (cc, hc, N) => {
      const mm = N / 48; cc.lineCap = hc.lineCap = 'round';
      for (let n = 0; n < 9000; n++) {
        const u = hash2(n, 1, 53), v = hash2(n, 2, 53); if (hash2(n, 3, 53) > (band(u, v) < 0.26 ? 0.6 : 0.05)) continue;
        const len = (0.4 + 1.4 * hash2(n, 4, 53)) * mm, w = (0.05 + 0.06 * hash2(n, 5, 53)) * mm, al = 0.25 + 0.35 * hash2(n, 6, 53), lean = (hash2(n, 7, 53) - 0.5) * 0.08 * len;
        for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) {
          const x = u * N + ox, y = v * N + oy; if (x < -len || x > N + len || y < -len || y > N + len) continue;
          for (const [ctx, style] of [[cc, `rgba(104,106,110,${al})`], [hc, `rgba(0,0,0,${al})`]]) { ctx.strokeStyle = style; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + lean, y + len); ctx.stroke(); }
        }
      }
    });
  },
};
""" + s[b:]
rep("{ key: 'birch', name: 'Birch', tile: 24,", "{ key: 'birch', name: 'Birch', tile: 48,")
rep("{ key: 'aluminium', name: 'Aluminium', tile: 24,", "{ key: 'aluminium', name: 'Aluminium', tile: 56,")
rep("{ key: 'ash', name: 'Ash', tile: 24,", "{ key: 'ash', name: 'Ash', tile: 48,")
# the panel's millimetres, from its own middle
rep("{ const g = this.panel.geometry, P = g.getAttribute('position'), uv = []; for (let i = 0; i < P.count; i++) uv.push(P.getX(i), P.getY(i)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }   // the panel's own millimetres, for a material's structure",
    "{ const g = this.panel.geometry, P = g.getAttribute('position'), uv = []; g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()); for (let i = 0; i < P.count; i++) uv.push(P.getX(i) - c.x, P.getY(i) - c.y); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }   // the panel's own millimetres from its middle, for a material's structure")
f.write_text(s); print('ok')
