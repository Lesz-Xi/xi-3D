# The arrowed places, audited: why ours reads as a skin and theirs as a construction

For Chief, 10 December 2026, from the two sheets Chief marked (fourteen arrows over the gallery's side, front ¾, rear ¾, rear and top). It audits the committed car (xi-3D `67d79ad`, rendered 9 December). The plan that follows is `PLAN.md`, beside this file.

Every picture this cites is with the maker's photographs in `~/odysxi-arch-sketch/polestar-5/audit-2026-12-10/`; only words and numbers are here.

Each claim is marked by how it is known:
- **Measured**: a script run today, named.
- **Seen**: read off a crop or a live Blender view, named.
- **Inferred**: my reading.

---

## 1 · The verdict (the Polestar principle)

**Verdict: not yet.** The car has their silhouette but not their construction. What Chief arrowed are the places where their car is made of parts and crisp breaks, and ours is one smooth skin with colour laid on it.

- **Holds.** *Proven*: the outline is at its floor. Over the 360° it is 9.6 mm mean against the 7.0 mm the carved envelope itself scores (compare.json, 7 December). Nothing of theirs crossed over: no badges, a blank plate.
- **Breaks.**
  - *Whole*, "we leave nothing undesigned": the sill, the intake, the rear bumper and the lamp corners are decals and holes, not designed parts.
  - *Edges without lines*: their edges are made where two surfaces meet, and ours are drawn on with paint. That is the exact inverse of the taste line.
  - *Confident*: the lumps and wandering reflections at the A-pillar base, the haunch and the tail corner shout. A taut body holds attention at rest.
- **The one change.** Stop asking one skin to be the whole car. Build the maker's construction: panels bounded by their feature lines, and the trim as parts with thickness, gaps and radii, each projected onto the fitted skin.
- **Then:**
  1. An instrument that sees lines and reflections, since the outline can no longer see the faults.
  2. Blender as the bench, driven through its MCP so every change is looked at through their camera.
- **Unknown.**
  - How the car reads in motion; only stills were judged.
  - Whether a sharper studio reads better to Chief. The 7 December reshape matched the numbers and looked worse.

---

## 2 · What was measured

### 2.1 The outline can't see these faults · Measured

The fourteen arrowed regions, at 1920 × 1080:
- Theirs is downscaled from 3,840 px, so neither side gains from resolution.
- The script is `audit-2026-12-10/regions.py`, run in Blender's Python.

What the columns mean:
- **Outline**: how far the mask outlines disagree, in px.
- **Edges**: the luminance edges *inside* the car, with the silhouette left out.
  - *Recall*: the share of their edges that have one of ours within 3 px.
  - *Precision*: the same, the other way round.
- **Crisp**: the 95th percentile of the region's gradients, ours over theirs.

| Arrow | Region | Outline px | Recall | Precision | Crisp |
|---|---|---|---|---|---|
| side ↑ | R1 fender crest and cowl | 3.3 | 0.52 | 0.68 | 0.72 |
| side ↓ | R2 sill (blade, sill, rocker) | 2.6 | 0.68 | 0.88 | 1.19 |
| front ¾, far left | R3 rear door, haunch, window frame | 2.9 | 0.61 | 0.65 | 0.64 |
| front ¾, top | R4 hood at the cowl, A-pillar base | — | **0.43** | 0.53 | 0.79 |
| front ¾, lower left | R5 the blade's front end | — | 0.49 | 0.65 | 0.69 |
| front ¾, centre | R6 headlamp module | — | 0.73 | 0.83 | 0.68 |
| front ¾, bottom | R7 intake and splitter | 17.2* | 0.55 | 0.89 | 1.11 |
| rear ¾, corner | R8 tail corner | — | 0.47 | 0.78 | 0.93 |
| rear ¾, bumper | R9 lower bumper and diffuser | 15.1* | **0.35** | 0.70 | 0.51 |
| rear | R10 bumper corner | 8.5* | 0.49 | 0.54 | 0.81 |
| rear (beside R10) | R11 lamp corner | 4.1 | 0.54 | 0.74 | 1.23 |
| top, far side | R12 A-pillar and windscreen corner | 2.4 | 0.58 | 0.71 | 1.20 |
| top, near side | R13 the same | 0.9 | 0.64 | 0.72 | 0.96 |
| top, rear | R14 the side glass's tail, haunch | 5.8 | 0.49 | 0.63 | 1.13 |

\* Lies in the lowest band, where Vision's masks take in the shadow under the car. That is why compare.mjs leaves the lowest 180 mm out of the body's score. Treat these as upper bounds.

**How to read it:**
- Outlines agree within 1–6 px everywhere but the lowest band.
- Recall is 0.35–0.73. Between a quarter and two thirds of the lines in their picture have nothing of ours within 3 px.
- The edge sheets show which lines are missing. They are in `edges/committed-R*.png`: red is theirs, cyan ours, white both.
  - **R9:** the rear U-trim, the shelf's step and the plate recess are missing whole.
  - **R7:** the intake's two angled side blades and its grille are missing.
  - **R2:** the doors' horizontal swage is missing.
  - **R1:** the hood's shut line is half there, and our arch lip lies 8–12 px outside theirs.

**Its own limits:**
- Their edges include their reflections' crisp boundaries, so blurred reflections lower recall as well as missing parts. That is wanted: the eye reads both.
- Our painted bands make hard edges. R2's 0.88 precision and 1.19 crispness flatter a decal: the lines are in the right place, but there is no relief.

### 2.2 The surfaces, seen live in Blender · Seen

Through Blender's MCP, a copy of the scene was viewed through the solved front ¾ and rear ¾ cameras with a reflection-stripe MatCap. The screenshots are `mcp-zebra-02.png` and `mcp-zebra-04.png`.

- **Rear door and haunch.** Stripes break into islands and pillows (arrow R3). The haunch bulges where theirs carries one crisp vertical highlight.
- **The A-pillar base and cowl.** Stripes kink and a dark island sits there (R1, R4, R12, R13: the same place in four views).
- **The tail corner.** Stripes converge into a knot: the fold (R8, R14).
- **Intake and plate panel.** Stair-steps. Both are flat-shaded meshes:
  - `Intake · cavity`, 5,190 flat faces of 5,190;
  - `Rear · plate panel`, 240 of 240.

  Measured from the evaluated meshes.
- **The lower doors** break into blocks too. The body's faces are all smooth and its subdivision is level 3 in the viewport and the render alike. The cause is **not established**.

### 2.3 Their panels carry crisp reflection lines; ours blur · Seen; a metric tried and dropped

On their doors the studio's horizon is a sharp line. On ours the same place is a soft gradient with dark blobs (`panels-check.png`).

A smoothness score (the shading's residual from a quadratic) was tried. It scored *theirs* rougher, because a crisp reflection line isn't smooth, so it was dropped as a measure of lumps.

What it does show: part of the "clay" look is the reflections' blur, from the studio and the paint, not only the surface. The plan keeps the two apart.

### 2.4 The glass in plan · Measured

From the top view, the dark area against theirs has an IoU of 0.91 (`glassplan.py`, `glassplan.png`). What differs:

- **The corners.** Ours ends square where theirs is radiused, at the windscreen's corners and the rear glass's. Each is a triangle about 25 × 55 px at 1920, roughly 100 × 200 mm on the car.
- **The windscreen's leading edge** reaches about 12 px (≈ 45 mm) less far forward at the centre.
- **The tail.** Their light bar draws a dark line along it in plan; ours has none.

---

## 3 · Each arrow, theirs against ours

**Side, upper arrow: the fender crest and cowl (R1).** `z01-fender.jpg`
- **Theirs:** one taut rising highlight from the lamp's tip to the A-pillar base. A small black cowl piece, a slim silver A-pillar, and the arch's lip a crisp flange close over the tyre.
- **Ours:**
  - the crest bends in an S, which shows as a diagonal dark band;
  - a black wedge on the fender top at the A-pillar base, the windscreen's painted band (ledger #20);
  - the arch's upper front sits outside theirs, with a thick black crescent (ledger #18, open).

**Side, lower arrow: the sill (R2).** `z01-sill.jpg`
- **Theirs:** four parts in section.
  1. The doors' lower faces turn under at a horizontal swage, a crisp reflection break along both doors.
  2. A gloss black blade stands proud. Its top edge rises from front to back; its front end sweeps up on a radius and its rear end turns down.
  3. The sill's silver face, facing down.
  4. A black rocker with a bright top edge.
- **Ours:** one skin with flat bands. A black band with a wandering top edge (a hump over the front door), a white stripe inside it, square ends, paint where their rocker is black, and no swage.

**Front ¾, far left: the rear door and haunch (R3).** `z02-side.jpg`
- **Theirs:** a crisp vertical highlight on the haunch and a slim black window frame.
- **Ours:** a pillow bulge, painted grey wedges along the A-pillar, and a dark gloss blob on the front door's lower edge.

**Front ¾, top: the hood at the cowl (R4).** `z02-hood-lamp.jpg`
- **Theirs:** one panel, two crisp V-lines, and the glass meeting the hood on a clean line.
- **Ours:** a dark smudge on the fender at the A-pillar base, a painted band under the windscreen, and soft V-lines. This is the lowest recall at the front (0.43).

**Front ¾, lower left: the blade's front end (R5).**
- **Theirs:** the blade's upswept front end.
- **Ours:** a dark blob.

**Front ¾, centre: the headlamp (R6).** `z02-intake.jpg`
- **Theirs:** a slim chevron at the hood's edge, and a vertical module beneath it: a light strip, a lens, and a framed stack of six slats.
- **Ours:** the lines are roughly placed (recall 0.73), but the housings are boolean cuts and paint, with ragged, soft edges (crispness 0.68).

**Front ¾, bottom: the intake and splitter (R7).**
- **Theirs:**
  - a crease across the bumper at the sensor bar;
  - a trapezoid intake with sharp corners;
  - two angled silver blades as surfaces of their own;
  - a grille with slats and a sensor;
  - a full-width black splitter with a bright edge.
- **Ours:** a soft dark bowl, flat-shaded and faceted, with a thin line for the splitter.

**Rear ¾, at the corner: the tail corner (R8).** `z04-corner.jpg`, `z05-rear.jpg`
- **Theirs:** the light bar turns down 90° on a small radius into a vertical red blade. The housing beside it is triangular and vented. The tail panel is a flat shield outlined by a crisp chamfered shut line.
- **Ours:** no vertical blade. An irregular dark hole at the corner, a lump around it, and the stripes knotted.

**Rear ¾, at the bumper: the lower bumper (R9).** `z04-corner.jpg`, `z05-bumper.jpg`
- **Theirs:** a volume.
  - A body-colour shelf overhangs it.
  - A recessed plate and inset reflectors.
  - A horizontal crease.
  - A diffuser stepped back, with fins.
  - A thick U-shaped trim whose ends rise to the wheels.
- **Ours:** black paint with straight edges on the smooth skin, and a thin drawn line for the trim. The lowest recall of all fourteen (0.35).

**Rear, the bumper's corner (R10).**
- **Theirs:** an angular corner with a vertical outer edge.
- **Ours:** a rounded bowl running into the wheel.

**Top, three arrows: the pillars (R12, R13, R14).** `z06-top.jpg`, `z06-rear-top.jpg`
- **Front:** the windscreen's square corners, and a dark notch where it meets the A-pillar and the mirror's sail.
- **Rear:** the side glass runs on as a dark sliver past where theirs ends. A stray black block pokes through the haunch. The tail's corner is a fold where theirs is a radius.

---

## 4 · Five causes

These are the causes behind the fourteen arrows. Each fix improves every view that shows it, as the ledger already works.

1. **Parts are painted, not built** (R2, R5, R6, R7, R8, R9, R10, R11). Theirs:
   - the blade, sill face and rocker;
   - the intake's blades, its grille and the splitter;
   - the lamp modules and L-blades;
   - the bumper, its shelf and the U-trim.

   Each exists as a part with thickness, gaps and radii. Ours has them as colour on the skin or as boolean holes in it.
2. **One cage is the whole car.** It is 1,322 points with 117 creased edges (Blender, measured). A crease or a tight radius in one place costs fairness in its neighbours. The S-bend at the cowl, the haunch's pillow and the tail corner's knot are where three or more features meet in one patch of cage (R1, R3, R4, R8, R12–R14).
3. **Feature lines missing from the cage** (R2, R3, R4, R9):
   - the doors' swage;
   - the haunch's crease;
   - the tail shield's edges;
   - the hood's V-lines, which exist but are soft.
4. **Reflections blurred** (all). The studio and the paint smooth the reflection lines that make theirs read taut. A taut surface under a blurred studio still looks like clay.
5. **The instrument can't see any of it.** Every gate passed:
   - the outline is at its floor;
   - verify.mjs holds the published figures;
   - fairness is a single number for the whole body.

   Nothing measured lines, parts or reflections per place. The arrowed faults lived in that gap.
