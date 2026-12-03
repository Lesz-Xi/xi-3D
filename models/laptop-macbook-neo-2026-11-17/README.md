# A laptop, from its figures

A 3D model of Apple's MacBook Neo, built in millimetres from the figures Apple publishes, with a lid that opens on its hinge.
Made 2026-11-17 at the operator's request, the same way as the phone (Turn): one model, numbers first.

**Status:** a working model and a viewer. Not integrated into the Lab or a template.

## Open it

Double-click `index.html`. It works offline, from file://.

- **Lid:** the slider opens it on its hinge, 0° to 132°.
- **Closed, Open, Ports, Under, Mark:** five places to stand.
- **Drag** to turn it; the **wheel** comes closer; the arrow keys turn it too.
- **The pointer carries a lamp.** On the lid, the mark's edge catches it.
- **The squares** are the body: Titanium first (added 2026-11-17 at the operator's request; the page opens on it), then seven paints. Titanium is the phone's metal made rougher (0.36, where the phone's polish is 0.15), so the flat lid spreads the light, and its keys are dark. No brushed grain is drawn. All are ours, as on the phone; none is Apple's.
- **Alcove on its display** turns the live page on the display on or off (see below).
- **Save as OBJ** saves the model as a file (millimetres, Y up, the lid where it stands), for Blender or any 3D tool.

## Where each figure comes from

Every number in `model.js` carries one of five labels.

| Label | Meaning |
|---|---|
| SHEET | Printed on Apple's dimensional drawing for this laptop (dated 2026-03-09) |
| SPECS | From Apple's tech specs page |
| DERIVED | Arithmetic on SHEET or SPECS figures |
| SCALED | Measured off the drawing where it prints no figure; good to a few tenths of a millimetre |
| EST | Our estimate. Not Apple's figure |

**Apple's figures (SHEET, SPECS):**

| Part | Figure |
|---|---|
| Closed body | 297.55 wide, 206.39 deep, 12.75 high; 14.70 with feet |
| Corner, in plan | fifteen points of detail B |
| Edge, in section | sixteen points of detail A (the lid's shoulder and the base's) |
| Display to base gap | 0.56 |
| Hinge axis | 2.94 in from the rear edge, 7.95 below the lid's top |
| Lid's rear edge | 10.01 tall |
| Feet | four, centred 21.01 from each edge, in a ring Ø26.74 |
| Left side | speaker 27.48 long at 68.44 from the middle; jack at 49.55; two USB-C at 65.26 and 80.13 |
| Display | 2408 × 1506 pixels at 219 to the inch |

**Worked out (DERIVED):**

- The lit area: 279.28 × 174.67 mm.
- The lid's underside and the deck's height, from the lid's thickness and the gap.
- How far the lid opens: 132°. This is where the model's own lid would first meet its base. Apple publishes no figure.

**Measured off the drawing (SCALED):**

- The lid is 3.70 thick at its edge.
- Along the rear, the lid's shoulder is about 3.2 deep (the sides' is 5.38).
- The lid's rear edge wraps down across the middle 218.6 mm.
- The base's floor under the hinge is 0.8 thick.
- The foot itself (Ø17), the eight screws, and the height of each port on the side.

**Ours (EST):**

- **The keyboard:** a 78-key layout at 19 × 18 mm pitch. Apple gives the key count and the full-height function row, nothing else. The keys carry no legends.
- **The trackpad:** 124 × 70 mm.
- **The display's place on the lid,** its corner radius and the camera.
- **The thumb scoop** in the front edge.
- **The hinge's shape.** Apple's section gives the axis and the rear edge; the round barrel, the room the base leaves for it, and its dark front are drawn by us so the lid turns without meeting the base. I could not read the section's inner parts reliably enough to copy their layout.
- **Colours and finishes.** The keys' colour is the paint, lightened.

## The mark

The lid carries Odysxi's Sail, 40 mm across, where the sheet keeps the maker's mark.
It is a polished inlay, lit as Turn was on the phone: its rounded edge shows the lamp only where the edge faces it.
It stands upright when the lid is open and seen from behind.

## A page, live on the display

Added 2026-11-17 at the operator's request, by the method proved on the phone (`docs/phone-screen-2026-11-17/NOTES.md`).

- The display runs Alcove, a landing page template of our own, in a real frame. You scroll it with the wheel and click its links.
- The frame is 1204 × 753 CSS pixels: the display's 2408 × 1506 at two device pixels to one. Alcove shows its desktop layout by itself.
- Three corners of the lit area are projected through the camera, and one CSS matrix lays the frame on them. This holds at any lid angle and any turn.
- The page is added to what the rendered glass reflects (screen blending) over a black layer at 55%; no light is painted on it.
- It shows only while the glass faces you and you stand above the deck. Closed, from behind and from under, there is no page.
- It loads once, the first time the glass faces you.
- Alcove is opened where it lives (`Odysx_Redesign_Final/alcove/alcove-standalone.html`) and never changed. Nothing in the Gallery or Turn was touched.

Open, as on the phone: the pointer's lamp cannot light the page; over the display the pointer belongs to the page, so a drag there does not turn the laptop; cost with a template's own motion is not measured; touch is not handled.

## Checked

`node verify.mjs` runs the page in headless Chrome (Metal) and compares the model's own measures with Apple's figures.
Last run: 29 of 29 passed, no console errors (`shots/last-run.txt`).

| Check | Result |
|---|---|
| Closed, across | 297.558 (speaker and port faces sit 0.004 proud of a 297.55 body) |
| Closed, front to back | 206.39 |
| Height without and with feet | 12.75 and 14.70 |
| Display to base gap | 0.551 (two decal surfaces sit a few microns off a 0.56 gap) |
| Hinge axis | 2.94 in, 7.95 down |
| Lit area | 279.28 × 174.67 |
| Keys | 78 |
| Lid at 110° | nothing under the table; lowest point 0.29 above the base's underside |
| Five views | each draws |
| OBJ | 39,906 points, 64,518 triangles, 12 parts |
| Alcove on the display | loads; sees 1204 × 753; every edge lies on black glass; the wheel scrolls it (700 px); a click on Plans, through the glass, opens Plans; stays on the glass when turned far; hidden closed, from behind, from under, and when turned off |

Pictures of each view are in `shots/`.

Not tested: a hand on it, a real phone, frame rate, any browser but Chrome, the OBJ opened in Blender.

## Not resolved

- **A 1.50 figure** near the lid and base seam in the sheet's side view. I could not tell what it measures; the model does not use it.
- **Which side the ports are on.** The model puts them on the user's left, reading the sheet's views as third-angle projection. Apple's product pictures were not clear enough to confirm it.
- **Seams at the hinge** show light, not dark, from behind. They are real gaps in the model, lit by the studio.
- **A small bright speck** shows at the right end of the hinge slot in the Open view. It is a corner of the room the base leaves for the hinge; not yet cleaned up.
- **The lit area and its black border look the same** with the display off. Both are black glass.

## Files

| File | What it is |
|---|---|
| `index.html` | The viewer |
| `model.js` | The figures, the surfaces, the mark, the studio and the stage |
| `verify.mjs` | The check |
| `three.bundle.js` | three.js r179 (MIT; its notice is kept in the file) |
| `switzer-regular.woff2` | Switzer, the Indian Type Foundry |
| `shots/` | The check's pictures |

## Credits and limits

- **Figures:** Apple's dimensional drawing and tech specs for MacBook Neo, the numbers only. Apple's terms say the drawing is for information and is not to be reproduced; no copy of it is kept here, and none of its linework is used.
- **Nothing of Apple's name or mark is used as ours.** The page names the laptop once, to say where the figures come from.
- **Method:** the same as Turn (`odysxi-templates-final/sites/turn/`).

No lawyer has read the credit line.
