# Why our Polestar 5 isn't the Polestar 5, and what would close the gap

Research for Chief, 3 December 2026. It answers the head-on comparison Chief sent (our sketch against the gallery's third picture), and the request to work backward, find the gaps and the tools, and study Raven, Formas and their kind. The plan that follows from it is `PLAN.md`, beside this file.

Every claim is marked by how it is known:

- **Measured**: run on this Mac today; the script is in `probes/`.
- **Read**: stated on the maker's own page, fetched today.
- **Inferred**: my reading of the evidence; it could be wrong.
- **Not examined**: named, but I did not study it.

---

## 1 · The finding, in one page

**We have been solving the wrong problem.** Phase 1 and phase 2 treated the gap as a precision problem: read more points, fit the skin tighter. Phase 2 then gave the evidence against that: the fitted cage was closer in millimetres (profile 8 mm RMS) and looked worse.

**What a car's likeness is made of:**

1. **Which surfaces exist and where they break.** The front of this car is about forty separate surfaces and parts: a hood with two crisp V-lines, fender crests, two lamp blades in black housings, vent stacks, a bumper bar, a trapezoid intake, a splitter. Ours is one skin with strokes drawn on it.
2. **How each surface turns between its edges.** The eye reads reflections, and a reflection moves with the surface's direction, not its position. Eight millimetres of position error on a five-metre car is invisible. A missing crease, or a hood that turns two degrees wrong, is the whole difference.
3. **Position**, last. This is the only one of the three we measured.

**What our architecture lacks, as three missing organs:**

| | We have | We lack |
|---|---|---|
| **Evidence** | 85 points read by eye, three traced lines | Anything dense or automatic. We use under a thousandth of a percent of the pixels we hold. |
| **Representation** | One lofted skin from eight tables; one 33 × 22 cage | Parts, a network of edges, patches between them, creases |
| **Instrument** | Millimetres against our own curves; six published figures | Any comparison of our render with their photograph through the solved camera |

**What I tested today, so the plan rests on measurements:**

- **The 360°'s cameras are right to millimetres.** A shape carved from its 200 outlines, with no hand reading at all, is 5,088 mm long and 1,416 mm high. Published: 5,087 and 1,419.
- **Apple's Object Capture, already on this Mac, independently agrees:** it placed all 200 frames, and its camera places match our solved orbit to 19 mm RMS on a 10.8 m circle.
- **Neither automatic route yields the surface.** Outlines give only an envelope (76 mm too fat in plan). Object Capture's mesh is right at the doors (20–30 mm) and wrong on the hood by up to 234 mm, where the paint is glossy and the cameras graze it.
- **My phase 2 excuse was false.** I wrote that the 360°'s backgrounds were too busy to trace. macOS's built-in subject masking cuts the car out of each frame in about 0.15 s.
- **Edges can be measured in space by machine.** In one frame, 1,275 edge points were placed in 4.4 s; at the three places phase 1 had measured by hand, they agree within 2 mm (3.7).

**So no tool hands us the surface.** The pictures can judge a surface exactly; they cannot produce one. The surface has to be authored as patches between measured edges, by us, and judged against the photographs through the cameras we already solved.

**No product studied here does this either.** Raven operates Rhino. Formas's studio paints pictures over a viewport. Formas's Cartesian builds assemblies of exact simple solids. Generative image-to-3D makes a plausible car, not this one. Each teaches something for the Lab (section 5), but none closes this gap.

**One boundary to decide before building** (`PLAN.md` › Gates): "identical" means their surface data and their renderer. What this plan can reach is a model that reads as the car at gallery size with its true lines. A professionally made mesh of this car is sold from US$23, for editorial use only; that is the fast way to identical for private study, and it would not be ours.

---

## 2 · Working backward

### Freeze

Stop reading more landmarks and refitting the one skin. That was the README's next step ("about 15 more readings in each picture"). It would have improved the cameras for an approach that cannot reach the goal.

### The exact failure

In Chief's head-on pair, ours differs from theirs in kind, not degree:

| | Theirs | Ours |
|---|---|---|
| Hood | Flat, two crisp lines meeting at the badge, fender crests each side | A raised tongue with soft shoulders |
| Lamps | Two blades a side in black housings, vent stacks beneath | Two white strokes |
| Bumper | Body-colour bar with a sensor strip; a black trapezoid intake; a splitter | A flat grey patch |
| Cabin | Wide, low glass; seats and headrests visible | A tall dark tunnel |
| Edges | Crisp creases beside tight radii | Everything equally soft |
| Mirrors | Sculpted bodies on arms | Small boxes |

### Facts already known

1. Phase 1 solved 206 cameras and measured points to ±3–8 mm.
2. The loft was off by 16 mm (profile) and 66 mm (plan), and was corrected.
3. **The fitted cage matched the measurements better and looked worse.**
4. Fitting to six gallery outlines bent the hood by 90 mm, because those cameras were weakly pinned.
5. The model is one skin: 726 control points for half a car.
6. We hold about 500 megapixels of calibrated pictures and used 85 points and three lines of them.
7. xi-3D's method was proved on a phone, a laptop and a pen. Their makers' drawings define their form: a rectangle, a radius, a profile. A car's published figures (length, height, wheelbase, tracks) define almost nothing of its form.
8. The gallery pictures are themselves renders of the maker's surface data.

### The underweighted fact

**Fact 3.** Better numbers, worse picture. It was recorded in the README as a disappointment and followed by a plan to get more numbers of the same kind. It should have ended that line of work: it shows the quantity we were minimising is not the quantity the eye reads.

Fact 7 explains why the method misled us. "Take the numbers" works when the numbers carry the form.

### The bad forward frame

> This is a measurement problem. Read more points; fit the skin tighter.

It cannot account for fact 3, and it has no place for a lamp, an intake or a crease.

### The backward representation

> The problem is not the precision of one skin. The car is a structure of parts and patches, its likeness lives in its edges and in how the surfaces turn between them, and we have no object for an edge, no way to see a surface turn, and no instrument that compares our picture with theirs.

This makes the failures predictable: a single smooth skin cannot hold a crease however well it is fitted, and a millimetre score cannot see that it is missing.

### What changes

The class of the next move. Not more readings, but three new organs: edges measured in space from the 360° by machine; a body made of patches between those edges, with separate parts; and a photograph-registered comparison as the acceptance test. `PLAN.md` sets them out.

---

## 3 · What was tested today

All on this Mac (Apple M4, 16 GB, macOS 27.3), with nothing installed. Scripts are in `probes/`; their pictures are with Chief's references in `~/odysxi-arch-sketch/polestar-5/probes/`, since they are derived from the maker's pictures and do not belong in xi-3D.

### 3.1 Masking the car out of a frame · Measured

`probes/mask.swift`: Apple's Vision framework (`VNGenerateForegroundInstanceMaskRequest`), built into macOS.

- All 200 frames of the 360° masked in 53 s; 0.12–0.25 s a frame.
- One subject found in every frame tried: the car, cleanly, against palms, sea, road markings and a wall.
- The masks are slightly soft at the edge, merge the wheels with the body, and one of four frames looked at has a small flaw at the sill.

### 3.2 A shape carved from 200 outlines · Measured

`probes/hull.mjs`: every 12 mm cell of space is kept if it falls inside the car's outline in all 200 frames (three misses allowed), through phase 1's solved orbit. 23 s.

| | Carved | Published | |
|---|---|---|---|
| Length | 5,088 | 5,087 | within 1 mm |
| Height | 1,416 | 1,419 | within 3 mm |
| Width | 2,148 | 2,063 across the mirrors | 85 mm too wide |
| Profile against phase 1's | 20 mm RMS, 15 mm low on average | | one cell is 12 mm |
| Plan against phase 1's | 76 mm too wide on average | | |

- **What it proves:** the orbit is right. Nothing was read by hand, and the length and height land on the published figures.
- **What it cannot do:** a ring of level cameras sees only the envelope. In plan it fills the waist between the mirrors and the rear haunches, and it sees nothing of the hood's crown or any hollow. Its picture is a smooth bar of soap with the right side view.

### 3.3 Apple's Object Capture on the 360° · Measured

`probes/capture.swift` and `probes/oc.mjs`: RealityKit's `PhotogrammetrySession`, built into macOS, on the 200 frames at reduced detail. 301 s. Its mesh is laid into the car's frame by matching its camera places to our orbit.

| | Result |
|---|---|
| Frames placed | 200 of 200 |
| Its cameras against our orbit | 19.0 mm RMS, worst 39.9, on a 10.82 m circle |
| Length | 5,100 (published 5,087) |
| Width | 2,064 (published 2,063) |
| Front door handle, measured in phase 1 | 0.2 mm from the mesh |
| Rear door handle | 23.3 mm |
| Side glass's rear tip | 32.4 mm |
| Side glass's lower edge, 32 points | 28.3 mm on average, worst 54 |
| **Hood, centre line** | **145–234 mm too low** |
| Profile against phase 1's | 101 mm RMS |

- **What it proves:** a second, independent method agrees with phase 1's cameras, and the sides of the car can be reconstructed to 20–30 mm with no work.
- **Where it fails, and why:** the hood and roof. They are glossy, with no fixed texture, and a level ring of cameras sees them at a grazing angle. What moves across them from frame to frame is the reflection, not the surface. This is the known limit of photograph-matching on paint; it is physics, not a setting.
- **To the eye:** a lumpy shape with a hollow in the hood. Not a surface to build on, but usable as a rough guide at the doors and for placing things.
- A medium-detail run is recorded at the end of this section.

### 3.4 One of Formas's public example files · Measured

`probes/read3dm.py`, on the lamp example Cartesian's page invites visitors to inspect (section 4.2).

### 3.5 Tools on this Mac · Measured

| | |
|---|---|
| Blender | 5.3.0, installed, not on the shell's path (`/Applications/Blender.app/Contents/MacOS/Blender`) |
| Object Capture | supported |
| Vision subject masking | works |
| Swift | 6.4.2 |
| Homebrew | has OpenCV, Ceres and Eigen; COLMAP 4.2.1 is available as a bottle, not installed |
| Python | 3.15 without numpy, scipy or torch; `uv` can make an environment on demand |
| Not here | Rhino, an NVIDIA GPU (most research reconstruction code needs one) |

### 3.6 Object Capture at medium detail · Measured

The same 200 frames at medium detail: 284 s, 50,000 triangles.

| | Reduced | Medium |
|---|---|---|
| Its cameras against our orbit | 19.0 mm RMS | 19.5 mm RMS |
| Length (published 5,087) | 5,100 | 5,094 |
| Front door handle | 0.2 mm | 0.1 mm |
| Rear door handle | 23.3 mm | 26.9 mm |
| Side glass's lower edge | 28.3 mm on average | 54.1 mm on average |
| Hood, centre line | 145–234 mm low | 229–276 mm low |
| Roof at X 900 | 8 mm high | **555 mm low: a hole in the roof** |
| Profile against phase 1's | 101 mm RMS | 282 mm RMS |

More detail made it worse where it was already wrong. The failure is in what the pictures can tell a matcher about glossy paint, not in how hard it tries.

### 3.7 Edges placed in space by machine · Measured

`probes/edges.mjs`: the test of the plan's central step. In one frame of the 360° (the left side), every strong upright edge inside the car's outline is followed into six neighbouring frames (3.6°, 7.2° and 10.8° to either side) and placed at the depth where they agree best. A point is kept only if the agreement is strong and there is one clear answer.

- 2,014 edge points found; **1,275 placed in space, in 4.4 s.**
- What it placed, looking at its picture: all three door shut lines top to bottom, both wheels' rims and spokes, both handles' ends, the glass's ends, the head and tail lamps.
- **Against phase 1's points, which were measured another way** (by eye, in several pictures):

| | Edge points near it | They lie, from phase 1's point | Phase 1's own ± |
|---|---|---|---|
| Front door handle, front end | 3 | 1.2 mm | 5 |
| Rear door handle, rear end | 9 | 1.9 mm | 6 |
| Side glass, rear tip | 1 | 0.4 mm | 8 |

- **What it proves:** edges fixed to the car can be measured in space from the 360° by machine, to about 2 mm, with no hand reading. This is the evidence phase 2 lacked.
- **What it does not do, by its nature:** the cameras move level, so an edge that runs level (the belt, the shoulder, the sill) looks the same all along its length and cannot be placed this way. Such a line gives its height but not how far out it lies. That comes from the top picture, where it shows the line, and from the outline. Phase 1 measured the belt exactly so, by hand.
- **Not yet tested:** other frames; the hood's two lines, which the 360° sees at a grazing angle (its camera is about 0.4 m above the hood, 10.8 m away), so their place in plan should come from the gallery's top picture.
- Three check points with few edge points each is a small test. It agrees, and it is small.

---

## 4 · The software, one by one

### 4.1 Raven (raven.build)

**What it is · Read.** An AI assistant that runs as a plug-in inside Rhino 8 on Windows or macOS. Founded in Zürich in late 2024; its site claims 15,000–25,000 users. It needs a Raven account and an internet connection.

**How it is built · Read, from its own guide**

| Part | What the guide says |
|---|---|
| Host | Installed through Rhino's Package Manager. A dockable panel; a round button on the Grasshopper canvas. |
| Models | A model picker per chat; new chats default to "GPT-6 Sol". Usage is metered in Raven tokens. |
| What it acts on | The live Rhino document; live Grasshopper definitions, using whatever plug-ins are installed (it claims 900–1,000+); Python 3 and C# script components. |
| Live Scripts | Its own: Python or C# scripts kept inside the `.3dm`, with parameters, sliders and custom interfaces, a stack of modifiers, and commands to bake them to ordinary geometry. Parametric geometry without a Grasshopper file. |
| Context it takes | The selection, a viewport snapshot you can draw on, files, images, PDFs, read-only linked folders, web research with sources, dictation transcribed locally by a companion app. |
| Memory | Projects (a brief and notes shared by several chats), skills (repeatable instructions kept as files in `Documents/Raven/user1/skills/`), preferences, `/compact`. |
| Review | A card per application after each turn: Accept, Reject, Restore, Undo, Redo. Rhino's follows Rhino's undo history; Grasshopper's restores a whole-definition snapshot. Sending another prompt accepts what is pending. |
| Permissions | Cards before access outside its working folders, a download or a protected command; "allow for this session". |
| Protection | Locks on Grasshopper components, groups and drawn areas; "editable workspaces" that fence where it may work. |
| Its own advice | "Give Raven a target, an outcome, constraints, and a check." "Images provide visual evidence, not reliable hidden dimensions." |

**How it works underneath · Inferred.** A language model calling tools, where the tools are Rhino's and Grasshopper's own programming interfaces plus running code inside Rhino. Raven brings no geometry engine: every surface is made by Rhino's kernel. The model does not generate shapes; it writes scripts and wires graphs that the kernel evaluates. It checks its work by reading numbers back and capturing the viewport.

**Prices · Read.** Free; Personal US$49 a month; Professional US$199 a seat; Student US$9.99; an enterprise trial at US$500 a seat for six weeks. Free and Personal sessions may be used to train Raven; Professional and Enterprise are kept out. Rhino itself is separate: US$995 once, with a 90-day evaluation.

**For our gap.**
- It would not make this car. Its own guide offers "an editable blockout" from a reference image and tells you to say where approximation is acceptable.
- Its value is Rhino's: real surfacing tools (curve networks, surface matching, subdivision surfaces with creases, curvature and zebra analysis), driven in words.
- **McNeel now publishes its own free MCP for Rhino · Read** (`mcneel.github.io/RhinoAI`): an assistant can see a file, create geometry, run commands, write scripts and build Grasshopper definitions. So if we wanted Rhino, Claude Code could drive it directly, without Raven.

**Worth taking into the Lab** (ideas, not code):
1. **Locks and fenced workspaces.** Chief marks what an agent may not touch. The Canvas has kept parts and sealed forks, but nothing like "work only inside this area" for a building.
2. **A review card per turn.** Accept or reject after looking, separate from undo.
3. **Live Scripts.** Parameters with a generated interface stored in the document. Our families already work this way; the idea confirms the direction.
4. **A viewport snapshot you draw on** as an input to an agent.

**Not examined.** The plug-in itself (I did not download or open it), and its terms: the page did not return its text.

### 4.2 Formas (formas.ai)

Two different products under one name.

#### The studio · Read

A web workspace for architects and interior designers, with extensions for SketchUp (2024 and newer) and Trimble Connect. Its parts: Freeform Studio (sketch or collage to a rendered image), 3D Model Studio (a simple model to a "context-rich" image; an image to a 3D model), Instant Narratives (a still to a short film), Design Chat, and Quick Apps (upscale, declutter, panorama, style transfer). It is priced in credits.

- **It is an orchestrator.** Its page says so: "We orchestrate specialist models—Gemini, Flux Kontext, LUMA, TRIPO, ChatGPT and more", and claims over fifty models integrated. It also claims a trained model of its own for Freeform Studio.
- **It works in pictures, not geometry.** The SketchUp page repeats it four times: "FORMAS works from a captured view. Your model stays exactly as you built it." A render is an image generated from a screenshot of your viewport and a prompt. A "pinned note" regenerates one spot. Nothing returns to the model.
- **Image to 3D** uses a chosen "conversion model"; TRIPO is named among its models, so the result is a generated mesh (Inferred).

**For our gap.** This is the opposite of what Chief asked for. It makes a rough model look finished in one image by painting over it; the result is not a 3D scene, is not the same from the next angle, and carries no true geometry. It also breaks a rule Chief set on the phone: light is optics, not paint.

#### Cartesian · Read and Measured

Announced in September 2026; a preview behind a waitlist. "Turn words, sketches and references into editable 3D models." Its claims: "Faces, edges and solids you can inspect, measure and change. Native surfaces, precise edges and editable assemblies. No polygon-mesh approximations. Named elements and explicit relationships give the model a structured path into BIM workflows." It publishes example files as `.3dm` (metres, Z up) and `.stl` (millimetres).

**What its lamp example contains · Measured** (0.7 MB, read with rhino3dm):

| | |
|---|---|
| Written by | The OpenNURBS toolkit on an Apple machine, not by Rhino; no application name |
| Objects | 27, every one a closed solid |
| Names | A hierarchy in each name: `aj:stem`, `aj:base:switch-collar`, `aj:head:shade`, `aj:head:reflector` |
| Layers | `aj`, `aj::base`, `aj::head` |
| Marks | `formas:id` on every object; two more recording a tolerance kept from "the source" and a measured deviation at a singular boundary |
| Faces | 185: 74 flat, 62 cylinders or cones, 10 spheres or tori, the rest swept or lofted curves, a few of high degree |
| Tolerance | one micrometre |

**How it works · Inferred.** A model writes a program for a named tree of parts; a solid-modelling kernel builds each as an exact solid; the result is converted to NURBS and written with the open OpenNURBS library, the conversion error measured and recorded on the object. The tolerance marks suggest the solids are first made in another kernel. This is the same route the open text-to-CAD projects take (section 4.5), with careful naming and bookkeeping.

**Its doctrine is ours · Read.** "Exact geometry does not mean exact knowledge. A mathematically defined surface can still describe the wrong dimension or an assumption about an unseen part." It asks you to give each reference a job: appearance, arrangement or dimension. That is xi-3D's SHEET, SPECS and EST, and the Canvas's parts of an Inspiration.

**For our gap.** Its solids are planes, cylinders, revolved and swept shapes: furniture, lamps, rooms. Not the free-form surfaces of a car body.

**Worth taking into the Lab:**
1. **Write our buildings as `.3dm`.** The library is open (MIT) and runs in Node and the browser. Each wall, opening and object would carry its id and name, as theirs do. It gives a building made on the Canvas a path into Rhino, SketchUp and BIM tools.
2. **Record each object's deviation on the object**, where an approximation was made.

**Terms · Read.** Formas's terms forbid reverse engineering its services, using them to build a competing product, and automated access or systematic downloading without written permission. I read its public pages and opened one example file its page invites visitors to inspect. I did not sign in, use the studio, or collect its other files.

### 4.3 Rhino 8, and McNeel's own MCP

**Read.** US$995 once (perpetual), a 90-day evaluation, Windows and macOS. It has subdivision surfaces with creases, a quad remesher, a shrink-wrap, and the surfacing and analysis tools car designers use short of Autodesk Alias. A command-line tool (`rhinocode`) talks to a running Rhino, and McNeel publishes a free MCP that connects Rhino and Grasshopper to Claude and others.

**For us.** The strongest surfacing bench that an agent can drive, at a price, and a new application to learn. Its file format reaches a web page through three.js's own loader.

### 4.4 Blender 5.3, already installed

**Read.** The Blender Foundation publishes an official MCP server (Blender 5.1 or newer). Its own page warns that it "will execute LLM generated code in Blender without any guards" and recommends a virtual machine.

**For us.**
- Blender also runs with no window from the shell, taking a Python script. That needs no add-on and no open connection, and is the safer way: the script is a file we can read first.
- It has what this job needs: subdivision surfaces with weighted creases, a modifier that snaps a clean cage onto a rough scan, cameras that can be set from our solved ones, a path tracer that runs on this Mac's GPU, and glTF export for three.js.
- Free. Chief already has a skill written for building a car in it (`porsche-911-blender`).

### 4.5 Agents that write CAD as code

**Read**, from a survey dated 7 November 2026 (CADFrontier) and a vendor's comparison (SPIRITT, which ranks itself first; I use only its factual rows).

| | What it is |
|---|---|
| Zoo Design Studio, Zookeeper | Parts stored as code in Zoo's own open language; an agent writes it; exact solids; an API and an MCP |
| Adam, and its open CADAM | A copilot inside Fusion, Onshape and SOLIDWORKS; CADAM runs OpenSCAD in the browser |
| `text-to-cad` (about 25,700 stars) | Not a model at all: a skill pack for Claude Code and its kind, writing Python on the open OpenCascade kernel |
| BuildCAD AI | Browser CAD with sliders and a free MCP |
| The CAD vendors | Assistants that answer and automate; none ships text-to-geometry. Autodesk's "neural CAD" is announced, not released |

**The field has converged · Read:** a general language model, writing code, over a mature kernel. All five most-starred open projects do this; none generates geometry directly.

**The benchmarks · Read.** On CADBench V3 the leading set-up (Claude Opus 5.5 with Claude Code) scores 84.66 modelling from engineering drawings, 50.87 from text, and 39.69 editing by text. Other benchmarks find that models "often recover only the rough outer shape" and degrade on "complex topology and freeform surfaces".

**For us.**
- This is how we already work: an agent writing geometry as code. We are inside the mainstream route, not behind it.
- Its known weak spot is exactly ours: free-form surfaces, and working from words or pictures instead of dimensioned drawings. No product on this list would make this car.
- Dimensions on a drawing are what make the route work. A car publishes none.

### 4.6 Generators: a picture in, a mesh out

**Read**, from two comparisons of October 2026.

| | Takes | Notes |
|---|---|---|
| Hunyuan3D 3.1 Pro (Tencent) | up to 8 views | Called the most accurate when the model must match a real object. Its open-weights licence is not granted in the EU, the UK or South Korea |
| Tripo H3.1 | 1 image, or 2–4 views | Quad meshes optional; an API whose terms allow building on it |
| Meshy 7 | 1–4 images | Its terms forbid reselling its output through a service of your own |
| Rodin Gen-2.5 | 1–5 images | Strong materials |
| TRELLIS.2 (Microsoft) | 1 image | MIT licence, open weights |

About €0.35–2 a model.

**For us · Inferred.** These learn what cars look like and produce a car that fits the pictures loosely. They carry no scale, invent what they cannot see, and smooth away the crisp edges that make this car itself. Useful as a quick stand-in for a prop; not a route to this car's lines. I did not run one.

### 4.7 Reconstruction from photographs

| | Status here |
|---|---|
| Apple Object Capture | On this Mac. **Measured** in section 3.3 |
| COLMAP 4.2.1 | Installable from Homebrew. Its strength is finding cameras, which we already have |
| Gaussian-splat trainers for Apple silicon (Brush, OpenSplat, splatx-metal and others) | **Read:** several now train on Metal with no NVIDIA GPU. They make a view-dependent cloud that looks right; turning it into a clean surface is a further, weaker step |
| Research methods for glossy surfaces (SSR-GS, PGSR-DR, MaterialRefGS) | **Read:** 2026 papers that separate reflections to recover shiny surfaces. Research code, built for NVIDIA GPUs. Not examined further |
| Feed-forward models (VGGT and its followers) | Not examined |

**For us · Measured and Inferred.** Our cameras are already better than these tools would find. What they add is dense depth, and on this car's paint that depth is unreliable exactly where the car is most itself (3.3). They give a guide, not a surface.

### 4.8 Fitting a shape to photographs by rendering

**Read.** Mitsuba 3.9 added a Metal backend for Apple silicon, including the variants that compute gradients (`metal_ad_*`), per its release notes. A differentiable renderer can adjust a surface until its rendered picture matches a photograph, shading and reflections included.

**For us · Inferred.** This is the principled way to recover how a surface turns from how it reflects. It is also the heaviest tool here: it needs the lighting and the paint modelled well enough that the remaining difference is the shape. A later stage, if the simpler steps leave a visible gap. Not run.

### 4.9 Geometry engines that run in our stack

**Read**, except where I say otherwise.

| | Licence | What it does | For us |
|---|---|---|---|
| rhino3dm | MIT | Reads and writes `.3dm`; evaluates NURBS. **Measured:** it read Formas's file here | Export; an exchange format |
| OpenCascade.js, and friendlier layers over it (replicad, brepjs) | LGPL with an exception (from memory; check before use) | Exact solids, booleans, fillets, STEP, in WebAssembly | Heavy. Our walls already avoid needing booleans |
| Manifold | Apache 2.0 (from memory; check before use) | Fast, robust booleans on meshes | Only if we need to cut meshes |
| brepkit | AGPL or commercial | A Rust kernel | The licence rules it out for the Lab |
| Our own `kit/surface.js` | Ours | One smooth grid, creases by repeated rows | Too little: no patches meeting three or five at a corner, no weighted creases, no parts |

**What the car body needs · Inferred.** Subdivision surfaces with creases: a coarse cage of four-sided faces that may meet irregularly, each edge with a sharpness. It is what Blender and Rhino both use for this work, and the rule that turns a cage into a surface is short enough to write ourselves.

### 4.10 Buying the model

**Read.** Models of this car are sold on TurboSquid (marked "Editorial Uses Only") and CGTrader (one at US$23, "Royalty Free", with interior), and elsewhere.

**For us.** The fastest way to "identical". Editorial-only suits a private study and nothing published. It would not be ours, which is the point of xi-3D. I did not open or assess any of them.

### 4.11 Not examined

Architecture tools that bear on the Lab's buildings and not on this car: Snaptrude, Arcol, Hypar, Finch, Autodesk Forma, TestFit, Qbiq. Rayon was studied on 26 November. Autodesk Alias, the car industry's surfacing tool, is named only for comparison.

---

## 5 · What each can do for us

| | Makes this car's surface? | Gives us evidence? | Gives us a bench? | Cost | Verdict |
|---|---|---|---|---|---|
| **Vision masking** | No | Outlines, 0.15 s a frame | | Built in | **Use** |
| **Our solved cameras** | | Proved to millimetres | | Done | **The foundation** |
| **Outline carving** | Envelope only | Length, height, profile | | 23 s | **Use as a bound and a check** |
| **Object Capture** | Sides to 20–30 mm; hood wrong | A rough guide | | Built in, 5 min | **Use as a guide only** |
| **Edges from neighbouring frames** (ours, probe) | | Edges in space to about 2 mm, where they don't run level | | 4.4 s a frame | **Build: the plan's centre** |
| **Blender, headless** | With us authoring | | Subdivision, snapping, path tracing | Installed, free | **Use**, for stills first |
| **Our own subdivision in the kit** | With us authoring | | In our language, live in the browser, portable to the Lab | To write | **Build** |
| **rhino3dm** | | | Export of buildings | MIT | **Use in the Lab** |
| **Rhino + McNeel's MCP** | With us authoring | | The best surfacing tools | US$995 after 90 days | **Hold**; revisit if our bench falls short |
| **Raven** | No | | Only inside Rhino | US$49 a month, plus Rhino | **No.** Take four ideas |
| **Formas studio** | No; it paints | | | Credits | **No** |
| **Formas Cartesian** | No; simple solids | | | Waitlist | **No.** Take two ideas |
| **Code-CAD agents** | No; weak at free-form | | | | **No.** We already work this way |
| **Image-to-3D generators** | A lookalike | | | About €1 | **No** for this car |
| **Splat trainers, research methods** | Unproven on paint | Perhaps | | Time; some need NVIDIA | **Hold** |
| **Mitsuba, by gradients** | Could refine how surfaces turn | | | Heavy | **Later, if needed** |
| **A bought mesh** | Yes, someone else's | | | From US$23, editorial only | **Chief's call** |

---

## 6 · Sources and limits

**Read today** (3 December 2026): raven.build (home, guide, pricing, download, enterprise, about); formas.ai (home, Cartesian, its examples and five guides, pricing, SketchUp and Trimble page, step-by-step guides, terms); mcneel.github.io/RhinoAI; rhino3d.com; blender.org/lab/mcp-server; cadfrontier.com's text-to-CAD survey; spiritt.ai's comparison; inker.si's and 3dvalley.com's generator comparisons. Search results only, not opened: the reconstruction papers, the Apple-silicon splat trainers, the marketplaces, Mitsuba's release notes.

**Limits.**
- No product was used hands-on. Raven and Formas are described from their own pages; how they work underneath is my inference.
- Two comparisons are by vendors of competing products and may flatter themselves.
- Prices and model names are as shown today.
- Object Capture was run at reduced and medium detail, without its masking option. Full detail was not run.
- The edge test ran on one frame of 200 and was checked at three points.
- The outline carve used three allowed misses and 12 mm cells; I did not tune either.
- I looked at four of the 200 masks.
- Two licences in section 4.9 are from memory and must be checked before either library is used.
- Nothing here was reviewed by anyone else.
