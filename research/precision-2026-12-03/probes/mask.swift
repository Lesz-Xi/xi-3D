// Apple Vision's subject lifting on one picture: writes the foreground mask as a PNG. usage: mask <in.jpg> <out.png>
import Vision
import CoreImage
import AppKit
let a = CommandLine.arguments
let url = URL(fileURLWithPath: a[1])
let req = VNGenerateForegroundInstanceMaskRequest()
let h = VNImageRequestHandler(url: url)
let t0 = Date()
try h.perform([req])
guard let r = req.results?.first else { print("no subject"); exit(2) }
print("instances", r.allInstances.count, String(format: "%.2fs", Date().timeIntervalSince(t0)))
let buf = try r.generateScaledMaskForImage(forInstances: r.allInstances, from: h)
let ci = CIImage(cvPixelBuffer: buf)
let rep = NSBitmapImageRep(ciImage: ci)
try rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: a[2]))
print("mask", rep.pixelsWide, rep.pixelsHigh)
