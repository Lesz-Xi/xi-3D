# xi-3D

Models built from their published figures: the method, a kit to start from, and the models made with it.

It began on 17 November 2026 with a phone (Turn) and a laptop (MacBook Neo), each built in millimetres from the maker's drawings, lit, and able to run a real web page on its screen. On 23 November the work was gathered here so the next model, a product or a modern building, starts from it.

## Read first

| File | What it is |
|---|---|
| `METHOD.md` | The workflow, step by step: figures, one space, geometry, drawings, materials, light, checks, export |
| `BUILDINGS.md` | What changes for a building: sources, grids and levels, walls with openings, plans and sections, the sun |
| `LESSONS.md` | What the phone and the laptop taught: Chief's taste rules and the craft notes |

## Start a new model

```
cd ~/Developer/xi-3D
npm install                          # once: the checks' headless-Chrome driver
sh kit/new-model.sh <name>           # makes models/<name>-<today>/ from the starter
open models/<name>-<today>/index.html
node models/<name>-<today>/verify.mjs
```

## What's here

```
xi-3D/
├── METHOD.md, BUILDINGS.md, LESSONS.md
├── kit/
│   ├── core.js              the shared parts: figures with sources, curves, the mesher, prisms, walls with openings,
│   │                        the studio, the sun, the orthographic stage (render, drawing, cuts with poché), measuring, OBJ
│   ├── three.bundle.js      three.js r179 (MIT; its notice is in the file)
│   ├── compare.js           a model held against photographs through their solved cameras: its outline against the picture's, in pixels, and a sheet of the difference; no GPU (2026-12-03; check: node kit/compare.test.mjs)
│   ├── subd.js              a surface as a cage of faces, subdivided (Catmull–Clark, with edges of any sharpness, mirrored about a plane); every point a fixed mix of the cage's points, so fitting is linear (2026-12-03; check: node kit/subd.test.mjs)
│   ├── see.js               what a picture shows, measured: a mask's outline traced to a fraction of a pixel, a picture's edges placed in space by its neighbours, cameras solved from points in space against a picture's edges, and lines traced from a few seeds and crossed between two pictures (2026-12-03; check: node kit/see.test.mjs)
│   ├── tools/mask.swift     the subject of a picture as a mask, by macOS's Vision (built on first use into tools/bin/)
│   ├── measure.js           measuring from pictures: a pinhole camera, cameras and points solved together (Levenberg–Marquardt), triangulation, each answer's uncertainty (2026-12-03)
│   ├── fonts/               Switzer; Paper Mono (SIL OFL 1.1, licence beside it)
│   ├── starter/             a new model begins as a copy of this: viewer, model (a pavilion fixture), check, README template
│   └── new-model.sh         copies the starter into models/
├── models/
│   ├── laptop-macbook-neo-2026-11-17/   the laptop: model.js, viewer, check (29 of 29), shots
│   └── phone-turn-2026-11-17/           Turn: its landing page, and reservoir/, the whole phone sketch the model lives in
│   └── pen-ductus-2026-11-25/           Ductus No. 1, a fountain pen: model, viewer, a sheet of ten frames, check (40 of 40)
│   └── polestar-5-2026-12-03/           the Polestar 5, phase 1 (measured): the gallery's six cameras and the 360°'s 200 solved, points to a few mm, its profile, plan and belt measured, the first sketch held to them
├── research/
│   └── precision-2026-12-03/            why the Polestar 5 sketch isn't the car: the report (the gaps, Raven, Formas and their kind, five probes run here) and the plan that follows; probes/ holds the scripts
├── sketches/
│   ├── phone-screen-2026-11-17/         a web page live on the phone's screen; how the one-matrix method was proved
│   └── device-preview-2026-11-17/       the fitting room on our devices, as first sketched (superseded)
└── history/
    ├── WALKTHROUGH-2026-11-17.md        the day's walkthrough, as written in the Lab
    └── loop-phone-2026-11-17.md         the Creative Loop note on the phone session
```

## Open them

All open by double-click (file://):

- `models/laptop-macbook-neo-2026-11-17/index.html`
- `models/phone-turn-2026-11-17/turn-standalone.html`, and the phone sketch itself: `models/phone-turn-2026-11-17/reservoir/index.html`
- `sketches/phone-screen-2026-11-17/sketch/index.html`
- `sketches/device-preview-2026-11-17/index.html`
- `models/pen-ductus-2026-11-25/sheet.html`, and its viewer, `models/pen-ductus-2026-11-25/index.html`
- `kit/starter/index.html`

## Checks

| What | Command | Last run (23 Nov 2026) |
|---|---|---|
| The kit's starter | `node kit/starter/verify.mjs` | 24 of 24 |
| The laptop | `node models/laptop-macbook-neo-2026-11-17/verify.mjs` | 29 of 29 |
| The pen | `node models/pen-ductus-2026-11-25/verify.mjs` | 40 of 40 (25 Nov) |
| The comparison | `node kit/compare.test.mjs` | 16 of 16 (3 Dec) |
| Edges in space, cameras from edges, lines traced and crossed | `node kit/see.test.mjs` | 28 of 28 (3 Dec) |
| Figures and their sources | `node kit/figures.test.mjs` | 9 of 9 (3 Dec) |
| Subdivision surfaces | `node kit/subd.test.mjs` | 19 of 19 (3 Dec) |
| Turn | `mkdir -p /tmp/turn && node models/phone-turn-2026-11-17/verify.mjs "$PWD/models/phone-turn-2026-11-17/turn-standalone.html" /tmp/turn` | no failures, no console errors |
| The phone-screen sketch | `mkdir -p /tmp/ps && node sketches/phone-screen-2026-11-17/sketch/verify.mjs "$PWD/sketches/phone-screen-2026-11-17/sketch/index.html" /tmp/ps` | no failures, no console errors |

All run in headless Chrome with Metal, on this Mac.

## These are copies; the Lab keeps the originals

The models and sketches were **copied** from `xi_pro_lab`, not moved. The Gallery's fitting room (`xi_pro_lab/odysxi/`) builds its devices from the Lab's files (`odysxi/scripts/build-devices.py`), so they stay where they are:

| Here | Original in `xi_pro_lab` |
|---|---|
| `models/laptop-macbook-neo-2026-11-17/` | `docs/macbook-neo-2026-11-17/` |
| `models/phone-turn-2026-11-17/` | `odysxi-templates-final/sites/turn/` |
| `sketches/phone-screen-2026-11-17/` | `docs/phone-screen-2026-11-17/` |
| `sketches/device-preview-2026-11-17/` | `docs/device-preview-2026-11-17/` |
| `history/WALKTHROUGH-2026-11-17.md` | `docs/devices-2026-11-17/WALKTHROUGH.md` |

**A change to the laptop or the phone that should reach the Gallery is made in the Lab**, then copied here. New models start here.

What was changed in the copies, and only this:

- Each check finds its headless-Chrome driver in `xi-3D/node_modules` instead of the Lab's.
- The laptop's display opens Alcove where it lives in the Lab (`xi_pro_lab/Odysx_Redesign_Final/alcove/`), by its full path.
- The fitting-room sketch links to the Gallery in the Lab by full path, and its `build.py` now reads the models here. Its `devices.js` is kept as it was shown. Running `build.py` would take the laptop as it is now, with the keyboard legends added after the sketch.
- The device-preview sketch's own `verify.mjs` still serves and checks the Lab's original, not this copy.
- Turn's `reservoir/tools/` scripts are the session's working tools, kept as they were. Their paths point at a session scratchpad that may no longer exist.

## Credits

- **Figures:** Apple's published dimensional drawings and specifications for the phone and the laptop, the numbers only. Nothing of Apple's drawings, names or marks is used as ours.
- **three.js:** MIT. **Switzer:** the Indian Type Foundry. **Paper Mono:** Paper, SIL OFL 1.1.
- **The Sail, Turn's mark, the paints and the pavilion fixture:** ours.
