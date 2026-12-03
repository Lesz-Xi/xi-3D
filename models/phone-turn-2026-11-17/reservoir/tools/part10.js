
/* ───────────────────────── 10. E · the mark, close ─────────────────────────
   Turn as a polished inlay with a fine rounded edge, under one near lamp that your pointer carries.
   The light is the edge's own reflection: on an arc it sits where the arc faces the lamp, so it
   runs round the arc as the lamp moves; on a straight edge it slides to stay abeam of the lamp.
   Gesture after a clip of light running a flower's edges, petal by petal (the operator's reference).
   The mechanism is ours: no glow is painted on; three strengths of it are shown to choose from.
   The mark's gap (0.088 of a cell) is measured from the operator's sheet, not from a vector. */
const TURN = { size: 16.32 };                        // the box Apple's sheet reserves for a maker's mark is 16.32 wide
TURN.a = TURN.size / 2.088; TURN.g = TURN.a * 0.088;
(function markClose() {
  const canvas = document.getElementById('e-gl'), note = document.getElementById('e-note'), hold = document.getElementById('e-self');
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false });
  if (!gl) { note.hidden = false; return; }
  const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform vec2 uLamp; uniform float uH;
out vec4 o;
const float A = ${TURN.a.toFixed(4)}, G = ${TURN.g.toFixed(4)}, SPAN = 30.0;
// one quarter, in the top-left cell's own frame: its disc is centred on the cell's top-right corner
void quarter(vec2 p, out float sd, out vec2 n) {
  vec2 q = p - vec2(-G * .5, -G * .5 - A);
  float dArc = length(q) - A, dE1 = q.x, dE2 = -q.y;
  sd = dArc; n = normalize(q);
  if (dE1 > sd) { sd = dE1; n = vec2(1., 0.); }
  if (dE2 > sd) { sd = dE2; n = vec2(0., -1.); }
}
float glint(vec2 v, vec2 n, float off) {             // the rounded edge's reflection of the lamp
  float tang = dot(v, vec2(-n.y, n.x)) + off, along = dot(v, n);
  return exp(-pow(tang / .2, 2.)) * smoothstep(-.1, .28, along) / pow(1. + dot(v, v), 1.15);
}
void main() {
  vec2 uv = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uRes;
  vec2 tile = floor(uv * vec2(3., 2.)), f = fract(uv * vec2(3., 2.));
  vec2 p = (f - .5) * SPAN, L = uLamp;
  bool gloss = tile.y > .5; float mode = tile.x;
  float sd = 1e3; vec2 n = vec2(0.), v = vec2(0.); vec2 pi = p, Li = L;
  for (int i = 0; i < 4; i++) {                      // each quarter is the last, a quarter-turn round
    float s; vec2 m; quarter(pi, s, m);
    if (s < sd) { sd = s; n = m; v = (Li - pi) / uH; }
    pi = vec2(pi.y, -pi.x); Li = vec2(Li.y, -Li.x);
  }
  vec2 vp = (L - p) / uH; float d = length(L - p);
  // the back's glass under the lamp: a soft pool on matte, the lamp's own round reflection on gloss
  vec3 panel = gloss ? vec3(.020, .020, .022) : vec3(.565, .578, .595);
  vec3 col = gloss ? panel + vec3(.30, .305, .31) * smoothstep(11.5, 9., d) + vec3(.05) / (1. + dot(vp, vp) * 3.)
                   : panel * (.86 + .34 / pow(1. + dot(vp, vp) * 1.6, 1.6));
  // the inlay's face: polished, so it shows the lamp only when the lamp is over it
  float aa = fwidth(sd), inside = smoothstep(aa, -aa, sd);
  vec3 face = (gloss ? vec3(.105, .105, .11) : vec3(.40, .41, .425)) + vec3(.55) * exp(-dot(v, v) / .045);
  col = mix(col, face, inside);
  // the edge: a hairline just inside the outline, a faint rim at rest and the lamp's reflection on it
  float line = exp(-pow((sd + .17) / .12, 2.));
  vec3 g = vec3(glint(v, n, 0.));
  if (mode > 1.5) g = vec3(glint(v, n, -.075), glint(v, n, 0.), glint(v, n, .075));   // a faint spectrum at the reflection's ends
  col += line * (vec3(.07) + g * 1.25);
  if (mode > .5 && mode < 1.5) col += exp(-pow(sd / 1.05, 2.)) * g * .34;             // bloom: light spilling off the edge
  // a hairline of paper between the six
  vec2 e = min(f, 1. - f) * uRes / vec2(3., 2.);
  if (min(e.x, e.y) < 1.) col = vec3(.937, .906, .847);
  o = vec4(pow(clamp(col, 0., 1.), vec3(1.)), 1.);
}`;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog)); }
  catch (err) { note.hidden = false; console.error('The mark, close:', err.message); return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.useProgram(prog); const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n), uRes = U('uRes'), uLamp = U('uLamp'), uH = U('uH');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const REST = [-12, -15], st = { x: REST[0], y: REST[1], tx: REST[0], ty: REST[1], over: false, self: true, seen: false, lost: false, raf: 0, last: 0, t0: 0, idle: 0 };
  const size = () => { const r = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2), w = Math.round(r.width * k), h = Math.round(r.height * k); if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } };
  const paint = () => { if (st.lost) return; size(); gl.viewport(0, 0, canvas.width, canvas.height); gl.uniform2f(uRes, canvas.width, canvas.height); gl.uniform2f(uLamp, st.x, st.y); gl.uniform1f(uH, 26); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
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
  window.__e = { at: (x, y) => { st.over = true; st.x = st.tx = x; st.y = st.ty = y; paint(); }, state: st };
})();
