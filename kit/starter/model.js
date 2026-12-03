/* The model: replace this fixture with your own. Everything below is one pattern:

     1. FIGURES   every number, with where it came from (SHEET, SPECS, DERIVED, SCALED, EST)
     2. build()   surfaces from the figures, one Mesher (or a list) per part; a part's key names its material
     3. MATERIALS one entry per part key
     4. FRAME and VIEWS  what the viewer looks at, and the places to stand
     5. EXPECT    what the check measures the model against: the published figures, never the model's own variables

   The fixture: a pavilion of our own on a 6 m grid, two storeys, a glazed south front under a deep roof, a solid north
   wall with windows. It is not a real building; every figure is EST and is here to prove the kit (units: metres). */
'use strict';
const { figures, Mesher, box, prism, rect, wall, wallOpenings, pane } = XI3D;

/* ───────────── 1. The figures ───────────── */
const F = figures({
  BAY_X:      [6.0, 'EST', 'grid spacing, east–west (fixture)'],
  BAYS_X:     [3, 'EST', 'bays east–west'],
  BAY_Z:      [6.0, 'EST', 'grid spacing, north–south'],
  BAYS_Z:     [2, 'EST', 'bays north–south'],
  LEVEL_1:    [3.60, 'EST', 'first floor, finished level above ground floor (±0.00)'],
  LEVEL_R:    [7.20, 'EST', 'roof, top of slab'],
  SLAB:       [0.30, 'EST', 'slab thickness'],
  EDGE:       [0.30, 'EST', 'slab edge beyond the grid line'],
  COLUMN:     [0.35, 'EST', 'square columns on the grid'],
  WALL:       [0.30, 'EST', 'solid wall thickness'],
  OVERHANG:   [2.40, 'EST', 'roof beyond the south slab edge'],
  PLINTH:     [0.45, 'EST', 'ground floor above the site'],
  TERRACE:    [1.20, 'EST', 'ground floor slab beyond the south edge'],
  WIN_W:      [1.80, 'EST', 'north windows: width'],
  WIN_SILL:   [0.90, 'EST', 'north windows: sill above floor'],
  WIN_HEAD:   [2.40, 'EST', 'north windows: head above floor'],
  DOOR_W:     [1.20, 'EST', 'west door: width'],
  DOOR_HEAD:  [2.40, 'EST', 'west door: head above floor'],
  MULLION:    [1.50, 'EST', 'south glazing: mullion spacing'],
  NORTH:      [0, 'EST', 'how far the plan\'s north (−Z) is turned from true north, degrees clockwise'],
  LATITUDE:   [14.6, 'EST', 'where it stands, for the sun (Manila, as a default)'],
});
// DERIVED from the figures above
const X1 = F.BAY_X * F.BAYS_X, Z1 = F.BAY_Z * F.BAYS_Z;            // the grid's far lines (x0 = z0 = 0; north at z = 0)
const LEVELS = [0, F.LEVEL_1, F.LEVEL_R];
const STOREY = (i) => [LEVELS[i], LEVELS[i + 1] - F.SLAB];          // floor to the underside of the slab above

/* ───────────── 2. Surfaces ───────────── */
function build() {
  const parts = { ground: new Mesher(), slab: new Mesher(), roof: new Mesher(), column: [], wall: new Mesher(), glass: new Mesher(), frame: new Mesher() };
  const e = F.EDGE;
  // the site, and the ground floor slab standing on it with a terrace to the south
  box(parts.ground, -8, -F.PLINTH - 0.05, -8, X1 + 8, -F.PLINTH, Z1 + 10);
  prism(parts.slab, rect(-e, -e, X1 + e, Z1 + e + F.TERRACE), -F.PLINTH, 0);
  // the first floor, and the roof with its overhang to the south
  prism(parts.slab, rect(-e, -e, X1 + e, Z1 + e), F.LEVEL_1 - F.SLAB, F.LEVEL_1);
  prism(parts.roof, rect(-e, -e, X1 + e, Z1 + e + F.OVERHANG), F.LEVEL_R - F.SLAB, F.LEVEL_R);
  // columns on every grid crossing, storey by storey
  for (let s = 0; s < 2; s++) for (let i = 0; i <= F.BAYS_X; i++) for (let j = 0; j <= F.BAYS_Z; j++) {
    const m = new Mesher(), c = F.COLUMN / 2, x = i * F.BAY_X, z = j * F.BAY_Z, [y0, y1] = STOREY(s);
    box(m, x - c, y0, z - c, x + c, y1, z + c); parts.column.push(m);
  }
  // the north wall: its outer face on the slab edge; three windows a storey, one in each bay
  const zn = -e + F.WALL / 2, north = [-e, zn], northEnd = [X1 + e, zn];
  for (let s = 0; s < 2; s++) {
    const [y0, y1] = STOREY(s), ops = Array.from({ length: F.BAYS_X }, (_, i) => ({ at: e + (i + 0.5) * F.BAY_X, width: F.WIN_W, sill: F.WIN_SILL, head: F.WIN_HEAD }));
    wall(parts.wall, northEnd, north, F.WALL, y0, y1, ops.map(o => ({ ...o, at: (X1 + 2 * e) - o.at })));   // runs east to west, so its outer face looks north
    for (const op of wallOpenings(northEnd, north, F.WALL, y0, ops.map(o => ({ ...o, at: (X1 + 2 * e) - o.at })))) pane(parts.glass, op, 0.02, 0.08);
  }
  // the east and west walls, solid but for a door on the west, ground floor
  const xe = X1 + e - F.WALL / 2, xw = -e + F.WALL / 2, zs = Z1 + e;
  for (let s = 0; s < 2; s++) {
    const [y0, y1] = STOREY(s);
    wall(parts.wall, [xe, -e + F.WALL], [xe, zs], F.WALL, y0, y1);
    const door = s === 0 ? [{ at: (zs - (-e + F.WALL)) / 2, width: F.DOOR_W, sill: 0, head: F.DOOR_HEAD }] : [];
    wall(parts.wall, [xw, zs], [xw, -e + F.WALL], F.WALL, y0, y1, door);
  }
  // the south front: glass from floor to slab, mullions every MULLION, set on the grid line
  for (let s = 0; s < 2; s++) {
    const [y0, y1] = STOREY(s), xa = xw + F.WALL / 2, xb = xe - F.WALL / 2, n = Math.round((xb - xa) / F.MULLION);
    box(parts.glass, xa, y0, Z1 - 0.012, xb, y1, Z1 + 0.012);
    for (let k = 0; k <= n; k++) { const x = xa + (xb - xa) * k / n; box(parts.frame, x - 0.03, y0, Z1 - 0.06, x + 0.03, y1, Z1 + 0.06); }
    box(parts.frame, xa, y0, Z1 - 0.06, xb, y0 + 0.06, Z1 + 0.06); box(parts.frame, xa, y1 - 0.06, Z1 - 0.06, xb, y1, Z1 + 0.06);
  }
  return parts;
}

/* ───────────── 3. Materials (MeshPhysicalMaterial options; envMapIntensity is the share of the studio a surface shows) ───────────── */
const CONCRETE = { color: '#cfc9bf', metalness: 0, roughness: 0.86, envMapIntensity: 0.6 };
const MATERIALS = {
  ground: { color: '#d8d4cb', metalness: 0, roughness: 0.95, envMapIntensity: 0.4 },
  slab: CONCRETE, roof: CONCRETE, column: CONCRETE, wall: { ...CONCRETE, color: '#d6d0c6' },
  glass: { color: '#26323a', metalness: 0, roughness: 0.05, envMapIntensity: 1.1 },
  frame: { color: '#2a2a2a', metalness: 0.6, roughness: 0.42 },
};

/* ───────────── 4. What the viewer looks at, and where to stand ───────────── */
const FRAME = { target: [X1 / 2, F.LEVEL_R / 2, Z1 / 2 + 1], half: 13 };
const VIEWS = [
  { key: 'axo', name: 'Axonometric', yaw: 35, pitch: 30 },
  { key: 'south', name: 'South', yaw: 0, pitch: 0 },
  { key: 'east', name: 'East', yaw: 90, pitch: 0 },
  { key: 'north', name: 'North', yaw: 180, pitch: 0 },
  { key: 'plan', name: 'Plan', yaw: 0, pitch: 89.9, cut: { axis: 'y', at: 1.2, keep: -1 } },
  { key: 'section', name: 'Section', yaw: 90, pitch: 0, cut: { axis: 'x', at: X1 / 2, keep: -1 } },
];

/* ───────────── 5. What the check holds the model to (published figures, written as numbers, not as F) ───────────── */
const EXPECT = {
  roofTop: 7.20, roofUnderside: 6.90, firstFloor: 3.60,
  roofSouthEdge: 12 + 0.30 + 2.40, footprintX: 18 + 0.60,
  columns: 24, northWindows: 6,
};

window.MODEL = { name: 'Pavilion (kit fixture)', units: 'm', F, build, MATERIALS, FRAME, VIEWS, EXPECT, sunlit: true, latitude: F.LATITUDE, north: F.NORTH,
  credit: 'A pavilion of our own, to prove the kit. Every figure is an estimate.' };
