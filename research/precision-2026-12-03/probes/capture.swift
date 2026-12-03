// A feasibility probe: Apple's Object Capture on the 360°'s frames. usage: capture <images dir> <out dir> <detail>
import RealityKit
import Foundation
let a = CommandLine.arguments
let input = URL(fileURLWithPath: a[1], isDirectory: true), out = URL(fileURLWithPath: a[2], isDirectory: true)
let detail: PhotogrammetrySession.Request.Detail = a.count > 3 && a[3] == "medium" ? .medium : (a.count > 3 && a[3] == "full" ? .full : .reduced)
var cfg = PhotogrammetrySession.Configuration()
cfg.sampleOrdering = .sequential
cfg.featureSensitivity = .high
cfg.isObjectMaskingEnabled = a.count > 4 ? (a[4] == "mask") : false
let session = try PhotogrammetrySession(input: input, configuration: cfg)
let t0 = Date()
let task = Task {
  for try await o in session.outputs {
    switch o {
    case .requestProgress(_, let f): if Int(f * 100) % 10 == 0 { print(String(format: "progress %.0f%% (%.0fs)", f * 100, Date().timeIntervalSince(t0))) }
    case .requestComplete(let r, let result):
      switch result {
      case .modelFile(let u): print("model", u.path)
      case .poses(let p):
        var lines = ["id tx ty tz qx qy qz qw"]
        for (k, pose) in p.posesBySample.sorted(by: { $0.key < $1.key }) {
          let t = pose.translation, q = pose.rotation.vector
          lines.append("\(k) \(t.x) \(t.y) \(t.z) \(q.x) \(q.y) \(q.z) \(q.w)")
        }
        try? lines.joined(separator: "\n").write(to: out.appendingPathComponent("poses.txt"), atomically: true, encoding: .utf8)
        print("poses", p.posesBySample.count, "urls", p.urlsBySample.count)
        let urls = p.urlsBySample.sorted(by: { $0.key < $1.key }).map { "\($0.key) \($0.value.lastPathComponent)" }
        try? urls.joined(separator: "\n").write(to: out.appendingPathComponent("pose-files.txt"), atomically: true, encoding: .utf8)
      case .bounds(let b): print("bounds", b.min, b.max)
      default: print("result", r)
      }
    case .requestError(let r, let e): print("ERROR", r, e)
    case .inputComplete: print("input complete")
    case .invalidSample(let id, let reason): print("invalid sample", id, reason)
    case .skippedSample(let id): print("skipped", id)
    case .processingComplete: print(String(format: "done in %.0fs", Date().timeIntervalSince(t0))); exit(0)
    case .processingCancelled: print("cancelled"); exit(1)
    default: break
    }
  }
}
try session.process(requests: [.poses, .bounds, .modelFile(url: out, detail: detail)])
RunLoop.main.run()
