# The plan: the maker's construction, built and judged through their cameras

For Chief, 10 December 2026. It follows from `AUDIT.md`, beside this file, and from today's research on the workflow (section 6). Nothing here is built yet except the instruments and the Blender loop that were tried today.

## The decision

**Build the construction; let lines and reflections judge it.**

- The outline is at its floor: 9.6 mm over the 360°, against the envelope's 7.0. Fitting the one skin tighter can't reach what Chief arrowed.
- The fourteen places are where the maker's car is parts and crisp breaks.
- So the work changes class:
  1. Lift the feature lines that bound the panels.
  2. Rebuild the skin as panels along them.
  3. Build every trim as a part that sits on the skin.
  4. Sharpen the reflections that show whether a surface is taut.
- **Blender becomes the bench where the parts are made and seen.** It is driven through its MCP, so every change is looked at through the maker's own camera.
- **The kit stays where things are measured and fitted.**

## What "identical construction" means here

Each of these is a gate a phase must pass. "Identical" still means as photographed: their surface data isn't ours, and G1 of 3 December stands.

| | Gate | Today |
|---|---|---|
| **Parts** | Every part the gallery shows is an object of its own (part list in Phase 3). No colour stands in for a surface. | Blade, sill, rocker, intake blades, splitter, bumper and U-trim are colour or holes |
| **Lines** | Edge recall ≥ 0.80 and precision ≥ 0.80 in each of the fourteen regions; later, on a grid over all six views | Recall 0.35–0.73 |
| **Reflections** | World-fixed stripes through 01, 02 and 04 show no islands or knots on the panels. Their reflection lines on the doors and hood land within N px of ours (N set in Phase 0) | Islands at the haunch, a kink at the A-pillar base, a knot at the tail corner |
| **Outline** | The 360° no worse than 9.6 mm | 9.6 mm |
| **Chief** | Chief approves the six at full size | — |

**0.80 is a first guess.** Phase 0 sets the true ceiling: it scores their picture against itself blurred to our reflections' softness. That shows how much of today's shortfall is the studio rather than the shape.

---

## Phase 0 · The bench and the instruments (about a day)

**0.1 Blender's MCP, wired for both modes.**
- **Live tools.** Opening Blender 5.3 starts the extension's server (Auto Start is on; port 9876). This was proved today on a scratch copy:
  - the solved front ¾ camera, with their photo at half opacity;
  - a stripe MatCap;
  - screenshots in about a second.
- **The background tools (`_for_cli`)** fail today: "Blender executable not found". They need `BLENDER_PATH=/Applications/Blender.app/Contents/MacOS/Blender` in the `blender` server's `env` in `~/.claude.json`. That is Chief's configuration: decision D2.

**0.2 `blender/bench.py`, run after every `build.py`.**
- The six gallery cameras, each with its photo as the camera's background (opacity adjustable).
- Blender's own `check_reflection_horizontal` and `check_reflection_vertical` MatCaps (shipped with 5.3, checked today) beside ours.
- Overlays quiet, and a collection per part group to show or hide.

**0.3 The instruments.**
- **Promote `regions.py`** into the comparison as an edge score over all six views:
  - recall, precision and crispness per region;
  - the fourteen arrowed regions plus a grid.
- **World-fixed stripe renders** through 01, 02 and 04 (`zebra.py` exists) as the reflection sheet. A MatCap follows the viewer, so it is for the eye only.
- **Calibrate the line gate** (above).
- **Optional:** the free Surface Diagnostics extension, for curvature and iso-angle at panel boundaries.

**Pass:**
- One change made, looked at through two cameras, and scored, in about two minutes.
- The fourteen regions scored by one command.

### Done, 10 December 2026

**0.1, the live tools.**
- They work with Blender open, on a scratch copy.
- The background tools wait on `BLENDER_PATH`. It is set, and takes effect when Claude Code next starts the server.

**0.2, `blender/bench.py`.** Run inside the live Blender:
- `look(view, photo, depth, shade, lines, only, box)` looks through a gallery camera:
  - their photo in front at any opacity, or behind;
  - Blender's stripe MatCaps, clay, the material preview or x-ray;
  - the measured lines shown or hidden;
  - any region of their 3,840 × 2,160 picture filling the viewport.
- The zoom is solved from Blender's own camera-view geometry, not measured from the screen. The view's projection doesn't refresh inside one call, so a measuring loop ran away.
- `save_part(name)` keeps a part as numbers in xi-3D's `parts.json`: its cage in the car's frame in mm, its creases and its modifier stack.
- `build.py` doesn't read `parts.json` yet. That comes with the first part, in Phase 3.

**0.3, `blender/measure/lines.py`.**
- It scores the fourteen regions and each view whole (V01–V06) in one run, and writes `lines-TAG.json` and a sheet per region (`renders/lines/`).
- `--self-blur σ` scores their picture against itself blurred.
- **Today, committed car:**

  | View | 01 | 02 | 03 | 04 | 05 | 06 |
  |---|---|---|---|---|---|---|
  | Recall | 0.62 | 0.55 | 0.56 | 0.49 | 0.46 | 0.50 |

  Precision is 0.67–0.83.
- **The calibration.** Their picture blurred by 1.5 px scores recall 0.84–0.90 per view. Blurred by 3 px it scores 0.48–0.64: no better than our car today.
- Our crispness (0.65–0.93) lies between the two.
- **So the 0.80 gate needs the reflections about as sharp as theirs blurred by 1.5 px, Phase 4's work.** Until then, a change is judged by its gain over the score before, and by the edge sheets.
- The whole-view outline in this script includes the wheels and the shadow band. The outline gate stays compare.mjs's.

## Phase 1 · The feature lines (1–2 days)

**What.** Lift each line that bounds a panel or a part from a single solved view onto the current skin:
- trace it in one view (from a mask edge or the edge map);
- cast it through the camera onto the skin;
- check it in a second view.

This is the research's item 2. It complements the edges in space (A4), which place only upright lines, and the crossings (A6), done for the hood.

| Line | Traced in | Checked in |
|---|---|---|
| The doors' swage | 01 | 02 |
| The blade's top and bottom edges, with its upswept front end | 01 | 02, 06 |
| The haunch's crease | 04 | 06 |
| The tail shield's edges and the light bar's L | 05 | 04 |
| The glass's outline, its corners radiused | 06 | 01 |
| The windscreen's leading arc | 06 | 03 |
| The intake's trapezoid and its side blades | 03 | 02 |
| The arch lips | 01 | 02 |

Each goes into `curves.json` with its source and its accuracy (RECON).

**First, at the cowl and A-pillar base** (D3; looked at through 02 on the bench, 10 December).

The scene already holds:
- the hood's two shut lines and its leading edge, crossed between 03 and 06 (A6);
- the side glass's lower edge, crossed between 01 and 06;
- the profile, and one section of the plan.

Still to lift there:
1. **The windscreen's base line**, where the glass meets the hood: traced in 03, checked in 02. In 06 it gives the leading arc.
2. **The A-pillar's two edges** from the roof to the fender: 02 and 01, checked in 06.
3. **The fender's crest**, from the lamp's tip to the A-pillar's base: 01 gives its height, 02 and 06 its plan.
4. **The cowl piece's outline:** 01 and 02.

Lines 1–3 bound the panel where the stripes kink today.

### Done at the cowl, 10 December 2026

`models/…/cowl.mjs`, `seeds-cowl.json` → `cowl.json`. The model's README has the detail, under *The cowl's lines*.

**The windscreen's base.** Crossed front × top:
- the two readings agree within 0.13 px;
- its halves mirror within 6.7 mm;
- it lies 4 mm from the line in a third picture.

It sits 14–25 mm above our surface in a band either side of the centre. There the cowl was held to the first loft, never measured.

**The A-pillars' glass edges.** The front camera can't place them, since it stands at the pillar's own height. So:
- the right edge is crossed front three-quarter × top;
- the left is crossed front × top;
- mirrored, the two agree within 15 mm.

The left lies on our surface. What reads wrong at the pillar is where our glass ends, 40–55 px short of theirs in the front three-quarter, not the surface.

**The fender's crest** at the cowl is the hood's shut line, already measured (`front.json`). No new line was needed.

### Phase 2 at the cowl, step 1: the measured base held (10 December 2026; Chief kept it)

The cowl had been held to the first loft's windscreen base. It is now held to the measured one, the default in nose.mjs and side.mjs (`--no-ws` leaves it out).

| | Before | After |
|---|---|---|
| The band's sag under their base | 17.7 mm | 4.8 mm |
| Outline, the 360° | 9.58 mm | 9.32 mm |
| Line score, the hood at the cowl (recall) | 0.43 | 0.46 |
| Fairness, all regions | 1.936 /m | 1.918 /m |

**What remains.** The stripes are a little calmer, but the knot at the A-pillar's foot remains, where the seam's straight cut at X −1,080 meets the windscreen's corner. The glass starts at that cut: 50–130 mm ahead of their base at the corners, 90 mm behind it at the centre.

**Step 2, Chief's choice:** move the seam behind the windscreen's corners, so the measured base is the panel's edge all the way across. The model's README has the detail, under *The windscreen's base held where it was measured*.

**Step 2, tried (11 December 2026; not kept).** Three changes, tried in turn:
- The seam moved one column back, to X −958.
- The nose was made fair across the seam.
- The side held its glass edge (row 18) to the measured A-pillar glass edge.

The model is back at e1167a7. The code is kept as a patch beside the sketch, not in git.

| | Committed (e1167a7) | Seam at −958 | And the glass edge |
|---|---|---|---|
| Outline, the 360° | 9.32 mm | 8.91 mm | 9.2 mm |
| The cage's bend next to the seam, worst row | 17.3° | 73.7° | 73.7° |
| The bend at the A-pillar's foot (row 18) | under 8° | 12.9° | 30.9° |

Neither is kept. The renders show a step down the front door's leading edge, from under the mirror to the sill, with a dark wedge by the wheel. The cage says why:
- At −958 the seam column stands on the rear edge of the front wheel arch. There the arch's lip row (row 8) is 470 mm up on the seam and 181 mm up one column behind it, so the cage folds back on itself (128° across the seam).
- The glass edge is held in side.mjs only. It pulls row 18 out to Z 750 one column behind the seam, while the nose's seam point stays at Z 665.

The fold under the mirror had been put down to the A-pillar's glass labels; the cage shows it is the arch's. The bends are measured on nose.json and side.json: the angle between a column's two neighbours, row by row.

**What the A-pillar needs (measured on the committed cage).** The measured glass edge crosses the cage's rows on a diagonal:

| Column (X) | Nearest row | mm from the edge |
|---|---|---|
| The seam (−1,088) | 19 | 6 |
| 1 (−980) | 17 | 21 |
| 2–7 (−870 to −293), up the pillar | 16 or 17 | 16–66 |

Row 18, which carries the glass's edge in the side fit, is 100–164 mm inboard of it up the pillar: that is the wide band.

From X −790, where the side glass begins, both glass edges fall on row 17: the windscreen's and the side window's, with the slender pillar between them. No one row can be held to the edge without folding the cage. The pillar needs its own rows: one on each glass edge, and a turn at the windscreen's corner, where the edge steps from row 19 to row 17 in one column. That is the cowl's knot.

**The A-pillar re-laid, step 1 (11 December 2026, Chief's choice; tried, not kept).** Row 17 was held to the windscreen's measured edge from the corner up the pillar, with the faces above it glass and no glass of the foot's own (side.mjs, `--glass-edge`, since taken out: the code of steps 1 and 2 is kept as a patch beside the sketch, not in git).

| | Committed (e1167a7) | Row 17 on the edge |
|---|---|---|
| Row 17 to the measured edge | | 4.6 mm median, 40.5 at the 95th (52 points) |
| The cage's bend next to the seam, row 17 | 11.5° | 20.4° (the corner itself) |
| Outline, the 360° | 9.32 mm | 9.4 mm |
| Line score R4, hood at the cowl (recall / F) | 0.46 / 0.48 | 0.51 / 0.53 |
| R1, fender crest and cowl | 0.52 / 0.59 | 0.44 / 0.54 |
| R12, A-pillar far side | 0.57 / 0.64 | 0.51 / 0.60 |
| R13, A-pillar near side | 0.62 / 0.68 | 0.57 / 0.62 |

Every other region and view stays within 0.01. The pillar's painted band narrows toward their slender pillar, and the door's edge is no worse. But at the windscreen's corner the glass now ends in a staircase of faces: in the top view, and as a notch at the cowl in the side view.

Glass is given face by face. At the corner the edge runs up the seam column (rows 22 to 19, the base) and then jumps to row 17 one column behind. So no row and no column carries it there.

**Step 2, tried (12 December 2026, Chief's choice; not kept).** The seam's rows 17–22 followed the measured base out to its corner, with rows 0–16 at the straight cut (X −1,080), behind the arch, as before. The hood crease (the nose's row 17) ended at the corner, eased into it past its measured end at X −1,453. The side's columns for rows 17–22 started from the seam's own X. Row 17 was still held up the pillar, as in step 1.

Two findings on the way:
- In the joined fit almost no surface point depends on the seam alone, so the seam's own hold reached one point. The seam's rows were held as cage points to the cornered line instead, at the full seam weight.
- The base's two measured corners, the right's mirrored, lie 24 mm apart (Z 737 and 761). The nose took one and the side the other, so the seam's corner stood 25 mm proud of the line, a tooth in the glass's outline. Both fits then took their mean.

| | Committed (e1167a7) | Cornered seam |
|---|---|---|
| Outline, the 360° | 9.32 mm | 9.2 mm |
| Line score R4, hood at the cowl (recall / F) | 0.46 / 0.48 | 0.58 / 0.60 |
| R1, fender crest and cowl | 0.52 / 0.59 | 0.43 / 0.53 |
| R12, A-pillar far side | 0.57 / 0.64 | 0.51 / 0.60 |
| R13, A-pillar near side | 0.62 / 0.68 | 0.58 / 0.64 |
| Whole views, F (V01–V06) | .71 .64 .67 .60 .55 .57 | .70 .66 .68 .60 .55 .58 |
| The cage's worst bend next to the seam | 17.3° | 15.7° |

Verify (20 of 20), the Blender check (Blender's surfaces within 0.1 mm of subd.js's, the body meeting the front end exactly) and the kit's tests passed. The hood at the cowl and the outline improved. The pillar and crest regions didn't, and the side view showed a thin spike at the cowl's corner.

**What their top picture shows, and the construction it asks for.** Their fender crest doesn't end at the windscreen's corner. It runs on past it as the A-pillar's outer edge, a white strip of steady width, with the windscreen's glass edge inboard of it and the side window outboard. That is the committed cage's own topology: row 17 the crest and the pillar's outer edge, row 18 where the glass begins. What is wrong is where those rows lie: both too far inboard up the pillar, row 18 by 100–164 mm.

So the A-pillar's construction is two lines held together:
- row 18 on the windscreen's measured glass edge;
- row 17 on the pillar's outer edge, the crest carried on, which is not yet measured.

Holding row 18 alone (with the seam at −958, 11 December) pulled it across row 17, because row 17 didn't move with it. The pillar's outer edge is a Phase 1 line: traced in the top and three-quarter pictures, crossed into the car's frame (cowl.mjs), then both rows held.

**The A-pillar on two lines (12 December 2026, Chief's choice; kept, the default).**

The outer edge is measured: `a_outer_R` in cowl.json, the pillar's white against the side window's black frame, crossed between 02 and 06. It has 95 points, with the two readings meeting within 0.10 px at the median. Drawn into the front picture, which plays no part in the crossing, it lies 2.7 px (3.4 mm) from the line there.

The pillar's two lines are both taken from the right side (02 × 06) and mirrored onto the cage's left, since 03 × 06 is poorly placed at the pillar.

The construction, the default since Chief kept it (`--no-ws-corner` and `--no-pillar` leave it out):
- nose.mjs: the seam's rows 18–22 on the measured base from the windscreen's corner (the mean of its two ends). Its rows 17–22 are held to that line as cage points.
- side.mjs:
  - Row 17 starts on the outer edge, and ahead of it on a line from the seam's crest, outboard of the corner. Row 18 starts on the glass edge. Rows 15–16 lie between the belt and row 17, and both lines are held.
  - Columns for rows 18–22 start from the seam's own X.
  - No glass of the foot's own.
  - side.json records `pillar: true`.

The faces are labelled as along the rest of the car: the side window to row 17, the pillar between 17 and 18 in paint, the glass from 18.

With both left out, nose.json and side.json are byte for byte e1167a7's code's. The defaults reproduce the run made with the options, byte for byte (side.json's new `pillar` field aside).

The sketch's render.py drops the front pillar mask (6 December, ledger #20) when side.json says `pillar`. That mask faked a slender strip on the old wide band; on the real pillar it lands at grazing angles and speckles. `P5_PILLAR_MASK=1` keeps it.

| | Committed (e1167a7) | The pillar on two lines |
|---|---|---|
| Outline, the 360° | 9.32 mm | 9.0 mm |
| R12, A-pillar far side (recall / F) | 0.57 / 0.64 | 0.72 / 0.76 |
| R13, A-pillar near side | 0.62 / 0.68 | 0.77 / 0.79 |
| R11, lamp corner | 0.53 / 0.61 | 0.54 / 0.63 |
| R1, fender crest and cowl | 0.52 / 0.59 | 0.44 / 0.53 |
| R4, hood at the cowl | 0.46 / 0.48 | 0.43 / 0.46 |
| Whole views, F (V01–V06) | .71 .64 .67 .60 .55 .57 | .70 .65 .67 .59 .56 .59 |
| Row 18 to the glass edge / row 17 to the outer edge | | 6–7 / about 22 mm at the median (scratch fit) |
| The cage's worst bend next to the seam | 17.3° | 15–19° |

Verify passes 20 of 20, and the Blender check finds Blender's surfaces within 0.08 mm of subd.js's. The kit's tests pass.

From above, the white strip now runs unbroken from the fender crest up the pillar, as theirs does, and the windscreen's corner turns on a curve. From the three-quarter view the pillar is a clean strip, and the grey slabs on the committed windscreen are gone.

R1 loses along the pillar's own lines in the side view (the edge map: ours lie a little lower than theirs over its lower half). Row 17 still stands about 22 mm inside the measured outer edge, where the measurement put our pillar 50 mm inboard and the envelope holds it back. Not the black cowl piece: theirs is unmatched in both runs. Closing the 22 mm is next (Chief, 12 December).

**The 22 mm, tried by weight (12 December; not kept).** The outer edge's hold was given its own weight (4, as committed, the line's). In the chain's first three fits, row 17's distance to the measured edge was:

| Weight | Median | 95th | Glass edge, median | Worst bend next to the seam |
|---|---|---|---|---|
| 4 (committed) | 22.0 mm | 35.4 mm | 6.8 mm | 19.4° |
| 12 | 3.5 mm | 6.4 mm | 6.1 mm | 20.2° |
| 24 | 1.6 mm | 5.1 mm | 6.3 mm | 18.3° |

The outline, belt and envelope holds didn't move.

The whole chain at 12 against 221299f:
- the crest region R1 rose only from 0.53 to 0.54 F, and the hood at the cowl R4 from 0.46 to 0.52;
- the pillar regions fell back, R12 from 0.76 to 0.72 and R13 from 0.79 to 0.74;
- the outline went from 9.0 to 9.1 mm.

The renders say why. Pulled onto the measured edge, row 17 folds at the pillar's foot where the mirror's base stands: a white fin behind the mirror from the side, a crumpled lump from above. There the outer edge and the mirror's base want the same rows, so the foot needs laying out, not a stronger hold.

The code is kept as a patch beside the sketch (`pillar-weight-2026-12-12.patch`), with the renders in `pillar-weight-12/`.

**The pillar's foot (12 December; tried, not kept).** Plotted from the side (`pillar-weight-12/foot-side-plot.png`), the measured outer edge is two pieces:
- **The pillar's part (X ≥ −580):** 61–67 mm from the glass edge all the way up.
- **A cluster at the mirror's base (X −686 to −642):** flat at height 1,010, 69–77 mm from the glass edge, most likely the side window frame's corner.

Between them the trace has no points: a gap of 135 mm in height. Holding only the pillar's part changed nothing at weight 4 and left the fold at weight 12 (row 17 at 4.0 mm, rows 14–17 bending up to 47° along the car at columns 2–5). Holding rows 15–16 where the layout spread them (weights 3 and 10) calmed them, but row 17 itself still bent 49–50° at column 3.

The cause is resolution. From the mirror's base (X ≈ −700, height ≈ 1,000) to X −580 (1,151) the pillar climbs about 150 mm in 120 mm, and the side's columns there are 122–160 mm apart; one column spacing can't turn that corner without folding. The committed cage keeps row 17 low, which is the 22 mm.

Closing it needs finer columns at the pillar's foot (about 60 mm apart from X −800 to −450), or columns that run across the pillar rather than across the car. Either changes the side cage's layout. The test options are kept as a patch beside the sketch (`pillar-foot-tests-2026-12-12.patch`).

**Finer columns at the foot (12 December, Chief's choice; tried, not kept).** The stations ahead of the rear arch were set twice as dense over X −820 to −430 (eased in and out over 100 mm, stations at equal steps of the density's integral).

| | Row 17 to the outer edge, median | Glass edge, median | Worst bend at the foot |
|---|---|---|---|
| Finer columns, weight 4 | 19.2 mm | 4.5 mm | 32° (row 17) |
| Finer columns, weight 12 | 2.8 mm | 6.2 mm | 79–85° in rows 14–16, at X −646 to −599 |

With row 17 free to climb, the fold moves into the rows below it. At the mirror's base the outer edge comes down almost to the belt; a little behind, they are about 300 mm apart. Rows 15–16 between them have to fan open across a few columns, and four-sided faces can't.

What their car has there is the side window's front corner. To carry it the cage needs a change of topology: the corner as a patch of its own, with rows 15–16 ending at the window's front edge, not running on to the seam. That is the next step for the 22 mm, a larger one than spacing or weights. The test option is kept as a patch (`pillar-foot-columns-2026-12-12.patch`). The model stays at 221299f.

**Pass:**
- Each line drawn over three photographs, within 2 px where it shows.
- Chief looks at the sheet.

## Phase 2 · Panels along the lines (2–3 days)

**2.1 The cage rebuilt along the breaks** (research item 4: "the layout of the surface data is the key to Class A modelling").
- Cage edges on Phase 1's lines.
- Fewer points on the broad panels (fender, doors, haunch).
- A bending (second-derivative) fairness term on the limit surface.
- Track both outline and taut highlights, accepting a little outline for tautness.

**2.2 Panels that share their boundary curves:**
- hood, fender, front door, rear door;
- rear quarter with the haunch, the roof rails;
- deck and tailgate, the tail's shield, the front fascia.

A crisp boundary is a crease with a measured radius band; a soft one is tangent-continuous. Shut lines become real gaps (about 4 mm, with a turned-in flange) in place of drawn lines.

**2.3 In order:**
1. **The cowl and A-pillar base** (R1, R4, R12, R13: one place, four views).
2. **The haunch and the tail corner** (R3, R8, R11, R14).
3. **The doors' swage** (R2).

**Pass:**
- Stripes through 01, 02 and 04 with no islands or knots on these panels (Chief's eye).
- Outline no worse than 9.6 mm.
- Recall ≥ 0.80 in R1, R3, R4, R8 and R12–R14.

## Phase 3 · The parts on the skin (3–5 days, a group at a time)

**The method** (research item 1, the "shrinkwrap method"):
- **The stack.** Each part is a light cage in Blender: Subdivision, then Shrinkwrap onto the fitted skin (Target Normal Project, Above Surface, an offset), then Solidify for thickness, then Bevel.
- **Creases go on the part's cage, never on the skin.** On the skin they make bumps; the projection takes them out.
- **Swept trims** (the blade, the U-trim, the intake's blades, window frames) by Curve to Tube (Blender 5.0) with a profile of their section, along a Phase 1 line.
- **Recesses** (the plate, the vents) by the Manifold boolean, on manifold parts.
- **Data Transfer normals only at cut seams.** It copies shading; it cannot cure a lump.
- **What is kept.** Each part's definition goes into xi-3D as numbers, a `parts.json`: its cage, creases, modifier settings and the line it follows. `build.py` rebuilds it, and the parts follow the skin when the skin is fitted again.

**Order: worst recall × the views it spoils.**

1. **The rear lower bumper and diffuser** (R9 0.35, R10 0.49; views 01, 04, 05):
   - a body-colour shelf overhanging it, and the plate recess;
   - inset reflectors, the horizontal crease;
   - the diffuser stepped back with its fins;
   - the U-trim with its rising ends, and an angular corner.
2. **The sill** (R2, R5; views 01, 02, 04):
   - the blade as a sweep, its front end swept up and its rear end turned down;
   - the sill's face, and the rocker with its bright edge.
   **Scoped, 13 December** (sketch: `audit-2026-12-10/sill/`). Today the sill is shading, not shape: render.py paints the cladding in bands by height, each edge fitted to the side picture (gloss black blade, silver insert, black, the sill's grey face, a thin black line, a bright trim line, black below). From the side the bands read close (R2 0.76 F). From the three-quarter view they stay flat where their blade is a stepped section, its front end a sharp sweep up over the silver sill face (R5 0.56 F). So this group is the first that needs the part machinery:
   - **parts.json:** a part is a section, a line it follows and its finishes;
   - **build.py:** sweeps the section along the line, its ends shaped (the front swept up, the rear turned down), and lays the sweep proud of the skin by the section's depth;
   - **the blade's section,** measured where it shows in profile: the front end in 02 and 04, the rear end in 01.
   **Built first as its outline, 13 December** (README › The side blade and the sill's shoulder). Measured column by column in 01, the blade is a black frame with ramps at both ends around an insert pointed at both ends, sitting on the sill's shoulder, a black ledge and crease that runs from arch to arch. Four pockets traced in 01 replace the painted bands over that span: the frame, the insert, and the shoulder ahead of the blade and behind it. Against 7bc0db3:
   - R2 rose from 0.76 to 0.81 F, R5 from 0.56 to 0.58;
   - the side view rose from 0.70 to 0.72 F, the front three-quarter from 0.65 to 0.66;
   - nothing else moved.

   **The insert is a reflection, not paint** (13 December, after the commit; sketch: `audit-2026-12-10/sill/06-blade-in-the-360-frames-0-15-190.jpg`). In the 360°'s frames, under a darker floor, the insert is as black as the frame and its lower edge is gone, while the body above reads light. It is the blade's lower face, turned down, catching the gallery studio's white floor. The insert pocket, painted, stands in for that reflection. Its misses in the 360° (2.7–3.5 px) are not depth: every camera looks down at the blade by only 4–6°, so 10 mm across the car moves a level edge under 1 mm.

   The section is still to do: an upper face and a lower face turned under it, both gloss black, swept along the blade (parts.json and build.py, not built yet). Its test is our studio's floor lighting the lower face where theirs shows the insert; then the insert pocket goes.

   **The section tried, 13 December (Chief's go; sketch: `audit-2026-12-10/sill/`, the trial `blade-section-trial.py`, pictures 07 and 08).** The 360° is the same car on an asphalt road by the sea, so the insert reads black there because it mirrors the road, and bright in the gallery because it mirrors the white studio. A glossy face, then, as corrected above. But in our render no section reproduces it:
   - the blade's flat pockets swapped for a section bulged 12 mm off our skin, gloss black: the whole blade renders one dark band, with no lit insert;
   - the same with the floor seen in reflections (`P5_FLOOR_MIRRORED=1`): still one dark band.

   Three causes, each measured:
   - **Our skin's facing.** Between the frame's traced top and bottom it faces down 27–28° mid-door, and 11–20° at X ±500. Our sill has a waist there: the blade's lower edge lies 832 mm out at X 0, 872–893 mm at the ends. No picture holds it: from above, the doors hide the sill, and from the front and back only its widest point shows.
   - **The black's strength.** Our gloss black is the stand-in fitted to the flat blade: its coat scaled by 0.40 (render.py › BLACK_PARTS; the ledger's #10). The insert is about 8 times brighter than the frame in theirs (0.15 against 0.018, linear), more than any direction in our studio gives such a coat.
   - **The floor.** Ours is a shadow catcher, not fitted as something reflections see. Theirs has a contact shadow about a metre out from the sill and is white beyond it.

   So the section waits on evidence these pictures can't give: the sill's line along the doors, and a black and a floor fitted for reflections. The insert pocket stays as the stand-in for the reflection, and the shoulder's pockets stay as they are.

3. **The intake and splitter** (R7; views 02, 03):
   - a trapezoid opening, two angled side blades;
   - the grille's slats and the sensor, recessed;
   - the splitter blade. It replaces the flat-shaded cavity (5,190 faceted faces).
   **Begun, 13 December: the side blades** (README › The intake's side blades, crossed in depth; sketch: `audit-2026-12-10/intake/`). Satin graphite bands, traced in 03, read again in 02 and crossed between the two. The outer edge lies 42 mm behind our fitted front and the inner edge 10 mm proud of it, so each band is inclined, facing outboard and forward. They are set-in pockets ruled between the crossings, each chain smoothed first. Against 04534ac:
   - R7 rose from 0.69 to 0.71 F (recall 0.56 to 0.60, precision 0.90 to 0.85);
   - the front and front three-quarter views held their F;
   - nothing else moved.

   Ours read near black where theirs are lit, and a lighter finish didn't change that. They sit sunk 42 mm in our front and mirror the cavity's walls. Next in this group: the surround (the body's edge round the opening, where the crossing puts it), then the grille panel recessed, crossed the same way, with its dividers, slats and sensors.

   **The surround tried, 13 December (Chief's choice; sketch: `audit-2026-12-10/intake/nose-intake-edge-hold.patch`, picture 07).** nose.mjs held its limit points nearest the crossed edge to it along their normals, at line weight, within 80 mm. Done the way the windscreen's base is held, and byte for byte the fit before when left out. The fit moved the face back only part of the way: the edge's crossing went from 42.3 to 27.9 mm behind it, and the inner edge from 10.2 to 18.6 mm proud, so the face moved back as a whole, not round the opening. Its other holds hardly moved: the face's envelope went 2.8 to 3.2 mm at the median, the chin 5.7 to 6.4, the hood's outline 6.1 to 6.5. Against 58b44ec, R7 rose 0.71 to 0.72 F and R8 0.58 to 0.59, R11 fell 0.65 to 0.63, and the whole views held. Those are the size of the chain's own re-fit, which isn't a fixed point, and R8 and R11 lie at the rear, which this change doesn't touch. The blades still read dark. Not kept. The likely cause is the cage: round the intake it seems too coarse to carve a recess of 40 mm while the envelope holds the face around it, so it would need rows of its own round the opening, as the A-pillar did.

   **The grille tried, 13 December (Chief's choice; sketch: `audit-2026-12-10/intake/grille-trial.patch`, pictures 08–10).** Measured:
   - its divider's two grooves, traced in 03 and read again on the right in 02, cross at 0.21 and 0.09 px, 86.4 and 88.5 mm behind the fitted face along 03's rays (at most 99);
   - so the grille stands deeper than our cavity's back wall (80 mm, an estimate), which would hide it;
   - its outline in 03: level at y 1522 across the centre, stepping to 1548 under the sensors' housings, its side a groove at x 2400, its bottom at 1619–1624, too soft for the tracers.

   Built as a pocket set back 87 mm along 03's own rays, so it stays where 03 sees it, with the cavity deepened to 100 mm (an estimate) and its grey fitted to theirs (base 0.013: 19–22 against 4 for the cavity). Its two grooves and two division lines were added as thin dark pockets 1 mm in front of it. lamps.mjs learned a tracer that takes the seeds themselves, and `alongRay`. Against 58b44ec it ties on every gate: R7's recall rose 0.60 to 0.61 at the same precision, F stayed 0.71, and nothing else moved, with or without the grooves. Not kept. Their grille is nearly black on black (20 against 4 in 03, fainter still in 02), so its outline and grooves carry little of R7. What R7 lacks is still the bright parts: the side blades lit in 02, and the sensors' teeth.

   **Why the surround didn't take, and its payoff tested (13 December, Chief's choice; sketch: `audit-2026-12-10/intake/intake-lip-trial.patch`, pictures 11–12).**
   - The whole intake sits inside one row of the face's cells: the chin row stands 178–196 mm high and the next 350–446 mm, and the intake spans about 200–380 mm. No hold can carve a 40 mm recess round the opening inside one cell; the hold moved the face as a whole.
   - Before changing the cage, the payoff was tested. Per side, a wedge was cut from the front end in build.py, the paint sloping from 40 mm outboard (an estimate) down to the crossed edge, 42 mm in.
   - Against 58b44ec it made things worse: R7 0.71 to 0.68 F (recall 0.60 to 0.59, precision 0.85 to 0.81), the front three-quarter and front views 0.01 lower each, the headlamp 0.01 lower. The blades stayed dark in 02, and the cut lip showed as a dark notch beside them in 03, where theirs has paint up to the band.

   So the surround's depth is not what keeps our blades dark: they mirror the dark parts of our studio whether or not the paint round them steps back. New rows round the opening would not buy R7 anything, and they are not built. The intake's open question is now the blades' light: their face's orientation against our studio, or their finish. Not kept; the trial is a patch beside the sketch.
4. **The lamps** (R6, R8, R11; views 02–05):
   - at the front, the chevron and the vertical module (its strip, lens and six slats, framed);
   - at the back, the L-blades and the vented corner housings.

   Each is set in a recess whose edges are Phase 1 lines.

   **Begun, 13 December: the tail corner (R8, the group's weakest, F 0.58; sketch: `audit-2026-12-10/lamps-tail/`).** In the rear three-quarter ours is creased round the lamp: a fold from the pocket up to the deck's edge, another down to the bumper, where theirs is smooth paint round an L-shaped lamp set in, a lit bar down the corner and a vented housing beside it.
   - It is the fitted cage, not the recess: with the recess's Boolean off, the folds stay.
   - Re-fit three ways and rendered:
     - without the envelope by the tail lamp: still folded;
     - with the pocket's line smoothed (its crossing steps 17 mm in X at 745 mm high): still folded;
     - without the pocket's crease (side.mjs's column 7, rows 4–6, creased and held to `pocket_diag`): smooth, as theirs.
   - But smooth scores worse. The whole chain with the crease left out (`--no-lamp-pocket`, a patch beside the sketch), against 328263e: R8 0.58 to 0.46 F (recall 0.46 to 0.35), R11 0.65 to 0.57, R9 0.58 to 0.55, the rear and rear three-quarter views 0.01 lower each. Not kept.

   So the folds stand where their lamp's edges are: the crease draws the lamp's boundary in the paint. The corner can only be both smooth and right once the lamp itself is there to carry those edges, its lit vertical bar (only the bar's top shows in ours) and the vented housing beside it. That is this group's next step.

   **The red blade as a lit band, 14 December (README › The tail lamp's red blade as a lit band).** Measured, it is a band 24–25 mm wide whose width runs 43° round the corner's chamfer, not a 10 mm tube: its two edges crossed between 05 and 04 at 0.15 px. Built as a lit band between them. Against 58b44ec, R8 rose 0.58 to 0.60 F, R10 and R11 0.01 each, and the rear views 0.01 each; no F fell. Scored both plain and with the lamp pass laid over: the line scores read the plain renders, where our lit tail parts are the dark lens, so the gate had not seen our tail lamps lit. With the pass, 58b44ec itself scores R8 0.56 and the rear view 0.60. Next in this group: the smoked lens with its comb of lit slats on the corner's side face, which 04 shows broadly.

   **The smoked lens and its slats, 14 December (README › The tail lamp's smoked lens and its lit slats).** Its outer edge crossed between 05 and 04 at 0.16 px. The lens is 71–72 mm wide, a face turned 68° toward the side, built as a ruled pocket. Its 19 slats are a pattern on it, lit in the lamp pass by the panel's own coordinates. Against 733ce8b: R8 0.60 to 0.65 F plain (0.58 to 0.65 with the pass), R11 0.66 to 0.71 (0.67 to 0.72), R9 and R10 +0.01; no F fell. Over this group's two steps R8 has gone from 0.58 to 0.65 and R11 from 0.65 to 0.71. Left in the tail lamp: the lens below the blade's foot and the blade's break.

   **The tail lamp finished, 14 December (README › The tail lamp finished).** The lens below the blade's foot, traced in 04 where the rear picture's rays graze it, crossed with 05; and the blade's break, 856.5–861.5 mm high, held dark in the lamp pass (first given as 844.5–849.0: a scratch script built the rear camera with its correction w applied twice; re-measured, the scores are the same). Against a290ce1: R8 0.65 to 0.66 F plain (0.67 with the pass), R9, R10 and R11 +0.01; no F fell. Over the tail lamp's four steps: R8 0.58 to 0.66, R11 0.65 to 0.72, the rear view 0.58 to 0.60. What still holds the corner back is its shape: the folds the pocket's crease makes, which cover part of the lower lens.

   **The headlamp chevron's strip, 14 December (README › The headlamp chevron's lit strip as one line).** Read as one L in the front three-quarter, where its corner opens out (the front picture foreshortens it into 15 px), met on our body from there, drawn on the surface for its clear lens. Against 40a3f20: R6 0.78 to 0.80 F, R4 0.46 to 0.50 (the lowest region; its box takes in the chevron's tip); no F fell. Found on the way: a scratch script had built a gallery camera with its correction w applied twice (lamps.mjs passes R0 and w as they are); the blade break's height was re-measured and corrected in 2c9a90f, its scores the same.

   **The headlamp's corners, 14 December (README › The headlamp's corners).** Chief, beside theirs in 03: the curves were off. The strips turned round corners (seeds stepping round them, rings astride them); the pockets' edge tracers stopped short of every corner and their chords cut them, the tips 15 px short. Each strip now turns at one seed, drawn sharp (a mitred ring on the corner); each pocket runs through its corners on short corner pieces; the lower module's strip is drawn. Against c8a15d5: R6 0.80 to 0.82 F, V01, V02, V03 0.01 each; no F fell plain (R10 with the lamp pass 0.58 to 0.57, the tail byte-identical: the pass's noise). Tried, not kept: the chevron at its crossed depth (03 right, 02's recess wall hides it), the other lamp's corners fitted to its own ends. Next, Chief's choice: each lamp as a small cage of vertices fitted to every picture at once, by regions rather than nearest edges (a first prototype by edges bowed onto another line).

   **The other headlamp's edges mirrored, 14 December (README › The headlamp's other lamp).** A cage fitted to each lamp alone left the two ~10 mm apart; Chief's choice was to check camera 03 first. Twin corners fitted from both lamps' traced edges are mirror images within a pixel where the edges were traced cleanly; the misses came from the picture-left lamp's outer edge, traced along the white strip instead of the housing. Camera 03 is not the cause. Its upper outer and bottom edges are now the other lamp's mirrored: R4 0.50 to 0.51, nothing else moved.

   **Tried and not kept, 14 December (README › The headlamp as a fitted cage, and dark recess walls).** The upper housing as a cage fitted by region to nine pictures, the other lamp its mirror: closer to theirs by its own judge (02 4.2 to 3.0 px) but R6 0.82 to 0.81 and R4 0.51 to 0.50, one shape splitting a 2–4 px disagreement between the pictures' cameras; fitted per lamp, the two differ by ~10 mm. Dark recess walls: a tie, and no visible change; the grey inside is the glossy housing mirroring the studio. Next in the headlamp: the strip at its depth, the housing's look, the two small lamps.

   **The upper headlamp under a glass lens, its strip at its depth, 15 December (README › The upper headlamp under a glass lens).** What hid the strip at depth was found with Blender's own ray cast: the exact Boolean closes each opening with its prism's back face, a floor 12 mm in, in front of a strip at 17 mm. The upper headlamp's floor now stands behind its housing; its strip lies at its crossed depth along 02's rays; the lamp is under clear glass and its housing is the lamp's black inside. V03 0.68 to 0.69 and the strips land on theirs in 03 (IoU 0.40 to 0.44, 0.49 to 0.57); R6 0.82 to 0.81, accepted by Chief as the trade. Next: the lower lamp under a lens (split from its vent), the two small lamps.

   **The lower headlamp under its lens, 15 December (README › The lower headlamp under its lens).** Its pocket split in two on the line where the lamp ends and the vent begins (read in 03 at ×8): the lamp under glass, the vent an open recess. A housing under a lens stands at least 2 mm behind the body. Against dd49c26: R6 0.81 to 0.82, back to 8346964's with both headlamps under glass; nothing fell. Next in the headlamp: the two small lamps.
5. **The glass and frames** (R3, R12–R14; views 02, 06):
   - radiused corners, the leading arc, the side glass's tail;
   - slim window frames and the A-pillar as parts;
   - the painted band at the windscreen's base taken off (ledger #20).
6. **The arch lips** as flanges with a measured radius (R1; ledger #18).

**Begun, 12 December 2026 (Chief's choice).** The rear bumper's U-trim, a flush pocket traced in the rear picture with `finish: "trim"`, satin aluminium in the render (README › The rear bumper's U-trim):
- R9 rose from 0.35 to 0.41 recall (F 0.46 to 0.50), and R10 from 0.52 to 0.54 F;
- the whole rear view rose from 0.56 to 0.58 F;
- nothing else moved.

What the rear three-quarter picture shows next (12 December; sketch: `audit-2026-12-10/u-trim/`). The silver is not a trim but a body-colour shelf: a broad lit ledge over the black diffuser, whose side turns down each corner to the lower lip. From straight behind (05) the shelf's front face reads as the band, and its side as a thin line, seen edge-on. Below it the diffuser steps in, dark, with its fins, and a lower lip catches the light as two bright lines.

So the group is three parts in space (12 December; superseded by the correction below, 13 December):
- the shelf, protruding, in paint;
- the diffuser, stepped back, black, with fins;
- the lip.

None can be a panel on our smooth skin: traced in each picture they would land in different places on it. They are the first use of the part machinery above (a cage in Blender, shrinkwrapped, solidified, kept in parts.json).

**Where the shelf's depth comes from (12 December, measured).** Not from crossing 05 with 04. Both cameras sit at 1,260–1,350 mm on a nearly level baseline, so their epipolar lines run along the band. Crossed, its edges came out 242–377 mm proud of our body, and only 17 of 348 points of the lower edge crossed at all: the A-pillar's 03 × 06 failure again. Met on our body, the band reprojects within 0.28 px (0.9 mm) in the 360° frames, so its run across the car is placed.

**Corrected, 13 December (measured, not read off a crop).** On 12 December (5967eef) this section said their bumper ends in a sharp rearward tip about 100 mm past our rounded tail, and that the shelf's depth would come from that profile. That was wrong. The two silhouettes in the side picture, compared row by row and column by column (their mask against our render's solid pixels; sketch: `u-trim/prof.py`, `bottom.py`), say:
- **At the shelf's height** (rows 1100–1330), their tail reaches past ours by 13 px at most, about 24 mm (the side camera is about 1.8 mm/px at the tail).
- **Behind the rear wheel** (columns 2970–3180), their lowest edge stands 10–20 px (about 18–36 mm) higher than ours: their underside sweeps up toward the tail, ours stays down and rounds up only at the end. Ahead of it the two agree within 6 px.

The earlier reading came from a brightened crop, where our dark bumper and our render's floor shadow, which its alpha carries, read as one mass. The tail's lower edge, held in the side fit, lies 2.0 mm from its line at the median: the lip row is where theirs is, and the difference is the underside below it.

So the group is mostly not parts in space:
- **The silver** is body-colour paint on a skin already in place (the band met on the body reprojects within 0.9 mm in the 360° frames, the tail within about 24 mm in profile). It can be flush pockets traced in 04, as the trim's front face was in 05.
- **The diffuser** is the underside's upsweep behind the rear wheel, about 30 mm: a change to the side fit's underside, whose target at the tail should follow the side picture's bottom edge, not a constant clearance.
- **A step** under the trim, if the pictures show one once those are in, is the one candidate left for a part.

**Built, 13 December (Chief's choice: panels and the underside).** Both are on the skin (README › The rear bumper's shelf and the underside behind the rear wheel):
- the shelf's silver, a paint pocket traced in 04 and mirrored in space for the right;
- the underside behind the rear wheel, held no lower than their side outline.

Against be03912:
- R9 rose from 0.50 to 0.58 F, R10 from 0.54 to 0.55, R11 from 0.63 to 0.65;
- the outline went from 9.0 to 8.9 mm;
- the rear three-quarter view rose from 0.60 to 0.61 F, and the rear view stayed at 0.58.

Left: a slight crinkle at the rear corners, and the diffuser's step and fins.

**Pass, per group:**
- Recall and precision ≥ 0.80 in its regions.
- The group beside theirs in its close-up views.
- Chief's eye.

## Phase 4 · The reflections (1–2 days)

**4.1 The studio's light edges sharpened where theirs are.** It is judged two ways, the lesson of 7 December:
- by numbers: where the reflection lines fall on the doors in 01 and 02;
- by Chief's eye.

**4.2 The paint.** Roughness and clear coat set against the width of their highlights.

**4.3 Later, and only if 2 and 4.1 hold: highlight constraints in the fit.**
- The precedent is Loos, Greiner and Seidel (1999), who fitted B-spline surfaces to prescribed reflection lines.
- Each sample on a crisp reflection boundary gives **one** linear row on the surface's normal. The research said two; one is right, since the reflected ray may lie anywhere along the light's edge.
- The 360°'s frames slide the highlights across the whole body.

**Pass:** their reflection lines on the doors and hood within N px of ours.

## Phase 5 · Proof

- Every gate.
- The six at full size, beside theirs.
- The ledger's rows closed.
- Chief's verdict.

Then the wheels, as their own track.

---

## 6 · The workflow, extended

### What changes, and why

The kit stays where the car is measured and the skin is fitted. Blender becomes where the parts are made and seen. Blender's MCP is the bridge, so the agent works the way a modeller does: with the reference behind the model, looking after every move.

| | Owns | Writes |
|---|---|---|
| xi-3D's kit | cameras, edges in space, feature lines, the skin's fit, the gates | `curves.json`, `side.json`, `parts.json`: numbers only |
| Blender, through its MCP | parts authored over the match-views; stripes; Cycles stills | the scene, rebuilt by `build.py` and `bench.py`; screenshots and sheets stay in the sketch folder |
| The instruments | outline, edges per region, stripes, reflection lines | scores into the comparison's JSON; sheets to the sketch folder |

### The loop an agent runs

Proved today on a scratch copy:

1. **Orient**, once a session: `get_objects_summary`, then `get_object_detail_summary` for the skin and the part being worked on.
2. **Look through camera k.** One `execute_blender_code`: the camera, the camera view, their photo at 0.5. Then `get_screenshot_of_area_as_image("VIEW_3D")`. Then the photo off and the stripe MatCap on, and a second screenshot.
3. **Change one thing.** One call, in a versioned copy (there is no undo tool).
4. **Look again** from the same two or three cameras, so iterations compare.
5. **Measure headless:** the edge score, the outline, the world-fixed stripes. A screenshot is for the eye: it carries the interface's scaling and overlays, and is no metric.
6. **Record:** a ledger row, and numbers into xi-3D.

### Its limits

- No undo, and the executed code is unguarded: work in a copy.
- `render_viewport_to_path` writes only under Blender's temporary folder, and a call times out at 300 s (the server's own setting, read today). So only Workbench checks go through the MCP; Cycles stills stay with `render.py`, headless.
- The background tools take no screenshots and time out sooner.
- **Don't open a file from inside an MCP call** (`bpy.ops.wm.open_mainfile` in `execute_blender_code`). Twice it worked; the third time Blender crashed (10 December, a crash report at 12:24). To change files, quit from a timer with the save prompt off (`preferences.view.use_save_prompt = False`, then `bpy.app.timers.register(lambda: bpy.ops.wm.quit_blender())`), then `open -a Blender <file>`. The add-on's server is back about 28 s later.
- **Each scene in its own scratch copy.** The bench never opens `polestar-5.blend` itself, which `build.py` rewrites: a stray save would mix a look with the build.
- **The view's projection updates only when it is drawn,** so a script can't measure the screen and correct within one call. `bench.py` solves its zoom from Blender's own camera-view formula instead.

### Not to pursue, and why

- **Gaussian splats as a measuring reference.**
  - Brush and OpenSplat on the Mac produce appearance, not meshes.
  - Ref-Gaussian, the reflection-aware method, builds CUDA modules.
  - Object Capture already failed by 234 mm on the glossy hood, and our edges are good to 2–4 mm.
- **Differentiable rendering (Mitsuba 3.9, now with Metal variants) for now.** Phase 4.3 takes the same shading signal into the fit we already have, deterministically. Raw-vertex optimisation is, in Mitsuba's own tutorial, "an unusable mess of triangles". Revisit if 4.3 stalls.
- **More creases or support loops in the one cage, to fake trims.** Creases on a subdivided skin make bumps.
- **AI 3D generators:** a plausible car, not this one.
- **Plasticity.** NURBS solids with a Blender bridge, US$175–299, but no scripting interface found, so it would sit outside the agent's loop. It is held in reserve for the hardest trims, if Chief wants.

---

## Decisions that are Chief's

| | The question | My recommendation |
|---|---|---|
| **D1** | Should the parts be made in Blender over the match-views (through its MCP) and kept as numbers in xi-3D, with the skin still fitted in the kit? | Yes. Laying out a cage blind is how the first sketch went wrong (3 December's risk in C2); the MCP gives the agent eyes |
| **D2** | `BLENDER_PATH` in the `blender` MCP server's `env` in `~/.claude.json`, so its background tools work | Yes |
| **D3** | Where to begin | Phase 0, then Phase 1 and 2 at the cowl and A-pillar base (four arrows, one place), then the rear bumper (the worst recall) |
| **D4** | What "identical" means | As 3 December's G1: reads as the car at gallery size, with its construction; ours, a private sketch, no marks |

**Chief's answers, 10 December 2026:**
- **D1:** the parts are built in Blender, through its MCP, and kept as numbers in xi-3D; the skin stays fitted in the kit.
- **D2:** yes. `BLENDER_PATH` was added to the `blender` server's `env`, with a backup at `~/.claude.json.bak-2026-12-10-blender-path`. It takes effect when Claude Code next starts the server.
- **D3:** the bench (Phase 0) first, then the cowl and A-pillar base (Phases 1 and 2 there).
- **D4:** not asked again; 3 December's G1 stands.

## Sources

- **The audit:** `AUDIT.md`; its sheets and scripts are in `~/odysxi-arch-sketch/polestar-5/audit-2026-12-10/`.
- **The research,** each source read by the research agent:
  - Blender 5.0 and 5.3 modelling release notes: Curve to Tube with custom profiles, Fit Edge Loops to Annotation;
  - Blender 4.5 modelling release notes: free custom-normal storage;
  - the Blender manual: Shrinkwrap, Camera background images, MatCaps;
  - Aryan, "The most important car modeling technique in Blender" (the shrinkwrap method);
  - 80.lv on Data Transfer seams;
  - Kerry Kingston, "Class A Quality Surfacing";
  - Loos, Greiner and Seidel 1999 (abstract);
  - Mitsuba 3 releases and its shape-optimisation tutorial;
  - blender.org's MCP server page and the local checkout `~/Developer/blender_mcp`;
  - Brush, Ref-Gaussian, Plasticity's product and licence pages.
- **Checked here today:**
  - the MatCaps in Blender 5.3;
  - the MCP's 300 s timeout;
  - the live loop on a scratch copy;
  - the failing background tools.
