# {{NAME}}

One sentence: what this is, and what it is for.
Started {{DATE}}. **Status:** a working model and a viewer / a sketch / not integrated anywhere.

## Open it

Double-click `index.html`. It works from file://.

- **Views:** the places to stand (`VIEWS` in `model.js`). A view can carry a cut: Plan cuts at 1.2 m, Section through the middle.
- **Rendered / Drawing:** lit materials, or white faces with their edges in ink.
- **Sun** (buildings): a month and an hour, at the model's latitude and north.
- **Drag** to turn it; the **wheel** comes closer; the **arrow keys** turn it too.
- **Save as OBJ:** the model in its own units, Y up.

## Where each figure comes from

Every number in `model.js` carries one of five labels.

| Label | Meaning |
|---|---|
| SHEET | Printed on the published drawing (name it, with its date) |
| SPECS | From a published specification (name it) |
| DERIVED | Arithmetic on SHEET or SPECS figures |
| SCALED | Measured off a drawing where it prints no figure; give its accuracy |
| EST | Our estimate. Not a published figure |

**Published (SHEET, SPECS):**

| Part | Figure | Source |
|---|---|---|
| | | |

**Worked out (DERIVED):**

**Measured off the drawing (SCALED):**

**Ours (EST):**

## Checked

`node verify.mjs` runs the page in headless Chrome (Metal) and holds the model to its published figures.
Last run: _n_ of _n_ passed, no console errors. Pictures in `shots/`.

| Check | Result |
|---|---|
| | |

Not tested: a hand on it, a real phone, frame rate, any browser but Chrome, the OBJ in Blender.

## Not resolved

- What a figure on the sheet means, when it isn't clear.
- What was read from a picture rather than a drawing.

## Credits and limits

- **Figures:** whose drawing, the numbers only. No copy of the drawing is kept here, and none of its linework is used.
- **Nothing of the maker's or architect's name or mark is used as ours.**
- **three.js:** MIT (its notice is in `kit/three.bundle.js`).
