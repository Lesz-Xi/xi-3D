# Polestar 5 · phase 1, measured (2026-12-03)

Chief found the first sketch's car (`~/odysxi-arch-sketch/polestar-5/`) short of its gallery, and chose to make it precise in three phases: measure, then a fitted surface, then materials. The tools live in xi-3D's kit and come to the Lab later. This folder is **phase 1: measure**. It solves the gallery pictures' cameras, measures the car's points and lines in space, and says in millimetres how far the first sketch is from them.

```sh
node solve.mjs     # the six cameras and ten points, from readings.json → measured.json, solve-report.txt
node lines.mjs     # the profile and the plan, through the solved cameras → lines.json, lines.svg, the comparison
```

The pictures stay where Chief keeps them (`~/odysxi-arch-sketch/polestar-5/gallery/`). Only numbers come here: 36 readings in `readings.json`, and what is solved from them (METHOD.md › 0: take the numbers, never the drawing).

## How

- **`kit/measure.js`** (new, classic script, Node and browser): a pinhole camera, Levenberg–Marquardt, a bundle adjustment's pieces, triangulation, and each answer's uncertainty from the residuals. Self-test: from a bad start it recovers a camera to 0.2 px and a triangulated point exactly.
- **Readings.** Ten kinds of point on the car, read by eye on 3× zoom tiles with a 10 px grid. Each is a corner or a mark, never an outline that moves with the view (`readings.json` › `points`). Typically ±2 px; three wheel centres seen at a slant ±8 px, weighted less.
- **Fixed by the published figures:** the wheelbase (3,054) and the width across the mirrors (2,063). The tyres stand 6 mm lower under load (EST), and every picture's principal point is its middle (EST). One lens for all six pictures.

## Result (gallery and 360° together, 2026-12-03)

```sh
node solve.mjs     # cameras and points from readings.json (85 readings) → measured.json, solve-report.txt
node lines.mjs     # the profile and the plan through the solved cameras → lines.json, lines.svg (lines.png)
node curves.mjs    # the side glass's lower edge in space, from the side and top pictures → curves.json
```

**The cameras.** 85 readings (36 in the gallery's six pictures, 49 in eight frames of the 360°, 45° apart), solved together. They agree to **0.92 of their own uncertainty** (RMS): about 2 px in the gallery and 1.5 px in the 360°, so the solve fits as well as the pictures were read.
- **The gallery:** one lens, f = 7,276 px.
- **The 360°:** one camera on a circle 10.82 m round the car, 1.27 m up, always looking at a point 0.90 m up near the car's middle, its lens f = 2,750 px, frame 0 square to the car's left side. **That places all 200 frames.**

**Two kinds of reading are left out** (kept in `readings.json`, used with `--drop=`):
- The headlamp blade's highest point moves with the view.
- The tail lamp's outer top corner is not one point either, since the red wraps round the body's corner.
With them in, the readings disagree by four times their uncertainty; without them, by under one.

**The points** (mm, the car's frame: X along it with its front at −X, Y up, Z to its left; ± one standard deviation):

| Point | Measured | The first sketch | Off by |
|---|---|---|---|
| Wheel centre cap, out from the centre | 940 ± 8 front, 978 ± 7 rear | about 925 | 15–50 |
| Mirror tip | X −498 ± 23, Y 1,039 ± 5 | X −560, Y 1,062 | 62 forward, 23 high |
| Side glass's rear tip | X 1,813 ± 4, Y 1,122 ± 3, Z 703 ± 8 | X 1,759, Y 1,119, Z ≈ 860 | 157 too wide, 54 too far forward |
| Front door handle, front end | X −35 ± 4, Y 824 ± 3, Z 940 ± 5 | X −315 | 280 too far forward |
| Rear door handle, rear end | X 1,171 ± 4, Y 870 ± 3, Z 941 ± 6 | X 1,170 | in place |
| Front mark (gallery only) | X −2,345 ± 28, Y 700 ± 21 | the nose ≈ 690 there | about level |
| Rear mark | X 2,395 ± 11, Y 1,037 ± 5 | the deck ≈ 1,030 there | about level |

**The lines** (`lines.png`):
- **Profile:** the sketch is off by **16 mm RMS** (worst 31). The hood agrees within 6 mm. From the roof back, the sketch sits 14–31 mm too low.
- **Plan:** the sketch is off by **66 mm RMS** (worst 181).
  - The nose is a rounded prow: 557 mm out 60 mm behind its tip, where the sketch has 738.
  - The tail is 100–150 mm narrower than the sketch over its last 500 mm.
  - Along the doors the body is 26–52 mm slimmer.

**The side glass's lower edge, in space** (`curves.json`): 95 points from X −364 to 1,040, each crossed from the side and the top pictures, the two readings meeting within 0.71 px on average.
- It rises from 960 to 1,025 mm and draws in from 843 to 788 mm out, the greenhouse narrowing toward the back. The sketch holds it at 835–849.
- Past X ≈ 1,050 the glass leans in too far to show outside the paint from above, so that stretch is left out. It wants the 360°'s rear three-quarter frames, where the glass faces the camera.

## How good is it, and what isn't done

- **Points read in many pictures:** ±3–8 mm.
- **The mirror along the car:** ±23; and **the front mark**, seen in the gallery only: ±21–28.
- **The lines:**
  - A few millimetres where the outline is clear.
  - The roof reads about 12 mm high: the outline is its near shoulder, not its centre.
  - Past each bumper the soft shadow reads as car, so the profile's ends are cut at the published length.
  - In plan, a grey within 3 of the ground's still counts as car, so pale silver isn't lost: tested at 3, 5 and 10, and 3 kept.
- **Not yet measured as curves:** the side glass's upper edge and its rear stretch, the shut lines, the lamp blades. The 360°'s 200 solved frames make each of these a matter of reading or tracing it in two or more frames.
- **Sections** from the front and rear pictures are not measured.

## Phase 2 · the fitted cage (begun 2026-12-03; not yet better than the loft)

```sh
node body.mjs      # the cage fitted to the measurements, then to the six photographs' outlines → body.json (also copied to the sketch)
```

- **`kit/surface.js`** (new): a bicubic B-spline surface over a control cage, rows along the object and points round its half-section. On a regular grid this is what Catmull–Clark subdivision converges to. A crease is a repeated row: 3 rows a few mm apart at the windscreen's base let it fold there. Every point is a fixed linear combination of the control points, so fitting is linear least squares.
- **`body.mjs`:**
  - **The cage:** 33 rows × 22 points, mirrored, closed on the centre plane at the nose and the tail. It starts from the first sketch's loft.
  - **The fit, in two passes:**
    - first to phase 1's measurements: profile, plan, the belt, the handles, the published height at the roof's peak, the clearances;
    - then to the six gallery photographs' own outlines through their solved cameras, each outline linearised, damped and held to near matches.
  - **Where an outline point is kept:** only where the cage can move it. A row stays at its X, so an outline that is mostly about length is left to the rows. Points on the photographs' mirrors and wheels are left out.

**What the fit gives:**
- **To the measurements alone:**
  - profile 8.3 mm RMS, plan 12.5, belt 3.2 and 2.1;
  - the peak at 1,419.7 against 1,419 published, the length exact.
  - But to the eye it is worse than the loft: the nose and tail swell into pods, and the side glass shrinks to a sliver. Nothing measured holds the glass's upper edge, the cabin's width or the sections between the lines.
- **With the outlines:** each view agrees within 18–39 mm RMS. But the hood is pulled about 90 mm down and the windscreen's base about 90 mm up.
- **Why:** the gallery's cameras are each pinned by only 4–8 readings, and between solves the side camera's height moved from 0.99 m to 0.49 m. An outline is only as good as its camera. The 360°'s cameras are well pinned (49 readings, 0.91 of their uncertainty), but its frames' backgrounds are busy, so their outlines can't be traced as simply.

**So the sketch keeps the first sketch's loft** (with phase 1's measured mirror, handles, shut lines and side-glass end), and `?body=fitted` shows the cage for looking at.

**Superseded the same day.** Chief compared the sketch with the gallery head-on and asked to work backward. The research that followed (`research/precision-2026-12-03/REPORT.md`) found that fitting one skin to more readings cannot reach the goal, and its plan (`PLAN.md`, beside it) replaces the list below: edges measured in space by machine, a comparison through the solved cameras, and a body of parts and patches. The list is kept as the record of what was intended.

**Next, in order (retired):**
1. Pin the gallery's cameras: about 15 more readings in each picture, the side and the top first.
2. Fit to outlines again.
3. Then creases where the car has edges: the hood's leading edge, the tail's lip, the shoulder line.
4. Measure the side glass's upper edge and its rear stretch in the 360°.

## The comparison (2026-12-03)

Chief's choices after the research: a model that reads as the car, made by us; shapes reconstructed from the maker's pictures kept with the pictures; the comparison built first.

```sh
node carve.mjs       # the car's envelope from the 360°'s 200 outlines → <sketch>/shape/ (a check on the cameras)
node compare.mjs     # the sketch's car through all 206 solved cameras against each picture's outline → compare.json; sheets in <sketch>/compare/sketch/
node compare.mjs --subject envelope     # the same for the envelope: the floor the masks allow
```

- `views.mjs`: each picture with its solved camera and its mask. Masks are made on first use by `kit/tools/mask.swift` (macOS's Vision) into `<sketch>/masks/`.
- `compare.mjs` builds the sketch's car in Node from `car.mjs`, with no browser and no GPU, so the same model gives the same numbers.
- **Everything made from the maker's pictures stays in the sketch folder** (`~/odysxi-arch-sketch/polestar-5/`): masks, the envelope, the sheets. Only numbers are here.

**First scores** (the body's outline, mm at the car, the 360°'s 200 frames): the envelope 10.5 on average, the sketch 32.7 (150 at the 95th in a hundred). No frame within 6 mm. **Through the cameras solved again** (below): the envelope 7.0, the sketch 31.8.

**What it found:**
- From the side the sketch's roof, hood and deck follow the photograph; its tail bulges 130–180 mm behind the real one below the lamp, its chin hangs forward and low, and it sits about 21 mm too far back on its wheels (the envelope runs from X −2,484 to 2,604; the sketch from −2,462 to 2,625).
- ~~The masks are sure to about 15 mm, which sets the floor.~~ Wrong, as the afternoon found: the floor was mostly the 360°'s cameras (below).
- The gallery's cameras: the envelope falls 6% short in pictures 03 and 05 and 9% in 02, and is 46 mm off in 06. Those cameras need solving again (the plan's A5) before a gallery score means much.

**Not checked:** the edge score is not in. The sill line under the doors may be the mask's error (dark cladding against shadow) and not the sketch's. I looked at two of the fourteen sheets closely.

## The cameras, solved again (2026-12-03, afternoon)

The plan's A1b was to sharpen the masks, since the envelope disagreed with its own outlines by 10.5 mm. Working backward from where it disagreed showed otherwise:

- In frames 0–100 the envelope lay a median 1 px from the masks; in frames 110–190, 3–4.5 px off all the way round, every mask 1.3–2.3% wider than the envelope. An error all round in half the orbit is the cameras, not the masks.
- Phase 1's solve had the camera look at a point 85 mm forward of its circle's middle. Its 35 readings in eight frames could not tell (the front and rear views were read least). Apple's Object Capture, solving all 200 frames from their own features, has them look at the circle's middle.
- So `solve.mjs` now holds the camera to look at a point on its circle's axis, as a rig that turns about what it looks at does (`--aim=centre`, the default; `--aim=free` gives the first solve back exactly). The readings agree to 0.99 of their uncertainty (0.92 before: they could not tell the two apart). The circle's middle moved to (85, −3); the points moved by 1–30 mm (WC_F z 956, was 940; MT x −468, was −498).
- The envelope through these cameras: **7.0 mm**, even all round (7.3 / 7.3 / 7.1 / 6.4 by quarter; it was 6.8 / 7.1 / 15.0 / 13.2). Through Object Capture's own cameras it was 8.1.
- Sharpening the masks onto the picture's steepest edge (`kit/see.js › sharpen`, `--masks sharp`) made agreement worse, 8.6 against 7.1: near the outline the steepest edge is the car's own shading, which moves with the view. Vision's masks stay the default.
- What is left of the 7.0 mm: the score's own grain (an outline is whole pixels, 3.9 mm, and the envelope lies a median 1 px from each mask), and Vision's own mistakes (a mirror missed in the rear views, shadow under the car). Not the carve's cells (6 mm cells: 6.9), not the pitch (a scan of ±8 px: flat).
- `curves.mjs`, `lines.mjs` and `carve.mjs` were run again through the new cameras. `body.mjs` (phase 2, retired) was not: `body.json` was fitted through the first solve's cameras.

## Edges in space (2026-12-03, afternoon; the plan's A4)

```sh
node edges.mjs --frames 0-49 & node edges.mjs --frames 50-99 & …   # each frame's edges placed by its six neighbours
node edges.mjs --report     # gathers every placed frame → edges.json; pictures of the points in <sketch>/edges/
```

In each frame, the edges inside the car's outline are followed into its six neighbours (±3.6°, ±7.2°, ±10.8°) within the depth the envelope allows, and kept where at least four agree strongly on one depth (`kit/see.js › placeEdges`; its own check, a striped board seen by seven cameras with a reflection of the far scene, is in `node kit/see.test.mjs`). 200 frames in about 2½ minutes, four runs at once: **168,438 points**, 933 a frame at the median. They stay with the pictures, in `<sketch>/edges/`.

| The check (the plan's A4) | Result |
|---|---|
| Phase 1's points, measured by eye | Both rear handles and the right front handle and the left glass tip within their own uncertainty (0.4–2.5 mm against ± 4–5); the left front handle and the right glass tip at 6.7 mm against ± 5.3 and 5.4 |
| The car against its mirror image | **4.4 mm RMS** (2.2 median), mirrored about the car's own centre plane, which lies at z = −1.6 mm in the car's frame. One side against itself, frame to frame: 2.6 RMS. Before allowing for the plane: 5.9 |
| The wheels (not in the plan; independent) | Each rim's outer lip a circle of 282 mm (left and right within 1.4); the wheelbase they give 3,058 and 3,057, published 3,054 |
| The hood's two lines, the shoulder, the lamps | The lamps' upright edges, every shut line, the pillars, the mirrors and the wheels to their spokes are there. **The level lines are not**: the shoulder, the belt, the sill, the roof rail, and the hood's lines as the 360° sees them. Of phase 1's 95 belt points, 6 have an edge point within 40 mm |

The level lines are what the plan expected: cameras that move level cannot say how far out a level line lies. They come from the gallery's top picture once its camera is solved from these points (A5), from the outline where a line is the car's widest, or, at worst, traced by hand.

## The gallery's cameras, solved from the edges (2026-12-03, evening; the plan's A5)

```sh
node cameras.mjs --sheets     # the six cameras → cameras.json, with its checks; sheets of the matches in <sketch>/cameras/
node compare.mjs …            # compare.mjs, lines.mjs and curves.mjs now take the gallery's cameras from cameras.json
                              # (views.mjs › galleryCameras); --cameras hand (lines/curves: --cameras=hand) gives phase 1's
```

Each camera is solved from A4's edge points that it can see (the envelope decides which), matched by machine to the nearest edge in its picture that faces the same way, a quarter of the picture, then a half, then the whole (`kit/see.js › edgeMap, matchEdge, fitCameras`; their check, an object of known curves drawn through a known camera, is in `node kit/see.test.mjs`, 24 of 24). About 2,000 points a picture lie on their edges at 1.2–1.6 px RMS (0.7–1.0 px median), what A4's own scatter of 2.6 mm predicts at 1.3–1.9 mm a pixel.

**What it found:**
- **The six pictures were not made with one lens.** Phase 1 gave them one (7,330 px). The front and rear, which see the car in depth, each find about 7,110 on their own; at that lens the rear three-quarter misses the outline by 65 mm, at its own (6,126) by 12. The lenses: side 5,765, front three-quarter 8,135, front 7,217, rear three-quarter 6,126, rear 6,878, top 10,365.
- **Edges alone can't hold a camera up and down.** A4's edges are all upright (level cameras place nothing else), and points along one curve share their errors. So the hand readings are anchors, at points solved from the 360° alone (`solve.mjs --spin-only`), each weighing as 100 edge points at its own uncertainty (the reading's and its point's, projected). From 30 to 300 the edges match as many points and the lenses agree within 2%; at 1,000 the two fight. Without anchors the front camera put the mirrors 20 px above where they are.
- **Two starts, the better kept.** The second is moved along both of a camera's loose directions (a lens 10% shorter, dollied in; 150 mm sideways and turned back). Where it starts within the coarsest level's reach it lands where the first did: the side to 0 px over the car's whole volume, the front three-quarter 0.03, the rear 0.01, the top 0.7. The front's and rear three-quarter's second starts began 86 and 35 px off and settled worse (scores 6.8 against 3.6, 4.3 against 3.8), so the first is kept.
- **The rims' lips as circles were tried and are off** (`--rings on`): the front three-quarter's handles came out 16 px from their readings with them, 7 without. Not checked why; a front wheel steered a little would do it.
- **A ride height that differs between the 360° and the gallery** was a hypothesis, and is false: in the side picture the wheels and the handles agree with their readings to 0.5–3.8 px.

| The checks | Result |
|---|---|
| The hand readings (24, points from the 360° alone) | 1.18 of their own uncertainty (RMS); 4.9 px at the median |
| The side camera from two starts (the plan's test) | the same, to 0 px |
| A third of the anchors' weight | within 1.5 px in 02, 04, 06; 5, 8 and 11 px in 01, 05, 03 |
| Half the car held out (200 mm blocks) | the held-out half on its edges at 1.33–1.74 px, against 1.32–1.55 from all of it |
| **The envelope's outline in the gallery** (never seen by the fit) | 16.6 / 42.1 / 13.4 / 21.5 / 18.3 / 48.9 mm → **11.5 / 5.4 / 13.1 / 11.6 / 12.1 / 30.8**; the five elevations within 4 mm of the envelope's own floor (7.0) |
| The plan from the top picture, against published figures | over the rear wheel 997 mm (the tyre's outer face, from the rear track and tyre, is 984; the hand camera's 956 is narrower than the tyre); at the mirrors 1,029 (published 1,031.5; the hand camera's 1,007) |

The top camera now stands straight over the car's middle (0.34, 20.2, 0.10 m), the front and rear on its centre line, the side opposite its middle; phase 1's top camera stood off-centre and tilted 8°. The solver was not told that renders are framed so.

**Changed downstream:** the plan at shoulder height widens by 18–55 mm along the car; the profile moves by 8 mm at most along the roof, its ends by 69 mm (nose) and 24 (tail); the belt 12 mm further in at the median (z 812, was 824), its two traces crossing 0.59 px apart (0.71 before). The sketch against the gallery: 31.9 / 52.9 / 23.2 / 63.9 / 25.4 / 52.7 → 30.5 / 32.3 / 20.1 / 54.8 / 35.5 / 35.7 mm; the rear is worse because its camera no longer hides the sketch's tail.

**Not done:** the gallery's four-times resolution is not yet used to sharpen A4's points; the top picture's lens is weakly held (across 6,350–11,400 a point at shoulder height moves 8 px at most, so the plan doesn't depend on it).

## The front end's lines (2026-12-03, night; the plan's A6, the front first, at Chief's choice)

```sh
node front.mjs        # the hood's lines in space → front.json; pictures of them drawn back in <sketch>/front/
```

Each line is read by eye at a few points in two pictures (`seeds-front.json`, numbers only, checked on ×3 zoom tiles), moved onto the line itself by machine (`kit/see.js › traceLine`: the middle of a thin dark line, to a fraction of a pixel), and crossed in space through A5's cameras (`crossTraces`, which keeps only crossings that run in order along both traces and lie on a smooth curve). The front (03) and the top (06) look at the hood at right angles, so they cross its lines well.

| Line | Points | The two readings meet | In the front three-quarter (02), which made none of it | Crossed again by 03 × 02, no top camera |
|---|---|---|---|---|
| The hood's shut line, the car's right | 228 | 0.07 px (median) | 0.5 mm from the line there | 1.3 mm apart (median) |
| The same, the car's left | 214 | 0.06 px | 3.1 mm | 3.8 mm |
| The hood's leading edge, across the face | 207 | 0.10 px | 0.3 mm | cannot be crossed that way (it runs along that pair's baseline) |

**The two sides against each other:** mirrored, 6.6 mm apart (median), most of it one shift: the left line 5.8 mm nearer the centre, i.e. these lines' centre plane at z ≈ −2.9 mm (A4 found the car's at −1.6). The right line, which two independent crossings and a third picture all confirm, is the one to build on, mirrored; the left is kept as a record.

**Found on the way:** a crossing can pair the wrong points across a gap in one trace and still look smooth; its stretch then runs backward along the other trace, which is how `crossTraces` now finds it. Seeds read off a gridded crop were 10–15 px off in places; the zoom tiles caught it.

**Not yet:** the face's level lines (the light band, the intake's top, the splitter) run across the car, so no two of these cameras at one height can cross them; they wait for the face's own surface, from A4's points on the face. The lamps are detail parts (C4).
