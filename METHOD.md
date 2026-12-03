# The method: a model from its figures

How we made the phone (Turn) and the laptop (MacBook Neo) on 17 November 2026, written down so the next model, an object or a modern building, starts where they ended.

In one line: **read the published figures, label every number with where it came from, build one model in real units from them, draw and light that one model, and check it against the figures, not against itself.**

---

## 0 · Before you start

1. **Name what it is for.** A landing page's hero, a fitting room, a study, a file for Blender. The purpose decides how much detail is honest to build.
2. **Gather the sources, numbers first.**

   | For | Look for |
   |---|---|
   | A product | The maker's dimensional drawing (Apple publishes accessory and developer drawings), its tech specs page |
   | A building | The architect's published plans, sections and elevations; a monograph; a competition board; a public planning application; a drawing set on a publisher's site |

3. **Take the numbers, never the drawing.** We keep no copy of anyone's drawing, use none of its linework, and use no maker's or architect's name or mark as ours. The page may name the thing once, to say where the figures come from.
4. **Start a sketch, not an integration.** A scratch page Chief can try, each option its own frame. It moves into a product only when Chief says so.

---

## 1 · The figures

Every number the model uses is written once, at the top of `model.js`, with its source:

| Label | Meaning | Example |
|---|---|---|
| **SHEET** | Printed on the published drawing | the laptop's 297.55 × 206.39 × 12.75 mm |
| **SPECS** | From a published specification | the display's 2408 × 1506 pixels at 219 ppi |
| **DERIVED** | Arithmetic on SHEET or SPECS | the lit area, 279.28 × 174.67 mm |
| **SCALED** | Measured off a drawing that prints no figure; say how accurate | the lid's 3.70 mm edge, to a few tenths |
| **RECON** | Reconstructed from photographs through solved cameras; its accuracy is required | a car's hood line, placed by six neighbouring frames, to 4 mm |
| **EST** | Ours. Not a published figure | the keyboard's layout, the hinge's shape |

- The kit's `figures({ KEY: [value, 'SHEET', 'note'] })` refuses a figure without a known source. A fourth entry is its accuracy, ± in the model's units: `[912, 'RECON', 'note', 4]`. A RECON figure without one is refused (`node kit/figures.test.mjs`).
- Write down what you can't read. The laptop's README keeps a *1.50* on Apple's sheet that nobody understood, and the model doesn't use it.
- Say which side is which, and how you know. A drawing in third-angle projection puts the ports on the other side from what you'd guess.

## 2 · One space, in real units

- **Objects in millimetres, buildings in metres.** Never scale to look right.
- **One frame for the whole model.** The kit: X to the right (east), Y up, Z toward the viewer (south). A plan loop is `[x, z]`. The laptop used plan coordinates `(u, v)` and one function, `P3`, to put them in space.
- **Moving parts turn about the drawing's own axis.** The laptop's lid is built closed, then hung on the hinge axis the sheet gives (2.94 in, 7.95 down).

## 3 · Geometry, from the figures

**For an object** (the laptop and the phone are the worked examples):

- **The outline in plan:** the sheet's corner points, through a centripetal Catmull–Rom spline, mirrored four times, joined by straight sides.
- **The edge in section:** the sheet's profile points, so the body is rings of the outline drawn in by the profile at each height.
- **Details as flat faces and prisms** on the body: ports, keys, feet, lenses, each placed by its figure.
- Inside parts the maker doesn't publish are EST. Draw them only so the model works (the lid has to turn without meeting the base).

**For a building** (the kit's starter is the worked example; `BUILDINGS.md` has the rest):

grid → levels → slabs → structure → envelope (walls with openings, glazing) → roof → site.

The kit gives `prism` (a plan loop extruded between two heights, with holes), `box`, `wall` (a wall with true openings) and `pane` (glass in an opening).

## 4 · Drawn: one model, every view

- The phone's line drawings (a flat sheet and a turning view) come from the **same generators** as its render, and a check holds them within half a pixel. A later idea then costs a view, not a rebuild.
- The kit's **Drawing** mode draws white faces with their edges in ink; hidden edges stay hidden.
- The kit's **cuts** (a plan at 1.2 m, a section through the middle) show every cut solid in **poché**: its inside is drawn in ink, so a cut wall reads filled.

## 5 · Surfaces and materials

- **Draw a material from how it's made, then judge it by how it answers a lamp.** Knit is yarn crossing, flax is layers pressed, turned metal is a lathe's rings.
- Paints and finishes are ours, named by us; none is the maker's.
- Craft notes are in `LESSONS.md`. In short: roughen any coat a point lamp will hit, deepen a body that has no metal in it, and turn the room down for polished metal.

## 6 · Light

- **Light is optics, not paint.** An edge shows the lamp because the edge reflects it. No band, glow or halo is laid on.
- **Objects:** a studio drawn in code (soft lights round the camera, tall strips to the sides) for reflections, and **a lamp the pointer carries**.
- **Buildings:** the **sun**, placed by latitude, date and hour, and turned by the plan's true north, casting real shadows. Add a sky.
- **The camera is orthographic.** Products and architecture are read in true proportion, and it makes the screen trick below exact.

## 7 · Check it against the figures

- `verify.mjs` opens the page in headless Chrome with Metal (real WebGL) and measures **the model's own points** against the **published figures, written as numbers**. Never compare a variable with itself.
- Measure what a figure means. The laptop's gap is read from two real surfaces; the starter shoots rays through its windows to prove they are holes.
- Every view draws; the drawing has ink; the OBJ is whole; there are no console errors.
- **Then look.** Passing checks aren't the same as looking right. Read the screenshots; the poché was found missing by looking, not by a check.
- Write the last run's result and what was **not** tested in the README (a hand on it, a real phone, frame rate, other browsers, the OBJ in Blender).

## 8 · Out of the page

- **OBJ:** `stage.obj()`, in the model's units, Y up, one object per part, for Blender or any 3D tool.
- **A web page on a screen** (the phone and laptop): the screen holds a real `<iframe>` at the device's own CSS size. An orthographic view of a flat plane is an affine map, so **three projected corners give one CSS `matrix()`** that lays the page on the glass at any angle. The page is screen-blended over the rendered glass under a black layer at 55%; nothing is painted. It shows only while the glass faces you. (`sketches/phone-screen-2026-11-17/NOTES.md`)

## 9 · Keep the record

- A README per model: open it, every figure and its source, checked, not resolved, credits and limits (`kit/starter/README.template.md`).
- Before a risky stage, keep the page as it was (`index.before-<stage>.html`, as Turn's `reservoir/tools/` does).
- When a model is shown on a product page, cut the product's engine from the model with a build script, never by hand (Turn's `build-engine.py`, the Gallery's `build-devices.py`).

---

## Start one

```
cd ~/Developer/xi-3D
sh kit/new-model.sh <name>          # makes models/<name>-<date>/ from the starter
open models/<name>-<date>/index.html
node models/<name>-<date>/verify.mjs
```

Then replace the fixture: the figures first, then `build()`, then the materials, the views, and `EXPECT` with the published figures. Last, the check's section 4, which holds the model to them.

For an object, read the laptop's `model.js` beside the starter: its edge profile, rings and lid are the object half of the method.
