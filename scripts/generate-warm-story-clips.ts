/**
 * MELO 官方暖金手绘情感微电影（04 · warm-story-film）全自动批量生成管线（彻底替代手工去豆包）
 *
 * 核心能力：
 *   1. 支持直接沿用本地已画好的《我们家的歌》人物正侧面 PNG（自动转 base64 data URI 传给 Nano Banana 2.1 edit），
 *      零重画、全系列人物长相与服饰 100% 统一；
 *   2. 支持前一张场景首帧链式 edit（如年轻版 -> 25 年后白发版同机位锁定）；
 *   3. 自动调用 Seed-TTS 3.0 为每个角色生成 100% 纯干声参考音并缓存复用；
 *   4. 批量提交免费内部 MiniMax H3 (h3-normal, costPerSec: 0) 生成暖金手绘连续动画与中文对口型台词（<d>...</d>），
 *      自动持久化 taskId，断线续查零重复排队；
 *   5. 支持 FFmpeg 同相位跨时空变老/换代无缝叠化转场一键合成（morphs 配置）。
 *
 * 用法：
 *   npx tsx scripts/generate-warm-story-clips.ts episodes/<story>.json [--prep-only]
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, extname, resolve } from "node:path";

interface VoiceSpec {
  id: string;
  speaker: string;
  prompt: string;
  speed?: number;
  instructions?: string[];
  remoteUrl?: string;
  localFile?: string;
}

interface KeyframeSpec {
  id: string;
  file: string;
  prompt: string;
  aspect?: string;
  capability?: "gen" | "edit";
  /** 引用本 manifest 中已生成图片的 id（使用其公网 remoteUrl） */
  refIds?: string[];
  /** 直接引用本机已有的人物正侧面 PNG/JPG（支持 $HOME 占位符，自动以 base64 data URI 传入） */
  localRefFiles?: string[];
  remoteUrl?: string;
}

interface ClipSpec {
  id: string;
  duration: number;
  aspect?: string;
  firstFrameId: string;
  extraRefIds?: string[];
  voiceId?: string;
  prompt: string;
  taskId?: string;
  localFile?: string;
  remoteUrl?: string;
  actualDurationSec?: number;
  seed?: number;
}

interface MorphSpec {
  id: string;
  clipA: string;
  clipB: string;
  /** clipA 截断结束秒数 */
  aEndSec: number;
  /** clipB 同相位起播秒数（确保树干/背景运动相位一致零跳位） */
  bStartSec: number;
  bEndSec?: number;
  fadeDurationSec?: number;
  outFile: string;
}

interface WarmStoryManifest {
  id: string;
  title: string;
  aspect?: string;
  voices?: VoiceSpec[];
  images: KeyframeSpec[];
  clips: ClipSpec[];
  morphs?: MorphSpec[];
}

function expandHome(p: string): string {
  return p.replace(/^\$HOME\b|^~/, homedir());
}

function loadEnvMap(filePath: string): Record<string, string> {
  if (!existsSync(filePath)) return {};
  const map: Record<string, string> = {};
  for (const raw of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq <= 0) continue;
    map[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
  }
  return map;
}

function getCreds() {
  const root = resolve(homedir(), "melo-geo-video-skill");
  const local = loadEnvMap(resolve(process.cwd(), ".env"));
  const fallback = loadEnvMap(resolve(root, ".env"));
  const baseUrl = (process.env.LITEGEN_BASE_URL || local.LITEGEN_BASE_URL || fallback.LITEGEN_BASE_URL || "").replace(/\/+$/, "");
  const apiKey = process.env.LITEGEN_API_KEY || local.LITEGEN_API_KEY || fallback.LITEGEN_API_KEY || "";
  if (!baseUrl || !apiKey) throw new Error("Missing LITEGEN_BASE_URL or LITEGEN_API_KEY in .env");
  return { baseUrl, apiKey };
}

async function postJson(path: string, body: unknown, timeoutMs = 60_000) {
  const { baseUrl, apiKey } = getCreds();
  const res = await fetch(`${baseUrl}${path}`, {
    method: "POST",
    headers: { Authorization: apiKey, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  try {
    return JSON.parse(text) as {
      status?: number;
      msg?: string;
      data?: { task_id?: string; status?: string; result_url?: string; error_message?: string; metadata?: Record<string, unknown> };
    };
  } catch {
    throw new Error(`HTTP ${res.status}: ${text.slice(0, 240)}`);
  }
}

async function pollTaskRobust(taskId: string, label: string, maxWaitMs = 1_800_000) {
  const deadline = Date.now() + maxWaitMs;
  const t0 = Date.now();
  let consecutiveErr = 0;
  while (Date.now() < deadline) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const q = await postJson("/api/tools/query_task", { task_id: taskId }, 35_000);
      consecutiveErr = 0;
      const st = q.data?.status;
      if (st === "completed" && q.data?.result_url) {
        console.log(`  ✅ [${label}] 完成 (${Math.round((Date.now() - t0) / 1000)}s)`);
        return { url: q.data.result_url, meta: q.data.metadata };
      }
      if (st === "failed") {
        throw new Error(`[${label}] 失败: ${q.data?.error_message || q.msg}`);
      }
      const el = Math.round((Date.now() - t0) / 1000);
      if (el % 24 < 4) console.log(`  ⏳ [${label}] 排队/生成中 (${el}s, status=${st || "pending"})`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (/失败:/.test(msg)) throw e;
      consecutiveErr++;
      if (consecutiveErr >= 12) throw e;
    }
  }
  throw new Error(`[${label}] 等待超时 (${taskId})`);
}

async function downloadFile(url: string, destAbs: string) {
  mkdirSync(dirname(destAbs), { recursive: true });
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      writeFileSync(destAbs, Buffer.from(await r.arrayBuffer()));
      return;
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

function fileToDataUri(filePath: string): string {
  const abs = expandHome(filePath);
  if (!existsSync(abs)) throw new Error(`找不到本地人物参考图: ${abs}`);
  const ext = extname(abs).toLowerCase();
  const mime = ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".webp" ? "image/webp" : "image/png";
  return `data:${mime};base64,${readFileSync(abs).toString("base64")}`;
}

function probeDuration(fileAbs: string): number {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", fileAbs],
    { encoding: "utf8" },
  ).trim();
  return Number(Number(out).toFixed(3));
}

async function main() {
  const manifestArg = process.argv.find((a) => a.endsWith(".json"));
  if (!manifestArg) {
    console.error("用法: npx tsx scripts/generate-warm-story-clips.ts <manifest.json> [--prep-only]");
    process.exit(1);
  }
  const manifestPath = resolve(process.cwd(), manifestArg);
  const prepOnly = process.argv.includes("--prep-only");
  const m = JSON.parse(readFileSync(manifestPath, "utf8")) as WarmStoryManifest;
  const publicDir = resolve(process.cwd(), "studio/public");
  const save = () => writeFileSync(manifestPath, `${JSON.stringify(m, null, 2)}\n`, "utf8");

  // Phase 1: 角色纯干声参考音（Seed-TTS 3.0）
  const voiceUrlMap = new Map<string, string>();
  for (const v of m.voices || []) {
    const rel = v.localFile || `warm-story/${m.id}/voice_${v.id}.mp3`;
    const abs = resolve(publicDir, rel);
    if (v.remoteUrl && existsSync(abs)) {
      console.log(`⏭️ 复用角色干声 ${v.id}`);
      voiceUrlMap.set(v.id, v.remoteUrl);
      continue;
    }
    console.log(`🎙️ [Seed-TTS 3.0] 生成角色干声 ${v.id} (${v.speaker})...`);
    const sub = await postJson("/api/tools/audio/submit", {
      request_id: `promo_ws_tts_${m.id}_${v.id}_${Date.now().toString(36)}`,
      model: "seed-tts-3.0",
      prompt: v.prompt,
      expectation: {
        speaker: v.speaker,
        language_code: "auto",
        format: "mp3",
        sample_rate: 48000,
        bit_rate: 160000,
        speed: v.speed ?? 0.92,
        instructions: (v.instructions || []).slice(0, 4),
      },
    });
    if (sub.status !== 20000 || !sub.data) throw new Error(`角色干声 ${v.id} 失败: ${JSON.stringify(sub)}`);
    const url =
      sub.data.result_url || (sub.data.task_id ? (await pollTaskRobust(sub.data.task_id, `TTS-${v.id}`, 120_000)).url : "");
    await downloadFile(url, abs);
    v.remoteUrl = url;
    v.localFile = rel;
    voiceUrlMap.set(v.id, url);
    save();
  }

  // Phase 2: 暖金手绘场景首帧（支持直接沿用本地已画好的人物正侧面 PNG + 链式 edit）
  const imgUrlMap = new Map<string, string>();
  for (const img of m.images) {
    if (img.remoteUrl) imgUrlMap.set(img.id, img.remoteUrl);
  }
  for (const img of m.images) {
    const destAbs = resolve(publicDir, img.file);
    if (img.remoteUrl && existsSync(destAbs)) {
      console.log(`⏭️ 复用首帧缓存 ${img.id} -> ${img.file}`);
      imgUrlMap.set(img.id, img.remoteUrl);
      continue;
    }
    const refs: string[] = [];
    for (const rid of img.refIds || []) {
      const u = imgUrlMap.get(rid);
      if (!u) throw new Error(`首帧 ${img.id} 依赖的 refId=${rid} 尚无 remoteUrl`);
      refs.push(u);
    }
    for (const lf of img.localRefFiles || []) {
      refs.push(fileToDataUri(lf));
    }
    const capability = img.capability || (refs.length > 0 ? "edit" : "gen");
    console.log(`🎨 [Nano Banana 2.1] 生成首帧 ${img.id} (${capability}, refs=${refs.length})...`);
    const payload: Record<string, unknown> = {
      request_id: `promo_ws_nb_${m.id}_${img.id}_${Date.now().toString(36)}`,
      model: "nano-banana-2.1",
      prompt: img.prompt,
      capability,
      expectation: { aspect_ratio: img.aspect || m.aspect || "9:16" },
    };
    if (refs.length > 0) payload.image_urls = refs;
    const sub = await postJson("/api/tools/image/submit", payload);
    if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`首帧 ${img.id} 提交失败: ${JSON.stringify(sub)}`);
    const url =
      sub.data.status === "completed" && sub.data.result_url
        ? sub.data.result_url
        : (await pollTaskRobust(sub.data.task_id, `NB-${img.id}`, 240_000)).url;
    await downloadFile(url, destAbs);
    img.remoteUrl = url;
    imgUrlMap.set(img.id, url);
    save();
    console.log(`  🖼️ 已落盘 ${img.file}`);
  }

  if (prepOnly) {
    console.log("\n✅ 全部角色干声与暖金手绘首帧准备完毕（请先目视核验首帧构图与朝向再跑全量 H3）");
    return;
  }

  // Phase 3: 一次性排队提交全部免费 H3 动态镜头（避免单卡空转）
  const clipAbsMap = new Map<string, string>();
  for (const clip of m.clips) {
    const rel = clip.localFile || `warm-story/${m.id}/${clip.id}.mp4`;
    const abs = resolve(publicDir, rel);
    clipAbsMap.set(clip.id, abs);
    if (existsSync(abs) && clip.actualDurationSec) {
      console.log(`⏭️ 复用 H3 镜头 ${clip.id} (${clip.actualDurationSec}s)`);
      continue;
    }
    if (clip.taskId) {
      console.log(`🔄 断点续查 ${clip.id} (${clip.taskId})`);
      continue;
    }
    const firstUrl = imgUrlMap.get(clip.firstFrameId);
    if (!firstUrl) throw new Error(`镜头 ${clip.id} 找不到首帧 ${clip.firstFrameId}`);
    const imageUrls = [firstUrl];
    for (const rid of clip.extraRefIds || []) {
      const u = imgUrlMap.get(rid);
      if (u) imageUrls.push(u);
    }
    const expectation: Record<string, unknown> = {
      duration: clip.duration,
      aspect_ratio: clip.aspect || m.aspect || "9:16",
    };
    if (clip.voiceId) {
      const vUrl = voiceUrlMap.get(clip.voiceId);
      if (!vUrl) throw new Error(`镜头 ${clip.id} 找不到角色干声 ${clip.voiceId}`);
      expectation.audio_list = [vUrl];
    }
    console.log(`🎬 [H3 免费单卡] 提交排队 ${clip.id} (${clip.duration}s)...`);
    const sub = await postJson("/api/tools/video/submit", {
      request_id: `promo_ws_h3_${m.id}_${clip.id}_${Date.now().toString(36)}`,
      model: "h3-normal",
      prompt: clip.prompt,
      image_urls: imageUrls,
      expectation,
    });
    if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`H3 ${clip.id} 提交失败: ${JSON.stringify(sub)}`);
    clip.taskId = sub.data.task_id;
    clip.localFile = rel;
    save();
    await new Promise((r) => setTimeout(r, 1200));
  }

  for (const clip of m.clips) {
    const abs = clipAbsMap.get(clip.id)!;
    if (existsSync(abs) && clip.actualDurationSec) continue;
    if (!clip.taskId) continue;
    const done = await pollTaskRobust(clip.taskId, `H3-${clip.id}`, 1_800_000);
    await downloadFile(done.url, abs);
    clip.remoteUrl = done.url;
    clip.actualDurationSec = probeDuration(abs);
    if (typeof done.meta?.seed === "number") clip.seed = done.meta.seed;
    save();
    console.log(`  💾 已落盘 ${clip.localFile} (${clip.actualDurationSec}s)`);
  }

  // Phase 4: 可选同相位跨时空无缝转场合成
  for (const mp of m.morphs || []) {
    const fileA = clipAbsMap.get(mp.clipA);
    const fileB = clipAbsMap.get(mp.clipB);
    if (!fileA || !fileB) throw new Error(`Morph ${mp.id} 引用了不存在的 clip`);
    const outAbs = resolve(publicDir, mp.outFile);
    mkdirSync(dirname(outAbs), { recursive: true });
    const fade = mp.fadeDurationSec ?? 0.85;
    const offset = Number(Math.max(0.5, mp.aEndSec - fade).toFixed(3));
    const bEnd = mp.bEndSec ?? probeDuration(fileB);
    console.log(`🎞️ [FFmpeg] 合成同相位跨时空转场 ${mp.id} -> ${mp.outFile}...`);
    execFileSync("ffmpeg", [
      "-y",
      "-i", fileA,
      "-i", fileB,
      "-filter_complex",
      `[0:v]trim=start=0:end=${mp.aEndSec},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[v0];` +
      `[1:v]trim=start=${mp.bStartSec}:end=${bEnd},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[v1];` +
      `[v0][v1]xfade=transition=fade:duration=${fade}:offset=${offset}[vout]`,
      "-map", "[vout]",
      "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart",
      outAbs,
    ]);
    console.log(`  ✨ 转场合成完成: ${mp.outFile}`);
  }

  console.log("\n🎉 04 · warm-story-film 全部首帧与 H3 镜头生成完毕！");
}

main().catch((e) => {
  console.error("❌ ERROR:", e);
  process.exit(1);
});
