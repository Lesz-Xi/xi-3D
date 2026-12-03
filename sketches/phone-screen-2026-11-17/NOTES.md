# A template, live on the phone's screen

Notes from a sketch made on 2026-11-17, at the operator's request, to be integrated later.
The operator's question: can a landing page template from the Gallery, mainly Alcove, run on the 3D phone's screen, so it can be scrolled and clicked? The answer is yes, and the operator's word on the result was "I love this idea".

**Status:** a working sketch, not integrated anywhere. Nothing in the Gallery, in Turn or in Alcove was changed.

## What it is

Turn's 3D phone (the one model in millimetres) with a real web page running on its display.

- You scroll the page with the wheel and click its links, as on a phone in your hand.
- You drag anywhere off the screen to turn the phone. The page turns with the glass.
- When the glass turns away from you, the page steps out; from the back there is no page.

## Open it

`sketch/index.html`, by double-click. It needs this Mac: the page it shows is Alcove at an absolute path (`Odysx_Redesign_Final/alcove/alcove-standalone.html`).

The sketch shows two phones side by side:

| Phone | What it shows |
|---|---|
| Left, "Under the island" | The page runs to the display's top edge, so the island covers part of Alcove's name |
| Right, "With a safe strip" | The page starts below the island, as a real phone keeps it |

The operator has not yet chosen between the two.

## How it works

1. **The display is a real frame.** An `<iframe>` 402 by 874 CSS pixels, a phone's own width, so the template shows its phone layout by itself.
2. **Its size comes from the drawing.** The display's active area is the housing inset by 2.64 mm: 66.57 by 144.73 mm. One CSS pixel is 66.57 / 402 = 0.1656 mm.
3. **One matrix lays it on the glass.** The phone is drawn by an orthographic camera, and an orthographic view of a flat plane is an affine map. So a single CSS `matrix()` places the frame exactly on the display at any turn. No 3D CSS and no perspective are needed.
4. **Its corners are the drawing's own.** The frame is clipped by the housing's outline inset to the active area, so the display's rounded corners match the render.
5. **The island is laid over it,** placed from the drawing's figures (6.07 mm tall, 20.76 mm in from each side, centred 7.99 mm from the top).
6. **It fades with the glass.** How squarely the glass faces you is one number of the rotation. Below 0.2 the page is hidden; it fades in over the next 0.15.
7. **The page loads once,** the first time the glass faces you.

## Three things it taught

Each was found by looking, then fixed.

| What was wrong | Why | The fix |
|---|---|---|
| The island covered Alcove's name | A phone gives a page a safe strip at the top; the sketch gave none | A strip 65 px tall above the page, worked out from the island's own place (as far below the island as the island is below the display's top). It takes Alcove's stone colour, day or night |
| A diagonal glow crossed the screen | It was a white band painted over the page to suggest glass: a painted light, the same mistake as the band once painted on the phone's back | Removed. The page is now added to what the rendered glass really reflects (`mix-blend-mode: screen` over the WebGL canvas). A black layer between the two, at 55%, says how bright the display is beside the studio |
| Dotted lines appeared at the strip's edge while scrolling | Scaled onto the glass, the join between strip and page fell between two pixels, and scrolled text showed through | The strip laps 2 px over the page's top edge. Measured across three window sizes: one row varied by 124 to 187 levels before, 0 after |

The rule behind the second one is already in the notebook: light is optics, not paint.

## Checked

`sketch/verify.mjs` and `sketch/seam.mjs`, in headless Chrome with Metal, no console errors:

- Alcove loads on both phones, in day and in night.
- Each page sees a 402 px wide window (874 px tall, or 809 px under the strip).
- The wheel scrolls the page (660 px in the check).
- A click on "Open your alcove", mapped through the glass, opens Alcove's Plans page.
- Turned far, both pages stay on the glass; at the back, both are hidden.
- The strip's seam is flat while scrolling, at three window sizes.

Not tested: a hand on it, a real phone, frame rate with a template's own motion running inside, any browser but Chrome.

## What integration has to settle

**Decisions that are the operator's:**

- **Where it goes.** Three candidates:
  - Turn's own page, as the phone's front. Today the front is a plain black slab and the page has no Display line because there was nothing true to show.
  - The Gallery, as how a template is previewed.
  - A place of its own.
- **Island or strip.** The two phones in the sketch.
- **Which templates.** The sketch plays Alcove only, at the operator's word. Thirteen templates in the Gallery have a standalone home page.
- **How bright the display is.** 55% now. Alcove's night stone reads a touch lighter than in Alcove itself.

**Problems to solve:**

- **Same origin.** From files, the sketch cannot see inside the frame. On a website the template must be served from the same site as the page, or the two must talk by `postMessage`.
- **The strip's colour.** It follows the system's day or night, with Alcove's two stone colours written in by hand. If Alcove's own exposure switch is used, the strip does not follow. Same-origin access or a message from the template would fix it; so would the template's `theme-color`, which Alcove already keeps current.
- **The lamp does not light the page.** The page lies over the render, so the pointer's lamp cannot fall on it. Only the studio's reflection shows.
- **Two hands.** On the screen the pointer belongs to the page; off it, to the phone. On touch, a swipe on the screen scrolls and cannot turn the phone. This needs a decision before a phone is supported.
- **The lamp and the page share the pointer** on Turn's page, where the pointer already carries the lamp. One must yield while the pointer is over the screen.
- **Cost.** A whole template runs inside the frame, with its own scroll library and motion, beside a WebGL render. Not measured.
- **Reduced motion.** The phone's turn already jumps to its end. The template inside keeps its own rule.

## Files

| File | What it is |
|---|---|
| `sketch/index.html` | The sketch, as last shown to the operator |
| `sketch/engine.js` | A copy of Turn's engine, itself cut from Turn's reservoir. On integration, use Turn's own, not this copy |
| `sketch/three.bundle.js`, the two fonts | Copies from Turn |
| `sketch/verify.mjs` | The check: loads, scrolls, clicks, turns, in day and night |
| `sketch/seam.mjs` | Measures the strip's seam while scrolling, at three window sizes |
| `sketch/earlier/` | The three stages before each fix. To run one, copy it up beside `engine.js` |

To run the checks: `node sketch/verify.mjs "$PWD/sketch/index.html" <a folder for screenshots>`, and the same for `seam.mjs` with a third argument naming the run.

## Where it came from

- The phone: Turn (`odysxi-templates-final/sites/turn/`), whose figures are read from Apple's accessory drawing for this phone. Nothing of Apple's drawing, name or mark is used as ours.
- The page: Alcove (`Odysx_Redesign_Final/alcove/`), a template of our own, opened read-only.
- The whole session's record: `~/.twin-sparrow/agent/memory/Creative Loop Notebook/Loops/phone-drawing-light-and-closer-look-loop.md`. That entry was written before this sketch and does not mention it.
