/* Ductus No. 1 · what this model adds to the kit's stage (kit/core.js), for the viewer and the sheet alike:

     outline   In a drawing the kit inks the edges where two faces meet at an angle. A turned form has none along its
               sides, so its outline is added here: each part's back faces, grown outward along their normals by a
               line's width, in ink. They show only where they pass the part's own silhouette, and anything in front
               hides them, so the drawing keeps its hidden lines hidden.
     poses     each part's place (model.js › pose): on, off, posted, apart, lying on the desk.
     the blot  one plane across the pen: below it the pen is lit, above it only its drawing is left, and where the plane
               cuts the pen a band of the pen's own surface is wet.
     names     the seven parts, each with one line, on leaders that never cross a part.
   Exposes window.penStage. */
'use strict';
function penStage(canvas, o = {}) {
  const M = window.MODEL, T = THREE;
  const INK = o.ink || '#14161D', PAPER = o.paper || '#F8F6F1', WET = o.wet || '#2B45C8';
  const stage = new XI3D.Stage(canvas, { materials: M.MATERIALS, sunlit: false, keepFrame: true, ink: INK, paper: PAPER });
  let hull, extra, pos = {}, withDesk = !!o.desk, edge = o.nib || 1.1;
  const grow = { value: 0 };
  const hullMat = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  hullMat.onBeforeCompile = (sh) => { sh.uniforms.uGrow = grow; sh.vertexShader = 'uniform float uGrow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * uGrow;'); };
  const wetMat = new T.MeshBasicMaterial({ color: WET, toneMapped: false });
  // a drawing's paper and ink are the page's own colours, untouched by the lighting's tone curve
  hullMat.toneMapped = false; stage.paper.toneMapped = false; stage.ink.toneMapped = false;
  const below = new T.Plane(new T.Vector3(0, -1, 0), 0), above = new T.Plane(new T.Vector3(0, 1, 0), 0), bandLo = new T.Plane(new T.Vector3(0, 1, 0), 0), bandHi = new T.Plane(new T.Vector3(0, -1, 0), 0);

  function build() {
    stage.set(M.build({ nib: edge, desk: withDesk }));
    if (hull) stage.scene.remove(hull);
    hull = new T.Group(); hull.visible = false; stage.scene.add(hull);
    for (const m of stage.root.children) { const h = new T.Mesh(m.geometry, hullMat); h.name = m.name; hull.add(h); }
    if (extra) stage.lines.add(extra);
    place(pos);
  }
  // each part's matrix, on its mesh, its edges and its outline alike
  function place(matrices) {
    pos = matrices || {};
    for (const g of [stage.root, stage.lines, stage.poche, hull]) for (const c of g.children) {
      const m = pos[c.name];
      c.matrixAutoUpdate = false; if (m) c.matrix.copy(m); else c.matrix.identity(); c.matrixWorldNeedsUpdate = true;
    }
    stage.scene.updateMatrixWorld(true);
  }
  // lines of our own, drawn with the drawing (dimensions): a list of [[x,y,z],[x,y,z]]
  function lines(segs) {
    if (extra) { stage.lines.remove(extra); extra.geometry.dispose(); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(segs.flat(2), 3));
    extra = new T.LineSegments(g, stage.ink); extra.name = '_dims'; stage.lines.add(extra);
  }
  const clip = (mats, planes) => mats.forEach((m) => { m.clippingPlanes = planes; m.needsUpdate = true; });
  const lit = () => Object.values(stage.mats), drawn = () => [stage.paper, stage.ink, hullMat];

  /* draw(view, w, h, { mode: 'render' | 'drawing', blot: null | 0..1 (along the pen, top to bottom), lamp, weight })
     weight: the outline's width in CSS pixels (the inner edges are one device pixel). */
  function draw(view, w, h, d = {}) {
    const r = stage.r, mode = d.mode || 'render';
    grow.value = (d.weight || 1.1) * (2 * view.half / h);
    const lamp = d.lamp || [-60, 90, stage.span * 0.3, 0];
    if (d.blot === null || d.blot === undefined) {
      r.autoClear = true; clip([...lit(), ...drawn(), wetMat], []);
      stage.mode(mode); hull.visible = mode === 'drawing';
      stage.draw(view, w, h, lamp); return;
    }
    // the blot: the plane stands across the pen at y
    const y = M.Y(M.F.CAP_TOP) + 3 - d.blot * (M.F.CAPPED + 6), band = 0.5 * (2 * view.half / h) * 3;
    below.constant = y; above.constant = -y; bandLo.constant = -(y - band); bandHi.constant = y + band;
    r.autoClear = true; clip(lit(), [below]); stage.mode('render'); hull.visible = false; stage.draw(view, w, h, lamp);
    r.autoClear = false; clip(drawn(), [above]); stage.mode('drawing'); hull.visible = true; stage.draw(view, w, h, lamp);
    if (d.blot > 0 && d.blot < 1) {
      clip([wetMat], [bandLo, bandHi]); stage.lines.visible = false; hull.visible = false;
      stage.scene.overrideMaterial = wetMat; stage.draw(view, w, h, lamp); stage.scene.overrideMaterial = null;
    }
    r.autoClear = true; clip([...lit(), ...drawn(), wetMat], []);
  }
  // a point of a part, on the page (CSS pixels), after the last draw: s along the pen's axis, out from it, round it
  function at(key, s, out = 0, round = 0) {
    const p = new T.Vector3(out * Math.sin(round), M.Y(s), out * Math.cos(round));
    if (pos[key]) p.applyMatrix4(pos[key]);
    return stage.onPage([p.x, p.y, p.z]);
  }
  build();
  return { stage, build, place, lines, draw, at, setNib(v) { edge = v; build(); }, setDesk(v) { withDesk = v; build(); }, get hull() { return hull; } };
}

/* The seven names, each on a leader. host: a positioned element over the canvas. Each name stands clear of its part:
   above for the two that are lifted (clip, nib), below for the rest, on one line each side. */
function penNames(host, pen, o = {}) {
  const M = window.MODEL, NS = 'http://www.w3.org/2000/svg';
  host.textContent = '';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'leaders'); host.appendChild(svg);
  const up = { clip: 1, nib: 1, converter: 1 };
  // where each leader meets its part: on the part's own surface, on the side its name stands
  const reach = { cap: 6.5, clip: 8.6, nib: 3.5, feed: 3, section: 4.4, converter: 3.1, barrel: 6 };
  const pts = M.NAMES.map((n) => ({ n, top: !!up[n.key], a: pen.at(n.key, n.at, reach[n.key], up[n.key] ? 0 : Math.PI) }));
  // the rows' heights: clear of every part, measured from the parts' own places on the page
  const ys = M.NAMES.flatMap((n) => [0, Math.PI / 2, Math.PI, -Math.PI / 2].map((r) => pen.at(n.key, n.at, 10, r)[1]));
  const gap = o.gap || 46, rowTop = Math.min(...ys) - gap, rowBottom = Math.max(...ys) + gap;
  for (const top of [true, false]) {
    const row = pts.filter((p) => p.top === top).sort((p, q) => p.a[0] - q.a[0]);
    const els = row.map((p) => { const el = document.createElement('p'); el.className = 'name' + (top ? ' name--top' : ''); el.innerHTML = '<b>' + p.n.name + '</b><span>' + p.n.says + '</span>'; host.appendChild(el); return el; });
    // a name that would touch its neighbour stands one tier further from the pen
    const right = [-1e9, -1e9];
    row.forEach((p, i) => {
      const w = els[i].offsetWidth, left = p.a[0] - w / 2, tier = left < right[0] + 18 ? 1 : 0;
      right[tier] = p.a[0] + w / 2;
      const y = top ? rowTop - tier * 58 : rowBottom + tier * 58;
      els[i].style.left = p.a[0].toFixed(1) + 'px'; els[i].style.top = y.toFixed(1) + 'px';
      const l = document.createElementNS(NS, 'line');
      l.setAttribute('x1', p.a[0].toFixed(1)); l.setAttribute('y1', p.a[1].toFixed(1)); l.setAttribute('x2', p.a[0].toFixed(1)); l.setAttribute('y2', (top ? y + 8 : y - 8).toFixed(1));
      svg.appendChild(l);
      const d = document.createElementNS(NS, 'circle'); d.setAttribute('cx', p.a[0].toFixed(1)); d.setAttribute('cy', p.a[1].toFixed(1)); d.setAttribute('r', 1.8); svg.appendChild(d);
    });
  }
}
window.penStage = penStage; window.penNames = penNames;
