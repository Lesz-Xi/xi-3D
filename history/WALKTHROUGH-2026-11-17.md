# Our two devices, and the fitting room: a walkthrough

**State as of 2026-11-17.** One day's arc, from a phone drawn from its figures to the Gallery's fitting room showing every template live on our own laptop and phone.

---

## In one paragraph

We have two 3D devices, each built in millimetres from the maker's published figures: a phone (the model behind **Turn**) and a laptop (the **MacBook Neo**). Each can run a real web page on its screen: you scroll it and click it as on the device itself. The Gallery's **fitting room**, the page you reach from a template's *See it*, now shows the template on these devices. **Desktop** puts it on the laptop and **Phone** on the phone; the store's day/night switch changes the devices' colours and the template with them, for all thirteen templates on the shelf.

---

## Open it

| To see | Open |
|---|---|
| The fitting room (the main result) | Open `odysxi/gallery-standalone.html` and press *See it* on any template. Or open `odysxi/preview-standalone.html?slug=alcove` (any template's name after `slug=`). |
| The laptop on its own | `docs/macbook-neo-2026-11-17/index.html` |
| Turn, the phone's landing page | `odysxi-templates-final/sites/turn/turn-standalone.html` |
| The two sketches that led here | `docs/phone-screen-2026-11-17/sketch/index.html` and `docs/device-preview-2026-11-17/index.html` |

All of them work by double-click; a page with `?slug=` in its address is opened from the browser's address bar.

To serve instead, run `python3 serve.py 8043 --root ..` in `odysxi/` and open `http://127.0.0.1:8043/odysxi/gallery.html`. Served, the templates switch day and night without reloading.

---

## 1 · The phone: Turn

**Where:** `odysxi-templates-final/sites/turn/`

A landing page for a phone drawn from its figures, lit, and chosen part by part.

- **The model:** one model in millimetres, drawn two ways from the same numbers: as line drawings (a flat sheet and a turning view) and as a lit 3D render. The two agree within half a pixel.
- **Choices:**

  | Part | Options |
  |---|---|
  | Paints | 7 |
  | Shells | Paint, Anodised, Silicone, Ceramic, Titanium |
  | Back (interior) | 9 |
  | Light | 3 kinds, shown on the mark |

- **The page:** a hero, *A closer look* (rows that turn the phone to what each choice changes), chapters A to E, and *Yours* (your phone said in one sentence, kept in the page's address). Chapters F and G were taken out at your word.
- **The reservoir:** `reservoir/` keeps the full sketch the page was drawn from. `engine.js` is cut from it by `build-engine.py`; never edit `engine.js` by hand.
- **Check:** `node verify.mjs "$PWD/index.html" <folder>`. Its last run had no failures and no errors.
- **Its mark:** Turn's own (four quarter-discs). Turn keeps it, since the template is named after it.

---

## 2 · The laptop: MacBook Neo

**Where:** `docs/macbook-neo-2026-11-17/`

**The figures:** from Apple's dimensional drawing for this laptop and its tech specs page, the numbers only. Every number in `model.js` is labelled with its source:

| Label | Means |
|---|---|
| SHEET | printed on Apple's drawing |
| SPECS | from Apple's tech specs |
| DERIVED | worked out from those |
| SCALED | measured off the drawing |
| EST | our estimate |

- **Exact (Apple's):**
  - closed body: 297.55 × 206.39 × 12.75 mm, 14.70 with feet;
  - edge and corner curves, hinge axis, feet, ports;
  - display: 2408 × 1506 pixels, which gives a lit area of 279.28 × 174.67 mm.
- **Our estimates:**
  - Apple publishes nothing about the inside: the keyboard (78 keys), trackpad, camera and the hinge's shape are ours.
  - The lid opens to 132°, the angle at which this model's lid would meet its base.
- **The page:**
  - Lid slider; five views (Closed, Open, Ports, Under, Mark); drag to turn.
  - The pointer carries a lamp.
  - **Titanium** (satin finish, dark keys) and seven paints.
  - The **Sail**, Odysxi's mark, on the lid.
  - **Alcove** live on the display.
  - *Save as OBJ* for Blender.
- **Check:** `node verify.mjs`, 29 of 29.

---

## 3 · A page on the screen: how it works

**Where it was proved:** `docs/phone-screen-2026-11-17/` (`NOTES.md`)

The same method runs on both devices:

1. **A real page.** The screen holds a real `<iframe>` of the template, at the device's own size:
   - the laptop: 1204 × 753, so the template shows its desktop layout;
   - the phone: 402 wide, below a strip kept for its island.
2. **Placed by one matrix.** The camera has no perspective, so a flat screen always lands on the page as a slanted rectangle. One CSS `matrix()`, worked out from three projected corners of the screen, places the page exactly on the glass at any angle.
3. **Light, not paint.** The page is added to the light the rendered glass already shows (screen blending), under a black layer at 55%. Nothing is painted over it. This came out of a lesson: a painted glow across the screen looked wrong.
4. **Only when the glass faces you.** From behind or from below, the page steps out.

---

## 4 · The fitting room (the Gallery)

**Where:** `odysxi/`

- **The stage:** `preview.html` and `room-devices.js`.
- **The devices:** `vendor/devices.js` and `vendor/three.bundle.js`, written by `scripts/build-devices.py`.

**What a visitor sees:**

| Moment | What happens |
|---|---|
| Arriving from the shelf | The template's picture flies from the shelf and lands on the laptop's screen, slanted exactly as the screen is; the live template takes over under it |
| Arriving directly | The laptop's lid opens once as the stage comes into view, and the template comes on |
| Desktop / Phone | The switch now changes the device (a crossfade). The phone wears the **Sail** on its back |
| A drag off the screen | The device turns; let go and it comes back to face you |
| Day / night (the sun switch) | The room and the template turn; the devices keep one look (titanium laptop; phone in a titanium frame with a dark glass back), since a later pass the same day |
| A phone-sized window (860 px or less) | The phone is the device; the switch stays hidden, as before |
| No WebGL, or a lost drawing | The old flat frame is the stage, exactly as it was |

**How each template is told day or night.** Each template does it its own way. The way is recorded in `templates.js` › `EXPOSURE`, read from each template's own build:

| Templates | How they switch |
|---|---|
| Ply, Breve, Cella, Locus, Morrow, Kerf | A message they already accept (made for the Lab's Templates); live, with no reload |
| Sill, Kasumi, Neap | Their own switch is pressed when the page can reach them; otherwise they reopen with a word in their address |
| Kiln, Midst, Ingle, Alcove | Their own switch when reachable; otherwise their stored choice is set and they reopen |

From a double-click, the page can't reach inside a template's frame, so the second and third groups reload when you switch. Served, they switch in place.

**Checks** (from `odysxi/`, with `NODE_PATH=../node_modules`):

- `node scripts/verify-preview.cjs`, the fitting room:
  - It covers the picture landing, Ply on both devices, and the Sail on the phone's back.
  - It covers every one of the thirteen templates on both devices, day and night, both served and from files.
  - It covers the no-WebGL fallback.
  - On the committed files: **52 of 54**. On the working copy, which also has someone's uncommitted *← Templates* link and its claim: **53 of 55**.
  - The two failures are older than this work, see *Known issues*.
- `verify-vault` 16 of 16 and `verify-vault-item` 25 of 25: unchanged.
- `verify-store` 57 of 61: unchanged, the same four old failures.

---

## 5 · What is committed, and where

| Repository | Branch | Commit | What |
|---|---|---|---|
| `odysxi/` (the Gallery's own) | `gallery-store-2026-11-14` (its working branch) | `ce85166` *Fitting room: the template live on our laptop and phone* | The fitting room's devices: 13 files, my changes only |
| `xi_pro_lab` (the Lab) | `laptop-phone-devices-2026-11-17` (new, from `main`) | `a54e0cd` *Laptop and phone models, Turn, and the device sketches* | The laptop model, Turn, both sketches: 92 files |

**Good to know:**

- **Shared files:** five files in the Gallery (`preview.html`, `store.js`, `store.css`, `templates.js`, `AGENTS.md`) and its check held other people's uncommitted edits. Only my changes were committed; theirs are still uncommitted in the working copy.
- **The Lab's checkout is now on the new branch**, not `main`.
  - Merge it into `main` when you're ready.
  - Switching back to `main` before merging would take the four committed folders out of the working copy until the merge brings them back.
- **Not pushed** anywhere.

**Not committed:**

- **The bench index:** the Turn row in `odysxi-templates-final/README.md`. The whole bench folder is untracked and holds others' work.
- **The Gallery's other rebuilt pages:** `gallery-standalone.html`, `vault-standalone.html` and `vault-item-standalone.html` in the working copy were rebuilt from sources that include others' uncommitted edits.
- **This walkthrough.**

---

## 6 · Known issues

**Older than this work** (found by the baselines, left for your word):

- **verify-preview:** two claims still expect Ply "on sale soon" and Alcove "not yet packaged"; the shelf has since put both on sale.
- **verify-store:** on the last committed state it fails three sales and Motion claims and stops at the Motion section. It does the same with or without these changes.

**In this work:**

- **Templates' remembered choice:** Kiln, Midst, Ingle and Alcove have their own saved day/night overwritten to match the store's switch.
- **Cost:** once both devices have been shown, both copies of the template keep running. Frame rate is not measured.
- **The switch is out of reach while viewing:** when the stage fills the window, the fixed bar covers the Desktop/Phone switch, so you scroll up a little to change device (the same as before).
- **The lamp can't light the page on a screen:** the page lies over the render.
- **Page size:** the fitting room's standalone page grew from 0.45 MB to 1.28 MB (three.js and the two models).
- **The laptop:**
  - a small bright speck at one end of the hinge slot;
  - hinge seams read light from behind;
  - which side the ports are on is read from the drawing, not confirmed;
  - a *1.50* on Apple's sheet is not understood or used.
- **Not tested anywhere:** a hand on it, a real phone, browsers other than Chrome, the OBJ in Blender.

---

## 7 · Decisions made today

| Decision | By |
|---|---|
| The lid opens on its hinge; the inside from Apple's figures first, estimates marked | You |
| The Sail on the laptop's lid and on the fitting room's phone; Turn keeps its own mark | You (the Sail); kept Turn's on its own page |
| Titanium as the laptop's body, satin with dark keys | You |
| Two looks only, set by the page's day/night | You |
| The devices in the real fitting room, for every template | You |
| The phone's page below a strip for the island (not under it) | Taken from the sketch you approved |
| The template's day/night follows the store's switch | Carried from the sketch you approved |
| The phone is the device on narrow windows | Mine, following the fitting room's own rule |
| Flat frame as the fallback | Mine, to keep the old behaviour where WebGL is missing |

---

## 8 · Open decisions, and what could come next

1. **Merge the Lab's branch** into `main`, and decide whether the Gallery's branch goes further.
2. **The two stale sales claims:** update them to the shelf as it is, or keep them.
3. **Narrow windows:** the phone, or the flat frame at the visitor's own width.
4. **Turn's own page:** whether its phone should also run a template on its screen (the phone-screen notes' first idea).
5. **Measure and test:** frame rate with a template running; a real phone in hand.
6. **The journal and the Creative Loop notebook** don't yet record Turn, the laptop or the fitting room.

---

## File map

```
docs/
├── devices-2026-11-17/WALKTHROUGH.md     this file
├── macbook-neo-2026-11-17/               the laptop: model.js, index.html, verify.mjs, README.md
├── phone-screen-2026-11-17/              a page on the phone's screen: NOTES.md, sketch/
└── device-preview-2026-11-17/            the fitting room as first sketched (superseded)

odysxi-templates-final/sites/turn/        Turn: the page, reservoir/, engine.js, verify.mjs, README.md

odysxi/                                   the Gallery (its own repository)
├── preview.html, preview-standalone.html the fitting room
├── room-devices.js                       the device stage
├── vendor/devices.js                     GENERATED: both models (scripts/build-devices.py)
├── vendor/three.bundle.js                three.js r179 (MIT, listed in licenses/)
├── templates.js                          EXPOSURE: how each template is told day or night
├── store.js, store.css                   the carried picture landing on a slanted screen; the stage's styles
└── scripts/verify-preview.cjs            the check
```

**To rebuild after changing a model:**

```
cd odysxi
python3 scripts/build-devices.py
python3 build-vault.py
NODE_PATH=../node_modules node scripts/verify-preview.cjs
```

**Credits:**

- **Figures:** Apple's published drawings and specifications, the numbers only. Nothing of Apple's drawing, name or mark is used as ours.
- **three.js:** MIT.
- **The Sail and the paints:** ours.
