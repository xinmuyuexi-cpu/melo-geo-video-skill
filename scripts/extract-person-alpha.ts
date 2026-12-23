/**
 * macOS 原生 Apple Vision (VNGeneratePersonSegmentationRequest) 逐帧人像前景抠像管线
 * 输入：任意 H3 真人口播视频（如 h02_cut.mp4）
 * 输出：带真实发丝级 Alpha 通道的 VP9 WebM 透明前景视频（如 h02_fg.webm）
 * 用途：在 Remotion 中实现真正的「底层原片 -> 中层人物背后穿梭大字 -> 顶层动态真人口播前景」三层 3D 景深合成！
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const SWIFT_VIDEO_MATTING_SRC = `
import Foundation
import AVFoundation
import Vision
import CoreImage

let args = CommandLine.arguments
guard args.count >= 3 else {
  fputs("Usage: swift matting.swift <input.mp4> <output_mask.mp4>\\n", stderr)
  exit(1)
}

let inURL = URL(fileURLWithPath: args[1])
let outURL = URL(fileURLWithPath: args[2])
try? FileManager.default.removeItem(at: outURL)

let asset = AVURLAsset(url: inURL)
guard let videoTrack = asset.tracks(withMediaType: .video).first else {
  fputs("No video track found\\n", stderr)
  exit(1)
}

let naturalSize = videoTrack.naturalSize
let transform = videoTrack.preferredTransform
let transformedRect = CGRect(origin: .zero, size: naturalSize).applying(transform)
let width = Int(abs(transformedRect.width))
let height = Int(abs(transformedRect.height))
let nominalFps = videoTrack.nominalFrameRate > 0 ? videoTrack.nominalFrameRate : 24.0

let reader = try AVAssetReader(asset: asset)
let readerSettings: [String: Any] = [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA
]
let readerOutput = AVAssetReaderTrackOutput(track: videoTrack, outputSettings: readerSettings)
readerOutput.alwaysCopiesSampleData = false
reader.add(readerOutput)

let writer = try AVAssetWriter(outputURL: outURL, fileType: .mp4)
let writerSettings: [String: Any] = [
  AVVideoCodecKey: AVVideoCodecType.h264,
  AVVideoWidthKey: width,
  AVVideoHeightKey: height,
  AVVideoCompressionPropertiesKey: [
    AVVideoAverageBitRateKey: 6_000_000,
    AVVideoProfileLevelKey: AVVideoProfileLevelH264HighAutoLevel,
  ]
]
let writerInput = AVAssetWriterInput(mediaType: .video, outputSettings: writerSettings)
writerInput.expectsMediaDataInRealTime = false
let adaptorAttrs: [String: Any] = [
  kCVPixelBufferPixelFormatTypeKey as String: kCVPixelFormatType_32BGRA,
  kCVPixelBufferWidthKey as String: width,
  kCVPixelBufferHeightKey as String: height,
]
let adaptor = AVAssetWriterInputPixelBufferAdaptor(
  assetWriterInput: writerInput,
  sourcePixelBufferAttributes: adaptorAttrs
)
writer.add(writerInput)

guard reader.startReading() else {
  fputs("Reader failed: \\(String(describing: reader.error))\\n", stderr)
  exit(1)
}
writer.startWriting()
writer.startSession(atSourceTime: .zero)

let ciContext = CIContext(options: [.useSoftwareRenderer: false])
let segReq = VNGeneratePersonSegmentationRequest()
segReq.qualityLevel = .accurate
segReq.outputPixelFormat = kCVPixelFormatType_OneComponent8

var frameCount = 0
let blackBg = CIImage(color: CIColor.black).cropped(to: CGRect(x: 0, y: 0, width: width, height: height))

while let sampleBuffer = readerOutput.copyNextSampleBuffer() {
  autoreleasepool {
    guard let srcPixelBuffer = CMSampleBufferGetImageBuffer(sampleBuffer) else { return }
    let pts = CMSampleBufferGetPresentationTimeStamp(sampleBuffer)

    let handler = VNImageRequestHandler(cvPixelBuffer: srcPixelBuffer, options: [:])
    do {
      try handler.perform([segReq])
      guard let obs = segReq.results?.first else { return }
      let maskBuffer = obs.pixelBuffer
      let maskRaw = CIImage(cvPixelBuffer: maskBuffer)
      let scaleX = CGFloat(width) / maskRaw.extent.width
      let scaleY = CGFloat(height) / maskRaw.extent.height
      // Mild edge contrast tightening + tiny feather to eliminate dark green spill halo
      let scaledMask = maskRaw
        .transformed(by: CGAffineTransform(scaleX: scaleX, y: scaleY))
        .applyingFilter("CIColorControls", parameters: [
          kCIInputContrastKey: 1.18,
          kCIInputBrightnessKey: -0.02
        ])
        .applyingFilter("CIGaussianBlur", parameters: [kCIInputRadiusKey: 0.9])
        .cropped(to: CGRect(x: 0, y: 0, width: width, height: height))

      let finalMask = scaledMask.composited(over: blackBg)

      while !writerInput.isReadyForMoreMediaData {
        usleep(2000)
      }
      var dstBufferOpt: CVPixelBuffer?
      guard let pool = adaptor.pixelBufferPool else { return }
      CVPixelBufferPoolCreatePixelBuffer(nil, pool, &dstBufferOpt)
      guard let dstBuffer = dstBufferOpt else { return }
      ciContext.render(finalMask, to: dstBuffer, bounds: CGRect(x: 0, y: 0, width: width, height: height), colorSpace: CGColorSpaceCreateDeviceRGB())
      adaptor.append(dstBuffer, withPresentationTime: pts)
      frameCount += 1
    } catch {
      fputs("Frame \\(frameCount) error: \\(error)\\n", stderr)
    }
  }
}

writerInput.markAsFinished()
let sem = DispatchSemaphore(value: 0)
writer.finishWriting { sem.signal() }
sem.wait()
print("MATTING_DONE frames=\\(frameCount) size=\\(width)x\\(height) fps=\\(nominalFps)")
`;

export function extractPersonAlphaWebm(inputMp4: string, outputWebm: string) {
  const absIn = resolve(inputMp4);
  const absOut = resolve(outputWebm);
  if (!existsSync(absIn)) throw new Error(`输入视频不存在: ${absIn}`);
  mkdirSync(dirname(absOut), { recursive: true });

  const workDir = join(tmpdir(), `person_alpha_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
  mkdirSync(workDir, { recursive: true });
  const swiftFile = join(workDir, "matting.swift");
  const maskMp4 = join(workDir, "mask.mp4");

  try {
    writeFileSync(swiftFile, SWIFT_VIDEO_MATTING_SRC, "utf8");
    console.log(`✂️ [Apple Vision] 逐帧人像抠像 -> ${absIn}`);
    const out = execFileSync("swift", [swiftFile, absIn, maskMp4], {
      encoding: "utf8",
      timeout: 180_000,
    }).trim();
    console.log(`  ✅ ${out}`);

    console.log(`🎞️ [FFmpeg VP9 Alpha] 合成透明前景视频 -> ${absOut}`);
    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-i",
        absIn,
        "-i",
        maskMp4,
        "-filter_complex",
        "[0:v]format=rgba[fg];[1:v]format=gray[alpha];[fg][alpha]alphamerge,format=yuva420p[out]",
        "-map",
        "[out]",
        "-an",
        "-c:v",
        "libvpx-vp9",
        "-pix_fmt",
        "yuva420p",
        "-crf",
        "28",
        "-b:v",
        "0",
        "-deadline",
        "good",
        "-cpu-used",
        "4",
        "-row-mt",
        "1",
        absOut,
      ],
      { stdio: "pipe", timeout: 180_000 },
    );
    console.log(`  ✅ 透明前景完成: ${absOut}`);
  } finally {
    try {
      rmSync(workDir, { recursive: true, force: true });
    } catch {}
  }
}

// CLI mode: tsx scripts/extract-person-alpha.ts <in.mp4> <out.webm> [...]
if (process.argv[1]?.endsWith("extract-person-alpha.ts")) {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error("用法: tsx scripts/extract-person-alpha.ts <input.mp4> <output.webm>");
    process.exit(1);
  }
  extractPersonAlphaWebm(args[0], args[1]);
}
