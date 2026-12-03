// xi-3D kit · tools/mask.swift — the subject of a picture as a mask (2026-12-03).
// macOS's Vision framework finds what a picture is of and gives its outline; nothing is installed and nothing leaves
// the machine. kit/compare.js holds a model against a photograph by this outline.
// Build once: swiftc -O -o kit/tools/bin/mask kit/tools/mask.swift        Use: mask <picture> <mask.png> [more pairs…]
// The mask is the picture's size: white where the subject is. Exit 2 when a picture has no subject.
import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
if a.count < 3 || a.count % 2 == 0 { print("usage: mask <picture> <mask.png> [<picture> <mask.png> …]"); exit(64) }
var failed = false
for i in stride(from: 1, to: a.count, by: 2) {
  let req = VNGenerateForegroundInstanceMaskRequest(), h = VNImageRequestHandler(url: URL(fileURLWithPath: a[i]))
  do {
    try h.perform([req])
    guard let r = req.results?.first else { print("no subject: \(a[i])"); failed = true; continue }
    let buf = try r.generateScaledMaskForImage(forInstances: r.allInstances, from: h)
    let rep = NSBitmapImageRep(ciImage: CIImage(cvPixelBuffer: buf))
    try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[i + 1]))
  } catch { print("failed: \(a[i]): \(error)"); failed = true }
}
exit(failed ? 2 : 0)
