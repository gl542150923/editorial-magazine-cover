#!/usr/bin/env swift
// Native macOS Apple Vision foreground cutout helper for Layout Archetype A (Depth-Sandwich).
// Preserves exact original pixel dimensions so Layer 3 aligns 1:1 over Layer 1.
//
// Usage:
//   swift scripts/cutout.swift <input_image> <output_foreground.png>

import Foundation
import CoreImage
import Vision
import AppKit

guard CommandLine.arguments.count == 3 else {
    fputs("Usage: swift scripts/cutout.swift <input_image> <output_foreground.png>\n", stderr)
    exit(2)
}

let inputURL = URL(fileURLWithPath: CommandLine.arguments[1])
let outputURL = URL(fileURLWithPath: CommandLine.arguments[2])

guard let inputImage = CIImage(contentsOf: inputURL, options: [.applyOrientationProperty: true]) else {
    fputs("Error: Could not load image at \(inputURL.path)\n", stderr)
    exit(1)
}

let handler = VNImageRequestHandler(ciImage: inputImage, options: [:])
let context = CIContext()

func savePNG(_ ciImage: CIImage, to url: URL) throws {
    guard let cgImage = context.createCGImage(ciImage, from: inputImage.extent) else {
        throw NSError(domain: "cutout", code: 1, userInfo: [NSLocalizedDescriptionKey: "Failed to render CGImage"])
    }
    let rep = NSBitmapImageRep(cgImage: cgImage)
    guard let data = rep.representation(using: .png, properties: [:]) else {
        throw NSError(domain: "cutout", code: 2, userInfo: [NSLocalizedDescriptionKey: "Failed to encode PNG"])
    }
    try FileManager.default.createDirectory(at: url.deletingLastPathComponent(), withIntermediateDirectories: true)
    try data.write(to: url)
}

do {
    if #available(macOS 14.0, *) {
        let request = VNGenerateForegroundInstanceMaskRequest()
        try handler.perform([request])
        if let result = request.results?.first {
            let maskedBuffer = try result.generateMaskedImage(
                ofInstances: result.allInstances,
                from: handler,
                croppedToInstancesExtent: false
            )
            let maskedCI = CIImage(cvPixelBuffer: maskedBuffer)
            try savePNG(maskedCI, to: outputURL)
            print("Cutout saved (ForegroundInstanceMask): \(outputURL.path) (\(Int(inputImage.extent.width))x\(Int(inputImage.extent.height)))")
            exit(0)
        }
    }

    // Fallback: accurate person segmentation
    let segRequest = VNGeneratePersonSegmentationRequest()
    segRequest.qualityLevel = .accurate
    segRequest.outputPixelFormat = kCVPixelFormatType_OneComponent8
    try handler.perform([segRequest])
    guard let maskBuffer = segRequest.results?.first?.pixelBuffer else {
        fputs("Error: No foreground subject detected. Consider falling back to Archetype B or C.\n", stderr)
        exit(1)
    }

    let maskImage = CIImage(cvPixelBuffer: maskBuffer)
    let scaleX = inputImage.extent.width / maskImage.extent.width
    let scaleY = inputImage.extent.height / maskImage.extent.height
    let scaledMask = maskImage.transformed(by: CGAffineTransform(scaleX: scaleX, y: scaleY))

    let blend = CIFilter(name: "CIBlendWithMask")!
    blend.setValue(inputImage, forKey: kCIInputImageKey)
    blend.setValue(CIImage.empty().cropped(to: inputImage.extent), forKey: kCIInputBackgroundImageKey)
    blend.setValue(scaledMask, forKey: kCIInputMaskImageKey)

    guard let outputCI = blend.outputImage else {
        fputs("Error: Blend filter failed.\n", stderr)
        exit(1)
    }
    try savePNG(outputCI, to: outputURL)
    print("Cutout saved (PersonSegmentation): \(outputURL.path)")
} catch {
    fputs("Error: \(error.localizedDescription)\n", stderr)
    exit(1)
}
