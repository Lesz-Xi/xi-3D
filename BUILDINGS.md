# Buildings: what changes

`METHOD.md` is the method for anything. This page is what is different when the thing is a modern building rather than a product. The kit's starter (`kit/starter/`) is a working example: a pavilion of our own on a 6 m grid, every figure EST, with a check that passes 24 of 24.

---

## Where the figures come from

| Source | What it usually gives | What it usually lacks |
|---|---|---|
| The architect's published drawings (plans, sections, elevations) | Grid, levels, overall sizes, openings; often a scale bar and a north arrow | Wall and slab thicknesses, the facade's depth, anything inside the walls |
| A monograph or a competition board | Drawings at a stated scale; the idea in the architect's words | Figures: most of it must be **SCALED** |
| A public planning application | Dimensioned elevations, heights above datum, site plan with true north | Interior detail |
| A publisher's drawing set (ArchDaily and the like) | Plans and sections, often without a scale bar | The scale: find one known dimension (a door, a stair riser, a parking bay) and say so |
| Photographs | Materials, joints, how the light falls | Figures. A photograph confirms, it doesn't measure |

As with products: **the numbers only**. No copy of the drawing kept, none of its linework used, the architect's name only to say where the figures come from.

## Reading a building's drawings

- **The grid is the spine.** Grid lines (A, B, C… one way; 1, 2, 3… the other) and their spacing are usually the most reliable figures. Build on them.
- **Levels, not heights.** Drawings give finished floor levels (FFL) and often structural levels (SSL), against a datum (±0.00, or metres above sea level). Keep them as levels; a storey's height is derived.
- **Scale off a drawing only with its scale bar,** and give the accuracy: at 1:200 a printed millimetre is 0.2 m.
- **True north:** the north arrow on the site plan. Its angle from the plan's up is the model's `NORTH` figure, and the sun needs it.
- **Latitude:** where it stands (to a tenth of a degree is plenty for shadows).
- **What isn't drawn is EST, and says so:** wall build-ups, slab edges, mullion depths, parapets, the ground's fall.

## The order of building

grid → levels → slabs → structure → envelope → roof → site

| Step | The kit's tools | In the starter |
|---|---|---|
| Grid | plain numbers | `BAY_X`, `BAYS_X`, `BAY_Z`, `BAYS_Z` |
| Levels | plain numbers; `STOREY(i)` derived | `LEVEL_1`, `LEVEL_R`, `SLAB` |
| Slabs | `prism(m, loop, y0, y1, holes)` | ground, first floor, roof with its overhang |
| Structure | `box` (columns, beams), `prism` (cores) | a column on every grid crossing |
| Envelope | `wall(m, a, b, t, y0, y1, openings)`, `wallOpenings`, `pane` | a north wall with true window openings, a west door |
| Glazing | `box` (glass, mullions, transoms) | the south front, mullions every 1.5 m |
| Roof | `prism`, `box` | a slab with a 2.4 m overhang to the south |
| Site | `box` | a plinth and a terrace on the ground |

- **One Mesher per part key; the key names the material.** The check measures parts by their keys (`roof`, `slab`, `column`, `wall`, `glass`), so name them for what they are.
- **Openings are true holes.** `wall()` builds the solid pieces around each opening, so light, rays and cuts pass through them.
- **Curves:** a curved wall or slab edge is a plan loop through `spline()`, then `prism()`. A sloped or folded roof is faces placed by `face()`. For a freeform shell, look at how the laptop draws its edge as rings (`ring()` in its `model.js`).

## Drawings, the architect's way

- **Plan:** cut at 1.2 m above the floor, looking down. The kit's *Plan* view does this with `{ axis: 'y', at: 1.2, keep: -1 }`.
- **Section:** a vertical cut, looking at the cut face. *Section* cuts through the middle east–west and looks from the east.
- **Poché:** whatever the cut passes through is drawn in ink, the ground included. The kit draws every solid's inside in ink, so a cut solid reads filled. This needs **closed solids**: `prism`, `box` and `wall` make them; a single `face` doesn't.
- **Elevations** are the views straight on (South, East, North), with no perspective. Use *Drawing* mode for a line elevation.
- The Lab's full drawing standard (pen weights, title blocks, scale bars, annotation) is in the `xi-architect-dsgn` skill's `references/`. Its plates are for when a drawing is the deliverable; this kit's views are for seeing and checking the model.

## Light: the sun

- `XI3D.sun(latitude, day, hour, north)` gives the direction to the sun, its altitude and its azimuth. It uses Cooper's declination and the textbook solar angles, good to about a degree, which is enough to place a shadow. It isn't an ephemeris.
- The check holds it to known positions: overhead at the equator on the equinox; 62° up at noon in London at midsummer; rising in the east; below the horizon at 03:00.
- The viewer has a month (on its 21st) and an hour. The shadows are real shadow maps.
- Between the tropics, the summer sun stands north of the zenith at noon. The fixture's south overhang shades its glass completely then; that is correct.

## Checks worth writing for a building

Measure the model, against the published figures written as numbers:

- **Overall:** the footprint at the slab edges, the height to the roof's top.
- **Levels:** a ray down through a bay lands on each floor at its level.
- **Openings:** a ray through each window meets glass before any wall, and between windows the wall is solid.
- **Counts:** columns, windows, bays.
- **Cuts:** the plan cut takes away everything above 1.2 m.
- **The sun:** the shadows move between morning and afternoon.

All of these are in `kit/starter/verify.mjs`, section 4.

## What the kit doesn't do yet

Each of these is a reason to add to the kit, once a real building needs it:

- **Stairs and ramps:** build them from `box` steps, riser and going as figures.
- **Terrain:** the site is flat. A sloped site would need a height field.
- **Glass that transmits.** The glass is dark and reflective, not see-through.
- **Poché in the line drawing** only appears where a cut opens a solid; there are no hatch patterns.
- **Textures** (brick coursing, board-marked concrete). Draw them from how they're made (`LESSONS.md`) before reaching for images.
- **glTF export.** OBJ only, for now.
- **Interiors:** furniture, fittings, rooms named in plan.
