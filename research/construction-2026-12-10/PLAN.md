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
3. **The intake and splitter** (R7; views 02, 03):
   - a trapezoid opening, two angled side blades;
   - the grille's slats and the sensor, recessed;
   - the splitter blade. It replaces the flat-shaded cavity (5,190 faceted faces).
4. **The lamps** (R6, R8, R11; views 02–05):
   - at the front, the chevron and the vertical module (its strip, lens and six slats, framed);
   - at the back, the L-blades and the vented corner housings.

   Each is set in a recess whose edges are Phase 1 lines.
5. **The glass and frames** (R3, R12–R14; views 02, 06):
   - radiused corners, the leading arc, the side glass's tail;
   - slim window frames and the A-pillar as parts;
   - the painted band at the windscreen's base taken off (ledger #20).
6. **The arch lips** as flanges with a measured radius (R1; ledger #18).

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
