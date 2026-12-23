import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

export interface DawClip {
  startSec: number;
  endSec: number;
  label?: string;
}

export interface DawTrackAnalysis {
  id: string;
  code: string;
  nameZh: string;
  instrument: string;
  color: string;
  accentColor: string;
  kind: "waveform" | "midi" | "slice";
  /** 60Hz normalized amplitude peaks (0..1) */
  peaks: number[];
  /** 30Hz smoothed RMS for VU meter (0..1) */
  vu: number[];
  /** Auto-detected active audio regions */
  clips: DawClip[];
}

export interface DawAnalysisResult {
  version: "1.0";
  audioPublicPath: string;
  durationSec: number;
  fps: number;
  sampleRateHz: number;
  bpm: number;
  dropSec: number;
  breakSec: number;
  /** 30Hz overall kick/beat punch intensity (0..1) */
  beatEnergy: number[];
  /** 30Hz 12-band master spectrum (each 0..1) */
  masterSpectrum: number[][];
  tracks: DawTrackAnalysis[];
}

interface TrackSpec {
  id: string;
  code: string;
  nameZh: string;
  instrument: string;
  color: string;
  accentColor: string;
  kind: "waveform" | "midi" | "slice";
  filter: string;
  clipThreshold: number;
  minGapSec: number;
  minClipSec: number;
  peakBoost: number;
}

const DEFAULT_TRACK_SPECS: TrackSpec[] = [
  {
    id: "vox",
    code: "VOX",
    nameZh: "主唱人声",
    instrument: "mic",
    color: "#FF4F9A",
    accentColor: "#FF99C8",
    kind: "waveform",
    filter: "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=320,lowpass=f=3100",
    clipThreshold: 0.14,
    minGapSec: 0.42,
    minClipSec: 0.45,
    peakBoost: 1.15,
  },
  {
    id: "pipa",
    code: "PIPA",
    nameZh: "国风琵琶",
    instrument: "pluck",
    color: "#FF8A2B",
    accentColor: "#FFC078",
    kind: "waveform",
    filter: "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=2200,lowpass=f=6800",
    clipThreshold: 0.16,
    minGapSec: 0.35,
    minClipSec: 0.35,
    peakBoost: 1.25,
  },
  {
    id: "flute",
    code: "FLUTE",
    nameZh: "竹笛氛围",
    instrument: "wind",
    color: "#2EF2C4",
    accentColor: "#9AFCE5",
    kind: "waveform",
    filter: "pan=mono|c0=0.5*c0-0.5*c1,highpass=f=1100,lowpass=f=4800",
    clipThreshold: 0.15,
    minGapSec: 0.45,
    minClipSec: 0.45,
    peakBoost: 1.3,
  },
  {
    id: "strings",
    code: "KEYS",
    nameZh: "弦乐和声",
    instrument: "keys",
    color: "#A875FF",
    accentColor: "#D6BDFF",
    kind: "midi",
    filter: "pan=mono|c0=0.5*c0-0.5*c1,highpass=f=200,lowpass=f=1300",
    clipThreshold: 0.13,
    minGapSec: 0.5,
    minClipSec: 0.6,
    peakBoost: 1.2,
  },
  {
    id: "drums",
    code: "DRUMS",
    nameZh: "澎湃鼓组",
    instrument: "drums",
    color: "#FFE135",
    accentColor: "#FFF29C",
    kind: "slice",
    filter: "pan=mono|c0=0.5*c0+0.5*c1,bandpass=f=115:width_type=h:w=90,highpass=f=65",
    clipThreshold: 0.24,
    minGapSec: 0.18,
    minClipSec: 0.18,
    peakBoost: 1.35,
  },
  {
    id: "bass",
    code: "BASS",
    nameZh: "深沉低音",
    instrument: "bass",
    color: "#47F05E",
    accentColor: "#A6F9B0",
    kind: "waveform",
    filter: "pan=mono|c0=0.5*c0+0.5*c1,highpass=f=32,lowpass=f=130",
    clipThreshold: 0.14,
    minGapSec: 0.55,
    minClipSec: 0.6,
    peakBoost: 1.15,
  },
];

function extractFilteredPcm(inputPath: string, filter: string, sampleRate = 22050): Float32Array {
  const buf = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      inputPath,
      "-af",
      filter,
      "-ac",
      "1",
      "-ar",
      String(sampleRate),
      "-f",
      "f32le",
      "pipe:1",
    ],
    { maxBuffer: 64 * 1024 * 1024 },
  );
  return new Float32Array(buf.buffer, buf.byteOffset, Math.floor(buf.byteLength / 4));
}

function getAudioDuration(inputPath: string): number {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", inputPath],
    { encoding: "utf-8" },
  ).trim();
  return parseFloat(out);
}

function computeEnvelope(
  samples: Float32Array,
  sampleRate: number,
  rateHz: number,
  durationSec: number,
  mode: "peak" | "rms",
): number[] {
  const count = Math.ceil(durationSec * rateHz);
  const winSize = Math.max(1, Math.floor(sampleRate / rateHz));
  const raw: number[] = new Array(count).fill(0);

  for (let i = 0; i < count; i++) {
    const start = Math.floor((i / rateHz) * sampleRate);
    const end = Math.min(samples.length, start + winSize);
    if (start >= samples.length) break;
    if (mode === "peak") {
      let maxAbs = 0;
      for (let j = start; j < end; j++) {
        const a = Math.abs(samples[j]);
        if (a > maxAbs) maxAbs = a;
      }
      raw[i] = maxAbs;
    } else {
      let sumSq = 0;
      for (let j = start; j < end; j++) {
        sumSq += samples[j] * samples[j];
      }
      raw[i] = Math.sqrt(sumSq / Math.max(1, end - start));
    }
  }

  // Normalize robustly by 98.5th percentile so single spikes don't crush everything
  const sorted = [...raw].sort((a, b) => a - b);
  const p98 = sorted[Math.floor(sorted.length * 0.985)] || 1e-6;
  return raw.map((v) => Math.min(1, v / p98));
}

function detectClips(
  peaks: number[],
  rateHz: number,
  threshold: number,
  minGapSec: number,
  minClipSec: number,
): DawClip[] {
  const active = peaks.map((v) => v >= threshold);
  // Close short gaps
  const gapFrames = Math.round(minGapSec * rateHz);
  let i = 0;
  while (i < active.length) {
    if (!active[i]) {
      let j = i;
      while (j < active.length && !active[j]) j++;
      if (i > 0 && j < active.length && j - i <= gapFrames) {
        for (let k = i; k < j; k++) active[k] = true;
      }
      i = j;
    } else {
      i++;
    }
  }

  const clips: DawClip[] = [];
  const minFrames = Math.round(minClipSec * rateHz);
  i = 0;
  while (i < active.length) {
    if (active[i]) {
      let j = i;
      while (j < active.length && active[j]) j++;
      if (j - i >= minFrames) {
        clips.push({
          startSec: Number((i / rateHz).toFixed(3)),
          endSec: Number((j / rateHz).toFixed(3)),
        });
      }
      i = j;
    } else {
      i++;
    }
  }
  return clips;
}

function roundArr(arr: number[], digits = 3): number[] {
  const mult = 10 ** digits;
  return arr.map((v) => Math.round(Math.max(0, Math.min(1, v)) * mult) / mult);
}

function main() {
  const args = process.argv.slice(2);
  const getArg = (flag: string, fallback = ""): string => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };

  const inputPath = getArg("--input");
  const outputPath = getArg("--output");
  const publicPath = getArg("--public", "music/daw-stem-01-shanhai.m4a");
  const bpm = parseFloat(getArg("--bpm", "126"));
  const breakSec = parseFloat(getArg("--break", "8.4"));
  const dropSec = parseFloat(getArg("--drop", "9.9"));

  if (!inputPath || !outputPath) {
    console.error("Usage: npx tsx scripts/analyze-daw-stems.ts --input <audio> --output <json> [--public <rel>] [--bpm 126] [--break 8.4] [--drop 9.9]");
    process.exit(1);
  }

  const durationSec = getAudioDuration(inputPath);
  const sr = 22050;
  const peakHz = 60;
  const fps = 30;

  console.log(`[analyze-daw-stems] Analyzing ${path.basename(inputPath)} (${durationSec.toFixed(2)}s)...`);

  const tracks: DawTrackAnalysis[] = DEFAULT_TRACK_SPECS.map((spec) => {
    const pcm = extractFilteredPcm(inputPath, spec.filter, sr);
    const rawPeaks = computeEnvelope(pcm, sr, peakHz, durationSec, "peak").map((v) =>
      Math.min(1, Math.pow(v, 0.82) * spec.peakBoost),
    );
    const rawVu = computeEnvelope(pcm, sr, fps, durationSec, "rms").map((v) =>
      Math.min(1, Math.pow(v, 0.78) * 1.1),
    );
    // Smooth VU meter slightly for realistic DAW ballistics (fast attack, gentle decay)
    const smoothVu: number[] = [];
    let prev = 0;
    for (const v of rawVu) {
      prev = v > prev ? prev * 0.25 + v * 0.75 : prev * 0.72 + v * 0.28;
      smoothVu.push(prev);
    }
    const clips = detectClips(rawPeaks, peakHz, spec.clipThreshold, spec.minGapSec, spec.minClipSec);
    console.log(`  - ${spec.code} (${spec.nameZh}): ${clips.length} clips detected`);
    return {
      id: spec.id,
      code: spec.code,
      nameZh: spec.nameZh,
      instrument: spec.instrument,
      color: spec.color,
      accentColor: spec.accentColor,
      kind: spec.kind,
      peaks: roundArr(rawPeaks, 3),
      vu: roundArr(smoothVu, 3),
      clips,
    };
  });

  // Compute 12-band master spectrum at 30Hz via logarithmic bandpass banks
  const bandFreqs = [55, 95, 160, 270, 450, 750, 1250, 2000, 3200, 5000, 7500, 10000];
  const bandEnvelopes = bandFreqs.map((freq) => {
    const width = Math.max(40, Math.round(freq * 0.45));
    const pcm = extractFilteredPcm(
      inputPath,
      `pan=mono|c0=0.5*c0+0.5*c1,bandpass=f=${freq}:width_type=h:w=${width}`,
      sr,
    );
    return computeEnvelope(pcm, sr, fps, durationSec, "rms");
  });

  const frameCount = Math.ceil(durationSec * fps);
  const masterSpectrum: number[][] = [];
  for (let f = 0; f < frameCount; f++) {
    masterSpectrum.push(roundArr(bandEnvelopes.map((b) => b[f] ?? 0), 3));
  }

  // Beat energy from drums transient + bass punch
  const drumsTrack = tracks.find((t) => t.id === "drums")!;
  const bassTrack = tracks.find((t) => t.id === "bass")!;
  const beatEnergy: number[] = [];
  for (let f = 0; f < frameCount; f++) {
    const cur = drumsTrack.vu[f] ?? 0;
    const prev = f > 0 ? drumsTrack.vu[f - 1] ?? 0 : 0;
    const transient = Math.max(0, cur - prev * 0.85) * 2.4;
    const punch = Math.min(1, transient * 0.7 + (bassTrack.vu[f] ?? 0) * 0.45);
    beatEnergy.push(punch);
  }

  const result: DawAnalysisResult = {
    version: "1.0",
    audioPublicPath: publicPath,
    durationSec: Number(durationSec.toFixed(3)),
    fps,
    sampleRateHz: peakHz,
    bpm,
    breakSec,
    dropSec,
    beatEnergy: roundArr(beatEnergy, 3),
    masterSpectrum,
    tracks,
  };

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(result));
  console.log(`[analyze-daw-stems] Wrote ${outputPath} (${(fs.statSync(outputPath).size / 1024).toFixed(1)} KB)`);
}

main();
