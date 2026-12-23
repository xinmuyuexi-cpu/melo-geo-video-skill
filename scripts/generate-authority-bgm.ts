/**
 * 沉稳知性专家干货纯器乐 BGM（82 BPM，极简毛毡钢琴 + 温润低音大提琴脉冲 + 空气暖垫，零刺耳高频，专供 09 号权威专家口播流）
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
  const g = max > 1e-6 ? 0.72 / max : 1;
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

function makeAuthorityPianoBgm(): Float32Array {
  const bpm = 82;
  const beat = 60 / bpm;
  const bars = 8; // ~23.41s seamless loop
  const n = Math.round(bars * 4 * beat * SR);
  const raw = new Float32Array(n);

  // Contemplative documentary minor/major progression: Am9 -> Fmaj7 -> Dm9 -> Em7
  const prog = [
    { root: 45, pad: [57, 60, 64, 67], arp: [69, 64, 60, 64, 71, 64, 60, 64] }, // Am9
    { root: 41, pad: [53, 57, 60, 64], arp: [65, 60, 57, 60, 69, 60, 57, 60] }, // Fmaj7
    { root: 38, pad: [50, 53, 57, 60], arp: [62, 57, 53, 57, 64, 57, 53, 57] }, // Dm9
    { root: 40, pad: [52, 55, 59, 62], arp: [64, 59, 55, 59, 67, 59, 55, 59] }, // Em7
  ];

  for (let bar = 0; bar < bars; bar++) {
    const chord = prog[Math.floor(bar / 2) % prog.length];
    const barStart = Math.round(bar * 4 * beat * SR);
    const barLen = Math.round(4 * beat * SR);

    // 1. Deep warm cello drone on root + fifth
    const rootHz = midiHz(chord.root);
    const fifthHz = midiHz(chord.root + 7);
    for (let i = 0; i < barLen && barStart + i < n; i++) {
      const t = i / SR;
      const dur = barLen / SR;
      const env = Math.min(1, t / 0.45) * Math.min(1, (dur - t) / 0.45) * 0.16;
      const vib = 1 + 0.002 * Math.sin(2 * Math.PI * 4.5 * t);
      const sig =
        Math.sin(2 * Math.PI * rootHz * vib * t) * 0.72 +
        Math.sin(2 * Math.PI * rootHz * 2 * t) * 0.16 +
        Math.sin(2 * Math.PI * fifthHz * t) * 0.12;
      raw[barStart + i] += sig * env;
    }

    // 2. Soft muted felt piano eighth-note pulse (leaving 800Hz–3kHz speech range clean)
    for (let step = 0; step < 8; step++) {
      const note = chord.arp[step % chord.arp.length];
      const start = Math.round((bar * 4 + step * 0.5) * beat * SR);
      const len = Math.round(1.6 * beat * SR);
      const f = midiHz(note);
      const vel = step === 0 ? 0.16 : step === 4 ? 0.13 : 0.085;
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.018) * Math.exp(-t * 2.4) * vel;
        const sig =
          Math.sin(2 * Math.PI * f * t) * 0.82 +
          Math.sin(2 * Math.PI * f * 2 * t) * 0.14 * Math.exp(-t * 6) +
          Math.sin(2 * Math.PI * f * 3 * t) * 0.04 * Math.exp(-t * 10);
        raw[start + i] += sig * env;
      }
    }

    // 3. Subtle muted low pizzicato pulse on beat 0 & 2.5
    for (const beatPos of [0, 2.5]) {
      const start = Math.round((bar * 4 + beatPos) * beat * SR);
      const len = Math.round(0.45 * SR);
      const f = midiHz(chord.root + 12);
      for (let i = 0; i < len && start + i < n; i++) {
        const t = i / SR;
        const env = Math.min(1, t / 0.008) * Math.exp(-t * 8.5) * 0.14;
        raw[start + i] += Math.sin(2 * Math.PI * f * t) * env;
      }
    }
  }

  // Smooth warm lowpass so vocal midrange stays 100% crisp
  return lowpass(raw, 1450, 2);
}

const dir = resolve(process.cwd(), "studio/public/sfx");
mkdirSync(dir, { recursive: true });
writeWav(join(dir, "authority_piano_bgm.wav"), makeAuthorityPianoBgm());
console.log("✅ 09 号权威专家极简钢琴大提琴铺底 BGM 已生成");
