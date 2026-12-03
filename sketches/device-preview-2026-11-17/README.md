# The fitting room, on our devices

A separate page, made 2026-11-17 at the operator's request: the Gallery's fitting room (`odysxi/preview.html`) with the template live on a device of ours instead of a flat frame.

- **Desktop** is the laptop (`docs/macbook-neo-2026-11-17/`).
- **Phone** is Turn's phone (`odysxi-templates-final/sites/turn/`).

**Superseded the same day:** at the operator's word the devices now live in the Gallery's real fitting room (`odysxi/preview.html`, `odysxi/room-devices.js`, notes in `odysxi/AGENTS.md`), for every template on the shelf, with the Sail on the phone's back. This page is kept as the sketch it was; it still shows Turn's mark on the phone.

**Status (as sketched):** a working page, not integrated anywhere. Nothing in the Gallery, the fitting room, Turn or Alcove was changed; the page only reads them.

## Open it

- **Double-click `index.html`.** It works from file://.
- **Or serve the Lab's folder:** run `python3 -m http.server 8777` in `xi_pro_lab/` and open `http://127.0.0.1:8777/docs/device-preview-2026-11-17/`. Served, the day/night switch reaches Alcove without reloading it.
- **Another template:** `?slug=` takes any name on the shelf; it defaults to Alcove. Only Alcove is checked.

## What it does

- **The fitting room's own page:** its header, the template's name, line and price, *Open it alone* and *Its /system page*, and its footer, drawn by `store.css` and `store.js` as the fitting room is.
- **Desktop or Phone:** the fitting room's own switch now chooses the device on the stage. The one not chosen fades out.
- **The template is a real page on the device's display.** Scroll it and click its links. A click on *Plans*, through the glass, opens Plans.
  - The laptop's display shows it at 1204 × 753: the display's 2408 × 1506 pixels at two to one, so the desktop layout shows by itself.
  - The phone's shows it at 402 wide, below the strip a phone keeps for its island.
- **The lid opens once,** the first time the laptop is in view, and the page comes on as the glass faces you. Under reduced motion it is open from the start.
- **A drag anywhere off the display turns the device;** let go and it comes back to face you. The arrow keys do the same.
- **Day and night:** the page's switch sets everything with it.

| | Day | Night |
|---|---|---|
| Laptop | Titanium, dark keys | Slate, dark keys |
| Phone | Titanium | Slate, anodised |
| Alcove | its day | its night |

**How Alcove follows the switch:**

- **Served:** the page presses Alcove's own switch inside the frame, as a visitor would.
- **From files:** the page can't reach inside the frame. It sets Alcove's stored choice (`alcove-exposure`) and loads it again, so the template's scroll goes back to the top.
- **Either way,** Alcove's remembered exposure in this browser changes with the page's switch.

## How it is built

| File | What it is |
|---|---|
| `index.html` | The fitting room's markup, its links rebased to `../../odysxi/`, the stage in place of the flat frame |
| `page.css` | The stage only; everything else is `store.css` |
| `page.js` | The shelf's words, the two devices, their displays, the turn, the switch, day and night |
| `devices.js` | **Generated** by `build.py`. Each model wrapped in its own scope, so their names never meet. Never edit it. |
| `build.py` | Re-wraps `devices.js` after either model changes |
| `three.bundle.js` | three.js r179 (MIT; its notice is in the file) |
| `verify.mjs` | The check |

The display is placed as on the phone sketch (`docs/phone-screen-2026-11-17/NOTES.md`):

- three corners of the lit area are projected through the camera, and one CSS matrix lays the frame on them;
- the page is added to what the rendered glass reflects (screen blending) over a black layer at 55%.

The phone's display glass now shows the room only faintly, as the laptop's does. At full strength it washed Alcove's night page to grey.

## Checked

`node verify.mjs` serves the Lab's folder for the run, then opens the page from files too. Headless Chrome with Metal. Last run: 25 of 25 passed, no console errors.

- **The page:** reads the shelf (Alcove, its links, its /system page).
- **Desktop:**
  - no page while the lid is closed;
  - the lid opens to 108°, Alcove on the laptop at 1204 × 753, every edge on black glass;
  - the wheel scrolls the template, and a click on Plans through the glass opens it;
  - a drag turns the laptop, and it comes back.
- **Night:** the page, the laptop and Alcove all turn; Alcove by its own switch.
- **Phone:**
  - the phone takes the stage, with Alcove at 402 × 809 below its strip;
  - night with a night strip, and the wheel scrolls it;
  - day again: Alcove and the strip follow.
- **Desktop again:** the laptop comes back.
- **Reduced motion:** the lid is open at once.
- **At 390 wide:** no sideways scroll; the stage is as tall as the laptop needs.
- **From files:** the laptop opens with Alcove, and Alcove followed the switch to night (`shots/files-night.png`).

Pictures of each are in `shots/`.

Not tested: a hand on it, a real phone, frame rate with Alcove's motion running in two frames, any browser but Chrome, any template but Alcove.

## Open decisions

- **Where it goes:** this page, the fitting room itself, or Turn.
- **Narrow windows:** the default device is Desktop, as in the fitting room. On a phone, Phone may serve better.
- **Phone width:** the phone shows 402 px; the fitting room's flat Phone view is 390.
- **The switch's place:** it sits above the stage. Once the stage fills the window, the fixed bar covers the switch, so a visitor scrolls up to change device (the same in the fitting room).
- **Cost:** once both devices have been shown, both templates keep running.
- **The lamp:** it cannot light the page on a display, as on the phone sketch.
