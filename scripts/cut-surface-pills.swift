// Cuts the three 3×3 top-view sheets (white background) into sprites with a soft contact shadow.
// Usage: swift scripts/cut-surface-pills.swift softgels tablets capsules   (the three sheet images)
import AppKit
import CoreImage
import Vision
import CoreImage.CIFilterBuiltins

let out = URL(fileURLWithPath: "assets/pills/surface", isDirectory: true)
try FileManager.default.createDirectory(at: out, withIntermediateDirectories: true)
let ci = CIContext()
let longest: CGFloat = 320 // sprite size without the shadow padding

/// Extent of the mask's solid pixels, in Core Image coordinates.
func bounds(of mask: CIImage) -> CGRect {
  let w = Int(mask.extent.width), h = Int(mask.extent.height)
  var pixels = [UInt8](repeating: 0, count: w * h * 4)
  ci.render(mask, toBitmap: &pixels, rowBytes: w * 4, bounds: mask.extent, format: .RGBA8, colorSpace: nil)
  var minX = w, minY = h, maxX = 0, maxY = 0
  for y in 0..<h { for x in 0..<w where pixels[(y * w + x) * 4] > 127 { minX = min(minX, x); maxX = max(maxX, x); minY = min(minY, y); maxY = max(maxY, y) } }
  return CGRect(x: minX, y: h - 1 - maxY, width: maxX - minX + 1, height: maxY - minY + 1)
}

for (name, path) in zip(["softgel", "tablet", "capsule"], CommandLine.arguments.dropFirst()) {
  guard let image = CIImage(contentsOf: URL(fileURLWithPath: path)),
        let sheet = ci.createCGImage(image, from: image.extent) else { fatalError("cannot read \(path)") }
  // One pill per tile: a whole sheet of white pills on white is not reliably separated.
  var index = 0
  for row in 0..<3 {
    for column in 0..<3 {
      let tile = sheet.cropping(to: CGRect(x: column * sheet.width / 3, y: row * sheet.height / 3, width: sheet.width / 3, height: sheet.height / 3))!
      // More contrast for the mask only, so a white pill's edge stands out from the white page.
      let boosted = CIImage(cgImage: tile).applyingFilter("CIGammaAdjust", parameters: ["inputPower": 3.0])
      let request = VNGenerateForegroundInstanceMaskRequest()
      let handler = VNImageRequestHandler(cgImage: ci.createCGImage(boosted, from: boosted.extent)!)
      try handler.perform([request])
      index += 1
      guard let result = request.results?.first else { print(name, index, "not found"); continue }
      let mask = CIImage(cvPixelBuffer: try result.generateScaledMaskForImage(forInstances: result.allInstances, from: handler))
      let original = CIImage(cgImage: tile)
      let masked = original.applyingFilter("CIBlendWithMask", parameters: ["inputBackgroundImage": CIImage.empty(), "inputMaskImage": mask])
      let box = bounds(of: mask)
      let cut = masked.cropped(to: box)
    guard let pill = ci.createCGImage(cut, from: cut.extent) else { continue }
    let scale = longest / CGFloat(max(pill.width, pill.height))
    let w = CGFloat(pill.width) * scale, h = CGFloat(pill.height) * scale, pad: CGFloat = 32
    let size = CGSize(width: (w + pad * 2).rounded(), height: (h + pad * 2).rounded())
    let context = CGContext(data: nil, width: Int(size.width), height: Int(size.height), bitsPerComponent: 8, bytesPerRow: 0,
                            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
    context.interpolationQuality = .high
    context.setShadow(offset: CGSize(width: 9, height: -12), blur: 24, color: CGColor(red: 0, green: 0.05, blue: 0.02, alpha: 0.55))
    context.draw(pill, in: CGRect(x: pad, y: pad, width: w, height: h))
    let png = NSBitmapImageRep(cgImage: context.makeImage()!).representation(using: .png, properties: [:])!
    try png.write(to: out.appendingPathComponent(String(format: "%@-%02d.png", name, index)))
    }
  }
}
