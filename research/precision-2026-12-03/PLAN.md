# The plan: three organs, proved on the Polestar 5, then carried to the Lab

For Chief, 3 December 2026. It follows from `REPORT.md`, beside this file. Nothing here is built yet except the five probes named below.

## The decision

**Author the surface; let the photographs judge it.**

The research found that no tool hands us this car's surface, and that our own cameras are already right to millimetres. So the work is to give our architecture the three things it lacks:

1. **See:** edges of the car measured in space by machine, from the 360°'s 200 frames.
2. **Compare:** our render laid over their photograph through the solved camera, scored and shown.
3. **Build:** a body made of parts and patches between those edges, with creases.

They are built in xi-3D's kit first, as Chief chose on 3 December, and reach the Lab only after Chief approves the sketch.

## What stops

- Fitting one skin to more hand-read points. `body.mjs`'s cage and the README's "15 more readings in each picture" are retired.
- Calling a fit good because its millimetres against our own tables are small.
- Reading landmarks by eye as the default way to measure. It stays as the fallback for a line the machine cannot find.

The first sketch's loft stays as it is on the page until a better body passes the comparison.

## Gates: four decisions that are Chief's

| | The question | My recommendation |
|---|---|---|
| **G1** | What is "done"? | A model that reads as the car at gallery size, with its true lines, made by us. "Identical" means the maker's surface data; the only quick way there is a bought mesh (from US$23, editorial use only), which would not be ours. |
| **G2** | May shapes reconstructed from the maker's pictures (the carved envelope, Object Capture's mesh) be kept as measuring references? They are the drawing, in 3D. | Yes, with the pictures in `~/odysxi-arch-sketch/polestar-5/`, never in xi-3D, never shipped. The same standing as the gallery itself. |
| **G3** | Where may the finished car be shown? | A private sketch only. A near-identical Polestar 5 on a public page is a question of the maker's design rights and mark, and I am not the one to answer it. The method then serves our own designs: the jeepney, furniture, a product of ours. |
| **G4** | Which bench? | Our own subdivision surfaces in the kit, so the Lab can take them, with Blender (installed, free, run without a window) for path-traced stills. Rhino (US$995 after a 90-day trial) held in reserve. |

Stage B below needs none of these answered. Stages A4 onward need G2; stage C needs G1 and G4.

**Chief's answers, 3 December 2026:**
- **G1:** reads as the car, ours.
- **G2:** yes, kept with the pictures.
- **Next:** build the comparison. Done the same day; see stage B.
- G3 and G4 were not asked. Until Chief says otherwise the car stays a private sketch, and the bench is our own kit with Blender for stills.

## Evidence already in hand

Measured today; scripts in `probes/`.

| | Result |
|---|---|
| Masking the car from a frame (macOS Vision) | 200 frames in 53 s |
| A shape carved from 200 outlines through our orbit | 5,088 long, 1,416 high; published 5,087 and 1,419 |
| Object Capture's cameras against our orbit | 19 mm RMS on a 10.8 m circle; 200 of 200 frames placed |
| Object Capture's mesh, reduced detail | Doors within 20–30 mm of phase 1's points; hood 145–234 mm low |
| Object Capture's mesh, medium detail | Worse: a hole in the roof (555 mm), the hood 229–276 mm low. More detail does not help |
| **Edges placed in space from neighbouring frames** (one frame) | 1,275 points in 4.4 s; within 2 mm of phase 1's three hand-measured points on that side |

## Stage A · See

New in the kit, beside `measure.js`. Each tool writes numbers; pictures and anything derived from them stay with the sketch.

| | What | State | It passes when |
|---|---|---|---|
| **A1** | **Mask:** the car's outline in any picture. A small Swift tool over macOS's Vision. | **In the kit** (`kit/tools/mask.swift`) | Every frame yields one subject. Met for all 206 |
| **A1b** | **Sharpen the masks:** move each mask's edge onto the picture's own edge nearby, so two neighbouring frames agree. Added after stage B measured the floor. | **Tried, and set aside** (`kit/see.js › sharpen`): it made agreement worse. The floor was the cameras; see below | The envelope scores within 4 mm of its own outlines in the 360°. Not met: 7.0, after the cameras |
| **A2** | **Carve:** the envelope from the outlines; a check on the cameras and a bound for A4. | **In the model folder** (`carve.mjs`) | Length and height within 20 mm of the published figures (a mask's edge is sure to about 15). Met: 1 and 15 |
| **A3** | **A new source label, RECON**, in `figures()`: a value reconstructed from pictures, with its accuracy stated. Beside SHEET, SPECS, DERIVED, SCALED and EST. | **In the kit** (`kit/core.js`; check: `node kit/figures.test.mjs`, 9 of 9) | `figures()` refuses a RECON value with no accuracy. Met |
| **A4** | **Edges in space.** In each frame, the edges inside the car's outline. Each edge point is followed into the neighbouring frames, within the depth the envelope allows, and placed where they agree. A point is kept only if the agreement is strong and there is one clear answer. | **Run on all 200 frames** (`kit/see.js › placeEdges`, `models/…/edges.mjs`): 168,438 points. Not yet joined into curves | See below. Two of three met; the level lines are missing, as expected |
| **A5** | **The gallery's six cameras, solved again** from A4's points, matched automatically, in place of hand readings. Then the gallery's pictures (four times the 360°'s resolution) sharpen the edges. | **Cameras solved** (`kit/see.js › fitCameras`, `models/…/cameras.mjs`), with the hand readings kept as anchors (see below). The sharpening is not done | Side camera from two starts: **met** (0 px). Readings within 1.5 px: **not met as written** (4.9 px median; 1.18 of their own uncertainty), a threshold below the readings' own ±2 px |
| **A6** | **Edges joined into named curves:** the hood's two lines, the shoulder, the belt, each glass outline, the shut lines, each lamp, the intake, the wheel arches. | **The hood's lines done** (`kit/see.js › traceLine, crossTraces`, `models/…/front.mjs`): its two side lines and its leading edge, crossed between the front and top pictures. The rest to do | Each curve is drawn over three photographs and looked at. Met for the hood's lines (the third, 02, made none of them: 0.3–3.1 mm) |

**Why A4 works.** A crease, a shut line or a lamp's edge is fixed to the car, so neighbouring cameras agree on where it is. A reflection slides across the paint as the camera moves, and an outline's edge slides round the body; neither agrees across six frames. The method rejects by itself exactly what defeated Object Capture. The probe placed all three door shut lines, the wheels, the lamps and the handles, within 2 mm of phase 1.

**Its limit, and what covers it.** The cameras move level, so a line that runs level (the belt, the shoulder, the sill, the roof's rail) cannot be placed this way: it gives its height, not how far out it lies. For those:
- the gallery's top picture gives the plan position of whatever it shows from above (A5 pins that camera first);
- the outline gives it wherever the line is the car's widest;
- what remains is traced by hand, as phase 1 did for the belt.

The hood's two lines are a special case: the 360° sees the hood at a grazing angle, so their plan position should also come from the top picture.

**A4 passes when:**
- Phase 1's hand-measured points (both door handles, the side glass's tip, the 95 points of its lower edge) lie within their own uncertainty of the edge points. They were measured another way, so this is an independent check.
- The car's left and right sides mirror each other within 5 mm RMS.
- The hood's two lines, the shoulder and the lamp outlines are present.

**If A4 misses a line** (a soft crease makes a weak edge): that line is traced by hand in three frames and crossed in space, as phase 1 did for the belt. About fifteen lines at worst, in place of hundreds of points.

### Done, 3 December 2026, afternoon

**A1b, worked backward: the floor was the cameras.** Before sharpening anything I measured where the envelope disagreed with the masks. In frames 0–100 it lay a median 1 px from them; in frames 110–190, 3–4.5 px off all the way round, every mask 1.3–2.3% wider than the envelope. A mask's flaw is local; an error all round in half the orbit is the cameras. Phase 1's solve had the 360°'s camera look at a point 85 mm forward of its circle's middle; its 35 hand readings in eight frames could not tell that from looking at the middle, and Object Capture's solve of all 200 frames has it look at the middle. With the aim held to the circle's axis (`solve.mjs --aim=centre`, now the default):

| The envelope against its own outlines, the 360° | Mean | By quarter of the orbit |
|---|---|---|
| Phase 1's cameras | 10.5 | 6.8 / 7.1 / 15.0 / 13.2 |
| Object Capture's cameras | 8.1 | 7.3 / 8.2 / 9.7 / 7.2 |
| **Phase 1's readings, aim on the axis** | **7.0** | 7.3 / 7.3 / 7.1 / 6.4 |
| The same, with sharpened masks | 8.6 | |
| The same, carved in 6 mm cells | 6.9 | |

The readings still agree to their own uncertainty (0.99; 0.92 before). Sharpening onto the picture's steepest edge made things worse: near the outline that edge is the car's own shading, which moves with the view. What is left of the 7 mm is the score's own grain (whole pixels of 3.9 mm; the envelope lies a median 1 px from each mask) and Vision's mistakes (a mirror missed in the rear views, shadow under the car). **The 4 mm target was set on the wrong diagnosis.** Until a score finer than a pixel exists, a body passes the outline test when it comes within 2 mm of the envelope's own 7.0.

**A3** is in the kit.

**A4 on all 200 frames:** 168,438 points in about 2½ minutes (four runs at once).
- Phase 1's points: four of six within their own uncertainty (0.4–2.5 mm against ± 4–5); the left front handle and the right glass tip at 6.7 against ± 5.3 and 5.4. **Partly met.**
- The car against its mirror image: 4.4 mm RMS, mirrored about the car's own centre plane, which lies 1.6 mm off the frame's (one side against itself, frame to frame, 2.6). **Met.**
- The wheels, a check of my own: each rim's outer lip a circle of 282 mm, giving a wheelbase of 3,058 and 3,057 against 3,054 published.
- Present: every shut line, the pillars, the lamps' upright edges, the mirrors, the wheels to their spokes. **Missing: the level lines** (shoulder, belt, sill, roof rail, and the hood's lines as the 360° sees them). Of phase 1's 95 belt points, 6 have an edge point within 40 mm. **Not met, as the plan expected**: they wait for A5's top picture, the outline, or a hand trace.

The points and their pictures are with the sketch (`<sketch>/edges/`); the numbers in `models/…/edges.json`.

### Done, 3 December 2026, evening: A5

**Each gallery picture has its own lens.** Phase 1 solved one lens for all six (7,330). The front and rear, which see the car in depth, each find about 7,110 on their own; at that lens the rear three-quarter misses the car's outline by 65 mm, at its own 6,126 by 12. Lenses: 5,765, 8,135, 7,217, 6,126, 6,878, 10,365 (side, front ¾, front, rear ¾, rear, top).

**Edges cannot stand alone, as the plan hoped.** A4 places only upright edges, so they hold a camera side to side and hardly up and down, and points along one curve share their errors. The front camera fitted to edges alone put the mirrors 20 px above where they are. So the hand readings stay, as anchors at points solved from the 360° alone, each weighing as 100 edge points at its own uncertainty: from 30 to 300 the answer doesn't change (lenses within 2%, as many edge points matched); at 1,000 edges and readings fight.

| Check | Result |
|---|---|
| Edges | about 2,000 a picture on their edges at 1.2–1.6 px RMS (A4's own scatter at gallery scale) |
| Hand readings (points from the 360° alone) | 1.18 of their own uncertainty, 4.9 px median |
| The side camera from two starts | the same to 0 px; three others to 0.7 px or better; the front's and rear three-quarter's second starts, begun outside the basin, settle worse and are not kept |
| **The envelope's outline in the gallery**, never seen by the fit | 22.4 mm on average over the five elevations → **10.7**, within 4 mm of its floor; the top 48.9 → 30.8 (the envelope is fat from above) |
| The plan from the top picture against published figures | over the rear wheel 997 (the tyre's outer face is at 984; the hand camera's 956 was narrower than the tyre); at the mirrors 1,029 (published 1,031.5) |

Also learned: the rims' lips as circles made things worse in the front three-quarter (not checked why); a different ride height between the 360° and the gallery was tested and is false.

## Stage B · Compare

`kit/compare.js` and a command beside each model. **Built first**, so every later step has a number and a sheet.

### Built, 3 December 2026

- **`kit/compare.js`** (its own check: `node kit/compare.test.mjs`, 16 of 16): draws a model through a solved camera with no GPU, takes its outline, measures how far it lies from a photograph's, and makes the picture of the difference.
- **`kit/tools/mask.swift`:** the subject of a picture as a mask.
- **`models/polestar-5-2026-12-03/`:** `views.mjs` (each picture with its camera and mask), `carve.mjs` (the envelope), `compare.mjs` (the scores and sheets).
- The sheets hold the maker's photographs, so they are in `~/odysxi-arch-sketch/polestar-5/compare/`. The numbers are in the model's `compare.json`.

**The first scores** (the body's outline, in mm at the car; 206 pictures in 48 s):

| | The 360°, 200 frames | At the 95th in a hundred |
|---|---|---|
| The carved envelope (made from these outlines: the floor) | 10.5 | 27.8 |
| **Today's sketch** | **32.7** | **149.8** |

**What the sheets show of the sketch, from the side:** the roof, hood and deck follow the photograph. The tail's lower half bulges 130–180 mm behind the real one, the chin hangs forward and low, and the whole car sits about 21 mm too far back on its wheels.

**Three things the instrument found about itself:**

1. **The masks set the floor, at about 10 mm.** (Wrong: the afternoon found it was mostly the cameras; see stage A › Done.) The envelope does not score near zero against the outlines it was made from, because one frame's mask and the next disagree by a few pixels (about 15 mm). So the 6 mm threshold below cannot be measured yet. **New step A1b: sharpen each mask's edge** against the picture's own edge, before stage C is judged.
2. **The gallery's cameras are wrong by a measurable amount.** The envelope, right in the 360°, falls 6% short in the gallery's front and rear pictures and 9% short in its front three-quarter; its top view is 46 mm off. That is the cameras, not the car. So Chief's head-on pair overstates how narrow the sketch is, and gallery scores mean little until A5.
3. **The carve was too lenient.** Allowing three missed outlines made the envelope 85 mm too wide; with one, its width is 2,052 against 2,063 published.

**Not in yet:** the edge score (it needs stage A's curves and the model's creases). The lowest 180 mm (to about 360 mm in slanted views) is left out of the body's score, since a mask is least sure where a tyre stands in its own shadow; the whole-outline score is reported beside it.

### As planned

For a model and any set of pictures with solved cameras, it renders the model through each camera and reports, per view:

1. **Outline:** how far the model's outline lies from the picture's, in pixels and in millimetres at the car.
2. **Edges:** how far the model's creases and part edges, projected, lie from the picture's edges.
3. **A sheet:** photograph, render and difference side by side, for Chief to look at.

**The instrument passes when:**
- The carved envelope scores near zero on outlines in the 360° (it was made from them).
- Today's loft scores clearly worse, and its sheet shows the faults Chief pointed at.
- The same model scored twice gives the same numbers.

**A body passes when:**
- Its outline lies within 6 mm on average in every one of the 206 views.
- Its creases lie within 8 mm of the measured curves.
- `verify.mjs` still holds it to the published figures.
- **Chief approves the sheet at the gallery's six angles.** The numbers gate the work; Chief's eye decides it.

The thresholds are first guesses. The baseline is now known: the floor is 7.0 mm (10.5 through phase 1's first cameras) and the sketch 31.8. A body passes the outline test when it is within 2 mm of the envelope's own score.

## Stage C · Build

| | What | It passes when |
|---|---|---|
| **C1** | **`kit/subd.js`:** subdivision surfaces over a cage of four-sided faces that may meet three or five at a corner, each edge with a sharpness, mirrored about the centre plane. Every surface point is a fixed mix of cage points, so fitting stays a direct calculation, as with `surface.js`. **Built, 3 December** (`node kit/subd.test.mjs`, 19 of 19): faces of any number of sides, semi-sharp creases after DeRose et al., a border held as an edge and its corners held; the last level taken to the limit surface by exact stencils; a mirrored cage's weights folded back onto the half's points, z with its sign. A 300-point cage, mirrored: 34,000 surface points in 0.3 s, then 5 ms an evaluation | On a regular grid it equals `surface.js` to a millionth: **met** (5.7 × 10⁻¹³ mm, away from the border, where `surface.js`'s clamped knots are uniform); a cube with every edge sharp stays a cube: **met** (10⁻¹⁴ mm); an edge of half sharpness lies between: **met** (0, ½, 1, 2, ∞ in order). Also: the limit stencil where 3 or 5 faces meet is where subdivision goes; a cage is recovered from its own surface by linear least squares |
| **C2** | **The car as parts,** each with its own cage: hood, fenders, doors, rear quarters, roof, pillars, bumpers, deck, sills; windscreen, side, roof and rear glass; four lamp housings with their blades; the intake, splitter and diffuser; mirrors; cladding. The wheels are already real. Neighbouring parts share the measured curve between them. | Each part is named, and the sketch can show or hide it |
| **C3** | **The fit.** Cage edges marked as creases are held to A6's curves. Outlines in all 206 views pull the rest, now through well-pinned cameras. Object Capture's mesh guides only where it agreed with phase 1 (the doors). Fairness keeps each patch calm; symmetry is exact. | Stage B's thresholds |
| **C4** | **The detail parts** from the close-up pictures: the lamps, the intake and its vents, the mirrors. | Each is compared in the pictures that show it |

**The risk in C2.** Laying out the cage, deciding which faces go where, is design reading, and an agent doing it blind is how the first sketch went wrong. Stage B changes that: each layout is scored and shown in minutes. If it still falls short, the fallbacks in order are: lay the cage out in Blender, where it can be seen while it is made; then Rhino's 90-day trial with McNeel's free MCP.

## Stage D · Light and material

What was phase 3, unchanged in aim: paint with flake under a clear coat, glass with a cabin behind it, lamps that are lit lenses.

New: **Blender, run without a window, path-traces stills through the gallery's own six cameras**, so our picture and theirs share a camera exactly. The live sketch stays in three.js.

## Stage E · Into the Lab

Only after Chief approves the sketch. Each is its own sketch, its own change and its own checks, as the Lab's rules ask.

| | What | Where it comes from |
|---|---|---|
| **E1** | **A seventh kind of made part, `skin`,** in `arch/make.mjs`, beside turned, ball, bent, slab, soft and sheet: a cage with creases. Its plan and elevation are drawn from its mesh; the axonometric orders it by exact triangle hits, as the ribbon already is. First uses: the jeepney's hood and fenders; a cushion that is more than a rounded box. | Stage C1 |
| **E2** | **A building written as `.3dm` and as glTF,** every wall, opening and object carrying its id and name. An MCP tool to ask for it. The library is open (MIT) and read Formas's file here. | Formas's Cartesian |
| **E3** | **Trace becomes Survey.** Trace lays one picture under a plan by two points. Survey would hold several photographs of one object or building with their cameras solved, and run stage B's comparison on them. | Stages A and B |
| **E4** | **Fences and a review card.** Chief marks the part of a building an agent may work in, or may not touch; after an agent's turn, a card to keep or reject it. | Raven |

E2 and E4 do not depend on the car and could go first if Chief wants them.

## Order

1. ~~**B**, and score today's loft.~~ Done.
2. ~~**A1b**, sharper masks, and **A3**.~~ Done: A3 in the kit; A1b set aside once the cameras were found to be the floor.
3. ~~**A4** on all 200 frames~~ (done), ~~**A5**'s cameras~~ (done), then **A5b**, the gallery's resolution brought to A4's points, and **A6**.
4. **C1**. Medium, and useful to the Lab whatever happens to the car.
5. **C2–C3**, a panel at a time, the hood first since it is where Chief's comparison is worst. **This is now the largest risk in the plan** (see the risk under stage C).
6. **C4**, then **D**.
7. **E**, on Chief's word.

**3 December, night: Chief chose the front end, start to finish** (its lines, then C1, then the hood and face as patches, scored in the front pictures; done when the front view's score falls from 20.1 toward the envelope's 13.1 and Chief approves the head-on sheet). Its first step is done: the hood's lines (A6, above). C1 is built (stage C, below). **Next: C2–C3 for the front end: the hood and face as cages, fitted.**

**The one next move** was to build the comparison; it is built, and A4 has run. A5's cameras are solved. **The next is A6, the named curves**, starting with the level lines A4 cannot place: the hood's two lines, the shoulder and the belt, crossed between the side and top pictures through these cameras, as phase 1 crossed the belt by hand. The gallery's sharper edges (A5b) can come with it, line by line.

## What this costs

- **Money:** nothing. Every tool in the recommended path is on this Mac or is ours to write. Rhino, Raven and a bought mesh are named only as options on Chief's word.
- **Today's research:** no paid service was used.

## What this will not give

- The maker's highlights. Their surfaces are tuned so that reflections flow unbroken across panels; ours will be fair, not that.
- An interior to their standard. A cabin seen through glass, yes.
- A guarantee that A4 finds every line.
- A car to publish (G3).

## Not checked

- Joining A4's points into curves (A6), and which soft creases it misses.
- Whether the 360°'s lens, or a frame's exact angle, still has an error the silhouettes would show; only the aim was tested.
- The gallery's principal points are taken at the picture's middle; freed, they wander 100–300 px for a few percent (degenerate with the camera's turn), so they were left there.
- The top camera's lens is weakly held: across 6,350–11,400 a point at shoulder height moves 8 px at most, so the plan does not depend on it, but heights read from the top picture would.
- How much of the car's level lines the top picture really shows.
- Whether masks are good enough at the wheels and the sill for stage B's 6 mm.
- Blender's cameras set from ours; its path tracer on this GPU.
- The thresholds in stage B.
