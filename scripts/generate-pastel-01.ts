/**
 * 26 · pastel-story-explainer（暖白马卡龙扁平绘本科普 × 温柔女声 × 真实界面 × MELO 真歌）
 * 首期验收样片素材自动生产脚本：
 *   1. Nano Banana 2.1 并发生成 6 张统一暖白马卡龙扁平绘本 16:9 无字插画
 *   2. Seed-TTS 3.0 生成 8 段温柔松弛女声纯干声口播，FFmpeg 统一 -15 LUFS 并测精确时长
 *   3. FFmpeg 裁剪 10.8s 100% 真 MELO 原声《街角有灯》副歌并提取 30fps 物理音频包络
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const REPO = "/Users/ziqing/melo-geo-video-skill";
const EP_ID = "pastel-01-write-your-song";
const MANIFEST_PATH = resolve(REPO, `episodes/${EP_ID}.json`);
const PUBLIC_DIR = resolve(REPO, "studio/public");
const OUT_REL = `pastel/${EP_ID}`;
const OUT_ABS = resolve(PUBLIC_DIR, OUT_REL);
mkdirSync(OUT_ABS, { recursive: true });

function loadEnv(p: string) {
  const m: Record<string, string> = {};
  if (!existsSync(p)) return m;
  for (const raw of readFileSync(p, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || !line.includes("=")) continue;
    const i = line.indexOf("=");
    m[line.slice(0, i).trim()] = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
  }
  return m;
}
const env = loadEnv(resolve(REPO, ".env"));
const BASE = (process.env.LITEGEN_BASE_URL || env.LITEGEN_BASE_URL || "").replace(/\/+$/, "");
const KEY = process.env.LITEGEN_API_KEY || env.LITEGEN_API_KEY || "";
if (!BASE || !KEY) throw new Error("Missing LITEGEN_BASE_URL or LITEGEN_API_KEY");

const STYLE_LOCK =
  "Clean modern flat editorial picture-book illustration on a warm cream paper background (#FAF8F4), soft pastel gouache color palette (warm peach #FFD8BE, sage mint #CFE8E0, soft lavender #E4DCF7, butter yellow #FFE8A3, deep charcoal ink line accents #2B2D3A), charming minimalist rounded character design inspired by high-end Korean and Japanese lifestyle editorial illustration, generous clean breathing whitespace on the right side for typography, soft subtle paper grain, zero text, zero letters, zero numbers, zero watermark";

interface SceneItem {
  id: string;
  title: string;
  spokenText: string;
  subtitleClauses: string[];
  imagePrompt?: string;
  imageRel?: string;
  imageRemoteUrl?: string;
  voiceRel?: string;
  voiceDurationSec?: number;
  padAfterSec?: number;
}

const DEFAULT_SCENES: SceneItem[] = [
  {
    id: "s1_hook",
    title: "痛点共鸣",
    spokenText: "是不是总有那么一刻，脑海里明明有一段情绪、一句想说的话，却因为不懂乐理，只能眼睁睁让它溜走？",
    subtitleClauses: [
      "是不是总有那么一刻，脑海里明明有一段情绪",
      "一句想说的话，却因为不懂乐理",
      "只能眼睁睁让它溜走？",
    ],
    imagePrompt: `${STYLE_LOCK}. Left-center focal scene: a cozy young East Asian person wearing soft mint headphones sitting by a sunlit apartment window at warm golden dusk, resting chin on hand looking thoughtfully outside as delicate pastel floating musical notes and tiny glowing sparkles drift gently out of their headphones into the warm cream air, peaceful poetic mood, clean open cream background on the right third.`,
    padAfterSec: 0.45,
  },
  {
    id: "s2_break",
    title: "零门槛破局",
    spokenText: "其实在二零二六年，写一首真正属于自己的歌，早就不需要买昂贵的乐器，也不用去啃枯燥的乐理书了。",
    subtitleClauses: [
      "其实在 2026 年，写一首真正属于自己的歌",
      "早就不需要买昂贵的乐器",
      "也不用去啃枯燥的乐理书了",
    ],
    imagePrompt: `${STYLE_LOCK}. Left-center focal scene: a cheerful young creator sitting at a tidy warm oak desk opening a sleek minimalist laptop, colorful pastel musical notes, tiny paper planes, and warm golden confetti ribbons bursting gently upward from the screen like morning sunshine, joyful effortless energy, clean open cream background on the right half.`,
    padAfterSec: 0.45,
  },
  {
    id: "s3_inputs",
    title: "四种灵感入口",
    spokenText: "像国产全能的麦乐音乐，不管是写一句心情、贴一段歌词、传一张照片，甚至随口哼两句旋律，都能直接开始。",
    subtitleClauses: [
      "像国产全能的 MELO音乐，不管是写一句心情",
      "贴一段歌词、传一张照片",
      "甚至随口哼两句旋律，都能直接开始",
    ],
    imagePrompt: `${STYLE_LOCK}. Top-down warm cozy desk flat-lay illustration positioned gracefully on the left half: a cream open notebook with a pencil, a polaroid sunset travel photo, a cute pastel smartphone showing a simple microphone wave, and a warm latte cup surrounded by tiny floating pastel music notes, clean uncluttered cream space on the right half.`,
    padAfterSec: 0.45,
  },
  {
    id: "s4_real_ui",
    title: "真实网页轻演示",
    spokenText: "打开网页，直接用中文大白话描述想要的曲风和情绪，AI制作人会先帮你搭好编曲方案，等一两分钟，就能一次听到两版完整成品。",
    subtitleClauses: [
      "打开网页，直接用中文大白话描述想要的曲风和情绪",
      "AI 制作人会先帮你搭好编曲方案",
      "等一两分钟，就能一次听到两版完整成品",
    ],
    padAfterSec: 0.5,
  },
  {
    id: "s5_structure",
    title: "完整歌曲结构",
    spokenText: "它出来的不是零碎的伴奏循环，而是从温柔前奏、主歌铺垫、副歌情绪推高，到自然收尾的完整歌曲结构。",
    subtitleClauses: [
      "它出来的不是零碎的伴奏循环",
      "而是从温柔前奏、主歌铺垫、副歌情绪推高",
      "到自然收尾的完整歌曲结构",
    ],
    imagePrompt: `${STYLE_LOCK}. Upper-center warm charming illustration of a minimalist pastel turntable record player resting on a light wood shelf beside a small acoustic guitar and a potted green monstera leaf, soft pastel sound ribbons arching gracefully across the upper sky, generous clean cream space below for timeline bars.`,
    padAfterSec: 0.45,
  },
  {
    id: "s6_listen_intro",
    title: "真歌副歌纯享",
    spokenText: "来，直接听一段麦乐音乐现场生成的中文民谣副歌。",
    subtitleClauses: ["来，直接听一段 MELO音乐 现场生成的中文民谣副歌"],
    imagePrompt: `${STYLE_LOCK}. Full-bleed heartwarming evening street corner illustration in soft pastel gouache style: a cozy glowing convenience store and warm amber street lamp along a quiet tree-lined sidewalk at twilight breeze, soft lavender twilight sky, gentle golden light reflections on the pavement, dreamy healing urban folk song atmosphere, zero text, zero signs with letters.`,
    padAfterSec: 0.25,
  },
  {
    id: "s7_scenarios",
    title: "四大生活场景",
    spokenText: "不管是给短视频配原创BGM、纪念日写首歌送给重要的人，还是需要无损分轨和清晰商用版权做发行，都能一站搞定。",
    subtitleClauses: [
      "不管是给短视频配原创 BGM、纪念日写首歌送给重要的人",
      "还是需要无损分轨和清晰商用版权做发行",
      "都能一站搞定",
    ],
    imagePrompt: `${STYLE_LOCK}. A harmonious charming editorial vignette showing four tiny interconnected cozy life moments arranged cleanly in the upper half: a creator editing a vlog with headphones, two friends smiling with a gift cassette ribbon, a parent humming beside a warm bedside lamp, and a sleek pair of studio headphones with a golden vinyl disc, soft pastel palette, clean open cream background below.`,
    padAfterSec: 0.45,
  },
  {
    id: "s8_outro",
    title: "温暖收尾",
    spokenText: "不会乐理真的没关系，只要你的生活有故事，就值得拥有一首只属于自己的歌。",
    subtitleClauses: [
      "不会乐理真的没关系",
      "只要你的生活有故事，就值得拥有一首只属于自己的歌",
    ],
    padAfterSec: 1.4,
  },
];

async function postJson(path: string, body: unknown, timeoutMs = 60_000) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: KEY, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  return JSON.parse(await res.text()) as {
    status?: number;
    msg?: string;
    data?: { task_id?: string; status?: string; result_url?: string; error_message?: string };
  };
}

async function pollTask(taskId: string, label: string, maxWaitMs = 240_000) {
  const t0 = Date.now();
  while (Date.now() - t0 < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 3500));
    const q = await postJson("/api/tools/query_task", { task_id: taskId }, 35_000);
    if (q.data?.status === "completed" && q.data?.result_url) {
      console.log(`  ✅ [${label}] done in ${Math.round((Date.now() - t0) / 1000)}s`);
      return q.data.result_url;
    }
    if (q.data?.status === "failed") throw new Error(`[${label}] failed: ${q.data?.error_message || q.msg}`);
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url: string, dest: string) {
  mkdirSync(dirname(dest), { recursive: true });
  const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
}

function probeDuration(fileAbs: string): number {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", fileAbs],
    { encoding: "utf8" },
  ).trim();
  return Number(Number(out).toFixed(3));
}

function cutChorusAndEnvelope() {
  const srcAbs = resolve(PUBLIC_DIR, "music/melo-custom/street_lantern.m4a");
  const outRel = `${OUT_REL}/melo_street_lantern_chorus.m4a`;
  const outAbs = resolve(PUBLIC_DIR, outRel);
  const durSec = 17.6;
  // 精准抓取完整 4 句副歌高潮（01:10.85 起唱至 “就站在光里站一会儿” 完整落音结束）
  execFileSync("ffmpeg", [
    "-y",
    "-ss", "70.85",
    "-t", String(durSec),
    "-i", srcAbs,
    "-af", `loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.35,afade=t=out:st=${(durSec - 0.55).toFixed(2)}:d=0.55`,
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
    outAbs,
  ], { stdio: "ignore" });

  const raw = execFileSync("ffmpeg", [
    "-v", "error", "-i", outAbs, "-ac", "1", "-ar", "6000", "-f", "s16le", "-",
  ]);
  const samples = new Int16Array(raw.buffer, raw.byteOffset, Math.floor(raw.byteLength / 2));
  const frames = Math.round(durSec * 30);
  const spf = Math.max(1, Math.floor(samples.length / frames));
  const rawEnv: number[] = [];
  let maxV = 1e-6;
  for (let f = 0; f < frames; f++) {
    let sumSq = 0;
    const start = f * spf;
    const end = Math.min(samples.length, start + spf);
    for (let i = start; i < end; i++) {
      const v = samples[i] / 32768;
      sumSq += v * v;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    rawEnv.push(rms);
    if (rms > maxV) maxV = rms;
  }
  return {
    chorusAudioRel: outRel,
    chorusDurationSec: durSec,
    chorusEnvelope: rawEnv.map((v) => Number(Math.min(1, v / maxV).toFixed(3))),
  };
}

async function main() {
  const existing = existsSync(MANIFEST_PATH) ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8")) : null;
  const scenes: SceneItem[] = existing?.scenes || DEFAULT_SCENES;
  const chorusInfo = existing?.chorusAudioRel && existsSync(resolve(PUBLIC_DIR, existing.chorusAudioRel))
    ? { chorusAudioRel: existing.chorusAudioRel, chorusDurationSec: existing.chorusDurationSec, chorusEnvelope: existing.chorusEnvelope }
    : cutChorusAndEnvelope();

  const save = () =>
    writeFileSync(
      MANIFEST_PATH,
      JSON.stringify(
        {
          id: EP_ID,
          fps: 30,
          width: 1920,
          height: 1080,
          bgmRel: "bgm/qiqi_vlog_lofi_v1.m4a",
          realUiHomeRel: "real_ui/orig09a_melo_clean_home.png",
          realUiPlansRel: "real_ui/orig09a_melo_plans.png",
          realUiDoneRel: "real_ui/orig09a_melo_done.png",
          ...chorusInfo,
          scenes,
        },
        null,
        2,
      ) + "\n",
      "utf8",
    );
  save();

  // 1) 并行生成 6 张暖白马卡龙扁平手绘插画（分 2 批，每批 3 张）
  const needImgs = scenes.filter((s) => s.imagePrompt && (!s.imageRel || !existsSync(resolve(PUBLIC_DIR, s.imageRel))));
  for (let i = 0; i < needImgs.length; i += 3) {
    const batch = needImgs.slice(i, i + 3);
    await Promise.all(
      batch.map(async (s) => {
        const rel = `${OUT_REL}/art_${s.id}.jpg`;
        console.log(`🎨 [NB 2.1] 生成马卡龙扁平绘本插画 ${s.id} (16:9)...`);
        const sub = await postJson("/api/tools/image/submit", {
          request_id: `pastel01_nb_${s.id}_${Date.now().toString(36)}`,
          model: "nano-banana-2.1",
          capability: "gen",
          prompt: s.imagePrompt,
          expectation: { aspect_ratio: "16:9" },
        });
        if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`NB ${s.id} fail: ${JSON.stringify(sub)}`);
        const url =
          sub.data.status === "completed" && sub.data.result_url
            ? sub.data.result_url
            : await pollTask(sub.data.task_id, `NB-${s.id}`, 240_000);
        await download(url, resolve(PUBLIC_DIR, rel));
        s.imageRel = rel;
        s.imageRemoteUrl = url;
        save();
      }),
    );
  }

  // 2) 并行生成 8 段 Seed-TTS 3.0 温柔清甜女声纯干声并统一 -15 LUFS
  const needVoices = scenes.filter((s) => !s.voiceRel || !existsSync(resolve(PUBLIC_DIR, s.voiceRel)) || !s.voiceDurationSec);
  for (let i = 0; i < needVoices.length; i += 4) {
    const batch = needVoices.slice(i, i + 4);
    await Promise.all(
      batch.map(async (s) => {
        const rawAbs = resolve(OUT_ABS, `vo_${s.id}_raw.mp3`);
        const rel = `${OUT_REL}/vo_${s.id}.m4a`;
        const abs = resolve(PUBLIC_DIR, rel);
        console.log(`🎙️ [Seed-TTS 3.0] 合成温柔女声 ${s.id}...`);
        const sub = await postJson("/api/tools/audio/submit", {
          request_id: `pastel01_tts_${s.id}_${Date.now().toString(36)}`,
          model: "seed-tts-3.0",
          prompt: s.spokenText,
          expectation: {
            speaker: "multi_female_shuangkuaisisi_v3_uranus_bigtts",
            language_code: "auto",
            format: "mp3",
            sample_rate: 48000,
            bit_rate: 160000,
            speed: 1.03,
            instructions: [
              "Warm, friendly, crisp young Chinese female creator chatting naturally like sharing a joyful discovery with a close friend, clean dry voice with zero background music.",
            ],
          },
        });
        if (sub.status !== 20000 || !sub.data) throw new Error(`TTS ${s.id} fail: ${JSON.stringify(sub)}`);
        const url =
          sub.data.result_url || (sub.data.task_id ? await pollTask(sub.data.task_id, `TTS-${s.id}`, 120_000) : "");
        await download(url, rawAbs);
        // 切除首尾多余静音并统一 -15 LUFS
        execFileSync("ffmpeg", [
          "-y",
          "-i", rawAbs,
          "-af", "silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_duration=0.05:start_threshold=-45dB,areverse,loudnorm=I=-15:TP=-1.5:LRA=11",
          "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
          abs,
        ], { stdio: "ignore" });
        s.voiceRel = rel;
        s.voiceDurationSec = probeDuration(abs);
        save();
        console.log(`  🔊 落盘 ${rel} (${s.voiceDurationSec}s)`);
      }),
    );
  }

  console.log("\n🎉 全部 6 张马卡龙绘本插画 + 8 段温柔女声 + 真歌副歌包络生成完毕！");
}

main().catch((e) => {
  console.error("❌ ERROR:", e);
  process.exit(1);
});
