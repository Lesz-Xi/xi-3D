# The probes

Five small tests run on 3 December 2026 for `../REPORT.md`. They are probes, not kit: written fast, checked once, kept so the figures in the report can be made again. Their pictures and anything else derived from the maker's pictures are with the sketch, in `~/odysxi-arch-sketch/polestar-5/probes/`, not here.

| File | What it does | Run |
|---|---|---|
| `mask.swift` | The subject of a picture as a mask, by macOS's Vision | `swiftc -O -o mask mask.swift && ./mask in.jpg out.png` |
| `hull.mjs` | The car's envelope carved from the 360°'s 200 masks through phase 1's orbit; measured against the published figures | `node hull.mjs <masks dir> <out dir> [cell mm]` |
| `capture.swift` | Apple's Object Capture on a folder of pictures: a mesh, and where it placed each camera | `swiftc -O -o capture capture.swift && ./capture <pictures> <empty out dir> reduced` |
| `oc.mjs` | Lays that mesh into the car's frame by its cameras against our orbit, and measures it | `node oc.mjs <object capture dir> <out dir>` |
| `edges.mjs` | Places one frame's upright edges in space from six neighbouring frames; checks them against phase 1's points. Superseded the same afternoon by `kit/see.js › placeEdges` and `models/polestar-5-2026-12-03/edges.mjs`, which run it on all 200 frames | `node edges.mjs <spin dir> <masks dir> [frame]` |
| `read3dm.py` | What a `.3dm` file contains | `uv run --python 3.12 --with rhino3dm python -I read3dm.py file.3dm` |

`hull.mjs`, `oc.mjs` and `edges.mjs` read `kit/measure.js` and `models/polestar-5-2026-12-03/measured.json` from `~/Developer/xi-3D`.

`capture`'s output folder must exist and be empty.

Since the afternoon of 3 December, `measured.json` holds the 360°'s camera to look at a point on its circle's axis (`solve.mjs --aim=centre`). These probes read whatever `measured.json` holds, so they no longer give the morning's figures exactly; `node solve.mjs --aim=free --out=<file>` gives the morning's cameras back.
