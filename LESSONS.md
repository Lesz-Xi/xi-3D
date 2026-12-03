# What the phone and the laptop taught

Gathered from the session's loop note (`history/loop-phone-2026-11-17.md`), the walkthrough (`history/WALKTHROUGH-2026-11-17.md`) and the phone-screen notes. Each was found by looking, then fixed.

## Taste rules (Chief's, from the phone)

1. **Light is optics, not paint.** An edge shows the lamp because the edge reflects it. No band, glow or halo is laid on. Chief rejected a horizontal light band on the phone's back; the edge light that replaced it was kept in all three strengths.
2. **Draw a material from how it's made, then judge it by how it answers a lamp.** Yarn crossing, layers pressed, tows in twill, grains, a cutter's arcs, open pores, a lathe's rings. The look follows the making.
3. **One model, every view.** The drawing and the render come from the same generators, and a registration check holds them together. A later idea then costs a view, not a rebuild.
4. **Borrow a gesture and keep nothing else.** The rows, the words, the poses and the code are ours. Captions state a measured figure, not a claim. What isn't true of our object gets no line.
5. **A chooser needs an ending.** Name the choice in one sentence and keep it in the address (Turn's `#ink.titanium.turned.bloom`). Until then it is a catalogue.

## Craft notes

**Light and materials**

- **A point lamp on a glossy coat makes a hard white dot.** It came back three times (gloss paint, ceramic, carbon); each time the fix was a rougher coat.
- **A body with no metal in it reads paler** than the same colour as paint. Silicone and ceramic came out ghost-pale first and had to be deepened.
- **A full-strength glaze mirrors the grey room** and turned Ink grey. About 60% was right.
- **Turn the room down for polished metal and for carbon.**
- **A flat face seen straight on reflects one direction.** Turning the studio won't light a phone's back; a near lamp does.
- **Titanium is the phone's metal made rougher** for the laptop (0.36 where the phone's polish is 0.15), so a flat lid spreads the light instead of mirroring it.

**Screens and pages**

- **A painted glow across a screen looks wrong.** The page is screen-blended over what the rendered glass already reflects, under a black layer (55%) that sets the display's brightness.
- **A phone gives a page a safe strip at the top.** Without one, the island covered Alcove's name.
- **A seam between two scaled layers falls between pixels** and shows text through it. Lap the strip 2 px over the page.
- **A coated glass shows the room faintly** (envMapIntensity about 0.12). At full strength it washed a night page to grey.

**Geometry and checks**

- **Measure from the points where they stand,** not from a closed part's box turned: a turned lid's box isn't its closed box, turned.
- **Read a gap from the two real surfaces** either side of it (the laptop's display to base gap: the glass under the lid and the trackpad on the deck).
- **A model's own limit can stand in for an unpublished one.** The laptop's lid opens to 132°, where its own lid would first meet its base. Say that it's ours.
- **Prove a hole with a ray.** The starter proves its windows are openings by shooting through them.
- **Coplanar faces flicker.** Where a wall stands on a slab, a cut shows stripes unless the poché is pulled forward a hair (the kit does this).
- **Shadows ignore a cut** unless the material is told to clip them (`clipShadows`; the kit does this).
- **Look at the screenshots.** The poché was missing while every check passed.

**Turned forms (the pen, 25 Nov)**

- **A turned form has no creases along its sides,** so a drawing that inks only where faces meet at an angle loses its outline. Draw each part's back faces grown outward by a line's width, in ink: they show only past the part's own silhouette, and anything in front still hides them.
- **A profile's direction decides which way its surface faces.** Written toward the far end it is an outside; written back toward the near end it is a bore. A bore facing the wrong way shows as solid ink in a drawing.
- **A drawing's paper and ink must skip the tone curve** (`toneMapped: false`), or the page's own colours come out greyer than the page.
- **Hold a claim to the model, then believe the model.** The pen's page said 22 g; its walls and densities weigh 14.4 g. Posting was only true once the barrel's tail was drawn to fill the cap's bore where the cap stops.
- **A threshold copied from another model is a guess.** The starter's share of ink is a building's; a pen is a thousandth of its frame. Prove a thing by comparing with and without it.

## What's still open

- **Too many combinations.** Turn's seven paints × five shells × nine interiors is 315 phones, and nothing has been cut.
- **Carbon reads as a grey stone mosaic,** not pressed fibre.
- **The laptop:** a bright speck at one end of the hinge slot; hinge seams read light from behind; the port side was read from the drawing and isn't confirmed; a *1.50* on the sheet isn't understood.
- **Nothing has been tried by hand, on a real phone, in another browser, or as an OBJ in Blender.**
