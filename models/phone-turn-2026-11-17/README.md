# Turn

A landing page for **Turn**, a phone drawn from its figures in millimetres, then lit, and chosen part by part.
Each chapter is one frame of the sketch it came from, with one line on what that frame taught.

Made 2026-11-17 at the operator's request. The same day, at the operator's word, F (Interior sheet) and G (The interior, close) were taken out; the interiors are still chosen in the closer look, and both frames live on in the reservoir.

## Open it

- **To look:** double-click `turn-standalone.html`. It works offline, from file://.
  Keep it beside `reservoir/`: the links to the sketch point there.
- **To work on it:** serve the Lab's folder (`python3 -m http.server 8777` in `xi_pro_lab/`), then open
  `http://127.0.0.1:8777/odysxi-templates-final/sites/turn/`. Opening `index.html` from file:// also works.

## What is in the folder

| File | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The page: its chapters, its type and grounds, and its frames |
| `engine.js` | **Generated.** The model and everything that draws it, cut from the reservoir by `build-engine.py`; never edit it by hand |
| `reservoir/` | The sketch the page was drawn from, kept whole, with its checks, fragments and stage backups in `tools/` |
| `assets/` | Switzer (regular, and medium for the wordmark only), Paper Mono for the drawing's figures, three.js r179 |
| `build-engine.py` | Re-cuts `engine.js` after the reservoir changes |
| `build-standalone.py` | Builds `turn-standalone.html` |
| `verify.mjs` | The check: every chapter at 1440 and on a phone, the closer look's lines, a choice carried to Yours and the address, the lamp, reduced motion, console errors |

**After editing:** `python3 build-engine.py` (only if the reservoir changed), then `python3 build-standalone.py`,
then `node verify.mjs turn-standalone.html <folder for screenshots>`.

## The page, top to bottom

| Chapter | Structure | What it says |
|---|---|---|
| Hero | Film to the edges; name and figures | Turn, small in its corner, and its three figures |
| A closer look | Rail and stage | A choice is clearer when the object answers it |
| A · Flat sheet | Panel on ground | One model in millimetres; every view after it keeps that promise |
| B · Turning model | A turning drawing; where you stand, underlined | A hidden edge stays hidden from every side |
| C · Rendered sheet | Words over a long picture | Light and drawing read one model; they agree within half a pixel |
| D · Rendered, turning | Picture beside its words | Light is optics, not paint |
| E · The mark, close | Night: one specimen | Rounded edges catch the lamp only where they face it |
| Yours | A line said once | A choice needs an ending, kept in the address |
| Footer | One line of law | Who made it, and every credit |

## Direction, and where it came from

The direction comes from two of the operator's boards on the Canvas:

- *Polestar · Layout structures* (`untitled-canvas`, page `p16`, node `nfa10a7`);
- *Polestar · Design system* (`nca6b32`);

and from the XI Polestar principle. The page takes their taste and their structures, never their identity:

- **Taken:**
  - one face at one weight in five sizes;
  - chapters told apart by their ground, never by a rule;
  - black kept for the words and the one real action;
  - square controls the height of a line;
  - grey for what can wait;
  - the mark shown as a specimen on a near-black plate.
- **Ours:**
  - the Sail and the *odysxi* wordmark;
  - Switzer;
  - rust `#6B3F2C` (lifted to `#C27C55` at night) as the one colour, no bigger than an arrow;
  - the words, the layout and every picture, all drawn in code.
- **Not used:** Polestar's mark, name, typeface, orange, photographs or words.

The operator's choices, 2026-11-17:

- it lives on this bench;
- the object is called Turn;
- scrolling is native;
- the one colour is rust.

## Credits

| What | Source and licence |
|---|---|
| Figures | Apple's accessory dimensional drawing for this phone, the numbers only. Nothing of Apple's drawing, name or mark is used as ours. |
| Drawing manner | After Enes Ozturk's dimensional-drawing (MIT). None of its code is used. |
| The closer look | The gesture of Apple's closer look on its iPhone pages. The rows, words, poses and code are ours. |
| The mark's light | Its gesture follows a clip of light running a flower's edges, which the operator brought. The mechanism is ours. |
| The interiors (chosen in the closer look) | Six follow the materials on a car maker's page that the operator brought. Each is drawn in code from how the material is made. |
| three.js | MIT; its notice is kept in `assets/vendor/three.bundle.js`. |
| Switzer | The Indian Type Foundry. |
| Paper Mono | Paper; SIL OFL 1.1, in `assets/fonts/`. |

## Not done yet

This template has its **site** only. Of the four parts the bench's README asks for, it still lacks:

- `DIRECTION.md`;
- `SKILL.md` and `AGENTS.md`;
- a Design System canvas.

Not tested:

- a hand on it;
- a real phone;
- frame rate;
- a browser without WebGL.

No lawyer has read the credit line.
