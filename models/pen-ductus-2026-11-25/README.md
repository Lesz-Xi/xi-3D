# pen-ductus

Ductus No. 1, a fountain pen of our own, built once in millimetres so every drawing of it on the Ductus page (lit, drawn, uncapped, taken apart, on the desk) is the same model seen again.
Started 2026-11-25. **Status:** a working model, a viewer and a sheet to judge. Not integrated into the Ductus template yet.

## Open it

Double-click, from file://:

- `sheet.html`: ten frames of the one model, side by side, to judge the geometry and the line.
- `index.html`: the viewer. **Views** (Upright, Side, Posted, Uncapped, Apart, The nib, On the desk, The desk in plan); **Rendered / Drawing**; **Blot** (one plane down the pen: lit below it, drawn above it, wet where it cuts); **Nib** (0.8, 1.1, 1.5 mm); **Names** (in Apart); **Save as OBJ**. Drag to turn; the wheel comes closer; the pointer carries the lamp.

## Files

| File | What it is |
|---|---|
| `model.js` | The figures, the profiles, the surfaces, the poses, the mass, the materials, the views |
| `view.js` | What this model adds to the kit's stage: the outline of a turned form, poses, the blot, names on leaders |
| `sheet.html`, `index.html` | The sheet and the viewer |
| `verify.mjs` | The check |
| `shoot.mjs` | A picture of either page, in headless Chrome with Metal |

## Where each figure comes from

There is no maker's drawing: the pen is ours. So every figure of its shape is **EST** (our design), written once at the top of `model.js`, and the labels do a different job here: they say which numbers are *claims the page makes* and hold the model to them.

**Claims the page makes (checked as numbers):**

| Claim | Figure | How the model keeps it |
|---|---|---|
| Capped | 134 mm | The cap's top (s = −6) to the barrel's end (s = 128) |
| Uncapped | 128 mm | The nib's tip to the barrel's end |
| Posted | 158 mm | The cap turned end for end; its lip stops at s = 99, where the barrel's radius equals the cap's bore (5.6) |
| Widest | 13.2 mm | Across the steel band |
| The nib's edge | 0.8, 1.1, 1.5 mm | The width across the tip of the plate |
| Parts | 7 | Cap, clip, nib, feed, section, converter, barrel |

**Worked out (DERIVED):** the mass, **14.4 g**: each part's volume (its profile swept about the axis) times its density.

**From a standard (SPECS):** the sheet on the desk, A5, 148 × 210 mm (ISO 216).

**Ours (EST), and not looked up:** the densities (ebonite 1.18, steel 7.9, the converter's resin 1.2 g/cm³), every radius and length of every part, the desk (900 × 460 × 720 mm), the lamp, the bottle.

## Checked

`node verify.mjs` runs both pages in headless Chrome (Metal).
Last run, 25 Nov 2026: **40 of 40** passed, no console errors. Pictures in `shots/`.

| Check | Result |
|---|---|
| Capped, uncapped, posted | 134, 128, 158 mm, measured from the parts' own boxes in each pose |
| Posted seat; the bore clears the threads | barrel 5.6 at the seat, bore 5.6; thread crest 5.46 |
| Widest | a ray across the capped pen meets the band on both sides, 13.2 mm apart |
| The nib's edge | 0.798, 1.095, 1.489 mm (a chord of the bent plate, so a hair under the figure) |
| The slit and the breather hole | a ray through each passes the plate and lands on the feed; beside them it lands on the nib |
| Mass | 14.4 g |
| Apart | no part overlaps the next along the axis; the nib and the clip are lifted off what they sit on |
| The drawing | with its outline switched off, a turned form loses three quarters of its ink |
| The sheet | every frame draws; the desk and the parts are whole inside their frames, nothing at an edge; seven names, none overlapping another or the drawing |

Not tested: a hand on it, a phone, frame rate, any browser but Chrome, the OBJ in Blender, how it reads at night.

## Not resolved

- **The page says 22 g; the model weighs 14.4 g.** The model is honest to its walls and densities, so the claim should change to 14 g, unless the pen is made heavier (a brass sleeve in the barrel would do it).
- **The page says six parts; the model has seven.** A pen that fills from a converter has one, so it is drawn and named.
- **The threads are rings, not a helix,** as a lathe drawing shows them. Close up, a real thread climbs.
- **The nib is one plate of even thickness.** A real nib thins toward its tip and carries a pellet of harder metal there.
- **Ebonite reads as plain black.** Its sheen is there under the lamp, but nothing yet says hard rubber rather than plastic.
- **On the desk in axonometric the pen is small** (134 mm on a 900 mm desk). The plan shows it better. Which the page uses is Chief's to choose.

## Credits and limits

- **The pen, the desk and what stands on it:** ours.
- **three.js:** MIT (its notice is in `kit/three.bundle.js`). **Switzer:** the Indian Type Foundry.
