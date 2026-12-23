/**
 * 09 号风格「电影音画三轮实测实验室」反面教材对照音轨合成器（48kHz 16-bit PCM WAV）
 * 严格遵循零造假原则：
 *   - score_lab_test1_award.wav ：刻意模拟「小白口语词翻车」——欢快大调颁奖典礼铜管+木琴进行曲，播到 5.35s 戛然而止断音
 *   - score_lab_test2_rpg.wav   ：刻意模拟「进阶约束漏网」——前段中速史诗弦乐，中段乱入密集军鼓，结尾跑偏成日式 RPG 游戏通关大调和弦
 *   - score_lab_glitch_stop.wav ：短促幽默的磁带骤停/问号弹出提示音
 * 注：最终高潮成品段 100% 使用官方真实 MELO 影视配乐 music/melo-film-score.m4a，绝不造假。
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SR = 48000;

function writeWav(path: string, samples: Float32Array) {
  const n = samples.length;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + n * 2, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

function lowpass(src: Float32Array, cutoffHz: number, passes = 2): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const alpha = dt / (rc + dt);
  let cur = new Float32Array(src);
  for (let p = 0; p < passes; p++) {
    const nxt = new Float32Array(cur.length);
    let y = 0;
    for (let i = 0; i < cur.length; i++) {
      y += alpha * (cur[i] - y);
      nxt[i] = y;
    }
    cur = nxt;
  }
  return cur;
}

function addSimpleReverb(src: Float32Array, mix = 0.24): Float32Array {
  const out = new Float32Array(src.length);
  const delays = [0.031, 0.053, 0.089, 0.137].map((s) => Math.round(s * SR));
  const decays = [0.42, 0.34, 0.25, 0.18];
  for (let i = 0; i < src.length; i++) {
    let wet = 0;
    for (let d = 0; d < delays.length; d++) {
      const idx = i - delays[d];
      if (idx >= 0) wet += src[idx] * decays[d];
    }
    out[i] = src[i] * (1 - mix) + wet * mix;
  }
  return out;
}

function normalize(src: Float32Array, peak = 0.84): Float32Array {
  let max = 0;
  for (let i = 0; i < src.length; i++) max = Math.max(max, Math.abs(src[i]));
  if (max < 1e-6) return src;
  const g = peak / max;
  const out = new Float32Array(src.length);
  for (let i = 0; i < src.length; i++) out[i] = Math.tanh(src[i] * g * 1.05);
  return out;
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Warm brass harmonic wave (trumpet / horn style)
function brassOsc(freq: number, t: number, brightness = 1.0): number {
  const vib = 1 + 0.004 * Math.sin(2 * Math.PI * 5.2 * t);
  const f = freq * vib;
  return (
    Math.sin(2 * Math.PI * f * t) * 0.52 +
    Math.sin(2 * Math.PI * f * 2 * t) * 0.28 * brightness +
    Math.sin(2 * Math.PI * f * 3 * t) * 0.16 * brightness +
    Math.sin(2 * Math.PI * f * 4 * t) * 0.09 * brightness +
    Math.sin(2 * Math.PI * f * 5 * t) * 0.05 * brightness
  );
}

// Bright glockenspiel / award ceremony bell chime
function bellOsc(freq: number, t: number): number {
  return (
    Math.sin(2 * Math.PI * freq * t) * 0.72 +
    Math.sin(2 * Math.PI * freq * 2.756 * t) * 0.22 * Math.exp(-t * 9) +
    Math.sin(2 * Math.PI * freq * 5.404 * t) * 0.08 * Math.exp(-t * 16)
  );
}

// Deterministic pseudo-random noise for snare drum
let seed = 1337;
function rand(): number {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 0xffffffff) * 2 - 1;
}

/**
 * Test 01 · 小白词翻车版：过于欢快的「大调颁奖典礼进行曲 + 叮咚钟琴」，在 5.35s 处戛然而止断音！
 */
function makeAwardCeremonyFail(): Float32Array {
  const dur = 5.45;
  const n = Math.round(dur * SR);
  const raw = new Float32Array(n);

  // Overly bright C-major / F-major / G-major gala fanfare notes: [startSec, lenSec, midi, vel]
  const brassMelody: Array<[number, number, number, number]> = [
    [0.05, 0.26, 72, 0.9], // C5
    [0.33, 0.22, 76, 0.85], // E5
    [0.58, 0.26, 79, 0.95], // G5
    [0.88, 0.55, 84, 1.0], // C6 (big gala fanfare!)
    [1.48, 0.24, 79, 0.82], // G5
    [1.76, 0.24, 81, 0.88], // A5
    [2.04, 0.26, 79, 0.85], // G5
    [2.34, 0.48, 76, 0.9], // E5
    [2.88, 0.24, 74, 0.86], // D5
    [3.16, 0.24, 77, 0.9], // F5
    [3.44, 0.26, 81, 0.92], // A5
    [3.74, 0.52, 79, 0.95], // G5
    [4.32, 0.22, 76, 0.88], // E5
    [4.58, 0.22, 79, 0.92], // G5
    [4.84, 0.48, 84, 1.0], // C6 -> abrupt cut right at 5.35s!
  ];

  // Bouncy oom-pah gala bassline (comically upbeat for a war scene!)
  const bassNotes: Array<[number, number, number]> = [
    [0.05, 0.4, 48],
    [0.5, 0.35, 55],
    [0.95, 0.4, 48],
    [1.45, 0.35, 55],
    [1.9, 0.4, 53],
    [2.35, 0.35, 48],
    [2.85, 0.4, 50],
    [3.35, 0.35, 55],
    [3.8, 0.4, 43],
    [4.3, 0.35, 48],
    [4.8, 0.45, 48],
  ];

  for (const [st, len, midi, vel] of brassMelody) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(len * SR);
    const freq = midiToHz(midi);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const att = Math.min(1, t / 0.025);
      const rel = Math.min(1, (len - t) / 0.045);
      const env = att * Math.max(0, rel) * 0.42 * vel;
      raw[startIdx + i] += brassOsc(freq, t, 1.15) * env;
      // Double with overly cheerful glockenspiel one octave up!
      const bellEnv = Math.min(1, t / 0.004) * Math.exp(-t * 6.5) * 0.28 * vel;
      raw[startIdx + i] += bellOsc(freq * 2, t) * bellEnv;
    }
  }

  for (const [st, len, midi] of bassNotes) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(len * SR);
    const freq = midiToHz(midi);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.015) * Math.exp(-t * 4.5) * 0.38;
      raw[startIdx + i] += brassOsc(freq, t, 0.65) * env;
    }
  }

  // Cheerful clapping/triangle ping on offbeats
  for (let beat = 0; beat < 11; beat++) {
    const st = Math.round((beat * 0.48 + 0.24) * SR);
    const len = Math.round(0.18 * SR);
    for (let i = 0; i < len && st + i < n; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 22) * 0.16;
      raw[st + i] += bellOsc(2093, t) * env;
    }
  }

  const processed = normalize(lowpass(addSimpleReverb(raw, 0.22), 4200, 1), 0.85);
  // Hard awkward abrupt cut at 5.32s (15ms micro-ramp to avoid DC click while sounding dead-stopped!)
  const cutStart = Math.round(5.32 * SR);
  const fadeSamples = Math.round(0.018 * SR);
  for (let i = cutStart; i < n; i++) {
    const k = Math.max(0, 1 - (i - cutStart) / fadeSamples);
    processed[i] *= k;
  }
  return processed;
}

/**
 * Test 02 · 进阶约束半成品：
 * - 0.0–3.2s：中速小调铜管+低音弦乐（听起来贴了一半！）
 * - 3.2–6.2s：约束漏网！突兀密集军鼓打击乐强行闯入 + 节奏跑快
 * - 6.2–8.3s：彻底跑偏转大调，甩出经典「日式 RPG 游戏胜利通关」旋律结尾！
 */
function makeRpgDriftTest2(): Float32Array {
  const dur = 8.4;
  const n = Math.round(dur * SR);
  const raw = new Float32Array(n);

  // Part 1 (0.0 - 3.2s): Serious D-minor orchestral brass + low strings (feels halfway cinematic!)
  const part1Chords: Array<[number, number, number[]]> = [
    [0.0, 1.6, [38, 50, 57, 62]], // Dm
    [1.6, 1.6, [34, 46, 53, 58]], // Bb
    [3.2, 1.5, [36, 48, 55, 60]], // C
    [4.7, 1.4, [38, 50, 57, 62]], // Dm
  ];
  for (const [st, len, notes] of part1Chords) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(len * SR);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.22) * Math.min(1, (len - t) / 0.18) * 0.28;
      let sum = 0;
      for (const m of notes) {
        sum += brassOsc(midiToHz(m), t, 0.72) * 0.35;
      }
      raw[startIdx + i] += sum * env;
    }
  }

  // Heroic horn line 0.4 - 5.8s
  const hornLine: Array<[number, number, number]> = [
    [0.35, 1.1, 62], // D4
    [1.55, 0.65, 65], // F4
    [2.25, 0.9, 69], // A4
    [3.25, 0.6, 67], // G4
    [3.9, 0.7, 65], // F4
    [4.65, 1.1, 64], // E4
  ];
  for (const [st, len, midi] of hornLine) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(len * SR);
    const freq = midiToHz(midi);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.08) * Math.min(1, (len - t) / 0.1) * 0.38;
      raw[startIdx + i] += brassOsc(freq, t, 0.92) * env;
    }
  }

  // Part 2 (3.2 - 6.1s): UNWANTED snare drum percussion barges in!
  const snareHits = [
    3.2, 3.55, 3.72, 3.9, 4.25, 4.42, 4.6, 4.85, 5.02, 5.2, 5.38, 5.55, 5.72, 5.88, 6.02,
  ];
  for (const st of snareHits) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(0.14 * SR);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const env = Math.exp(-t * 28) * 0.52;
      const tone = Math.sin(2 * Math.PI * 195 * t) * 0.38;
      const noise = rand() * 0.62;
      raw[startIdx + i] += (tone + noise) * env;
    }
  }

  // Part 3 (6.15 - 8.2s): Sudden JRPG Victory Fanfare Ending! (Bright synth pulse + major victory chord!)
  // Classic 8/16-bit JRPG victory rhythm: C-C-C-C -> Ab -> Bb -> C!!
  const rpgFanfare: Array<[number, number, number]> = [
    [6.18, 0.12, 72], // C5
    [6.32, 0.12, 72], // C5
    [6.46, 0.12, 72], // C5
    [6.60, 0.32, 72], // C5
    [6.96, 0.32, 68], // Ab4
    [7.32, 0.32, 70], // Bb4
    [7.66, 0.68, 72], // C5 (bright victory!)
  ];
  for (const [st, len, midi] of rpgFanfare) {
    const startIdx = Math.round(st * SR);
    const lenIdx = Math.round(len * SR);
    const freq = midiToHz(midi);
    for (let i = 0; i < lenIdx && startIdx + i < n; i++) {
      const t = i / SR;
      const env = Math.min(1, t / 0.008) * Math.min(1, (len - t) / 0.04) * 0.48;
      const phase = (freq * t) % 1;
      const synthLead = (phase < 0.35 ? 0.7 : -0.45) * 0.5 + brassOsc(freq, t, 1.2) * 0.5;
      // Add bright major harmony on final note
      let chordExtra = 0;
      if (st > 7.6) {
        chordExtra =
          brassOsc(midiToHz(76), t, 1.1) * 0.35 +
          brassOsc(midiToHz(79), t, 1.1) * 0.35 +
          bellOsc(midiToHz(84), t) * Math.exp(-t * 4) * 0.3;
      }
      raw[startIdx + i] += (synthLead + chordExtra) * env;
    }
  }

  return normalize(lowpass(addSimpleReverb(raw, 0.2), 3800, 1), 0.86);
}

/**
 * 幽默磁带骤停 + 问号弹出提示音（配合 Test 01 断音定格瞬间）
 */
function makeTapeStopPop(): Float32Array {
  const dur = 0.42;
  const n = Math.round(dur * SR);
  const out = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / SR;
    // Quick downward pitch dive (tape stop)
    const f = 420 * Math.exp(-t * 8.5) + 65;
    const env = Math.min(1, t / 0.006) * Math.exp(-t * 7.2);
    out[i] = (Math.sin(2 * Math.PI * f * t) * 0.7 + Math.sin(2 * Math.PI * f * 2 * t) * 0.3) * env;
  }
  return normalize(lowpass(out, 2400, 1), 0.8);
}

function main() {
  const dir = resolve(process.cwd(), "studio/public/sfx");
  mkdirSync(dir, { recursive: true });
  writeWav(join(dir, "score_lab_test1_award.wav"), makeAwardCeremonyFail());
  writeWav(join(dir, "score_lab_test2_rpg.wav"), makeRpgDriftTest2());
  writeWav(join(dir, "score_lab_tape_stop.wav"), makeTapeStopPop());
  console.log("✅ 电影音画实验室对照音轨已生成:", dir);
}

main();
