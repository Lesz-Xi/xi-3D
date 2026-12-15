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

## The front end as parts (2026-12-04; the plan's C2–C3, the front first)

```sh
node nose.mjs                        # the hood, fenders, face and underside as one creased cage, fitted → nose.json
node compare.mjs --subject nose      # the loft with this front end, against all 206 outlines → compare.json › nose
```

**The cage.** One cage of four-sided faces for the car's left half, mirrored (`kit/subd.js`, three levels, 431 points): a tube from the face back to the seam, round the half-section (underside, the well, the side, the fender's top, the hood), and a grid that closes its front (the face). Two creases run through it, each one line: the hood's outline (its leading edge, round its corner into its shut line) and the lip (the chin, round the bumper's corner, along its lower edge and over the arch). Its parts are named (hood, fender, face, underside), and the sketch shows each as its own mesh. Behind the front wheel and under the windscreen it meets the loft at the loft's own section (`car.mjs › useNose` stops the loft there).

**The fit.** Linear least squares, again and again as the surface moves (17 passes, 3 s):

| Held to | How | Residual (median) |
|---|---|---|
| The hood's outline: front.json's leading edge and right shut line, mirrored | each crease point to the measured line, across it only | 0.5 mm |
| The outline in the 360°'s 200 frames, as the envelope holds it | along each surface point's normal, where the envelope can be the surface (the face, the sides); over the hood and by its shut line, which no level camera sees edge-on, only kept from standing outside it; not where the envelope is the tyre | 1.0 mm (sides and face); 4.3 (hood) |
| The seam | each of its points to its place on the loft's section, by length between anchors | 2.9 mm |
| The arch's lip | each column to its own place on the arch figure's circle (a nearest point let the columns slide round it and fold the cage), flared to the body's widest | 5.1 mm |
| The chin | the splitter's height from the front picture's outline: its lowest row, met at the chin's station, 172–175 mm across the face; the chin line at 182–225 | 3.0 mm |
| The published figures | nothing ahead of the car's front end, nothing wider than the body (W_BODY) | held |

**The mirrors moved too** (`figures.mjs`, in the sketch): their housings measured in the front and top pictures through A5's cameras, 942 to 1,117 high (175; the sketch's were 104) and 170 along the car, middle at X −485; the tip from the published width across the mirrors (the pictures put it at 1,015–1,029 a side).

**Scores** (the body's outline, mm, mean):

| | Front (03) | Front three-quarter (02) | The 360°, 200 frames |
|---|---|---|---|
| The first sketch's loft | 20.1 | 32.3 | 31.8 |
| The loft, the mirrors moved | 16.3 | 32.4 | |
| **The loft with the fitted front end** | **12.6** | **17.2** | **25.6** (the front half of the orbit 20.8 / 21.6) |
| The carved envelope (the floor) | 13.1 | 5.4 | 7.0 |

The head-on frame of the 360° (150) is at 11.3. **Read with care:** the mirrors' height came from the front picture's own outline, and the chin's height too (though the chin lies mostly in the ground zone the score leaves out); nothing was fitted to the front three-quarter picture, so its 32.4 → 17.2 is the cleanest evidence. What is left there is mostly the loft (the tail's bulge, the sill). The car still passes `tools/verify.mjs` (20 of 20, `?body=nose`): length 5,087.8, the body 1,995 wide, the mirrors 2,063.

**Found on the way:**
- The envelope reaches 18 mm ahead of the published front end (the front overhang is SCALED, 935 ± 20): held at the front end, the face's middle stands against that plane. The overhang may be nearer 950, with the tail as much shorter; not tested.
- Next to the front tyre the envelope bridges round it (a hull can't see into the gap behind a tyre), so a fender fitted there reached 1,032 mm a side; the tyre's zone is now wider and the body held to its width.
- The fender's flare over the front wheel makes the head-on outline's lower sides: held to the body's width, 3 mm of the front score went back (12.6, from 11.0 unbounded).

**Not yet:** the face is a smooth surface: no light band, intake or splitter in black, no lamp housings (the lamps are still the first sketch's blades laid on it); the hood's shut line behind the measured stretch (from −1,453 back to the seam) is held only by fairness; the cowl, where the hood's rear corners meet the loft, has a ripple; and the well is a sketch. All of it is the plan's C4 and the face's level lines.

## The mirrors (2026-12-04; Chief's order: lines first, then the mirrors)

```sh
node mirror.mjs          # a carve from every outline and from dark pixels: kept as the record of why it cannot part the mirror
node mirror-cage.mjs     # the left mirror as a cage (housing, neck, camera bar, light strip) → mirror.json
```

The line sheets (the Blender sketch, `<sketch>/blender/sheets.py`) showed the mirrors in place but boxes. The car's mirror is three parts and a line: a gloss-black housing (a shield from the front, a curved wedge from above, a D from the side), a short oval neck, a long camera bar from the window's base back under the housing, and a chrome light strip round the housing's front and outer side.

- **Carving could not find it** (`mirror.mjs`, `mirror-carve.json`). Above the shoulder the space beside the leaning glass falls on the body's own outline from every side, so every outline keeps it; dark pixels shrank the carve to mirror size but the side window is dark too, and the gloss throws a broad grey reflection: left and right agreed on 38–45%.
- **So the housing's outline was read by eye** in four gallery pictures (`seeds-mirror.json`, ×3–×4 tiles with a 10 px grid): front 03, top 06, side 01, front three-quarter 02 (there, behind the A-pillar, read wide). Through A5's cameras they agree with one another and the published figures:

| | One view | Another | Published |
|---|---|---|---|
| Outer tip, \|Z\| | top 1,027.9 | front 1,027.3 | 1,031.5 (half the width across the mirrors) |
| Top, Y | front 1,118.6 | side 1,110 | 1,117 (figures.mjs, from the front picture) |
| Front-most, X | top −600.8 | side −604.2 | |

- **The housing** is the space inside all four read outlines through their cameras, in front of the glass's plane (read in the top picture); its sections across its own depth (normal to the glass) are rings of 12; the cage is those 8 rings, the glass one flat face behind a creased rim, the nose one face, solved so that the limit surface passes through every ring's section (`subd.js`'s stencils, A·P = T: residual 5 × 10⁻¹³ mm). It stands X −598 to −432, Y 986 to 1,112, \|Z\| 845 to 1,030. **Against the read outlines:** top 2.3 mm mean (IoU 0.94), side 3.0 (0.92), front 4.8 (0.87); the three-quarter 9.0 (0.77), its outline read wide behind the pillar.
- **The neck:** an oval stem, X −554 to −527, \|Z\| 885 to 950 (side and front pictures).
- **The camera bar:** from X −736 at the window's base (\|Z\| 864, sunk 10 mm into the body) to −469 under the housing's outer side (\|Z\| 975), 32 mm high (side picture); its width, 42, is EST.
- **The light strip:** a 3.5 × 3 mm blade, 223 mm round the housing's front and outer side. Its ends' rays (front and side pictures) are met on the housing's surface; they fall in two pairs, which fix a line, so the strip lies in the most level plane through it.

The old mirrors (a rounded box on a block) stay in the first sketch's loft; the Blender sketch's working car takes these. **The old mirror ran from Y 942**: it took the neck and the bar into one tall housing.

**Not yet:** the bar's front end, read loosely where it meets the window's black corner; the bar's taper and its three lenses; the glass's recess behind the housing's lip; the right mirror is the left reflected, not read itself; in the rear picture both mirrors are hidden behind the old loft's rear shoulder, which stands outside the car's there.

## The face's lines (2026-12-04; Chief's order: lines, the mirrors, then the face's lines)

```sh
node face.mjs     # the face's level lines on the front end's surface, checked in the front three-quarter → face.json; pictures in <sketch>/face/
```

The face's lines run level across the car, so no two cameras at one height can cross them (front.mjs); they waited for the face's own surface, which the front end's cage now is. Four lines, read by eye at a few points in the front picture (`seeds-face.json`), moved onto the line by machine (`kit/see.js › traceLine`, or `traceEdge` for the intake's step), and each traced pixel's ray from the solved camera met on the cage's limit surface:

| Line | On the face | At the centre (X, Y) | In the front three-quarter (never used to place it): found along, off at the median | Left against right, mirrored (RMS) |
|---|---|---|---|---|
| The light band's top (a shut line) | 540 of 540 | −2,461, 588 | 100%, 0.95 px (1.0 mm) | 0.3 mm |
| The band's bottom (a shut line) | 601 of 601 | −2,462, 519 | 93%, 2.0 px (2.1 mm) | 1.3 |
| The intake's top, level and turning down to the lip | 765 of 765 | −2,460, 385 | 84%, 0.31 px (0.3 mm) | 2.1 |
| The splitter's top (a highlight) | 555 of 612 | −2,444, 198 | 72%, 0.64 px (0.7 mm) | 6.4 (1.8 median) |

A line's place across the picture comes from the picture; its depth from the face's surface. The front three-quarter sees the face from the side, so a depth that is wrong shows there as a line that misses: these miss by a millimetre or two, so **the face's surface is right in depth along them.** The splitter is the least sure: in the middle it runs 12 px under the intake's lower border (traced with a 6 px reach), and where it wraps round the bumper's corners the front camera sees the face within 15° of edge-on, so its depth there is not known: those 52 points are left out.

Into the model (`face.json`, for the Blender sketch): each line as a seam laid on the face (rings 1.6 mm round, 1 mm proud; its cage is the rings themselves), and the intake as a dark panel: a grid on the face between its measured top and the splitter's line, 0.8 mm proud, its border the two measured curves. On the car the intake is an opening set back; the panel is a sketch of it, not its depth. The splitter's line sits at Y 198 at the centre, where nose.mjs held the chin from the front picture's outline (172–225).

**Not yet:** the face's other lines (the bumper's horizontal crease under the band, the vents' gills, the small fins in the intake); the lamps, which are still the first sketch's blades and the face's plainest error now; the intake's depth and its lower border.

## The body behind the front end, as one piece (2026-12-04; Chief's order: lines, mirrors, the face's lines, the side as one piece)

```sh
node side.mjs                        # sill, sides, greenhouse, roof, deck and tail as one creased cage → side.json
node compare.mjs --subject side      # the front end, this body and the fitted mirrors against all 206 outlines
```

**The cage.** One cage of four-sided faces for the car's left half, mirrored (`kit/subd.js`, three levels): a tube of 30 columns from the front end's seam to the tail, round 23 rows (underside, sill, cladding, side to the belt, side glass to the rail, roof to the centre line), and a 9 × 7 grid closing the tail. Its first column *is* the front end's last (nose.json), held exactly, so the two meet edge to edge; where the front end's hood line ends on the seam the point is held as a corner, as `subd.js` holds it. Two creases: the lip (the sill's lower edge, over the rear arch and round the tail's lower edge) and the deck's trailing edge. In the sketch: `?body=side` (car.mjs › useSide; no loft is left in the working car: the wheels, lamps, handles and shut lines are laid on this body).

**The fit**, as nose.mjs fits (linear least squares, 15 passes, 25 s). Residuals at the end (mm):

| Held to | How | Median, RMS |
|---|---|---|
| The envelope (the 360°'s 200 outlines): glass, roof and tail | along each normal | 1.3, 3.5 |
| The top picture's outline (A5's camera, its mask) where the side faces straight out, above the cladding and under the belt: from above that is the body's widest, which no level camera sees at the doors' waist | along the normal | 1.5, 2.7 |
| The belt (curves.mjs, crossed between the side and top pictures) | across the line | 1.4, 4.9 |
| The sill's lower edge at the published sill height; the rear arch's lip on its circle | | 0.9, 6.1; 5.0, 8.2 |
| The rear bumper's lower edge (side picture) and the diffuser's lip (rear picture), read by eye (`seeds-tail.json`) | height | 1.7, 4.5; 2.2, 3.9 |
| The published length (the rear end, at the bumper's height on the centre plane) and height (the roof's peak) | | 0.3, 1.0 each |
| The underside at the clearance, rising behind the rear arch to the diffuser's lip | | 0.1, 5.8 |
| Loose, only kept from standing outside: the envelope at the belt's hollow (16 median) and where the side faces out (52: the envelope there is the haunch seen past the waist) | | |
| EST: the sill's lip 25 mm inside the shoulder over it (no picture sees how far it tucks under) | | 11.5, 16.7 |

**Found on the way:**
- **The front overhang was 22 mm short** (`figures.mjs` › OH_F, now 957, RECON). The envelope's two ends lay 21 and 22 mm forward of the frame's (−2,484 against −2,462; 2,604 against 2,625), its length 5,088 against 5,087 published, and A4's wheels sit within 2.5 mm of the frame's axles: so the length was right and the overhang wrong (935 was SCALED from one picture through phase 1's first perspective, ±20). With 935 the tail could reach the published length only 21–33 mm outside the envelope. The front end was refitted with its face held at the new front end (`nose.mjs` (d3)); it came 15 mm forward only between the light band and the intake, where the bumper's face stands proud of its lines, and **the face's lines, re-met on it, hold in the front three-quarter** (never used to place them): band bottom 2.0 → 1.9 px, intake top 0.31 → 0.22. face.json, the mirror (its bar's front end, on the body as fitted) and the sketch were rebuilt after it.
- **A false pass in the sketch's check.** With the side in, the loft's three meshes kept its whole point list with no faces, and `measure()` (a bounding box) read the loft's points: 20 of 20 while the body was 5,053.8 long. Empty meshes are no longer made (car.mjs › body).
- **The top picture's outline is wrong below the shoulder**: from above, the sill and cladding lie under it, so a ray from there meets the shoulder's outline first. Only rows above the cladding are held to it, and only where the normal is level.
- **A weight too strong folds a cage.** The front end's new target at weight 40 pulled its face across the centre plane (the envelope stops holding a point once it crosses); at 12 it holds to 0.5 mm. Both fits now refuse to write a folded cage.

**Scores** (the body's outline, mm, mean; all re-run on 4 December with the corrected frame):

| | The 360° | 01 side | 02 front ¾ | 03 front | 04 rear ¾ | 05 rear | 06 top |
|---|---|---|---|---|---|---|---|
| The first sketch's loft | 31.8 | 31.3 | 32.4 | 16.3 | 55.0 | 35.6 | 36.1 |
| The loft with the fitted front end | 25.6 | 26.1 | 17.2 | 13.1 | 48.0 | 35.6 | 27.5 |
| **The front end, this body, the fitted mirrors** | **9.7** (12 of 200 frames within 6) | **8.8** | **8.0** | 16.4 | **9.3** | **14.2** | **5.8** |
| The carved envelope (the floor) | 7.0 | 11.5 | 5.4 | 13.1 | 11.6 | 12.1 | 30.8 |

`tools/verify.mjs` 20 of 20 for `?body=side` (length 5,087.9, height 1,419.6), `?body=nose` and the first sketch. In Blender the body is `subd.js`'s surface to 0.0001 mm at the median; two points (a mirrored pair at the tail's upper corner, where the deck's crease ends among irregular faces) differ by 0.16 mm.

**Not yet:** the head-on view is worse (13.1 → 16.4): the greenhouse's front corners, the A-pillars and the roof's edges, fall short of the photograph's outline there; the side's sculpted line along the doors (no crease in the cage yet: the side is smooth between the sill and the belt); the details (lamps, handles, shut lines) are still the first sketch's, laid on this body; the rear arch's lip stands 5 mm off its circle; the tail's lower edge between the pictures' readings is held only by fairness.

### The black blade along the doors, and two findings (2026-12-04, later)

```sh
node doors.mjs     # the blade's top edge, traced in the side picture and met on side.json's surface → doors.json; pictures in <sketch>/doors/
node side.mjs      # now creases the cladding's top row over the blade's span and holds it to that line
```

**The blade's top edge** (the sculpted line along the lower doors): read by eye at 16 points in the side picture (`seeds-doors.json`), moved onto the edge by `kit/see.js › traceEdge` (dark below, light above), each traced pixel's ray met on the side's surface, as face.mjs does: 503 points from X −824 (Y 255) up to Y ~390 under the rear door and down to (814, 294). **In the rear three-quarter (04), never used to place it, 1.07 px off at the median (1.6 mm)**; the tracer finds the edge there along 44% of it (mid-length it reads as a soft highlight from that angle, not a step). In side.mjs the cladding's top row is a crease over the blade's span (free and smooth beyond it, so no crease over the arch), held across the line: 0.4 mm at the median. Placing the line on the fitted surface and fitting the surface to the line agree after one turn (a third placement moves it 0.71 mm at most). The outline scores don't move (the edge lies inside the outline); the line sheets show it on the photographs' edge in 01 and 04.

**The head-on view (13.1 → 16.4) is the front camera's, not the model's: a fix tried and rejected.** Over the front glasshouse the fitted surface lies on the envelope within a millimetre; the shoulder under the belt lies 4–55 mm inside it, held loosely on purpose (from the side the envelope only bridges the hollow above the shoulder). Holding the side to the front picture's own outline where that camera sees it edge-on brought the front to 9.6 but every view it never saw got worse (the 360° 9.7 → 10.8, side 8.8 → 12.8, front ¾ 8.0 → 12.9, rear ¾ 9.3 → 14.7, rear 14.2 → 16.6, top 5.8 → 8.0), the envelope's residual over the glass rising from 1.3 to 6.7 mm: the front picture disagrees with the other 205. The envelope itself scores 13.1 there against 7.0 in the 360°. The front camera (its lens the least held of the six after the top's) or its mask carries a few millimetres; not checked which.

**A defect found in the sheets, there since the side went in: a flap over the rear tyre.** Over the rear arch the lip (row 8) climbs the arch's circle, but rows 9–12 sag to Y ~230–540 in front of the tyre and climb back to the belt: the surface folds down over the tyre's face (the red arcs across the rear wheel in sheets 01 and 04). In front of the tyre the envelope is the tyre's, so the fit leaves it out there, and nothing else holds those rows; smoothness along the car keeps them at the cladding's height ahead of and behind the arch. The region also looked unstable: refits whose inputs differ by under a millimetre moved its points up to 69 mm (corrected the same day: that compared each surface point with its own index in the other fit, which counts points sliding along the surface; surface against surface, see below). **Two fixes tried and set aside:** rows kept above the arch's circle on the surface points (it fought the lip at the arch's legs and never converged: lip 55–80 mm RMS, pass to pass), and on the cage's columns over the arch (rows above the arch, but the columns, which are stations along X, crossed one another at the arch's legs and the roof moved 90 mm between runs). **The cause is the cage's layout**: a tube of X-stations cannot follow an arch whose legs are vertical. It needs a cage laid out with a wheel opening (or the rear quarter as its own part, PLAN › C2), which is design reading: the plan's fallback is to lay it out in Blender, where it can be seen while it is made.

### The rear arch, laid out with its opening (2026-12-04, later still)

**The flap is gone.** The cage's columns over the rear arch were stations along X, which cannot follow an arch whose legs are vertical. Laid out again (`side.mjs` › the rear arch's opening; seen over the side picture while it was made, `/doors/cage-laid-out-01.jpg` in the sketch folder):

- **15 columns spread evenly along the arch's outline** (its front leg, its circle, its rear leg: 1,608 mm), the lip on it; ahead of and behind the arch, stations along the car as before (36 columns in all, was 30).
- **Rows 9–12 wrap the arch as loops** offset from the outline into the body (25, 60, 105, 160 mm, EST), each cut where it comes down to **the height that row has ahead of the arch and behind it**, its points spread evenly along it: so a row meets the arch at its own height and the arch's first and last columns stand straight beside its legs. (Offsetting every row from the legs' feet fanned the rows into the feet instead: seen and redone before fitting.)
- Each arch column keeps a station of its own for its rows from 13 up (it leans between the two); the well's wall stays 30 mm inside the lip.
- In the fit, rows 9–12 are held to their loops (weight 3: at 0.6 smoothness cut each row's corner where it turns from level to climbing the arch, and the surface hung 136 mm into the opening's front); the top picture's outline now reaches the flare just above the lip over the arch; the lip is flared to the body's widest less a lip's roll (980), as nose.mjs flares the front arch's lip (that target had been lost in a change).

| | Before | After |
|---|---|---|
| Surface standing in front of the rear tyre (\|Z\| > 960) inside the opening, more than 45 mm in | 2,014 points, to 413 mm | **0** (side.mjs now reports this every run) |
| The arch's lip off its outline (RMS) | 8.2 mm | 5.7 |
| Refit after re-placing the blade's line: the surfaces apart (median, 99th, worst) | | 0.01, 2.4, 16 mm |
| 30 passes against 40, the surfaces apart | | 0.01, 2.7, 10 mm |
| The 360° / side / front ¾ / front / rear ¾ / rear / top (mm) | 9.8 / 8.8 / 8.1 / 16.3 / 9.3 / 14.2 / 5.8 | 9.7 / 8.7 / 8.0 / 16.5 / 9.4 / **15.8** / 5.8 |

The rear view is 1.6 mm worse: the flap had filled the outline beside the rear wheels. In the line sheets the arch's lip now draws as one line on the photographs' arch edge, up the front leg, over and down the rear leg, and the wheel draws whole behind it. `tools/verify.mjs` 20 of 20 (5,087.9 long, 1,419.4 high). Fits now default to 30 passes. Stability is measured surface to surface from here on: the points of a roof held to a target picked by position slide along it from pass to pass (up to 190 mm) while its shape stays within 3 mm.

**The haunch's width:** the flare stands at 979 over the rear wheel, where the top picture's outline is 980 at that height (at 600 it is 989, at 400 998: the camera looks down from 20 m, so the outline's width depends on the height assumed). The rear tyre's outer face, from the published track and tyre, is 983.5: from above the flare covers it, as the picture shows; in true width the sidewall stands 4.5 mm beyond the lip. W_BODY (1,984, SCALED in phase 1, "the body at its widest, over the rear wheels") is 2 × 992 and disagrees by 12 a side; not changed, noted.

**Not yet:** the wheelhouse liner sags a little inside the arch's radius behind the tyre's sidewall (the band from the lip in to the well's wall is one face, rounded toward the wall's foot); the first sketch's details laid on the body (its rear shut lines) now break up where they meet the new surface.

### The lamps (2026-12-04, last)

```
node lamps.mjs        # the lamps traced in the front and rear pictures, met on the fitted body → lamps.json
```

The first sketch's guessed blades are gone. Each lamp's lines are traced by machine from a few seeds read by eye on gridded tiles (`seeds-lamps.json`), the car's **left** lamps only. Lit blades are traced as bright ridges (in grey at the front; in redness, red less the larger of green and blue, at the tail); the pockets' edges are traced as steps. Each traced pixel's ray from its solved camera is met on the fitted body (the front end and the body behind it). The **right** lamps are found by machine: the left lines, mirrored across the centre plane, are drawn into the same picture and moved onto the right lamp's lines there. That makes left against right a check the reading never sees.

- **Front, each side:** two blades, each in a dark pocket. The upper is a lit bar along the pocket's lower edge, turning up the fender. The lower is a lit bar under the band, turning down. Its pocket runs on down past the vent's gills.
- **Tail:** the light bar across the top, the corner's red blade down each side, the dark pocket inside it, and a reflector on each side of the bumper.

**Set in, and crossed.** Placed from one picture onto the body, the lines on the fender's turned face and at the tail's corners came out wrong in pictures that never placed them. In the rear three-quarter, the corner pocket's inner side drew 45 px inboard of its edge, and the headlamps' uprights were 7–10 mm off in the 360°'s frames. The reason is that the lamps sit in recesses the fitted body hasn't got: no outline can see a recess. Those lines (the headlamps' two uprights; the tail's blade and the pocket's inner side) were read again in the three-quarter picture (02 for the front, 04 for the rear) and crossed between the two pictures (`see.js › crossTraces`: 0.1–0.2 px from where the crossings project).

| | Against the fitted body |
|---|---|
| The headlamps' upper upright | 19 mm in (22 at most) |
| The headlamps' lower upright | 13 mm in (15 at most) |
| The tail's pocket, its inner side | **51 mm in** (88 at most) |
| The tail's corner blade | 15 mm proud of it |

Where only one picture sees a line well enough to read, the other side is the read side mirrored, and lamps.json says so.

**Checks the placing never sees: the 360°'s frames** (seven frames facing each lamp; each line drawn where the body doesn't hide it and moved onto the line there, within 6 px; a frame's pixel is about 3 mm at the car). Median, left / right:

| | mm |
|---|---|
| Upper pocket: top, inner side, top end, bottom, outer side | 1.4 / 1.6, 2.5 / 1.5, 0.9 / 1.2, 0.5 / 0.4, 2.3 / 3.3 |
| Upper blade: bar, upright (crossed) | 2.6 / 2.2, 1.8 / 1.0 (was 10.4 / 9.1 on the body) |
| Lower pocket: top, outer side, bottom, the vent's inner side | 2.4 / 1.7, 2.3 / 6.9, 1.3 / 1.1, 3.6 / 5.2 |
| Lower blade: bar, upright (crossed) | 0.8 / 0.6, 3.6 / 1.0 (was 8.5 / 6.6) |
| Tail: bar, blade (crossed), pocket's inner side (crossed), pocket's top | 2.0 / 1.6, 1.4 / 5.3, 3.4 / 3.9, 4.7 / 2.2 |
| Reflectors: top, bottom | 3.1 / 5.0, 1.3 / 0.8 |

Left against right, mirrored (the lines met on the body): 0.1–1.4 mm at the median for the level lines (bars, pockets' tops and bottoms, reflectors). The lines on surfaces the camera sees steeply disagree more: 6–12 mm for the pockets' sides and 9–19 mm for the uprights and the blade, which is why those were crossed.

**Into the model.** lamps.json keeps each line where it is (crossed or met). For the sketch and Blender it also has:
- **Lit tubes** along the lit lines, subdivided as `kit/subd.js` does: white at the front, red at the tail.
- **Dark panels** for the pockets and **red panels** for the reflectors, on the body between each pocket's two chains of measured lines.

The sketch's body has no recess, so a line set in is drawn on the body over where it lies, and a line standing proud (the blade) where it is. Seen from the side, that pocket panel lies inboard of the real edge (the rear three-quarter sheet shows it). In Blender: *Lamps · measured (on the body)*, the tubes within 0.001 mm of `subd.js`'s surface. In the sketch: `?body=side` (car.mjs › useLamps). `tools/verify.mjs` 20 of 20.

**Not yet:**
- The lenses and their housings in depth: the recesses as surfaces, which the crossed lines now bound.
- The rear corner's thick lit side, whose gills show in the rear three-quarter.
- The tailgate's shut line, which runs down from the bar beside the pocket and is seen in the rear picture.
- The vent's gills.

### The lamps set in (2026-12-04, after)

**Every lamp line's depth** is now searched along its own rays (`lamps.mjs` › every line's depth). For each traced pixel, the search tries depths from 25 mm in front of the fitted body to 110 mm behind it. Each depth is projected into the seven 360° frames that face the point and scored by the edge's gradient, or a lit line's brightness, there. The depth where the frames agree best is kept, then a median of nine along the line.
- The search frames lie between the check frames, two steps (3.6°) off them.
- A frame whose epipolar line runs within 25° of the line itself is left out. Level lines (the bars, the pockets' tops and bottoms, the reflectors) can't be placed this way and keep the body's depth.
- A peak at the search's end, or a line placed at under 30% of its points, keeps the body's depth too.
- Where one side is the other mirrored, its depths are the read side's, point by point. Along its own head-on rays, which graze the fender's turned face, a few mm across the line would be tens along the ray.

**Checks.** Where the tail pocket's inner side was also crossed between two gallery pictures, the search and the crossing are **2 mm apart** at the median. In the three-quarter picture, which placed nothing here, the lines the search moved got better:

| Line | Before (on the body) | After |
|---|---|---|
| Upper pocket, inner side (left / right) | 1.2 / 2.0 mm | 0.1 / 0.6 |
| Vent, inner side | 4.4 / 0.9 | 0.1 / 0.9 |
| Tail pocket, blade side | 0.6 | 1.5 |

The tail pocket's blade side got worse, 0.6 → 1.5 mm, though it is now found along 78% of its length (was 44%). In the 360°'s check frames: upper pocket inner side 2.5 / 1.5 → 0.1 / 0.1 mm; vent 3.6 / 5.2 → 0.3 / 0.3; tail pocket blade side 11.9 / 7.1 → 2.0 / 2.6.

**What the depths say:**
- The front pockets are nearly flush: their edges lie 0–8 mm in, and the bumper by the vent stands 10–15 mm *proud* of the fitted front end.
- The headlamps' lights lie 13–19 mm in, behind the lens.
- The tail's pocket is deep: its inner side lies 36–88 mm in, and 48 at the median.

**The recesses** (`lamps.json` › recessed, for Blender). Each pocket is three surfaces:
- **The opening:** a closed prism of the picture camera's rays through the pocket's outline, from 60 mm in front of the body to 12 mm behind it, which Blender cuts from the body with a Boolean after its subdivision.
- **The walls,** in paint, from the opening's edge on the body down to the measured edge, along those same rays.
- **The housing,** dark, at the depth its two measured edges give each point (linear between them, smoothed along each edge over about 12 mm), and pushed back behind any lit line inside the pocket (by the light's radius and 2 mm), since the lights lie in front of the housing.

So from the picture's own camera the recess is exactly the pocket; from any other, its walls show how far in the edges lie. The lit tubes are placed where they were measured, the uprights inside their pockets. Flush pockets (the reflectors) stay panels on the body.

In Blender: *Lamps · measured (set in)* and a hidden *Lamps · openings* collection. `check.py` turns the Booleans off while it compares the body with `subd.js` (still 0.001 mm; the lamps' tubes 0.001). `sheets.py` doesn't draw the body's new border round an opening (a cut, not a line of the car) or the walls' own borders. The web sketch, whose body can't be cut, keeps the panels on the body. `tools/verify.mjs` 20 of 20.

**What it showed: the tail is too full at the lamp.**
- From the rear three-quarter, the tail pocket's inner edge is hidden behind the fitted tail. The edge lies up to 88 mm forward of the fitted surface, and nothing about the body there was measured: the rear camera looks straight at that face, and the side and top pictures see past it to the bumper and the corner.
- I gave `side.mjs` that edge as a line the tail must pass through, with the envelope loosened near it. Only 16 surface points came near it, and they still missed it by 16 mm at the median (47 at the 95th), while the tail's end moved 3 mm back, past the published length's tolerance. **Put back:** `side.mjs` and `side.json` are as they were.
- The tail's cage is too coarse there. As with the rear arch, it needs laying out round the lamp first.

**Not yet:**
- The tail's cage laid out round its lamps, with the pocket's edge then held.
- The Boolean's cut edge at the deep tail pocket shows small teeth in close renders from the three-quarter.
- The headlamps' clear lenses (the housing is what is drawn).
- The vents' gills.

### The tail laid out round its lamps (2026-12-04, last of the day)

The tail's paint folds forward into the lamp along the pocket's inner side, up to 88 mm in front of where the tail had been fitted. No outline sees the rear face's depth there. Holding the old tail to that edge failed (16 points near it, 16 mm off), so the tail grid was laid out round the lamp first, as the rear arch was (`side.mjs` › the tail lamp's pocket; drawn over the rear picture before fitting, `/tail/cage-laid-out-05.jpg` in the sketch folder).

**The layout.** The tail is a fixed 9 × 7 grid: its border is the tube's last column, so it can be moved but not added to.
- Its **corner column (8)** already runs along the red blade, within about 5 mm.
- **Column 7** is laid along the pocket's inner side (`lamps.json` › left.pocket_diag, crossed between the rear and the rear three-quarter pictures).
- **Columns 1–6** are spread evenly across from the centre plane to it.
- Column 7 is **creased** from row 4 (the edge's foot) to the deck's edge, with a **corner at row 5**, where the edge turns at its innermost point. At the foot the crease ends in a dart (a crease into a smooth point).
- Its **rows 4 and 5** keep to the edge's foot and that innermost point (weight 3, as the arch's loops).

**In the fit:**
- Each point of the crease is held to the edge's X and Z **at its own height**. The edge falls steadily along its length, so each height has one point of it. Held by nearest point, the crease slid down the edge and dragged the deck's corner from Y 945 to 769.
- There is no smoothing across the crease.
- By the lamp, the envelope only keeps the surface from standing outside.
- A hold of 12 in place of 4 only moved the bar's housing (pocket top 14.5 → 28.3 mm) and was put back.
- A crease point counts as one when half its weight or more is on the crease's own points: toward the dart its points lean more on the cage round them, and are held all the same.
- Two other ways to end the crease were tried and set aside. A corner at the foot pinched the surface there (the edge 16 mm off at the 95th). Carrying the crease one row below the foot drew a line down toward the bumper that the car hasn't got (the edge 3.4 / 8.4 mm off).

| | Before | After |
|---|---|---|
| The pocket's inner side from the surface (median / 95th / most) | 39 / 69 / 73 mm | **2.5 / 6.3 / 7.7** |
| The blade, the pocket's outer side, its top | 4.0, 8.0, 0.0 | 4.2, 8.0, 0.0 |
| The 360° / side / rear ¾ / rear / top (mm) | 9.7 / 8.7 / 9.4 / 15.8 / 5.8 | 9.8 / 8.6 / 9.4 / 15.6 / 5.9 |
| Length, height | 5,087.9, 1,419.4 | 5,087.9, 1,419.4 |

**Stability:**
- `side.mjs` reads `lamps.json`, which is met on `side.json`, so the loop was run round once more: the surface moved 0.01 mm at the median (2.8 at the 99th).
- Re-placing the doors' blade line and refitting moved it 0.01 (1.7).
- Nothing stands in front of the rear tyre.

**Checks:**
- In Blender, the body is `subd.js`'s surface to 0.0001 mm at the median (0.20 at most, the tail's known pair), and the lamps' tubes to 0.001.
- `tools/verify.mjs` 20 of 20.
- In the rear three-quarter sheet, the pocket's inner side now draws on the photograph's edge, where it drew well inboard before (`/tail/tail-lamp-04.jpg`: the photograph, the sheet before and after, the render).
- With the tail meeting it, the recess there is 1.4 mm deep at the median, so its walls are now drawn on no sheet: the housing's border is the measured edge.

**Not yet:**
- Below the lamp's foot the surface still folds a little where it comes in to meet the edge: the render shows it as shading, and the sheet as one short stroke.
- The lamp's dark face between column 7 and the corner is still paint in the cage. Its housing covers it.

### The front picture, examined (2026-12-04, last)

The head-on picture (03) scores 16.5 mm while the other gallery views score 6–16 and the 360° averages 9.7. It was left as "the front camera's or its mask's; not checked which". Now checked (`lens-probe.mjs`; the rest by hand, numbers below):

**The mask is right.** Along six rows from the greenhouse to the wheels, its edge lies within 1–4 px of the photograph's car edge, and it rightly leaves out the shadow on the right. The sharpened masks score 15.4.

**The camera is half-held.** Its lens and its distance trade against each other: seen head-on, a longer lens from farther back makes nearly the same picture of the nose. Its solve shows it: a second start lands 81 px away, where every other camera comes back within 17. Held at each lens from 0.98 to 1.04 of the solved one and solved again, the camera slides back along its line of sight (−150 to +300 mm). The edges score the same (3.48–3.74) and the hand readings stay within 1σ (0.65–0.98). Along that valley the outline goes from 16.5 to 14.8 mm. Further along it keeps improving, to 12.6 at 1.12, but there the photograph's own edges and readings reject it (edges 4.6, readings 2.4σ). Scaling the lens alone, with the camera left where it was, gives 9.8 at 1.016, and the photograph's own edges reject that outright (7.6, readings 2.5σ). **So the front camera carries about 2 mm of the 16.5, no more.**

**The rest is the model's, seen only head-on.** Measured against the mask across and up:

| | The front picture (03) | The 360°'s head-on frame (150) |
|---|---|---|
| The greenhouse's sides (the A-pillars) | 5% wider than the model | fits (0.97–1.01) |
| The body at fender and wheel height | 1.4–3% wider | 1–3% wider |
| The roof's top line seen head-on | about 15 px higher | about 4 px (13 mm) higher |

- The second and third rows are the model's. The top line seen head-on is the windscreen's header and the roof's front, not the roof's peak (which is held at the published height). The fenders at wheel height are seen widest only from the front.
- The first row is the front picture's alone. It is the part a longer lens would cure, and it is why fitting the body to that picture's outline made every other view worse (the 360° 9.7 → 10.8 and the rest). The front picture can't be held to more than its edges allow without letting the camera off.

**Not changed.** The cameras, the envelope and the fits are as they were. Re-solving the front camera with its outline as a term would change the envelope it carves and every fit after it, for about 2 mm on one picture.

**Then, the model's head-on errors (Chief's choice: fix the model).**
- **The roof is right.** At its peak the model meets the 360°'s frames within a pixel all round (0–1 px in six of eight). Lifting its shoulders 10 mm would put them outside the photographs' outline in 85 side-on frames, and 20 mm in 185. The head-on frames' top line standing 3–4 px above the model off the centre is at the 360°'s resolution (about 4 mm a pixel). The gallery pictures' tops are 9–14 mm off in both directions: their cameras' slack up and down, which edges alone can't hold.
- **The gap is at wheel height.** In the 360°'s rear head-on frame (its worst, 18 mm) the model falls short only at heights of about 270–570 mm. The carved envelope meets the photograph there to a pixel, and over the arch the body is 680–830 mm a side, so the widest thing at those heights is the tyres.
- **The side's waist rule was tried and put back.** The rule loosens the envelope wherever the side faces out between the lip and the belt, meant for the doors. Holding the haunch and the tail to the envelope behind the rear arch moved the body under 5 mm and the rear picture from 15.6 to 14.9. But it strained against the top picture (its outline 2.2 → 5.8 mm RMS) and the arch's lip (5.7 → 8.4), and left the rear head-on frame where it was (17.9 → 18.0).

**Where the wheels stand: a question for Chief.**

| Source | The tyres' outer face, a side |
|---|---|
| The rims' lips measured in the 360° (A4's rings) | the lip at 1,004–1,010 (front 998–1,004), so the tyre's face about 1,015–1,030 |
| The 360°'s head-on frames (150, 050), the outline at wheel height | about 1,024–1,028 |
| The top picture's outline over the rear wheel | about 1,000 |
| The model: the published Performance track (1,704 / 1,672) and tyres (255 / 295) | 986 front, 990 rear |
| The published width with mirrors folded (2,015) | at most 1,007.5 |

They can't all be right. They agree the model's tyres sit too far in, by 10 to 40 mm a side. The rims' radius measures 281–283 mm, nearer a 22-inch rim's than the 21-inch one the published tyres name. The pictures may show a car on other wheels than the published Performance figures describe.

**The wheels measured (Chief's choice).** `wheels-probe.mjs` moves each axle's wheels out together, 0–40 mm, and scores the outline where the tyres make it, model against picture in pixels:

| Wheels moved out | 0 | 10 | 20 | 30 | 40 mm |
|---|---|---|---|---|---|
| Top picture over the front axle (px, + picture outside) | 2.0 | −1.5 | −6.1 | −11.5 | −16.8 |
| Top picture over the rear axle | 0.4 | −4.9 | −10.2 | −15.5 | −20.8 |
| 360°'s front head-on frame (150), wheel height 350–600 mm | 6.6 | 3.8 | 0.7 | −2.4 | −5.5 |
| 360°'s rear head-on frame (050) | 7.9 | 4.9 | 1.9 | −1.1 | −4.1 |
| The frames 18° either side (140, 160, 40, 60) | 4.4–4.6 | 4.4–4.6 | 4.4–4.7 | 3.4–4.6 | 1.9–4.6 |

- The frames 18° off head-on keep the same 4.5 px gap at wheel height whatever the wheels do. Their outline there isn't the tyre, so the 4.5 px is common to the 360°'s frames at that height (the side under the shoulder is held loosely by the doors' waist rule, and the masks are at 3.4 mm a pixel), not the wheels. Less that, the head-on frames want 7–12 mm.
- The top picture sees the tyres directly, standing beyond the fenders, at 1.9 mm a pixel through the best-held camera: the front about 4 mm out, the rear about 1. That is within its resolution.
- The rims' lips in A4 (40–45 mm out) and the head-on readings converted to millimetres were biased. A lip is a rounded edge whose seen edge moves with the camera, and a tyre's outline seen head-on lies on its near side, a few hundred millimetres nearer the camera than the axle.

**So the published track and tyres stand (within 5 mm), and the wheels are not changed.** *(Overturned 5 December, below: "The wheels, measured". The top picture's tyres did read within a few millimetres of the fenders, but the probe stopped at 40 mm, and the 360°'s head-on frames cross zero at +45 / +48, which this table only began to show.)* The head-on frames' gap at wheel height belongs to the side below the shoulder: the doors' waist rule holds it loosely, and nothing seen shows how far in the real side is there.

### The doors in their reflection, and three small parts (2026-12-04, last)

**The side below the shoulder, read in the paint.** A4 has few points on the doors' lower half: the smooth panels have no edges. The one patch it sees, by the B-pillar at 400–500 mm, is within 3–4 mm of the model. But the 360° frames mirror their horizon in the paint (the hazy sky above, darker sea and road below), and where that boundary falls, the door faces level, tilted the 1.7° that sends this camera's view out horizontally. `horizon-probe.mjs` finds, column by column, where the fitted body faces so and where the photograph's light-to-dark step lies (searched 500–800 mm up, above the blade's top edge, which steps too).

**What it found.** The real door faces level along a smooth line, the same in every frame on a side within about 5 mm: 645 → 685 mm up from the front door to the rear on the left, 660 → 708 on the right. The model's faced level anywhere from 570 to 755, column to column: its lower side waved, because nothing seen held it.

**What was done.** The line was taken from frames 0 and 100 only, both sides together, as a curve in X (`horizon.json`: 641 mm at X −1000, 685 at 0, 692 at 1000; 10 mm off at the median). `side.mjs` now holds the side to face level there: at each door station, the surface 50 mm above and 50 below stand out alike, less the 1.7° tilt (weight 3). At weight 12 the fit folded the cage and side.mjs refused to write it. In the six frames not used to place the line (5, 10, 190, 195, 95, 105):

| X | −600 | −400 | −200 | 0 | 200 | 600 |
|---|---|---|---|---|---|---|
| The picture (frame 5) | 655 | 660 | 669 | 675 | 682 | 685 |
| The model before | 567 | 605 | 726 | 727 | 754 | 747 |
| The model now | 691 | 655 | 723 | 724 | 744 | 735 |

The front door now faces level where the picture says; from the B-pillar back the model still does so about 45 mm too high. Holding it harder needs more cage rows across the doors' lower half than the tube has. The outlines don't change: they can't see this.

**Three small parts** (`lamps.mjs`, `seeds-lamps.json`):
- **The light bar's housing:** the dark strip under the bar, a panel between the bar's lower edge and the housing's light lower edge (traced in the rear picture). In the 360°'s frames it lies 1.0–1.9 mm from its lines; in the rear three-quarter picture (never used) 1.0–3.1.
- **The vents' slats:** five a side, traced in the front picture (the right found from the left, mirrored), as thin grey bars standing on the vent's housing. They first stood on the fitted body, where the housing, proud there, hid the lower three. In the front three-quarter picture the top two hold along their whole length at 1.5 and 3.4 mm; the lower ones are small and partly hidden.
- **The right tail blade, set aside:** crossed on its own side with the 360°'s frame 72 (neither a check frame nor a search frame), it came 1.3 mm from its line in the frames nearby, against 5.3 mirrored. But it then stood 29 mm proud of the body where the left stands 12, on 28 of its 81 points from one 1920-px frame. A symmetric car can't differ by 17 mm there, and the left is crossed in a far better picture and camera. The right stays the left mirrored, and the crossing is kept in `lamps.mjs` for a better frame.

The 360° 9.8 / side 8.7 / front ¾ 7.8 / front 16.4 / rear ¾ 9.4 / rear 15.6 / top 5.9. `tools/verify.mjs` 20 of 20. Blender: the body `subd.js`'s to 0.0001 mm at the median (0.20 at most, the tail's known pair), the lamps' tubes 0.001. Refit after the lamps were run again: 0.01 mm at the median.

**The doors' reflection, finished (Chief: fix it).**
- **The tilt had the wrong sign.** The camera looks down on the doors, so where their reflection of the horizon leaves level, the door faces *up* by half that angle (1.7°), not down. The first hold leaned the door the wrong way by 3 mm over 100, and sat 6.5 mm off its own target.
- **The photograph says more than the line.** Above it the paint mirrors sky all the way to the shoulder, so the door faces up by more than 1.7° there and never level again. Below it the paint mirrors road, so it faces up by less. And the reflection is one clean edge, not a doubled band, so across that height the section doesn't curve in. These are now one-sided holds in `side.mjs`: held only where the fit breaks them, checked again each pass. The tilt at the line, the two sides of it, and the section every 30 mm from 100 mm below the line to 200 above. Weight 10; it doesn't fold the cage.
- **The cage didn't need more rows.** Across the doors its rows lie 120–150 mm apart around the line. Extra rows couldn't join the front end's seam anyway.

**What it can and can't do.** The door is nearly flat there: at X 0 its half-width changes 5 mm from 550 to 750 mm up. So where it faces 1.7° up is very sensitive. At X 0 the model faced up 3.2° at 660 mm and 1.6° at 720 (a wave of about 0.5 mm), and so faced level at 720, not at the photograph's 680. The holds bring that wave to 0.4–0.9 mm, and the fit can't go finer against its other terms. Across refits that move the surface 0.01 mm at the median (2.5 at the 99th), the front door's level line still swings between 600 and 680. **So the reflection measures the doors' section to under a millimetre, where the model now is. The 40–60 mm between the lines from the B-pillar back is that half millimetre, not 50 mm of shape.**

In six frames not used to place the line (5, 10, 190, 195, 95, 105), where the model faces level at X −600 / −400 / −200 / 0 / 200 / 600, against the picture's 655 / 660 / 669 / 675 / 682 / 685 (frame 5):

| | −600 | −400 | −200 | 0 | 200 | 600 |
|---|---|---|---|---|---|---|
| The model before the reflection | 567 | 605 | 726 | 727 | 754 | 747 |
| Now | 600–621 | 633–645 | 723 | 725 | 743 | 731–741 |

The outlines are unchanged (360° 9.8, side 8.6, front ¾ 8.0, front 16.5, rear ¾ 9.4, rear 15.6, top 5.9). Refits after the lamps and the blade line: 0.01 mm at the median. `tools/verify.mjs` 20 of 20.

### The doors' shut lines and handles (2026-12-04, after the commit)

```
node lamps.mjs --seeds seeds-shut.json --out shut.json --pictures shut
```

The first sketch's door shut lines and handles were the last of its guesses on the car. Laid at phase 1's positions, they broke up against the fitted rear quarter. Now they are measured the way the lamps are (`lamps.mjs` takes its seeds and its output by name):
- **Read on the left side** in the side picture (01) on gridded tiles: the front door's leading edge, the line between the doors, the rear door's rear edge, and the two flush handles' outlines as closed loops (`seeds-shut.json`).
- **Traced** by machine and **met** on the fitted body.
- **The right side** is the left mirrored in space. The side picture can't see it, so the right gets a check of its own in the 360°'s right-hand frames.

| | 360° frames facing it, left / right (median) | Rear three-quarter (04), never used |
|---|---|---|
| Front door's leading edge | 2.7 / 1.6 mm | 2.7 mm, along 62% |
| Between the doors | 3.2 / 1.9 | 2.6, along 74% |
| Rear door's rear edge | 1.4 / 1.4 | 4.3, along 40% |
| Front handle | 1.6 / 1.5 | 1.2, along 82% |
| Rear handle | 1.0 / 1.7 | 0.9, along 83% |

**The first sketch's were visibly off:** the front door's edge drawn too far back, the line between the doors upright where it leans, the rear edge at the wrong angle, and both handles too high and too small (`/shut/sheet-01-before-after.jpg` in the sketch folder).
- **The sketch:** `?body=side` builds the measured ones (car.mjs › useShut).
- **Blender:** *Shut lines · measured*, within 0.0005 mm of `subd.js`'s surface.
- **The gate:** `tools/verify.mjs` 20 of 20.
- **The lamps:** lamps.mjs, run again after the change, makes the same lamps as committed.

**Not yet:** the hood's outline is still the first sketch's laid seam (it follows the front end's crease, so it lies where it should). The tailgate's shut line and the fuel and charge doors aren't drawn.

**Then the last panel lines** (`seeds-shut.json`, same command):
- **The tailgate's shut line**, read in the rear picture: down from the bar's housing, curving in, then along the tailgate's lower edge to the plate's recess. The right side is found there from the left mirrored. In the 360°: 5.0 / 4.8 mm, left / right. In the rear three-quarter picture (never used): 3.1 on the left.
- **The fender's line over the badge**, on both sides: 2.5 mm in the 360° on the left; on the right the 360° finds it faintly (5.4 at 36 points); 1.7 in the rear three-quarter.
- **The charge port's door, likely, on the left fender only.** Its curved front edge and its lower edge. On the right, at the same place, the 360°'s frames show the badge and the line over it but no door. Its lower edge holds (0.7 mm in the 360°, 3.3 in the rear three-quarter). Its curve is weaker (6.5; 12 in the rear three-quarter, which sees it nearly edge-on beside the arch).
- **The tow eye's cover** on the front bumper, the car's right only. It is read on its own side and not mirrored: `lamps.mjs` now takes a line with `single` and `side`. It holds in the front three-quarter picture where seen (0.8 mm); the 360°'s frames are too coarse for it.

In Blender the shut lines are within 0.001 mm of `subd.js`'s surface; `tools/verify.mjs` 20 of 20; the kit's tests pass.

### Stage D begun: path-traced stills through the gallery's own cameras (2026-12-04, last)

`<sketch>/blender/render.py`, run without a window on the scene `build.py` makes (`Blender -b polestar-5.blend -P render.py -- [cameras] [samples] [percent]`; nothing saved), renders the car in Cycles on the GPU through each of the six gallery cameras. So our still and the maker's picture share a camera exactly.

- **The studio** is the gallery's own. Its backdrop is a seamless 240 grey (read off the pictures: corners and floor alike, 240.0), so the car is rendered over a floor that only catches shadows and composited onto that grey. The still differs from the picture only in the car.
- **Paint:** the gallery's light silver, metallic under a clear coat, with a flake of tiny facets tilting the base layer and not the coat.
- **Glass:** clear, with a dark cabin lining 90 mm inside it below the headrests (1,150 mm). Above that, you see through to the far side's glass and the studio, as the pictures do. Above 1,360 mm (the windscreen's top) it is the black glass roof: one part in side.json, split in the shader.
- **The cladding:** a satin grey for the doors' blade, gloss black behind the rear wheels for the rear bumper's lower half (one part, split along the car).
- **The lamps:** lit lenses in dark housings, the slats machined metal; the mirrors gloss black.

About 45 s a camera at 1920 × 1080 and 128 samples on the M4's GPU. In the sketch folder: `renders/still-0N.jpg`, `beside-0N.jpg` (theirs | ours) and `contact.jpg`, which hold the maker's pictures and stay there.

**What the stills show, beside the pictures:**
- The silhouettes, the lamps lit, the mirrors and the panel lines sit where the pictures have them.
- **The wheels** are the plainest difference. They are still the first sketch's (eight blades in two tones on a flat disc); the car's are double spokes, machined and black.
- **The light** is flatter than theirs. Their paint goes darker below the shoulder and their highlights are crisper; ours is evenly bright.
- In the top view, the softbox overhead is mirrored in the black glass roof as a light patch: a studio choice, not the car. The roof's glass runs unbroken from the windscreen to X 1,797 in side.json.
- Not modelled: the rear diffuser's silver trim, the intake's inner parts, the cabin's seats.

### The wheels, measured (2026-12-05)

Chief asked for the wheels, thoroughly. The first sketch's eight blades are gone. The face is the car's own, read from the maker's two close-ups. Its depth and where each wheel stands are fitted through every camera that sees a face.

**The face** (`wheel-face.mjs` → `wheel.json › face`). Gallery 07 (the front left wheel in the car's side) and 08 (the same face closer, on black) are both shot head-on. Each picture's lip (the last bright-to-dark step on rays from the hub) fits an ellipse whose axes agree to 0.3%. Round that centre the face is read in polar terms and folded by its symmetry: four quarters and their mirror images, the median of eight samples a cell. The silver's edges are taken where the fold crosses a luminance across each radius.
- **Four silver spokes**, on the axes. Each is a stem 5–6° either side from r 0.30 that forks at r 0.485 into two legs round a window. A leg runs from 12.3° (outer edge) at the fork to 28.2° at the lip; its inner edge runs from the fork to 15.1°. The two pictures agree to 0.3° from r 0.65 to the lip. Inside r 0.65, 08's pockets are full of reflections, so 07 alone is taken there.
- **Four black spokes** on the diagonals. Each is three windows split by two thin rods (|t| 0.0525–0.0625 lip radii from the diagonal, s 0.12–0.95), with a slot between the rods (s 0.36–0.89). The outer windows run from a chamfer at their hub end to s 0.89. A black border about 3.5 mm wide is left round every window. The black spokes' ends cross the lip's silver ring ±4.3° about the diagonal.
- **The ring** is r 0.975–0.995, silver. The hub's cap is r 0.27, black: **no maker's mark**, the logo left off on purpose (ours).
- **The lip's radius is 289 mm.** The side picture's lip, 164.5 px across its radius, through that picture's solved camera.

**Where it stands, and its depth** (`wheel-fit.mjs`). The measured face, built by car.mjs › `faceGeometry`, is drawn through each picture's camera with a z-buffer of labels: body in front, tyre, machined silver, gloss black, barrel, disc, calliper. It is scored by the silver's IoU against the picture's own silver. The picture's silver is bright and grey, above 0.6 of the face's 95th-percentile grey (the 360°'s frames are lit darker than the gallery's stills).
- **Clocking: 0° in every picture.** The silver spokes stand square, as in the close-ups. Each picture's own fit gave 0 to 2°.
- **Centres: 358.7 mm (front) and 358.5 (rear) up**, 2.35 mm forward and 1.0 rearward of the published wheelbase. These are A4's rings. The side picture's lip centre agrees independently (11 mm under the free radius at the front, 15 at the rear). This is a loaded tyre, so the tyres are now laid flat where they meet the ground.
- **The wheels stand 45 mm (front) and 42 mm (rear) out of the published track**, a track of 1,794 / 1,756 against 1,704 / 1,672. This is the fit's answer over 16 wheel views: the side, the rear three-quarter, and every 20th 360° frame that sees a face by more than ~70°. It was fitted together with the dish (silver IoU 0.46 → 0.50 over them). The lip's plane comes out at 1,001 (front) and 1,005 (rear), where A4's rings had already put the lips (998–1,004 and 1,004–1,010, above). Every other source but one agrees:
  - each wheel fitted alone over its own views: +56 to +65 with the first, deeper dish;
  - the head-on frames' outline at wheel height (`wheels-probe.mjs`, now run to 80 mm): crosses zero at +45 / +48;
  - the rear tyre's own outline against the white floor, in the rear three-quarter picture: about +65;
  - the 360°'s triangulated edges round each wheel: hub near 960, lip near 1,020–1,035.
- **The one that doesn't is the top picture.** It shows the tyres within a few millimetres of the fenders, so at most ~+8. Chief's choice: follow the many. In plan the tyres now stand ~34 mm past the body (1,031 against 997), where the picture shows none. Steering the front wheels was tried first for the front three-quarter picture; the lip's plane explained it instead.
- **The dish:** the silver sits 37 mm behind the lip at r 0.30, 17.5 at the fork (0.48), 3 at 0.65, and flush from 0.82 out. The black web is 10 mm behind the silver and the rods 4 (EST: the silver alone is scored). *(The silver's depths are fitted. A first, deeper guess (52 mm at the hub) had pushed the lip a further 15 mm out.)*
- **The brakes** are read through the windows. The disc is 220 mm across its radius (its edge at 0.74–0.80 lip radii, read by eye: EST to ±10 mm): a friction ring on a dark hat. The callipers sit behind the front axle and ahead of the rear, as every picture shows them.
- **Behind the face** the wheel is closed (the hub carrier and the well, dark), so the windows show the brake in the wheel's own shade, not the studio through it.

**The outlines, before → after** (`compare.mjs --subject side`, which now builds the measured wheels; mm, mean):

| | 360° | side | front ¾ | front | rear ¾ | rear | top |
|---|---|---|---|---|---|---|---|
| body | 9.8 → 9.6 | 8.6 → 8.6 | 8.0 → 7.4 | 16.5 → **19.3** | 9.4 → 9.9 | 15.6 → 16.0 | 5.9 → **12.9** |
| whole | 15.6 → 14.9 | 9.7 → 8.3 | 13.6 → 12.5 | 14.2 → **16.0** | 15.6 → 15.4 | 19.0 → 16.7 | 5.9 → **12.9** |

The 360° (the best-held cameras), the side, both three-quarters and the rear's whole outline improve. The front picture and the top worsen: in both, the tyres now stand past the outline the picture has. So the gallery's front and top cameras and everything else still disagree about the track, by ~40 mm a side. The face itself fits every oblique view.

**In Blender** the face has its own finishes. `rim` is the diamond-cut silver; `rimblack` is its gloss black under a clear coat. The tyre is near black with a little sheen; the disc is darker. The six stills are re-rendered (sketch folder: `renders/`, the earlier set in `renders/before-wheels/`). The face reads, but its silver comes out mid-grey where the maker's is near white. The label render matches the picture's edges to a pixel or two, so this is the studio's light, which is the next step, not the face.

**Not checked:** the browser sketch was not opened in a browser (its server serves wheel.json, and car.mjs loads in Node). The kit's tests pass: 19, 28, 16 and 9.

### The gallery's differences, by cause (2026-12-05, later)

Chief asked whether every view still has gaps to sketch out identically. Decision (think-different): fix causes, not views. Most of the gallery's differences come from a handful of causes in the model, and each fix improves every view that shows it. Tuning per camera is ruled out, and so is copying the maker's marks. The ledger (sketch folder: `blender/renders/ledger.jpg`, `ledger.md`) numbers each difference by its cause: 1 the glass and the cabin; 2 the lower side's band; 3 the front end's join; 4 the intake and lip; 5 the rear's lower parts; 6 the light; 7 the track (chosen).

**#1, the glass and the roof.** Their glass is see-through and tinted: seats and a console show through the roof. Ours was an opaque black coat above 1,360 mm, and from above it mirrored the overhead softbox as a light patch. The parts were never wrong: side.json's roof is glass from the windscreen to X 1,860 (a map of the topmost part over the plan, in Blender).
- **A cabin** (`cabin.mjs` → `cabin.json`; car.mjs › `useCabin`): two front seats, two rear seats and the console. Their plans are read by eye on the top picture (±10 px there, about ±30 mm on the car) and taken back into the car through its camera at each part's top height. Heights, the floor and the dashboard are EST. The shell's inside faces render as dark trim (back faces of the paint).
- **Thin glass:** side.json's glass is one sheet, so a refracting glass trapped every ray inside it. Each sheet now lets light through tinted (windows 0.20, roof 0.15) and mirrors by Fresnel (IOR 1.52).
- **The light, as far as #1 needs it.** A patch survived the thin glass. Rays down through it found nothing but glass and the cabin, and it changed shape with the lamps: the crown's curvature was mirroring them. Small, intense lamps can't light the paint without the glass mirroring them, and their pictures show bright paint with dark glass. So the lamps are gone, and the light is the world: a cove, with the floor's grey below the horizon, a bright band from 2° to 45° up, and a dark ceiling overhead (`render.py`, `P5_DOME`, 2.2). Their roof and windscreen go near black because they mirror a dark zenith.

**Now:** from above, the roof is dark glass with the cabin faint beneath, as theirs is, and the side glass is a dark band. **Left:** the windscreen's and rear glass's lower parts still catch the band and read lighter than theirs. A few specks at the crown show where the fitted roof has slight bumps. The paint is flat, like clay, because the cove lights it evenly: that is #6, the light, after #2–5. The kit's tests pass (19, 28, 16, 9).

**#2, the lower side.** The cladding part's extent was right (its top is the blade's top edge), but its finish wasn't: one satin grey over everything. The side picture, read down columns every 25 px from x 1,400 to 2,400, shows, top to bottom:
- a gloss black blade;
- a paint-silver insert stripe along the doors (X −720 to +690);
- black;
- the sill's grey face;
- a thin black line;
- a bright trim line;
- black below.

Each edge's pixels are cast onto the body through 01's camera (in Blender, the same camera the stills use) and fitted as a line along the car, at rms 1.6–3.7 mm. In metres, Y being the car's X:

| Edge | Height |
|---|---|
| insert top | 0.2998 + 0.0143 Y |
| insert bottom | 0.2668 + 0.0295 Y |
| grey face top | 0.2345 + 0.0077 Y |
| grey face bottom | 0.1789 + 0.0133 Y |
| trim line top | 0.1683 + 0.0180 Y (10 mm deep) |

The cladding's shader paints these bands (`render.py`); behind 1.85 m the same part stays the rear bumper's gloss black. The side view now reads as theirs does. In the three-quarter views the sill's grey face reads lighter than theirs: theirs faces down into shade, while ours is lit evenly by the cove. That is the light (#6), not the bands.

**#6, the light, measured (taken before #3–5: with the glass and bands right, the even cove was what still made the paint read as clay).** Their studio is read from their paint. For each gallery camera, `light-sample.py` casts every 12th pixel's ray. Where it lands on painted body, it keeps the direction the paint mirrors (the ray reflected about the surface's normal): 50,540 pixels over the six pictures. `light-fit.mjs` reads each picture's brightness there, and ours, binned by the mirrored direction's elevation; `light-env.mjs` bins by elevation and compass. All three scripts are in the sketch folder's `blender/`.

What the pictures say, and what changed:
- **Below the horizon (−30° to −10°) their paint goes dark (0.20).** Ours mirrored the floor plane there, lit evenly. The floor now catches shadows but stays out of the paint's reflections, so the paint mirrors the studio's dark lower half.
- **The paint mirrors more sharply than it was set:** metalness 0.9 and roughness 0.18, where it was 0.75 and 0.34. At 0.34 it blurred whatever it mirrored into one average, which was the clay look.
- **Their studio is not even round the car.** It is bright on the car's left (0.6–0.75 from 15° to 75° up), with a lit band ahead near the horizon and dark lows behind and to the right. The dome became an image, `check/studio.hdr` (sketch folder): each direction scaled by theirs/ours (held to 0.5–2.5, 40 pixels a bin at least), blurred about 6°, and refined over three passes. Our paint's map now follows theirs bin by bin. At 30° up round the compass: theirs 0.71 0.61 0.42 0.62 0.38 0.40 …, ours 0.69 0.58 0.45 0.53 0.41 0.41 ….
- **The paint mirroring straight up (80–90°) reads 0.02 in theirs.** Those pixels are our painted roof rails, where theirs is black glass nearly to the body's edge: a model gap (ledger #1b), not the light. That bin is left out.
- **The floor's shadow** is squared when composited (P5_SHADOW 2). The image is fitted to what the paint mirrors, and its bright side throws long shadows that the pictures' broad floor light doesn't. This is a choice, not a measure.

**Left:** their side and front three-quarter shots are about 30% brighter than their other four (the paint's median: theirs/ours 1.32, 1.30, against 0.89–0.94). That looks like each photograph's own exposure; it is not set, because a setting per camera breaks the rule of fixing causes, not views (Chief's call). Their brightest paint is also 13–30% brighter than ours in every picture. The Standard view transform overshoots it (0.7–0.8), so AgX stays.

**#3, the front end's join, in part.** The side's ridge was a fold: the front end's last column but one had slid to 15 mm from the seam (X −1,094) and stood 30–35 mm wider than it (1,001–1,007 against 952–976). So the surface turned in to meet the body within 20 mm, its direction swinging up to 65°. Nothing held it otherwise: the front end was fitted before the body existed. The top picture's outline narrows smoothly there (983 at −1,200, 973 at −1,100, 966 at −1,000), and the body behind is right.
- **nose.mjs › (f3).** Over the side's rows (9–13), that point is held in line with the seam's point and the body's second column (side.json), its spacing free: the tangent carried across. The envelope there pulls the surface outward only weakly, since it stands ~20 mm outside the top picture's outline. The seam's points are held to side.json's first column (to 1.3 mm), so the body built on them holds.
- **Now:** at 600 and 750 mm high the width runs from the fender to the body over ~120 mm, with no step in the surface's direction at the seam (+8° against +6°, −6° against −6°). The outlines are unchanged to 0.2 mm in every view. The fit's arch lip is worse (rms 8.4 → 14.1), and the hood's envelope rms rises 10.3 → 17.1 because the loosened fender now counts there.
- **Tried and set aside:** holding the fender inside the top picture's outline (one-sided, through its camera) left the hull holding the rest out and made new kinks forward (at 750 mm, 23 mm in 10 mm). It was reverted.
- **Left:** the fender still narrows faster than theirs, and so still shows a softer band. **The horns** by the windscreen's base are the front end's edge standing 5–13 mm above the body along the seam's diagonal (side.json holds a corner at the hood line's end that nose.json doesn't, so the two surfaces' edges part). Seen from the side, its underside reads as two dark fins. Both come from one cause: two surfaces each fitted and drawn without the other. The cure is one cage across the seam, fitted once.

**#3, one surface (Chief's choice).** The front end and the body are now one cage. The body's first column is the front end's last (the same points, within 1.33 mm), so the two are joined there and subdivided once, and the seam is no longer a border to either.
- **Where it lives:** `joined.mjs` (`join(nose, side)`, and, run alone, how far the joined surface lies from the two). car.mjs › `joinCages` (the sketch: one subdivision, its faces split back into the front end's parts and the body's). The Blender build makes both objects from the one cage; each keeps its own half's faces after the subdivision, through a face attribute `xi_half` and a node group per half. The export takes each half's check points from the joined surface.
- **How much it changes:** beyond 250 mm from the seam nothing moves. At 100–250 mm, 0.6 mm at most; at 30–100 mm, median 0, 95th 4.3; within 30 mm the old fold is smoothed out (median 1.2, up to 41 mm where it was deepest).
- **What it shows:** across the side the surface runs on without changing direction at the seam. By the windscreen's base the two halves meet at the same height, where the front end stood 5–13 mm proud, so the horns are down to two faint specks.
- **Checks:** Blender against `subd.js`: front end 0.001 mm at most, body 0.20 (as before), the seam's points 0.0 apart. Outlines within 0.2 mm of before in every view. `tools/verify.mjs` 20 of 20, the kit's tests 19, 28, 16, 9.
- **Left:** a soft band, the front end narrowing about 25 mm into the body over about 120 mm, where their top picture's outline takes about 400 (990 at −1,400 to 966 at −1,000). Its fit (nose.mjs) holds the fender's side to the carved hull, which stands about 20 mm outside that outline there. The hull is an upper bound by construction (carving only removes), so the outline is the better reading. Holding the front end alone to it made kinks (above); fitting the two together, with the hull loosened wherever the top outline lies inside it, is the next step.
- **The fits** still evaluate each cage alone (nose.mjs, side.mjs). Near the seam they now aim at a surface a little different from the one drawn, within the 30–100 mm band above.

**#3, stage 2: the front end fitted on the one surface.** nose.mjs now subdivides the joined cage: its own points, then the body's beyond its first column, held as side.json has them. Each surface row's terms on the body's points move to its right-hand side, so the fit moves only the front end and sees the surface as drawn. The across-the-seam hold (f3) is no longer used once side.json exists; the seam is interior. The seam's points stay held to side.json's first column (0.20 mm).
- **The top picture holds the fender.** Over X −1,430 to the seam, every front-end point above 300 mm is held inside the top picture's outline (one-sided, through 06's solved camera; the outline is 1.9 mm a pixel and the camera the best held). A surface point's pull out to the hull is weak (0.08) wherever that hull point lies outside the outline. The hull is an upper bound by construction (carving only removes), so it still stops the surface from passing outside it. A first pass held only the side's rows (9–13) and missed the widest points by the arch's rear end, which belong to the lip's row and the well's turn as they wrap up round the wheel. Every part is held now.
- **Now:** the widest point along the fender runs 980, 975, 977, 969, 968 from X −1,300 to −1,000. The top outline gives 983, 973 and 966, so the two agree within ~5 mm, where they were 20–30 apart. The fender runs into the door without a band.
- **The fit's own report:** the arch lip rms 7.1, better than the original 8.4. The sides and face hold the envelope as before (rms 6.0). The loosened stretch raises the hood and fender-top envelope rms to 14.5, as intended. No front-end point lies more than 1 px outside the top outline.
- **What else moved:** the face's cage points moved a median 1.1 mm (12.8 at most), along the surface: the headlamps lie 3.46 mm from the front end at the median (3.47 before), 8.37 at most (8.40).
- **Checks:** Blender against subd.js 0.001 / 0.20 mm. Outlines within 0.2 mm of before everywhere: the top 12.9 → 12.7, the 360° 9.59 → 9.57. `tools/verify.mjs` 20 of 20, the kit's tests 19, 28, 16, 9.
- **Left:** two faint specks by the windscreen's base. side.mjs still fits the body alone: it was right, and the joined surface changes it only within 100 mm of the seam.

**#4, the intake and the chin.** In their front picture the intake is a black opening, and beneath it a black splitter blade ends in a bright line across the bumper and round its corners. Ours had a gloss panel (face.json's) mirroring the studio as mid-grey, and paint down to the chin. The picture's edges, read down columns every 50 px and cast onto the front end through 03's camera:
- **The intake's top:** 383–385 mm high, level across.
- **The bright line:** 184 mm at its top, on the chin's crease (nose.mjs holds the chin at 182–185 there), and 171 below it on the underside. It is the chin's own edge, about 12 mm deep.

The chin's height follows the car almost linearly (182 + 0.0855 × (X + 2,448) mm, from the face to −1,955 by the arch). So the face's shader paints a black splitter band 16 mm deep above it (to the intake's lower border, 198 at the centre), and the face's and underside's shaders paint the trim line from 2 mm above the crease to 13 mm below it. The intake panel is matte near-black with no specular. That is a stand-in for the cavity it covers: a recess sees mostly dark interior, where a panel mirrors ~4% of a bright studio. **Not modelled:** the intake's inner parts (grille boxes, sensors), the lit chamfer along its top, and the intake as a real recess.

**#5, the rear's lower parts.** Their rear is black below the tailgate's silver: a lower bumper round both corners, a plate panel in its middle and a silver trim curve across the diffuser. Ours was paint down to the cladding. Edges were read down the rear picture's (05) columns every 50 px and the side picture's (01) behind the rear wheel, then cast onto the body through each camera:
- **The black's top:** 655–659 mm across the rear face, 633 at X 2,197 on the side, rising to 655 by 2,420.
- **The black's front edge on the side:** it leans back as it rises (X 2,150 at 510 mm, 2,180 at 615). Under the silver quarter panel, a lower band's top runs from 379 mm at X 1,968 to 474 at 2,153.
- **The plate panel:** 559 to 717 mm high (its top level across), about 600 wide.
- **The diffuser's trim:** 420–423 mm across the middle, rising to 467–476 by 520–620 mm out.

The tail's, side's and cladding's shaders paint these (`render.py` › `rear_lower`). **Not modelled:** the diffuser's shape (in the rear three-quarter view its silver face is lit, ours is a line), the plate panel standing proud, and the parking sensors. The kit's tests pass.

**#1b, the roof's glass to its edge.** The top picture's roof is black glass out to a thin silver rail; ours had a painted band about 190 mm wide each side. That is side.json's roof part, rows 17–19: the rail above the side glass, out from |Z| 384–524 to 606–694. Their glass edge, read on the right side of 06 (the bright rail, then the dark glass, from outside in) and cast onto our roof through its camera, lands on our rail at |Z| 653 (car X −327), 595 (41), 567 (404), 549 (767), 539 (1,131) and 532 (1,498). Their rail is about 50–90 mm wide.

The rail's shader (`render.py` › `roof_glass_reach`) draws the roof's glass sheet inside that edge. Forward along the A-pillar it runs 40 mm inside the rail's outer edge (the picture's thin silver line, read by eye there). Past the rear glass it eases back to the rail's inner edge. From above, our glass is now one shape with theirs. **Only in Blender:** the three.js sketch still paints the rail. The model's own fix is to move side.mjs's glass/rail row outward to this edge and refit, which would also correct the part's outline in every tool.

**#1b in the model.** The row before the glass already lies where their glass ends. The limit positions of side.json's cage rows along the roof put row 18 at |Z| 580 (X 16), 522 (400), 523 (744), 538 (1,123) and 540 (1,472); their edge, cast from 06, is 595, 567, 549, 539 and 532 at those stations. So the roof's glass now starts at row 18 instead of 19 (side.mjs › `V_ROOF_GLASS`). It does so from 150 mm behind the windscreen's base: forward of that, in the cowl's corner, row 18 read as two dark fins. Only the part label moves. side.json's points and faces are unchanged (29 faces relabelled by side.mjs's new rule, without a refit, since the labels don't enter the fit); the three.js sketch and Blender both take it.
- **Now:** our glass ends at |Z| 634, 576, 522, 526, 538 and 542 at X −327, 41, 404, 767, 1,131 and 1,498, against theirs at 653, 595, 567, 549, 539 and 532. The painted rail is the outer 60–90 mm. The shader stand-in is off (`P5_ROOF_REACH=1` brings it back).
- **Checks:** Blender against subd.js 0.001 / 0.20 mm, `tools/verify.mjs` 20 of 20, the kit's tests pass.
- **Left:** the glass's edge steps where row 18's glass starts and ends, since parts are whole faces.

**#6, each photograph's exposure (Chief's choice: measured, per photo).** The six pictures are not exposed alike: under the one fitted studio, their paint over ours ran from 0.98 (top) to 1.27 (front three-quarter). That is a property of each photograph, not of the car or the studio, so each still takes its own (`blender/exposure-fit.mjs` → `check/exposure.json`, read by render.py).
- **How it is measured:** over light-sample.py's painted pixels where the picture is also painted (its linear luminance above 0.08, so their black parts don't count), the median of theirs over ours, per camera, in linear light. It is applied as Blender's exposure (stops = log2) and refined over three passes, since AgX bends it.
- **Factors:** 01 +0.52, 02 +0.58, 03 +0.17, 04 +0.07, 05 +0.39, 06 −0.03 stops.
- **Now:** their paint over ours per picture is 1.05, 1.03, 1.01, 1.00, 1.00 and 0.99.
- **Off:** `P5_EXPOSURE=none` renders them all alike.

**The fins by the windscreen's base.** The last of #3's specks were two dark fins standing up through the hood at the windscreen's lower corners. Rays through them hit the body's glass and roof parts above the hood. The cause was a fold in side.json's cage: in rows 15–19, its columns 1 and 2 lay 15–95 mm *ahead* of column 0, the seam (X −1,092 to −1,175 against −1,077 to −1,081), so the surface turned back on itself under the cowl.
- **side.mjs › (f2b):** over its first four columns, each point is held at least 30 mm behind its row's point in the column before (one-sided, rechecked each pass, weight 6). Refitted, columns 1–3 now run −1,035…−1,058, −935…−970, −806…−846.
- **What else moved:** a plain rerun of side.mjs, without the new hold, already differs from the committed body (the front end's seam moved 0.2 mm since; its arch lip rms comes out 6.6 against 4.7). Against that rerun, the ordered fit moves the surface a median 2.5–2.9 mm ahead of X 0, 0.9 to X 1,000 and 0.2–0.3 behind (nearest-vertex distances, so a floor of a few mm). The fit's arch lip rms is 7.5 and the glass, roof and tail envelope's 5.2 (3.7 before). The front end was refitted on the new body (its seam 0.20 mm from side.json's first column).
- **Checks:** the fins are gone. Outlines within 0.1 mm in every view. The doors' shut lines lie 0.84 mm from the body at the median (0.94 before), 1.78 at the 95th. Blender against subd.js 0.001 / 0.198 mm; `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The shapes left by #4 and #5 (in the Blender sketch; depths EST).**
- **The intake is an opening.** face.json's panel, its outline measured, becomes a hole cut from the front end by the lamps' Boolean, with a dark cavity behind it: a back wall 80 mm in along the panel's normals and walls round its border. The camera now sees into the cavity where it saw a panel. The panel is kept, hidden (`P5_INTAKE_PANEL=1` restores it).
- **The plate panel stands 12 mm proud** of the bumper. It is laid on the tail by rays from behind over the rear picture's outline (559–717 mm high, ±300 across), with walls round it.
- **The diffuser's trim is a ledge** 45 mm deep (dropping 8 mm, a 12 mm lip) along the measured trim line.
- **Unmeasured:** no picture measures how deep or proud any of these is. Built in `build.py` (sketch folder), not in the fitted model; `P5_REAR_SHAPES=0` leaves the rear's out. Blender against subd.js unchanged (0.001 / 0.198 mm, the Booleans off while compared); `tools/verify.mjs` 20 of 20; the kit's tests pass.

### The gallery audited again, and the surface faired (2026-12-05, last)

Chief asked for a deep audit of every view (the body, the front end, the bumpers), then one more pass. The audit went by measurement first, view by view, against the six pictures, and its findings are in the sketch folder's ledger (`blender/renders/ledger.md`, rows 8–16). Three were taken in this pass: the surface's ripple, the glass, and the dark finishes.

**The ripple.** A zebra render (sketch folder: `blender/zebra.py`: the painted parts a perfect mirror in a room of 4° bands, through the gallery's cameras) showed the body bumpy in every view: stripes closing into islands over the hood, the doors and the fender. `fairness.mjs` measures it on the joined surface's limit mesh (level 4): each vertex's curvature along its normal (1/m), less the mean within 400 mm (`FAIR_R`), RMS over a region; creases (|κ| over 8 /m) left out. A fair panel's curvature changes over a metre or more; a bump turns it over within a few cage spacings.
- **The cause:** the fits' fairness rows (second differences of the cage, weight 0.6) are outweighed by the carved envelope's rows (about 16 for every cage point). The envelope is a visual hull from 200 silhouettes, itself faceted, and the cage followed its facets.
- **The fix:** a second weight, `--panel`, on the fairness rows over the panels the eye reads: in side.mjs the rows above the cladding (round the section, centred above row 9; along the car, every row from 9), in nose.mjs above the lip. The creased rows (the sill, the lip, the chin) keep 0.6, since raising fairness there pulled the sill 20–32 mm and the wheel well 40 mm off their pictures. Run as `node side.mjs --panel 3`, `node nose.mjs --panel 8`, then side.mjs again (the seam 0.00 mm apart).
- **Ripple RMS (1/m), before → after:** hood 0.693 → 0.659, fender 3.128 → 2.592, doors 2.383 → 1.897, haunch 2.726 → 2.706, face 2.526 → 1.644, deck 1.396 → 1.176; all, weighted by vertices, 2.395 → 2.018 (−16%).
- **What it cost:** the side's horizon median 0.6 → 5.0 mm, belt 1.2 → 2.6, blade 0.3 → 1.5, sill 2.1 → 3.9; the front end's hood outline 0.5 → 1.8, chin 3.4 → 5.4. Against the spin, the body's mean 9.55 → 10.40 mm (95th 23.2 → 25.8); against the gallery 01 8.7 → 8.4, 02 7.3 → 9.4, 03 19.4 → 19.6, 04 9.9 → 10.8, 05 15.9 → 16.6, 06 12.7 → 12.9 (`compare.json`, rewritten). A trade of a few millimetres of outline for a surface that mirrors evenly.
- **Rerun on the new surface:** face.mjs, lamps.mjs, lamps.mjs for the shut lines (`face.json`, `lamps.json`, `shut.json`). The shut lines lie 0.93 mm from the body at the median, 2.1 at most (0.92 and 35.7 before). Blender against subd.js 0.16 mm at most; the cameras within 0.008 px.
- **Left:** the haunch (2.71) is unchanged: its ripple is the rear arch's layout, the loops round the opening, not fairness. The zebra still shows islands on the fender by the cowl.

**The roof's crown (Chief: "the hood is kinda bit curve", the rear view).** From behind, our roof's top outline was flat out to the sides with a narrow rise in the middle; theirs is one arc. Cross-sections at X 200–900 said why: the roof stood flat at 1,392–1,395 mm out to |Z| 500, with a spine 20–25 mm tall on the centre line (cage row 22 at 1,434 against 1,397 beside it). Only the centre line was held to the published height; the envelope, a blurred hull, shrinks at a crown and held the rest low.
- **Their crown, measured:** the rear picture's top outline, column by column (sub-pixel), taken into the car through 05's camera. That camera stands below the roof (1,351 mm, 9.3 m behind), so its rays graze the roof where it stands highest along the car. Each column's ray is cut at the X where ours grazes. Relative to its centre, their roof falls 0, 1, 4, 9.5, 15.5, 25.5 mm at |Z| 0, 150, 200, 300, 400, 500.
- **side.mjs › (d3):** over X −300 to 1,300 (easing in over 250 mm at each end), the roof's section is held to the centre line's own height less that fall (weight `--crown`, 3). Where the hull stands below it, away from the centre line (|Z| over 120), the envelope is loose. The centre line keeps its envelope: loosened too, it rose with the flanks to the roof's bound, 28 mm over the side picture at X 700.
- **Now:** at X 300 the section runs 1,419, 1,418, 1,415, 1,410, 1,404, 1,396 at |Z| 0 to 500 (1,418, 1,412, then 1,392–1,394 before). In the rear still the outline is one arc, 2–4 px under theirs throughout. The crown held to rms 1.2 mm; the envelope's rms over glass, roof and tail unchanged (5.2). Roof ripple 1.20 → 1.01 /m (`fairness.mjs` has a roof region now).
- **Outlines** (compare.mjs): the 360° 10.4 → 9.7 mm on average; the gallery 01 8.4 → 8.9, 02 9.4 → 8.5, 03 19.6 → 18.0, 04 10.8 → 11.6, 05 16.6 → 14.4, 06 12.9 → 13.1.
- **Checks:** Blender against subd.js 0.19 mm at most, the seam 0.00, cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.
- **Left, the deck:** level across to |Z| 400, it then rolls off; along the car it dishes (concave) over X 1,850–1,950, below the rear glass's end, and turns convex to the lamp bar. The zebra reads that as islands. Theirs ends the glass on a black lip with the brake light, an edge where ours blends. The fix is a crease across the deck at the glass's end with their lower glass edge (ledger #12), not more fairness.

**The rear glass's lip, and the deck under it (after the crown).** Their glass ends on a short black blade, the deck starting below its trailing edge. Ours blended glass into deck through one smooth surface, which had to bend between the glass's slope and the deck's shallower one: a dish over X 1,850–1,950, read by the zebra as islands under the glass.
- **side.mjs:** the column where the glass ends (`U_GLASS_END`, the last laid out ahead of `GLASS_END`; the fit carries it to X ~1,824 on the centre line) is a crease across the glass's rows (18–22), and the glass's part ends there by construction. The fairness along the car does not reach across it (`--no-lip-crease` puts both back). (d4) holds the deck's first three columns behind it convex along the car where they dish (weight `order`). Over the lip (X 1,720–1,960) the envelope only keeps the body from standing outside it: the hull there is the blade's, not the body's.
- **Tried first, and why they failed:** the crease alone, or a loose lip zone alone, left the dish. The convex hold failed while the crease sat on u33 (fitted X 2,115), chosen by station: the upper rows' stations drift ~45 mm rearward, so the column has to be chosen by its own station.
- **The blade** is the sketch's (`blender/build.py`), drawn along the crease from the evaluated body: 60 mm long, rising straight up 22 mm, its rear face 110 mm ahead of the crease. Risen along the surface's normal, which leans rearward, it stood up to 12 px over theirs behind its edge in the side picture. Its height and place were taken by matching both pictures at once: in the side picture its outline, column by column, within 8 px at one column and 0–4 px elsewhere (sum over x 1,380–1,465: 59 px with the first try → 24); in the rear picture's centre column, dark from the glass through the blade to row 146 against their 148.
- **A wrong measurement, caught:** cutting the side camera's rays at the centre plane put our tail 30–40 mm under theirs. Camera 01 stands at 1,080 mm, below the deck, so its outline there is the deck's shoulder, not the centre line; compared in the picture itself, the tail is within 5 px.
- **Now:** in the rear zebra one convex island under the glass where there were two and a dish. Ripple (1/m) deck 1.124 → 1.064, haunch 2.743 → 2.647, roof 1.005 → 0.996, all 1.930 → 1.896. Outlines: the means unchanged, the 95th percentiles within 0.2 mm, the worst within 0.4 (`compare.json`); the seam 0.00; Blender against subd.js 0.18 mm at most, cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.
- **Left:** our blade's lower edge smiles across the car (it follows the crease's fall) where theirs runs straight; their rear glass reads 16 in the rear picture's grey, ours 40 (ledger #12).

**The tail's light bar (the gallery's ledger #15, 6 December).** In the rear picture theirs is one bold red bar; ours was two thin pink halves with a gap at the middle.
- **Its height:** the rear picture's red band, its top and bottom rows cast onto the tail through 05's camera, is 12.1 mm tall (2.0 mm a pixel there); our tube stood 8.8–9.3 mm at r 5. The bar's r in `seeds-lamps.json` is now 6.7: its red rows in the rear still 447–452 against their 447–451 at every column measured.
- **Its middle:** each half ended 6 mm from the centre plane, and its tapered end, pulled back further by the subdivision, left a gap. `lamps.mjs`: a lit line ending within 12 mm of the centre plane runs on across it by its radius, at full size, so the two halves overlap. Only the bar's halves do; no front lamp ends there.
- **Its colour** is the sketch's (`blender/render.py`): AgX keeps saturated colours from pure primaries, so at any strength, and without a specular, the tube read pink (226, 104, 99 at strength 1). Chief's choice: the lit tail is rendered again on its own through the Standard view, everything else held out, as pure light set to their red, and laid over the AgX still (`P5_LAMP_PASS`). Its core now reads (255, 0, 44), theirs (255, 0, 44–51); in the AgX render the tube is the dark lens over it.
- **Checks:** Blender against subd.js, the lamps 0.001 mm at most (62,104 vertices each); `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The hood's shut line (the gallery's ledger #15, 6 December).** Theirs reads, from the front, as a broad V on the hood: the hood panel's own shut line, down from each windscreen corner past the headlamp, then level across its front edge. Ours had none. `seeds-shut.json` gains `hood` in the front picture (03), fifteen seeds on its left (the picture's right), traced by `lamps.mjs` as the doors' lines are and mirrored.
- **Traced:** the left 369 points, 350 met on the body (19 grazing); the right found from it mirrored, 441, 440 met. The two halves end 3 mm either side of the centre plane, so they join there (the rule the tail's bar brought).
- **Checked where the trace never looked:** in the 360°'s frames, 323 points within 6 px, 0.52 px (1.7 mm) at the median; in the front three-quarter (02), 80% of the left at 1.39 px, 45% of the right at 0.69 px; left against right mirrored 4.3 mm RMS.
- **Left:** the right half's trace starts further forward (X −1,691 against the left's −1,031): near the windscreen's corner the mirrored seeds lose the line in the picture.
- **Checks:** Blender against subd.js, the shut lines 0.001 mm at most (174,566 vertices each); `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The front arch's fold (the gallery's audit, 6 December).** In the side picture ours showed a black notch over the front tyre's upper rear and a dark wedge down the arch's back, where theirs is one smooth edge close over the tyre. A ray through the notch met the fender's back face; a section at X −1,530 found why: the surface rose to the arch's lip and doubled back down and out, some of its normals facing in (the dark inside, seen from outside). Over the arch's top (columns 9–11, X −1,680 … −1,380) the lip's row (8), held on the arch's outline, stood at Y 769–797, and row 9, held out to the hull, lay below it at Y 716–738, Z ~1,000: the cage's rows had crossed.
- **nose.mjs › (f5):** each of the three rows above the lip is held at least 12 mm above the one below it (`ORDER_GAP`; weight `--order`, 6), one-sided, only where they cross. Row 9 now stands 5–10 mm over the lip there, and the section has no inward normal.
- **Tried first, all reverted:** holding the fender out to the front picture's outline over the wheel removed the notch but cost the 360°'s diagonal frames 5–16 mm at the 95th (that picture's reading is likely its camera's); bringing the lip's flare 15 and 30 mm in, and holding the fender's side to the hull, changed nothing. No outline can see a fold; the cage's own order can.
- **Outlines** (compare.mjs, the body): the 360° 9.7 → 9.5 mm (95th 25.5 → 25.0); the gallery 02 8.5 → 8.3, 03 18.0 → 17.7, 04 11.6 → 11.5, the others as they were.
- **Fairness:** the fender's ripple 2.59 → 2.74 /m, all 1.90 → 1.94: the folded patch was left out before as a crease's curvature (over 8 /m), and the tight, unfolded turn that replaces it is counted.
- **Checks:** Blender against subd.js, the body 0.17 mm at most, the front end, lamps, shut lines and face 0.001; cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The callipers, a block (the gallery's audit, 6 December; Chief: "it looks like a pipe").** Theirs is a gold calliper casting behind the spokes, its outboard face flat; ours was a torus, 205 ± 42 mm through 100° (set by eye), whose round section caught the studio as one bright line along it: a yellow pipe.
- **Read** in the face-on close-up (08) about the wheel's centre (the lip 289 mm): its gold from 0.53 to 0.77 lip radii, 153–223 mm (its outer edge the disc's), and from −36° to +47° (0 toward the car's rear, up +), its ends behind spokes. Ours stood 24 mm further out. `wheel.json` › `brake.caliper` is now `{ r0 153, r1 225, from −40, to 50, depth 80, bevel 7 }` (its depth EST).
- **Drawn** by the sketch's `car.mjs` as a slab of that sector, bevelled, its outboard face where the tube's outboard side stood; mirrored ahead of the rear axle and on the right side, each mirror re-winding its triangles. A file with the old `[r, tube, arc]` still draws the torus.
- **Its finish** is the sketch's (`blender/render.py`, `P5_GILT`): a painted metal, satin, no clear coat. Under a coat it read lemon, (188, 167, 115) against their (130, 88, 31) in the side picture; fitted there to (144, 98, 29) (theirs 130, 88, 31 at the front wheel and 152, 111, 60 at the rear).
- **Checks:** `tools/verify.mjs` 20 of 20 (the sketch's page draws it, no page error); the kit's tests pass.

**The A-pillars from the front (the gallery's audit, 6 December; ledger #20).** In the front picture their windscreen's glass runs out to a slender silver strip at each pillar's outer edge, and the cowl's corners show two dark scoops; ours showed a painted band ~70 px wide down each side of the windscreen (the roof rail, row 17, and at the pillar's foot rows 16–17 and row 18's first 150 mm), the scoops further in.
- **side.mjs › `A_FOOT`:** between the windscreen's base and the side glass (X < DLO[0], −790) the faces from row 16 to row 18 are glass (their glass reaches Z ~760–800 there, our row 16), and row 18 is glass right to the windscreen's base. Only labels move: `partOf` labels the faces after the fit, so the surface is the fit's own (a refit with nothing changed moves up to 19 mm, as before this change; the outlines are as they were: the 360° 9.5 mm, 95th 25.0). Seven faces change.
- **Up the pillar** the rail from the front is the sketch's (`blender/pillar-mask.py`, `render.py`): from the side theirs is silver there too, so one label cannot hold both; the front picture's glass is projected back through 03's camera onto the rail where it faces the front and not the side, as black.
- **Now**, in the front picture, rows 345–400 across the pillar's foot read 63–80 against their 23–56 (200 before); up the pillar the light band is gone, its outer edge left silver. The side picture's pillar region darkens a little (mean 166 → 161 against their 175).
- **Checks:** Blender against subd.js, the body 0.18 mm at most, the rest 0.001; cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The hood's surface (the gallery's audit, 6 December).** In the front picture theirs is one smooth panel; ours read mottled, with a grey band across it ahead of the windscreen. The zebra showed the stripes closing into ovals there and waving down the hood; along the centre line the curvature swung between −0.9 and +0.3 /m every 80–160 mm over X −1,970 … −1,570, and turned concave (+0.3 … +0.6) over −1,410 … −1,090, the band. Over the hood the carved hull stands above the car and holds it loosely, so fairness shapes it, and it was too weak there.
- **nose.mjs › `--hood`:** the fairness rows over the hood above its shut line (along the car and round the section, rows 18–22) weigh `--hood` times the panels' (6; 1 before). Tried 1, 3 and 6: at 6 the centre line's curvature stays within −0.36 … +0.05 /m from −2,050 to −1,170 (one swing left, −0.53/+0.20 at −1,650/−1,570) and the concave band is gone; in the front picture the band and the mottling go.
- **What it cost:** the hood's outline (its leading edge and shut line against front.json) 1.7 → 4.1 mm at the median (95th 10.8 → 13.8). The outlines hold: the 360° 9.5 → 9.6 mm (95th 25.0 → 24.7); the gallery 01 8.9 → 9.2, the others within 0.1. Hood ripple 0.68 → 0.66 /m.
- **Checks:** Blender against subd.js, the body 0.16 mm at most, the rest 0.001; cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.

**The tail's shoulder over the light bar (the gallery's audit, 7 December; ledger #14).** In the rear pictures theirs flares out to a broad shelf over each end of the light bar; ours pinched in there, 17–32 px inside their outline in the rear picture (rows 425–450). Two causes:
- **The shelf:** where their haunch's top meets the tail the edge is convex and sharp, and the envelope (a blurred hull) rounds it inward, so no hold to the envelope reaches it. Holding the lamp's zone to the hull, raising the fairness there or averaging the hull's offset each traded the outline against the surface's fairness (five variants, kept in the sketch's `blender/patches/`).
- **The lamp column's top** (`Tc[I_LAMP][NJ]`, where the pocket's crease meets the deck's edge) is free in the lamp's loose zone, and across fits that differed elsewhere it swung from Y 814 to 1,027 (889 as committed; the bar's top is 975). Where it sagged, the tail's top edge dipped toward the corner.
- **side.mjs › (a2b):** where the side's surface (not the tail's) is side-on to the rear camera, above the bar's top (lamps.json › `left.bar`, +10 mm) to 1,100 mm and behind X 1,800, it is held to the rear picture's outline itself, as the top picture holds the doors. Held lower, from 850 mm (the pocket's top is 894), or on the tail's own points, it pushed the body out over the lamp's pocket (the pocket's edge 40–45 mm inside the body, the housing half covered).
- **side.mjs › (f2c):** the lamp column's top is held at the bar's top.
- **Now:** the rear picture 14.4 → 11.4 mm (95th 33.4 → 27.5, worst 55.6 → 36.9); the rear three-quarter 11.6 → 11.3 (95th 28.8 → 26.6, worst 43.9 → 47.0); the front three-quarter 8.3 → 7.6; the others as they were. The 360° 9.61 → 9.58 mm (95th 24.72 → 24.68; the rear frame 050's 95th 28.9 → 27.8). The pocket's edge, crossed between 04 and 05, lies 12.4 mm inside the body at the median (26.4 before; 65.8 at most, 48.7 before). Ripple: haunch 2.68 → 2.62 /m, deck 1.12 → 1.06, the lamp's corner (X > 2,050, Y 620–1,080) 2.54 → 2.64, all 1.99 → 2.00.
- **It settles:** refitted once more after lamps.mjs, the cage moves at most 25 mm (at the tail's top corner, `Tc[NI][NJ]`); a cage point had swung 235 mm with the outline held over the pocket.
- **Checks:** Blender against subd.js, the body 0.13 mm at most, the rest 0.001; cameras within 0.008 px; `tools/verify.mjs` 20 of 20; the kit's tests pass.

### The cowl's lines (2026-12-10; research/construction-2026-12-10/PLAN.md › Phase 1, the cowl first, Chief's choice D3)

Chief's audit of 10 December arrowed the A-pillar's foot and the cowl in four views (`AUDIT.md`: R1, R4, R12, R13). The hood's shut line, the fender's crest there, was already in space (`front.json`); the cowl's other lines were not. `cowl.mjs` (`seeds-cowl.json`) does for them what `front.mjs` did for the hood's: a few seeds read by eye on gridded crops, moved onto the line by machine (a step edge: `traceEdge`), crossed in space, and checked four ways.

- **The windscreen's base** (`ws_base`, front × top): 478 points, the two readings within 0.13 px at the median; its halves mirrored within 6.7 mm; in the front three-quarter picture 3.5 px (4 mm) from the line there. In plan an arc, at the centre line X −1,171 (the figures' `WS_BASE_X`, read by hand from the top picture through phase 1's cameras, is −1,145).
- **Against our surface** it lies 8 mm outside at the median, 25 at the 90th: on the surface at the centre and at the very corners, and 14–25 mm above it in a band either side (|z| 450–680), where the stripes kink and the cowl's dark scoops sit. The cowl there was held to the first loft's section (nose.mjs › `seamPolyline`), never measured.
- **The A-pillars' glass edges** (`a_glass_L`, `a_glass_R`): the front camera is a poor partner for them. It stands at the pillar's own height, so the pillar running back looks much like the pillar rising, and a few px of trace move its height tens of mm. Crossed front × top, the right edge came out 60–80 mm above where front three-quarter × top put it, and the frit band's two boundaries, 15 px apart in the front picture, gave heights 40 mm apart. So the right is crossed front three-quarter × top and the left front × top: mirrored, they agree within 15 mm RMS. The left lies on our surface within 1 mm along most of its length. **The pillar's surface is not what reads wrong there; the glass's extent is:** over our render (`<sketch>/cowl/ours-02.jpg`) their glass edge runs along our pillar's outer side, our glass stopping 40–55 px short at 1,920 px in the front three-quarter (ledger #20, still showing in that view).
- **The fender's crest** at the cowl is the hood's shut line, already measured; its S-bend in the side picture is how the panel turns between that line and the arch (Phase 2), not a missing line.
- **The chain is not a fixed point** (known: "it settles" above): side.mjs reads `lamps.json`, which the chain writes after it, so a fit run again on the chain's outputs differs by up to 25 mm. Every comparison here runs the same passes on the same inputs both ways; the committed side.mjs and the edited one without its new option (`--ws`) wrote the same side.json, byte for byte.

### The windscreen's base held where it was measured (2026-12-10; PLAN › Phase 2, its first step at the cowl)

The cowl's height along the windscreen's base came from the first loft (nose.mjs › `seamPolyline`, `car.section`), and the measured base (`cowl.json`) lies 14–25 mm above it either side of the centre. Now the default in nose.mjs and side.mjs (Chief kept it, 10 December; `--no-ws` leaves it out, and `measure/chain.sh` passes `SIDE_OPTS` and, now, `NOSE_OPTS`):
- **the seam's run along the base** is the measured line, not the loft's, from beside the seam to the centre plane;
- **every point of the base** pulls the surface through it along the nearest limit vertex's normal (within 40 mm; `weights.line`);
- **the body's hold on those seam rows** (side.json's first column, weight 40) is loosened to 2 for rows 17 up. Without it nothing moved: side.mjs keeps its first column equal to nose.json's last and nose.mjs held that column to side.json's, so each kept the seam where the other left it. With the measured target alone the band's sag fell only from 17.7 to 11.4 mm.

| The same chain, both ways (side, nose, side, from the committed files) | The loft's (`--no-ws`) | Measured |
|---|---|---|
| The base against our surface, median / 90th in a hundred | 8.4 / 25.6 mm | 3.0 / 13.2 mm |
| In the band, \|z\| 430–700, median | 17.7 mm | 4.8 mm |
| Ripple (fairness.mjs): hood, fender, doors, haunch, all /m | 0.658, 2.755, 1.881, 2.62, 1.936 | 0.653, 2.745, 1.862, 2.59, 1.918 |

The whole chain with it (verify 20 of 20; `check.py`: the body 0.13 mm at most from subd.js, the rest 0.001, the cameras within 0.008 px; the kit's tests pass): **outlines** the 360° 9.58 → 9.32 mm (95th 24.68 → 24.07), the gallery 02 7.6 → 7.3, the others within 0.1. **Lines** (blender/measure/lines.py, recall): the hood at the cowl (R4) 0.43 → 0.46, the others within 0.02. **Stripes** through 02 (the bench, `zebra`): the cowl's band a little calmer; the knot at the A-pillar's foot remains, a small closed ring where it was a cusp (sketch: `audit-2026-12-10/zebra-02-cowl-pair.png`). It sits where the seam's straight cut at X −1,080 meets the windscreen's corner: the glass begins at the seam column there, 50–130 mm ahead of the measured base at the corners, and 90 mm behind it at the centre (`AUDIT.md` › 2.4, 45 mm short in the top picture). That is construction, the next step: the seam behind the windscreen's corners, so that the measured base is the panel's edge all the way across.

### The A-pillar on two lines (2026-12-12; PLAN › Phase 2, the A-pillar re-laid, Chief's choice)

Their top picture settles the A-pillar's construction. The fender crest doesn't end at the windscreen's corner: it runs on past it as the A-pillar's outer edge, a slender white strip of steady width, with the windscreen's glass edge inboard of it and the side window's black frame outboard. That is our cage's own topology: row 17 is the crest and the rail, row 18 is where the glass begins. Both rows lay too far inboard up the pillar, 97–146 and 127–172 mm.

On the way here, three things were tried and not kept (PLAN; the code as patches beside the sketch):
- the seam moved back to X −958, which put it on the front arch's rear edge (a fold of 74°);
- row 17 alone held to the glass edge, which left a staircase of faces at the windscreen's corner;
- the hood crease ended at the corner, which left a spike at the cowl.

**The outer edge, measured.** `a_outer_R` in cowl.json (seeds-cowl.json): the pillar's white against the side window's frame, crossed between 02 and 06 as a_glass_R is, since from the front (03) the pillar runs back along the line of sight. It has 95 points, with the two readings meeting within 0.10 px at the median. Drawn into 03, which plays no part in the crossing, it lies 2.7 px (3.4 mm) from the line there. Our surface lay about 50 mm inside it.

**The construction.** The default since Chief kept it, 12 December:
- **nose.mjs:** the seam's rows 0–17 stay on the loft's section at X −1,080, behind the arch; row 17 is the crest's end. Row 18 is the windscreen's corner: the mean of the measured base's two ends, which lie 24 mm apart with the right's mirrored. Rows 19–22 follow the measured base to the centre plane, and rows 17–22 are held there as cage points (weight 40). In the joined fit almost no limit point is the seam's alone, so the seam's own hold couldn't. nose.json says `cornerSeam`. `--no-ws-corner` leaves it out.
- **side.mjs:** row 18 starts and is held on the windscreen's glass edge, from the corner up a_glass_R mirrored. Row 17 starts and is held on the outer edge, a_outer_R mirrored, and ahead of it on a line from the seam's crest, outboard of the corner. Rows 15–16 lie between the belt and row 17. Columns for rows 18–22 start from the seam's own X. The foot needs no glass of its own (A_FOOT). side.json says `pillar`. `--no-pillar` leaves it out.

The faces are labelled as along the rest of the car: the side window to row 17, the pillar between 17 and 18 in paint, the glass from 18. With both options off, nose.json and side.json are byte for byte the code's before them.

The sketch's render.py drops the front pillar mask (6 December, ledger #20) when side.json says `pillar`. That mask faked a slender strip on the old wide band; on the real one it lands at grazing angles and speckles. `P5_PILLAR_MASK=1` keeps it.

| The whole chain, from the committed files | e1167a7 | The pillar on two lines |
|---|---|---|
| Outline, the 360° | 9.32 mm | 9.0 mm (95th 24.07 → 23.0) |
| Lines, R12 A-pillar far side (recall / F) | 0.57 / 0.64 | 0.72 / 0.76 |
| R13 A-pillar near side | 0.62 / 0.68 | 0.77 / 0.79 |
| R1 fender crest and cowl | 0.52 / 0.59 | 0.44 / 0.53 |
| R4 hood at the cowl | 0.46 / 0.48 | 0.43 / 0.46 |
| Whole views, F (V01–V06) | .71 .64 .67 .60 .55 .57 | .70 .65 .67 .59 .56 .59 |
| The cage's worst bend next to the seam | 17.3° | 15–19° |

Verify passes 20 of 20. `check.py` finds Blender's surfaces within 0.08 mm of subd.js's and the cameras within 0.008 px. The kit's tests pass.

From above, the white strip runs unbroken from the fender crest up the pillar, and the windscreen's corner turns on a curve. In the three-quarter view the pillar is a clean strip, and the grey slabs on the old windscreen are gone (sketch: `audit-2026-12-10/pillar-two-lines/`).

What remains: R1 loses along the pillar's own lines in the side view. Row 17 holds to about 22 mm inside the measured outer edge (scratch fit), against the envelope, so from the side the pillar's lines sit a little low. Closing that is next.

### The rear bumper's U-trim (2026-12-12; PLAN › Phase 3, the rear lower bumper first)

Their rear bumper carries a satin silver trim on the black: from each corner a thin band runs in, steps down a diagonal and runs level across the middle, about 35 px deep there in the rear picture. Ours had none.

It is a pocket like the reflector's, traced in the rear picture (seeds-lamps.json, 05 › `u_trim_top`, `u_trim_bottom`) on a crop with its levels stretched, on the car's left and mirrored. About 350 points on each edge, all met on the body. In the 360° frames the upper edge sits 0.28 px (0.9 mm) from theirs at the median and the lower 0.70 px (2.2 mm). In the rear three-quarter picture the lower edge lies within 1.6 px over 81% of its length. The upper edge is found there over 24% only, 6.2 px off, where the diagonal turns away from that camera.

The pocket says `finish: "trim"`, which lamps.mjs now carries into its panel. The pocket is flush: a grid of 138 × 6 on the body each side. The sketch's build gives such panels their own material, a satin aluminium in the render.

| The whole chain from lamps on, against 221299f | Before | With the trim |
|---|---|---|
| R9, lower bumper (recall / F) | 0.35 / 0.46 | 0.41 / 0.50 |
| R10, bumper corner | 0.49 / 0.52 | 0.50 / 0.54 |
| Whole views, F: rear three-quarter, rear | 0.59, 0.56 | 0.60, 0.58 |

Every other region and view is the same to the hundredth, and verify passes 20 of 20.

The trim reads darker than theirs. The lower rear faces down and away from the studio's lights while their picture lights it; in the body's silver paint it reads the same, so that is Phase 4's (the light), not the trim's. The leg at each corner, the diffuser's step and the plate's recess are the group's next parts.

### The rear bumper's shelf and the underside behind the rear wheel (2026-12-13; PLAN › Phase 3)

Measured silhouette against silhouette in the side picture, their rear bumper is not a ledge standing 100 mm proud (the reading of 12 December, corrected in PLAN). At the shelf's height their tail reaches past ours by 24 mm at most. Behind the rear wheel their lowest outline is the bumper's lower edge, 226 mm high at X 1,926 rising to 328 at 2,380. Ours hung 60–110 mm below it. So the group is two changes on the skin.

**The shelf's silver**, a pocket traced in the rear three-quarter picture (seeds-lamps.json › 04, `shelf_out`, `shelf_in`), with `finish: "paint"`. Its outer edge runs from the lower lip up the corner's leg and along the shelf's top to the band, and reprojects within 0.52 px (1.7 mm) in the 360° frames. Its inner edge was found over part of its length only (2.88 px, 9.2 mm). lamps.mjs learned:
- view 04: its search and check frames in the 360°, near frame 26;
- a crop for its trace picture;
- `oneSide`: a picture that sees one side only mirrors its left lines and pockets in space for the right.

Every committed line and panel comes out as before.

**The underside behind the rear wheel** (side.mjs (e1), the default; `--no-rear-floor` leaves it out, and is then byte for byte the code before). A one-sided hold: no underside point behind the arch may project below their lower edge in the side picture. Each point is held at the height where it would sit on that edge, at its own depth: 883 points, 2.2 mm from it at the median.

| The whole chain, against be03912 | Before | Shelf and underside |
|---|---|---|
| R9, lower bumper (recall / F) | 0.41 / 0.50 | 0.51 / 0.58 |
| R10, bumper corner | 0.50 / 0.54 | 0.56 / 0.55 |
| R11, lamp corner | 0.54 / 0.63 | 0.56 / 0.65 |
| Whole views, F: rear three-quarter, rear | 0.60, 0.58 | 0.61, 0.58 |
| Outline, the 360° (95th) | 9.0 mm (23.0) | 8.9 mm (22.8) |

The other regions stay within 0.02. Verify passes 20 of 20, and the kit's tests pass.

Alone, the shelf cost the rear picture 0.03 in R10. Traced from the three-quarter view it lands as pale wedges at the rear corners, where theirs is dark. With the underside raised, R10 rose past where it was.

Still to do: the rear corners read slightly crinkled from behind, where the one-sided hold lifts points unevenly. The diffuser's dark step and its fins are not modelled.

### The side blade and the sill's shoulder (2026-12-13; PLAN › Phase 3, the sill)

Read column by column in the side picture (01), the blade reads as a gloss black frame around a bright insert. The frame's top climbs a ramp from the sill's shoulder at the front, runs along the doors, and turns down a ramp back onto the shoulder at the rear. The insert comes to a point at each end, at x 1,446 and 2,287 in the picture. The frame's lower edge is the shoulder's crease, which the blade sits on. The shoulder itself, a ledge over a crease about 17 px tall, runs level from behind the front arch to the blade's tip, and from the blade's end to the rear tyre. Until now render.py painted all of this as bands by height, the insert cut square at Y −0.72 and 0.69 m, and black on either side out to the arches.

So it is four pockets traced in 01 (seeds-lamps.json › 01), each mirrored in space for the right side (`oneSide`):
- **blade**, the frame, `finish: "blade"`;
- **blade_insert**, `finish: "paint"`, laid 1.6 mm proud so it lies over the frame: the gallery's look, not the insert's material (below);
- **shoulder_front** and **shoulder_rear**, `finish: "blade"`.

lamps.mjs learned `lift`: how far a pocket's panel lies off the body (0.8 mm unless set). Every committed line and panel comes out as before.

In the 360° frames:
- the frame's top and the shoulder's top reproject within 0.5–1.4 px (1.9–4.9 mm);
- the insert's edges miss by 2.7–3.5 px (10–13 mm), on both sides;
- the crease misses by 2.9–3.3 px ahead of the blade and along its left side, and by 1.0–1.1 px elsewhere.

These misses are not depth. Every camera looks down at the blade by 4–6° from about 11 m away, so a lateral offset of 10 mm moves a level edge less than 1 mm up or down. Drawn over the 360°'s frames 0, 15 and 190, the lines show the cause. Under that studio's darker floor, the area the insert covers is as black as the frame, and the insert's lower edge is not there. The frame's top and the insert's top are. The body above reads light in both.

So the insert is not paint. It reads as the blade's lower face, turned down, catching the gallery studio's white floor. Its top edge lies near the crease where the blade's upper face turns under, and its lower edge is where that reflection ends. The insert pocket stands in for the reflection until the blade's section is modelled. The frame's top face also shows in 01, as a lit band 6–16 px tall on both ramps.

In the sketch's render (not in git), finish `blade` is the cladding's own gloss black at its fitted strength. Over the pockets' span the cladding above the crease is paint, so the pockets alone draw the blade. `P5_BLADE_BANDS=1` brings the old bands back.

| The whole chain, against 7bc0db3 | Before | Blade and shoulder |
|---|---|---|
| R2, sill (recall / precision / F) | 0.68 / 0.88 / 0.76 | 0.71 / 0.94 / 0.81 |
| R5, the blade's front end | 0.49 / 0.65 / 0.56 | 0.50 / 0.69 / 0.58 |
| Whole views, F: side, front three-quarter | 0.70, 0.65 | 0.72, 0.66 |
| Rear three-quarter (recall / precision) | 0.51 / 0.75 | 0.52 / 0.76 |

R3 holds at 0.63 F, and every other region and view is unchanged, outline included. Verify passes 20 of 20, and the kit's tests pass.

The blade alone, with the black left on either side, gave R2 0.78 and R5 0.56. That black ran to the arches as a block cut square at the blade's ends, several times the shoulder's height, where theirs has only its thin ledge. Traced as its own pockets, the shoulder took R2 to 0.81.

Still to do:
- the blade's section (the sweep in PLAN › Phase 3): an upper face and a lower face turned under it, both gloss black, so that our studio's floor lights the lower face where theirs shows the insert; then the insert pocket goes;
- the sill's face below the blade reads as paint, where theirs is dark grey.

### The intake's side blades, crossed in depth (2026-12-13; PLAN › Phase 3, the intake and splitter)

In the front picture (03) the intake's sides are bands of satin graphite: dark from the front, lit in the front three-quarter (02). Each runs from the splitter diagonally up to the opening's black top band. Read row by row in 03, the two sides mirror each other about the picture's centre to within a pixel. The outer edge, where the body ends, runs from (2,421, 1,480) to (2,577, 1,610). The inner edge, where the black opening begins, runs from (2,386, 1,510) to (2,482, 1,610).

Both edges were read again on the car's right in 02, where the right band shows broad and lit, and crossed between the two pictures (seeds-lamps.json › 03 › cross › 02):
- the crossings land within 0.1 px of where they project;
- the outer edge lies 42 mm behind our fitted front, and the 360°'s own depth search agrees to 14.5 mm;
- the inner edge stands 10 mm proud of it, and the search agrees to 1.3 mm;
- in the 360°'s frames both reproject within 0.6–1.6 px.

So the band is inclined, facing outboard and forward. That is why the right band reads broad and lit in 02 and the left narrow and dark.

The band is a set-in pocket (`space: true`, `finish: "graphite"`), ruled between its two crossed edges. lamps.mjs learned two things for it:
- a set-in pocket is ruled between its chains' crossings, where it had used their points on the body (no committed pocket was set in);
- `smooth`: each chain is smoothed along itself first, here over 6 points either side. Unsmoothed, the crossings' depth noise showed as streaks in the band's reflection.

Every committed line and panel comes out as before.

| The whole chain, against 04534ac | Before | Side blades |
|---|---|---|
| R7, intake and splitter (recall / precision / F) | 0.56 / 0.90 / 0.69 | 0.60 / 0.85 / 0.71 |
| Front three-quarter, whole (recall / precision / F) | 0.57 / 0.78 / 0.66 | 0.58 / 0.77 / 0.66 |
| Front, whole | 0.56 / 0.84 / 0.67 | 0.57 / 0.82 / 0.67 |

Every other region and view is unchanged, outline included. Verify passes 20 of 20, and the kit's tests pass.

The precision lost is the bands' brightness. Theirs are lit in 02; ours read near black. A finish twice as light (base 0.75 for 0.36) left them nearly as dark, so it is not the finish. It is what they mirror: their outer edge lies 42 mm behind our fitted front, so ours sit sunk in our body and mirror the cavity's black walls, where theirs face the white studio.

Still to do:
- the intake's surround: our front around the opening stands forward of where the crossing puts the body's edge;
- the grille panel inside, recessed (its depth to be crossed the same way), with its two dividers, slats and the sensors;
- the splitter blade.

### The tail lamp's red blade as a lit band (2026-12-14; PLAN › Phase 3, the lamps)

The corner's red blade, down from the light bar, was a lit tube 10 mm across, traced along its middle. Measured row by row it is a band: 17 px wide in the rear picture (05, 1.03 mm/px there) and 21–22 px in the rear three-quarter (04, 1.19 mm/px). Its two edges, traced in 05 and read again in 04, cross at 0.15 px (seeds-lamps.json › 05 › `blade_out`, `blade_in`; `cross › 04`).
- The band is 24–25 mm wide at every height from 760 to 910 mm.
- Its width runs 43° between across the car and along it: the face sits on the corner's chamfer, facing back and out.
- Its outboard edge stands 23.5 mm proud of our body, its inboard edge on it.
- In the 360°'s frames both edges land within 0.3–1.8 px.

It is a set-in pocket ruled between the crossings (`space`, `smooth: 4`) with `finish: "lit"`. In the sketch (not in git) that finish is the tail lamps' own light, and render.py's lamp pass now takes any part in that material, not only the tubes.

The line scores read the plain renders, without the lamp pass. There our lit tail parts are the dark lens the pass covers, while theirs are bright red. So the band was scored both ways, each against 58b44ec scored the same way:

| | Plain | With the lamp pass laid over |
|---|---|---|
| R8, tail corner (F) | 0.58 → 0.60 | 0.56 → 0.58 |
| R10, bumper corner | 0.55 → 0.56 | 0.55 → 0.56 |
| R11, lamp corner | 0.65 → 0.66 | 0.66 → 0.67 |
| Rear three-quarter, whole | 0.61 → 0.62 | 0.62 → 0.62 |
| Rear, whole | 0.58 → 0.59 | 0.60 → 0.61 |

No F falls anywhere; in the side and top views, where the band shows a little, recall or precision moves by 0.01. Verify passes 20 of 20, the kit's tests pass, and every committed line and panel comes out as before.

Still to do:
- the blade's break, a short gap about a third of the way down (one band here);
- the smoked lens round the corner, dark red-black, with its comb of about 20 short lit slats down the side face. It shows broadly in 04, and we have none of it.

### The tail lamp's smoked lens and its lit slats (2026-12-14; PLAN › Phase 3, the lamps)

Outboard of the red blade, their tail lamp is a smoked lens round the corner, dark red-black, with a comb of short lit slats down it.
- In the rear picture it is a dark strip 19 px wide; in the rear three-quarter it spans 56 px between its outer edge and the blade.
- Its outer edge, onto the paint, traced in 05 and read again in 04 (seeds-lamps.json › 05 › `lens_out`), crosses at 0.16 px. It stands 23.5 mm proud of our body, and in the 360°'s frames it lands within 0.15 px (0.5 mm).
- The lens between that edge and the blade's outer edge is 71–72 mm wide, its width running 68° from across the car: a face turned mostly to the side.

It is a set-in pocket ruled between the two crossings (`lens`, `finish: "smoked"`). The slats are not separate parts but a pattern on it, read in 04: 19 of them from the bar to the blade's foot, each lit over 45 % of its pitch and from 0.27 to 0.86 of the way across from the lens's outer edge. In the sketch (not in git), build.py gives a ruled panel its own coordinates (u along its chains, v across), and render.py's lamp pass lights the slats at those positions in the tail lamps' red, holding the lens out between them. In the plain render the lens is its dark red-black, as the lit tubes are.

Against 733ce8b, scored plain and with the lamp pass laid over:

| | Plain | With the lamp pass |
|---|---|---|
| R8, tail corner (F) | 0.60 → 0.65 | 0.58 → 0.65 |
| R11, lamp corner | 0.66 → 0.71 | 0.67 → 0.72 |
| R9, lower bumper | 0.58 → 0.59 | 0.58 → 0.59 |
| R10, bumper corner | 0.56 → 0.57 | 0.56 → 0.57 |
| Rear three-quarter, whole | 0.62 (recall +0.01) | 0.62 → 0.63 |
| Rear, whole | 0.59 → 0.60 | 0.61 (recall +0.01) |

No F falls anywhere. Verify passes 20 of 20, the kit's tests pass, and every committed line and panel comes out as before. The plain score gains almost as much as the one with the lamp pass, so most of the gain is the lens itself, dark where our skin was paint.

Still to do: their lens runs on below the blade's foot, to about 1,190 px in 04, where ours stops; and the blade's short break, a third of the way down.

### The tail lamp finished: the lens below the blade, and the blade's break (2026-12-14)

Below the blade's foot their lens runs on as a dark red strip down to the bumper's top edge, its inner side by the vent's frame, with no slats.
- It is traced in the rear three-quarter (seeds-lamps.json › 04 › `lens_low_out`, `lens_low_in`) and read again in the rear picture (`cross › 05`). From behind it faces almost square to the side, so the rear picture's rays graze it and all 33 traced points there were left out; the rear three-quarter sees it squarely, and the crossing needs only a trace in the second view.
- Its outer edge crosses at 0.18 px and lands within 0.50 px in the 360°'s frames.
- Its inner side is dark red against black, too soft for the tracers: it is read by hand, row by row, where the red ends, and lamps.mjs takes such a line as its seeds (`tracer: "seeds"`, joined at 1 px). It crosses at 0.09 px. The 360°'s check reads it at 0.00 px, which proves nothing: that check re-traces with the line's own tracer, and a `seeds` line returns its own points.
- Built as a ruled pocket (`finish: "smoked-plain"`): the lens's dark red-black without the slats. Its inner side lies 7 mm behind our body, so in the rear three-quarter our paint covers part of it; that is our corner's shape, the folds traced to the lamp pocket's crease (PLAN).

The blade's break, read in the rear picture at rows 999–1003.5 (red falls to nothing across the band), is 856.2–862.1 mm high, interpolated along both of the band's crossed edges. The sketch's lamp pass holds the lamps' light out from 856.5 to 861.5 mm; the light bar, the only other lit tail part, runs higher. (Corrected the same day: first given as 844.5–849.0 mm, from a camera built with its small correction applied twice. The scores below were measured again with the break where it is, and are the same.)

Against a290ce1, plain / with the lamp pass:

| | Plain | With the lamp pass |
|---|---|---|
| R8, tail corner (F) | 0.65 → 0.66 | 0.65 → 0.67 |
| R9, lower bumper | 0.59 → 0.60 | 0.59 → 0.60 |
| R10, bumper corner | 0.57 → 0.58 | 0.57 (recall +0.02) |
| R11, lamp corner | 0.71 → 0.72 | 0.72 → 0.73 |
| Rear, whole | 0.60 (recall +0.01) | 0.61 → 0.62 |

No F falls anywhere. Verify passes 20 of 20, the kit's tests pass, and every committed line and panel comes out as before.

Over the tail lamp's four steps (14 December), against 0b9ec8f: R8 0.58 → 0.66 F plain, R11 0.65 → 0.72, R9 0.58 → 0.60, R10 0.55 → 0.58, the rear view 0.58 → 0.60.

### The headlamp chevron's lit strip as one line, read in the front three-quarter (2026-12-14; PLAN › Phase 3, the lamps)

Their chevron's lit strip is one L: down the outer side from the tip, round the corner where it wraps the fender's turn, and along the bottom to the inner end. Ours was two lines read in the front picture (03), the bar and the upright, and in the front three-quarter (02) only the bar's inner half showed:
- The front picture foreshortens the corner into about 15 px, where the front three-quarter opens it out to 160 px. Traced in 03, neither line reached it.
- The upright had been crossed with 02 at 23 mm behind our body, and drawn there. The recess's back panel near it sits at 3.5–4.8 mm and the opening's wall stands along the pocket's edge, which the strip hugs; from 02 the wall hides it. Their clear lens has no such wall.
- Traced as one line in 03 and met on our body from there, the corner fell 170 px inboard of theirs in 02: those 15 px in 03 meet our fender's turn wherever our body is, not where their corner is.

So the strip is read where it is seen best: traced in 02 (seeds-lamps.json › 02 › `chevron_drl`, a new view), met on our body from 02, all 193 points, none grazing, and mirrored in space for the other lamp. In the 360°'s frames it lands within 0.42 px (1.3 mm), the mirrored side within 0.64 px (2.0 mm). It is drawn on the body, which stands in for the clear lens there (`surface: true`, new in lamps.mjs: a lit line so marked is drawn where it is seen even if crossed deeper). The two 03 lines stay as lines but are no longer drawn as tubes, so the upper recess no longer deepens near them. lamps.mjs learned view 02's search and check frames and its trace crop; build.py (the sketch, not in git) takes the front lamps' lit tubes from 02's lines too.

Against 2c9a90f's model (40a3f20), plain and with the lamp pass alike:

| | Before | After |
|---|---|---|
| R6, headlamp (recall / precision / F) | 0.73 / 0.83 / 0.78 | 0.76 / 0.84 / 0.80 |
| R4, hood at the cowl | 0.43 / 0.50 / 0.46 | 0.47 / 0.53 / 0.50 |

R4 takes in the chevron's tip in 02. No F falls anywhere (R10 rises 0.01 with the lamp pass). Verify passes 20 of 20 and the kit's tests pass. Changed, against the commit: the four old strip lines (now unlit) and the two upper recesses; every other line and panel comes out as before.

Still to do in the headlamp: their lens is a smoked grey showing the projector, ours black; the two small square lamps at the chevron's tip; the lower module's vertical strip, short in ours.

### The headlamp's corners: the strips turn square, the pockets reach their corners (2026-12-14; PLAN › Phase 3, the lamps)

Chief, beside theirs in the front picture (03): ours was still off in its lines, the curves most of all. Read side by side, on a 10 px grid at ×4, three things made it so:
- Both lit L's turned a round corner where theirs turn almost square. Two causes stacked: the seeds stepped round the corner in three or four points (the chevron's chord (1700, 1147) to (1715, 1154) in 02), and the tube's rings stood every 6 mm with the one nearest the corner neither on it nor mitred, so the subdivision rounded it over the band's width.
- The pockets' edge tracers stop a few px short of each corner, and the outline joins the end of one line to the start of the next with a chord. The upper pocket's tip was cut 15 px short, its knee, its tall part's top corner and its heel chamfered (the bottom edge stopped 40 px before the heel), and the lower pocket likewise at its tip, top corner and knee.
- In 03 the chevron's upright stood 17 px outboard of theirs (on their black border, not their strip). That is depth: traced in 02 and drawn on our body, where the strip lies 15–18 mm deeper along 02's rays (03 › upper_drl_v, crossed with 02, falls within a px of 02's trace).

What changed:
- Each strip turns its corner at one seed, where its two legs' lines meet: the chevron at (1702, 1152.4) in 02, the lower module at (1717.8, 1215.8). The lower module's strip (`module_drl`, traced in 02 from its seeds, as the chevron's now is) is drawn for the first time; its two 03 lines are kept as lines and no longer drawn, as the chevron's were.
- A lit line marked `sharp` (lamps.mjs › tubesOf) puts a ring exactly on each corner (35° or more within 3 mm), mitred so the band keeps its width round it, with a ring 1.5 mm either side square to its own leg. The module turns 99° there, the chevron 40° (its upright lies on the raked face, so in space the legs open wide; in 03 they read as an L).
- Each pocket's chains run through its corners: short `corner` pieces (seeds-lamps.json › 03, ten of them) from the end of one traced line through the corner to the start of the next, read on the grid. A corner piece takes its depth from its neighbours in the chain (a corner of two edges is not an edge the 360°'s frames can place). The other lamp's pieces are the mirror, as its seeds are.
- A recess pushes its housing back behind the lit lines read in another view too (the strips read in 02), by where they fall in the picture.

Against c8a15d5, plain and with the lamp pass alike:

| | Before | After |
|---|---|---|
| R6, headlamp (recall / precision / F) | 0.76 / 0.84 / 0.80 | 0.80 / 0.84 / 0.82 |
| R4, hood at the cowl | 0.47 / 0.53 / 0.50 | 0.48 / 0.53 / 0.50 |
| Front three-quarter, whole (V02) | 0.66 | 0.67 |
| Front, whole (V03) | 0.67 | 0.68 |
| Side, whole (V01) | 0.72 | 0.73 |

No F falls plain. With the lamp pass, R10 (the rear bumper's corner, in 05) reads 0.58 → 0.57: the tail's tubes, recesses and panels are byte-identical to c8a15d5's, and the 05 renders differ only by speckle at the tyre's edge (21/255 at most); c8a15d5's own entry above saw R10 rise 0.01 with the pass. Verify passes 20 of 20, the kit's tests pass, shut.json is unchanged. The lit strips against theirs as masks at 1920 (brighter than 235): in 02 their IoU rose 0.52 → 0.65 (outline 1.90 → 1.56 px), the front picture's left lamp 0.44 → 0.49; the lamp Chief compared, 0.40 either way.

Tried, not kept (patches in the sketch, `audit-2026-12-10/lamps-geometry/`):
- The chevron drawn at its crossed depth along 02's own rays (02 unchanged by construction, the housing cleared along each point's line of sight from 02). In 03 its upright moved onto their strip (V03 0.69; the strip's IoU on Chief's lamp 0.40 → 0.44), but in 02 the recess's opening wall, which stands along 03's rays, hid most of it: R6 0.81, R4 0.50 → 0.49. The README's last entry met the same wall.
- The other lamp's corner pieces fitted to its own traced ends (moved, turned and scaled to meet them) rather than mirrored: R6's recall fell 0.80 → 0.79 and its housing outlines worsened (03 7.3 → 10.4 px, 02 7.4 → 8.3); its traced ends are less sure than the mirror.

What the lines can't do, and next (Chief's question: the tutorial places vertices; why traced lines?): a blueprint is orthographic, so a vertex on its outline is right in that plane; our pictures are photographs, where a vertex placed on a line fixes only its ray, which is the upright's 17 px. The lines' remaining errors are of that kind, and of the ends of traced lines. The body is already vertices fitted to the pictures (a cage); the lamps are not. Next, Chief's choice: each lamp as a small cage of vertices (the upper housing's five corners, the strip's ends and corner), fitted to every picture at once, the other lamp its mirror. A first prototype (`cage.mjs`, in the sketch) fitted by matching the nearest edge held to 1–1.8 px median in every view against 2–4 px for the traced outline, but by eye it bowed the foot's edge onto another line: round a black lamp on a silver body the nearest edge is ambiguous. The cage's next form fits regions (inside the outline dark, outside bright), with the corners held near the body.

### The headlamp's other lamp: two edges mirrored, not traced (2026-12-14; PLAN › Phase 3, the lamps)

The cage prototype (above) fitted each headlamp alone to about 1 px, but the two fitted lamps then differed by ~10 mm, which a symmetric car can't do; the same 4–7 px left/right offset had shown in 03 for both strips and both housings. Chief's choice: check the front camera (03) first. The test (the sketch's `audit-2026-12-10/lamps-geometry/mirror03.mjs`): a corner on one lamp and its twin on the other are one point seen by 03 and by 03 mirrored across the centre plane; the corners as intersections of straight lines fitted to both lamps' traced edges. 03 stands ~20 mm off the centre plane, so that pair has a 41 mm baseline and can't weigh yaw; what it does say is whether the twins are mirror images about one column, and where both lamps' edges were traced cleanly they are, to within a pixel (the tall part's top inner corner 0.18 px, the lower lamp's top corner 0.59, its knee 0.06; midpoints at u 1919.3–1921.0). The pairs that missed were built on the picture-left lamp's upper outer edge (midpoints 1925.5): drawn over the picture, its tracer had taken the white strip's edge for the housing's (the black border there is 3–4 px, the strip's edge nearer and stronger), ~5 px inboard, and its bottom edge the same. Camera 03 is not the cause; one traced edge is. (The picture-right lamp's top edge reads ~2.5 px high at the knee; left as it is, since mirroring it would carry that onto the lamp R6 scores.)

So the upper pocket's outer and bottom edges (seeds-lamps.json › 03 › `upper_outer`, `upper_bottom`) are now `mirror` lines: the other lamp's is the line mirrored, drawn into the picture and met there, not moved onto an edge (lamps.mjs). That is the lamp the front three-quarter (02) shows and R6 scores.

Against c8a875a, plain and with the lamp pass alike: R4 0.50 → 0.51 F (precision 0.53 → 0.54); nothing else moves, no F falls. Verify passes 20 of 20, the kit's tests pass. In 03 that lamp's housing outline lies 6.1 px from theirs at the median where it lay 7.3.

### The headlamp as a fitted cage, and dark recess walls: tried, not kept (2026-12-14; PLAN › Phase 3, the lamps)

Both measured against 8346964 and left out; their code, patches and comparison sheets are in the sketch (`audit-2026-12-10/lamps-geometry/`: `cage-stage1/`, `07-cage-upper-tried.patch`, `08-dark-walls-tried.patch`).

**The upper housing as a cage.** `lampcage.mjs` (in `cage-stage1/`) fitted the upper headlamp's housing as five corners (tip, knee, the tall part's two top corners, heel) joined by quadratic segments, the other lamp its mirror, to nine pictures at once (03's two lamps, 02, six of the 360°'s frames), by region: along the projected outline, just inside should be lamp (darker than 60 or brighter than 240) and just outside paint; the corners held loosely where read in 03 and near the body. The pocket then took its outline and depths from the cage (lamps.mjs: a pocket naming a cage). By the fit's own judge (the median distance from its outline to the edge of their lamp) it moved toward theirs in every picture but one: 02 4.2 → 3.0 px, 03's mirrored lamp 3.8 → 2.4, the 360°'s frames to 2.0, while 03's traced lamp went 1.0 → 2.0. On the gate R6 fell 0.82 → 0.81 and R4 0.51 → 0.50. One shape for both lamps splits a 2–4 px disagreement between 03, 02 and the 360°'s frames, and where it shows is the bottom edge: the strip ends up on it, where theirs has a thin black border below. Fitted to each lamp alone, the cage held to ~1 px in 02 and 03, but the two lamps then differed by up to ~10 mm, which a symmetric car can't. The disagreement is between the pictures' cameras (02, the 360°'s) and 03, not in 03 itself (the camera test above).

**Dark recess walls.** A recess's walls are the body's paint (build.py's `wall_mat`, 0.62). The headlamps' were made the housing's black (seeds: a pocket's `walls: "dark"`): F unchanged everywhere (R7 and the front view's recall +0.01), and by eye no change. The grey inside our headlamps is not the walls: it is the housing itself, near-black but glossy (roughness 0.08), mirroring the bright studio, where theirs reads black.

Still to do in the headlamp: the strip's upright at its depth (15–18 mm behind the lens) without the recess's wall hiding it from 02; the housing's look (black, not the studio mirrored); the two small square lamps in the tall part.

### The upper headlamp under a glass lens, its strip at its depth (2026-12-15; PLAN › Phase 3, the lamps)

In the front picture (03) the chevron's upright sat on the outer edge of the lamp's black tall part, 17 px out from theirs: it was drawn on our body, where their strip lies 15–18 mm behind its clear lens (03 › upper_drl_v, crossed with 02, falls within a px of 02's trace). Drawn at that depth it had been hidden from 02 twice (README above). Found on the way:
- Before 8346964, 53 of the upright's 120 points lay outside the opening as 02 sees it (the picture-left lamp's outer edge was traced along its strip, ~5 px in); after it, all 475 of the strip's points lie inside.
- Blender's own ray cast from 02 (the sketch's `audit-2026-12-10/lamps-geometry/raycast02.py`) then found what still hid it: the opening is a closed prism of 03's rays through the pocket's outline, 60 mm in front of the body to 12 mm behind it, and Blender's exact Boolean closes the hole with the prism's back face. That floor stood 12 mm in, behind the housing as long as the housing was shallower, and in front of a strip at 17 mm. lamps.mjs's own ray test never saw it, since the floor is made in Blender.

What changed, the upper headlamp only:
- The opening's floor (seeds › 03 › pockets › upper: `floor: "behind"`) stands 6 mm behind the housing, at least 12 mm behind the body, so it never hides what lies inside. Every other pocket keeps 12 mm; the tail's renders don't change.
- The chevron's strip (02 › chevron_drl: `deepFrom: "03:upper_drl_v"`) goes back along 02's rays to the crossing's depth where the crossing falls on it (69 of its 475 points, 17 mm at the median), keeping that depth above the crossing and easing to the body along the bar; its mirror likewise. 02 sees it where it was traced; 03 where the crossing says. The housing goes back behind each point's line of sight from 02 (lamps.mjs: DEEP_SIGHT, DEEP_REACH, DEEP_CLEAR; their reach and clearance don't move the gate, below).
- The lamp is under a lens (`lens: true`): the pocket's panel, on the body 0.8 mm proud, is laid over the opening as clear glass, and the housing and walls take the lamp's black inside; in the sketch, build.py places it and render.py draws it as thin glass (seen through, mirroring by Fresnel at 1.52, as the car's windows) and the housing under it with no coat of its own, where before the housing's own clear coat stood in for the lens and mirrored the studio grey.

Against 8346964, plain and with the lamp pass alike:

| | Before | After |
|---|---|---|
| Front, whole (V03) | 0.58 / 0.82 / 0.68 | 0.59 / 0.82 / 0.69 |
| R6, headlamp (02) | 0.80 / 0.84 / 0.82 | 0.79 / 0.84 / 0.81 |
| Side, whole (V01) | 0.73 | 0.73 (precision 0.86 → 0.85) |

R6 falls 0.01, its recall: Chief accepted that trade (15 December) for the front view and the look in both. In 02 the strip lies exactly where it lay (along its own rays) and nothing hides it (Blender's ray cast across its width finds the strip first, ±2.5 px), but inside the cavity its edges read a little softer than on the body, where it caught the studio; three ways of clearing the housing behind it (reach 3 or 1.5 radii, clearance 2 or 1 mm, the whole line of sight or its end only) each scored R6 0.81, and so did the lens. The lit strips against theirs as masks at 1920: in 03 the lamp Chief compared 0.40 → 0.44 IoU, the other 0.49 → 0.57; in 02 0.65 either way. The housing in 02 reads black now, as theirs. Verify passes 20 of 20, the kit's tests pass, shut.json is unchanged.

Still to do in the headlamp: the lower lamp under a lens (its pocket holds the vent under it too, which is open, so the two come apart first); the two small square lamps in the tall part.

### The lower headlamp under its lens, the vent under it apart (2026-12-15; PLAN › Phase 3, the lamps)

The lower lamp's pocket held the lamp and the open vent under it as one dark shape, so it couldn't go under glass. Read on a 5 px grid at ×8 in the front picture (03), the lamp ends on a thin line from the knee (2668, 1289) to (2714, 1286), under the end of the lit strip's upright (2737.5, 1292.5) to the outer side at ~1295; the vent's gills start below it. So the pocket is two (seeds-lamps.json › 03):
- `lower`, the lamp: its top edge and corner as before, its outer side down to that line (`lower_outer_lamp`), and back along the line (`lamp_sill`) and its bottom edge; under a lens (`lens: true`, `floor: "behind"`), as the upper lamp.
- `vent`, the vent: the line (`vent_sill`), the outer side below it (`lower_outer_vent`) and the vent's inner side (from the knee, `vent_knee`); an open recess, as the vent always was.

On the other lamp the tracer found only a point of the lamp's new outer side, so it is the first lamp's mirrored (`mirror`), as the upper lamp's outer and bottom edges are. A housing under a lens now stands at least 2 mm behind the body (lamps.mjs): the lower lamp's outer side, read along 03's rays as they graze the fender's turn, measured up to 23 mm proud of the body, which would put the housing in front of the glass. The upper lamp's housing, which met the body at its edges, sits 2 mm in there too.

Against dd49c26, plain and with the lamp pass alike: R6 0.81 → 0.82 (precision 0.84 → 0.85); the side view's precision 0.85 → 0.86 at the same F; nothing else moves, no F falls. R6 is back where 8346964 had it, with both headlamps under glass and the chevron's strip at its depth. Verify passes 20 of 20, the kit's tests pass.

Still to do in the headlamp: the two small square lamps in the upper lamp's tall part.
