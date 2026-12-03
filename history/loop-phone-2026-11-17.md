# Creative Loop — The phone sketch: one model, drawn, lit and chosen

## Metadata

- **Captured:** 2026-11-17 (Asia/Manila), at Chief's request, at the end of one long session (about 01:00 to 05:00 local).
- **Project:** `xi_pro_lab`, but **outside the Lab**: a scratch sketch. Nothing in the Lab tree was written.
- **Artifact:** one page, `index.html` (about 120 KB), with `three.bundle.js` (three.js r179, MIT notice kept) and `PaperMono-VF.ttf` beside it.
- **Where it is, and the risk:** `/private/tmp/claude-501/-Users-lesz-Developer-xi-pro-lab/5847ecc0-2bd6-44ca-9852-df8ef78d79b4/scratchpad/iphone-17-pro-drawing/`. **This is session scratch: a reboot or routine cleanup can clear it.** At capture it had not been moved anywhere durable; Chief had been told three times and had not yet said where to keep it. Check that the folder still exists before relying on anything below.
- **Beside it (same risk):** `scratchpad/tools/` holds ten headless-Chrome checks (`shoot.mjs` … `shoot13.mjs`), the spliced source fragments (`part6.js`, `part7b.js`, `part10.js`, `part11.js`, `part13.js`) and a backup before each stage (`index.before-render.html` … `index.before-yours.html`).
- **Skills used:** think-different, xi-polestar-princip, xi-three-system, xi-lab-mcp.
- **Daily record:** `journal/2026-11-17.md`.
- **Evidence boundary:**
  - [Fact] marks what was run or read in the session (files, headless Chrome output, search results).
  - Chief's words are quoted from the session.
  - [Twin's reading] marks an interpretation of mine that Chief has not stated.

## Intention

Chief's opening question: is "a 3D Dimensional Drawing of iPhone 17 Pro" possible, from Apple's accessory sheets on the Canvas, with two GitHub repos as context, and "should we fork on this project dir?"

It did not stay a drawing. Each answer opened the next question, all Chief's:

1. Can it be rendered like Apple's product pictures, "but in a 'Beige' color theme"?
2. Three ideas to raise it to "a high-quality production that permeates the fundamental idea of Beauty and Design as our fundamental taste", with six car colour themes and the Turn mark on the back "with such perfect and detailed geometry".
3. A light on the mark's geometry, after Siri's light, blended with a free lamp.
4. Palette cards to choose from; a brightness slider; a lamp switch.
5. An "interior structure inspired from Polestar materials", and a material "inspired from Apple".
6. "A ceramics blend with 'Paint'".
7. "If there's one material that is strong, raw, and something that capture the shining reflections of light: what would it be?"
8. "A particular experience concept inspired from Apple" (its closer-look module).
9. "If theres one final thing that you want to integrate, what will it be and why?"

[Twin's reading] The object of design moved three times: from a measured drawing, to an object that answers light, to a decision a person can finish.

## What inspired it

Each source, and exactly what was taken:

| Source | Taken | Not taken |
|---|---|---|
| Apple's accessory dimensional drawing (Chief's Canvas page) | The figures only: 71.85 × 150.01 × 8.75 mm, the corner and edge ordinates, lens and button positions | Its linework, its marks |
| `enesozturk/dimensional-drawing` (MIT) | The manner: one dense monochrome sheet, measured and labelled | Any code |
| `tangency-labs/solidcraft` | Considered | Left out, at Chief's choice |
| Apple's product renders | The idea of a rendered sheet | Any picture, colour or finish |
| Six car pictures Chief put on the Canvas (a car maker's configurator) | Seven paints sampled from the door panels, each with its picture's ground | The maker's names; ours are Beige, Chalk, Mist, Lichen, Haze matte, Slate matte, Ink |
| A configurator's "Body" swatch card (Chief's reference) | A white card of square swatches with the picked name beneath | |
| Clips of Siri's light (`xi_pro_lab/siri-design-system/`, read only) | The gesture: light running a shape's edges, petal by petal | The effect itself; ours is an edge reflecting a lamp |
| A car maker's materials page (tailored knit, reconstructed wood, flax composite, recycled aluminium, recycled steel, ash) | Six interiors, each drawn in code from how the stuff is made | Any name, picture or claim of the maker's |
| Apple's own pages, by search excerpt [Fact: excerpts, pages not opened in full] | The phone is an "Aluminum unibody design" with "Ceramic Shield" front and back; silicone is the case ("silky, soft-touch finish"); silicon is the chip | Any colour or finish |
| Watchmaking's black polish [Twin's recollection, not looked up] | A face that is dark until light finds it | |
| A lathe | Turned: rings cut about the mark, so light stands as a ray from the mark toward the lamp | |
| Apple's "closer look" module (Chief's seven screenshots) | The gesture: a list whose open line turns the object and brings that part close, with steps and a way back | Pills, wording, the Display and screen lines |
| The Polestar principle (the skill's nine questions) | The judgment at each stage | Any look |

## Artifact / Probe

The page, top to bottom, as it stood at capture [Fact]:

- **A closer look** (no letter, first on the page). One stage and seven lines: Paint, Shell, Interior, Mark, Camera, Drawing, Yours. Opening a line turns the phone and brings that part close.
- **A · Flat sheet.** The dimensional drawing: left, front, right, back, and two details.
- **B · Turning model.** The same drawing, turned by drag.
- **C · Rendered sheet.** The four views, lit.
- **D · Rendered, turning.** Cards: Body (seven paints, five shells), Interior (nine), Light (three modes, lamp switch, "Mark plays by itself", brightness).
- **E · The mark, close.** Turn under a carried lamp, six tiles.
- **F · Interior sheet.** The back nine times, one per interior.
- **G · The interior, close.** 26 mm of each under the lamp.

What it is made of:

- **One model in millimetres.** The SVG drawing reads its edges; the three.js render reads its surfaces, from the same generators.
- **Five shells:** Paint, Anodised, Silicone, Ceramic (the paint fired into a glaze; the paint's finish sets the glaze), Titanium (takes no paint).
- **Nine interiors:** Glass, Knit, Birch, Flax, Aluminium, Steel, Ash, and two made for Titanium: Turned and Carbon.
- **Light:** a studio drawn in code, plus a near lamp the pointer carries. The mark's edges reflect it; nothing is painted on.
- **Yours:** the choice said in one sentence ("Titanium, with a turned back and a bloom of light, shown on Ink.") and kept in the page's address (`#ink.titanium.turned.bloom`).

Verified at capture [Fact]: a syntax check and all ten checks pass in headless Chrome with no console errors. Drawing and render agree within 0.49 px over seven angles; the body measures 71.849 × 150.011 × 8.751 mm.

Not verified: Chief's hand on it, a phone, frame rate.

## What Chief chose, and said

- Build both the flat sheet and the turning model; iPhone 17 Pro; leave SolidCraft out.
- Beige for phone and page; screen off.
- Of three ideas: "Drive the light". Our own names for the paints. Then "Slower, more exploring", then "Lamp on a rail".
- A correction: "I don't like this style of the horizontal line at the back of the phone." The band was replaced by a round pool and the edge light; the storyboard was removed.
- Of three glow strengths: "I like all this three, Chieef." All three kept as a choice.
- On the closer look: "Perfect. I love everything about it, Chief :D."
- On Yours: "Perfect. Build it, Chief."

## Critique

What held:

- **One model kept everything honest.** Every later stage (render, mark, materials, close-ups, dimension lines over the render) registered with the first drawing without rework.
- **The lamp gave the materials a reason.** Once the pointer carried a lamp, a material could be judged by how it answered. Turned is the clearest case.
- **Titanium with Turned was the first combination that felt like one object.** Both Polestar passes had said the page was a catalogue until then.

What I got wrong, and what it cost:

- I told Chief that turning the studio would light the back "nearly free". It would not: a flat back seen straight on reflects one direction. A near lamp was needed. Corrected to Chief.
- The first light on the back was a horizontal band. Chief disliked it. It was a painted effect, not an optical one.
- A point lamp on a glossy surface gives a hard white dot. This came back three times (gloss paint, ceramic, carbon) and each time the fix was a rougher coat.
- A body with no metal in it reads paler than the same colour as paint. Silicone and Ceramic each came out ghost-pale first and had to be deepened.
- A full-strength glaze turned Ink grey, because it mirrored the grey room. I set it to about 60% and told Chief.
- Carbon reads as a grey stone mosaic, not pressed fibre. Reported; not yet redone.
- The pace hook asked for a check-in every turn. I gave one line each time; Chief kept building.

What is still weak in the piece:

- **Too many combinations.** Seven paints × five shells × nine interiors is 315 phones. Yours names one, but nothing has been cut.
- **With Titanium the paint has almost nothing to do.**
- **Knit and Ash read as flat tone at the phone's size;** Aluminium and Flax are loud beside them.
- **The front is a plain black slab.** There is no Display line because there is nothing true to show.

## Delta

From a drawing of someone else's object to an object of our own that a person can light, choose and name.

- The drawing stayed as the base and became one line of the experience (Drawing: the dimension lines over the render).
- The configurator's cards stayed below, but the closer look made them optional.
- The session ended with a way to finish: a sentence and an address.

## Extracted Taste Rules

1. **Light is optics, not paint.** An edge shows the lamp because the edge reflects it. No band, glow or halo is laid on. (Chief rejected the band; kept the edge light in all three strengths.)
2. **Draw a material from how it is made, then judge it by how it answers a lamp.** Yarn crossing, layers pressed, tows in twill, grains, a cutter's arcs, open pores, a lathe's rings. The look follows the making.
3. **One model, every view.** The drawing and the render come from the same generators, and a registration check holds them together. A later idea then costs a view, not a rebuild.
4. **Borrow a gesture and keep nothing else.** The rows, the words, the poses and the code are ours. Captions state a measured figure, not a claim. What isn't true of our object gets no line.
5. **A chooser needs an ending.** Name the choice in one sentence and keep it in the address. Until then it is a catalogue.
6. [Twin's reading] **Let one raw material refuse the paint.** Titanium takes none, and that exception is what gave the set a centre. Chief has not stated this as a rule.

## Memory Candidate

- **Promoted to the index:** rules 1 to 5.
- **Kept here only:** rule 6 (my reading), and the craft notes: flag the room down for polished metal and for carbon; roughen any coat a point lamp will hit; deepen a body that has no metal in it.
- **Not doctrine:** the seven paints, the five shells and the nine interiors are this sketch's choices, not a house palette.

## Tradeoff / Risk

- **The work is in scratch.** If the folder is gone, this loop and the journal are the only record, and they hold no code.
- **Nothing was cut.** The closer look hides the catalogue; it does not shrink it.
- **Several physical claims are mine, not looked up:** the black polish, the 60% glaze, the darker room for metal. They are stated on the page as choices, not facts.
- **The Apple facts are search excerpts,** not full page reads.
- **No hand has tried it.** Every check is headless Chrome.

## Next Loop

1. **Keep it.** Chief says where; the folder moves there with its tools.
2. **Decide what the phone is.** Is Titanium with Turned the phone, and are the rest the alternatives it beat?
3. **Carbon, second pass:** irregular shards, a darker ground.
4. **Does the closer look replace D?** The test: can a stranger choose a phone they'd keep from that frame alone?

Set aside, with reasons: tilt as the lamp on a real phone (cannot be tested from here; needs the page served to a phone); a contact shadow (polish, not meaning); landing it in the Lab (not asked; `xi-land` owns that).
