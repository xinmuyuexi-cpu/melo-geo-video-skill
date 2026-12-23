/**
 * 专属暗黑透视网格横评纯器乐 BGM 生成器（108 BPM 现代轻快科技 Funk/Hip-Hop 律动，干净留出中频人声通道）
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const SR = 48000;

function midiHz(m: number) {
  return 440 * Math.pow(2, (m - 69) / 12);
}

function lowpass(src: Float32Array, cutoffHz: number, passes = 2): Float32Array {
  const rc = 1 / (2 * Math.PI * cutoffHz);
  const dt = 1 / SR;
  const a = dt / (rc + dt);
  let cur = new Float32Array(src);
  for (let p = 0; p < passes; p++) {
    const nxt = new Float32Array(cur.length);
    let y = 0;
    for (let i = 0; i < cur.length; i++) {
      y += a * (cur[i] - y);
      nxt[i] = y;
    }
    cur = nxt;
  }
  return cur;
}

function writeWav(path: string, samples: Float32Array) {
  let max = 0;
  for (let i = 0; i < samples.length; i++) max = Math.max(max, Math.abs(samples[i]));
  const g = max > 1e-6 ? 0.8 / max : 1;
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
    const v = Math.max(-1, Math.min(1, Math.tanh(samples[i] * g)));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  writeFileSync(path, buf);
}

function makeGridVersusBgm(): Float32Array {
  const bpm = 108;
  const beat = 60 / bpm;
  const totalBeats = 32; // 8 bars (~17.78s seamless loop)
  const n = Math.round(totalBeats * beat * SR);
  const raw = new Float32Array(n);

  // Cool minor tech-groove progression: Cm9 -> Abmaj7 -> Fm9 -> G7sus4
  const chords = [
    [48, 55, 58, 62, 63], // Cm9
    [44, 51, 55, 58, 60], // Abmaj9
    [41, 48, 51, 55, 56], // Fm9
    [43, 50, 53, 55, 60], // G7sus4
  ];
  const bassRoots = [36, 32, 29, 31]; // C2, Ab1, F1, G1

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  for (let bar = 0; bar < 8; bar++) {
    const chord = chords[Math.floor(bar / 2) % chords.length];
    const root = bassRoots[Math.floor(bar / 2) % bassRoots.length];

    // 1. Tight warm muted electric piano stabs (syncopated tech review vibe)
    const stabs = [0, 1.5, 2.75];
    for (const st of stabs) {
      const start = Math.round((bar * 4 + st) * beat * SR);
      const len = Math.round(beat * (st === 0 ? 1.1 : 0.65) * SR);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.008) * Math.exp(-t * 4.8) * (st === 0 ? 0.14 : 0.1);
        let sig = 0;
        for (const m of chord) {
          const f = midiHz(m);
          sig += Math.sin(2 * Math.PI * f * t) * 0.8 + Math.sin(2 * Math.PI * f * 2 * t) * 0.15 * Math.exp(-t * 10);
        }
        raw[start + i] += (sig / chord.length) * env;
      }
    }

    // 2. Punchy groovy muted bassline
    const bassPattern = [
      { pos: 0, m: root, dur: 0.75 },
      { pos: 0.75, m: root + 12, dur: 0.4 },
      { pos: 1.5, m: root + 7, dur: 0.5 },
      { pos: 2.0, m: root, dur: 0.7 },
      { pos: 3.0, m: root + 3, dur: 0.45 },
      { pos: 3.5, m: root + 5, dur: 0.4 },
    ];
    for (const bn of bassPattern) {
      const start = Math.round((bar * 4 + bn.pos) * beat * SR);
      const len = Math.round(bn.dur * beat * SR);
      const f = midiHz(bn.m);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.006) * Math.exp(-t * 6.0) * 0.32;
        raw[start + i] += (Math.sin(2 * Math.PI * f * t) * 0.75 + Math.sin(2 * Math.PI * f * 2 * t) * 0.25) * env;
      }
    }

    // 3. Tight modern hip-hop/funk kick + crisp rimshot + subtle 8th shaker
    const kicks = [0, 1.75, 2.5];
    for (const kp of kicks) {
      const start = Math.round((bar * 4 + kp) * beat * SR);
      const kLen = Math.round(0.16 * SR);
      for (let i = 0; i < kLen && start + i < n; i++) {
        const t = i / SR;
        const f = 48 + 96 * Math.exp(-t * 36);
        raw[start + i] += Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 18) * 0.36;
      }
    }

    // Rimshot / tight clap on beats 1 and 3
    for (const sp of [1, 3]) {
      const start = Math.round((bar * 4 + sp) * beat * SR);
      const sLen = Math.round(0.075 * SR);
      for (let i = 0; i < sLen && start + i < n; i++) {
        const t = i / SR;
        const env = Math.exp(-t * 48) * 0.2;
        const tone = Math.sin(2 * Math.PI * 920 * t) * 0.45 + Math.sin(2 * Math.PI * 460 * t) * 0.35;
        raw[start + i] += (tone + rand() * 0.22) * env;
      }
    }

    // Soft closed hat ticks on 8th notes
    for (let h = 0; h < 8; h++) {
      const start = Math.round((bar * 4 + h * 0.5) * beat * SR);
      const hLen = Math.round(0.025 * SR);
      const accent = h % 2 === 0 ? 0.045 : 0.028;
      for (let i = 0; i < hLen && start + i < n; i++) {
        const t = i / SR;
        raw[start + i] += rand() * Math.exp(-t * 140) * accent;
      }
    }
  }

  return lowpass(raw, 2800, 2);
}

const dir = resolve(process.cwd(), "studio/public/sfx");
mkdirSync(dir, { recursive: true });
writeWav(join(dir, "grid_versus_bgm.wav"), makeGridVersusBgm());
console.log("✅ 暗黑透视网格科技横评专属纯器乐 BGM 已生成: studio/public/sfx/grid_versus_bgm.wav");
