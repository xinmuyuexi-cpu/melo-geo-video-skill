/**
 * 06 · cinema-showcase-reel 首期标杆宣传片素材生成脚本
 * 《一句话，谱写电影感｜MELO 音乐官方能力美学大片》（原生 16:9 横屏 · 42.5 秒）
 *
 * 流水线：
 *   1. Nano Banana 2.1 为 3 幕生成高审美 16:9 首帧 + 同景链式 edit 尾帧（共 6 张，供 H3 运镜与左侧暗底分栏双帧展示）
 *   2. 裁剪 3 段 100% 真实 MELO 官方真歌高潮（统一 -14 LUFS）+ 提取 30fps 物理音频包络
 *   3. 拷贝官方透明底白标 MELO音乐-白标透明底.png 至 studio/public/promo06/
 *   4. 批量提交免费内部 MiniMax H3 (h3-normal) 生成 3 段 6 秒电影级运镜动态镜头（零循环）
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";

const REPO = resolve(homedir(), "melo-geo-video-skill");
const PUBLIC_DIR = resolve(REPO, "studio/public");
const ASSET_DIR = resolve(PUBLIC_DIR, "promo06");
const MANIFEST_PATH = resolve(REPO, "episodes/promo-06-cinema-showcase.json");

function loadEnv(p: string): Record<string, string> {
  if (!existsSync(p)) return {};
  const m: Record<string, string> = {};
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

async function postJson(path: string, body: unknown, timeoutMs = 60_000) {
  const res = await fetch(`${BASE}${path}`, {
    method: "POST",
    headers: { Authorization: KEY, "content-type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  return JSON.parse(text) as {
    status?: number;
    msg?: string;
    data?: { task_id?: string; status?: string; result_url?: string; error_message?: string };
  };
}

async function pollTask(taskId: string, label: string, maxWaitMs = 1_800_000): Promise<string> {
  const t0 = Date.now();
  let errs = 0;
  while (Date.now() - t0 < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const q = await postJson("/api/tools/query_task", { task_id: taskId }, 35_000);
      errs = 0;
      const st = q.data?.status;
      if (st === "completed" && q.data?.result_url) {
        console.log(`  ✅ [${label}] done (${Math.round((Date.now() - t0) / 1000)}s)`);
        return q.data.result_url;
      }
      if (st === "failed") throw new Error(`[${label}] failed: ${q.data?.error_message || q.msg}`);
      const el = Math.round((Date.now() - t0) / 1000);
      if (el % 24 < 4) console.log(`  ⏳ [${label}] ${st || "pending"} (${el}s)`);
    } catch (e) {
      if (String(e).includes("failed:")) throw e;
      errs++;
      if (errs >= 12) throw e;
    }
  }
  throw new Error(`[${label}] timeout`);
}

async function downloadFile(url: string, dest: string) {
  mkdirSync(dirname(dest), { recursive: true });
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(120_000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
      return;
    } catch (e) {
      if (i === 3) throw e;
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

function cutMeloAudio(srcRel: string, startSec: number, durSec: number, outRel: string) {
  const srcAbs = resolve(PUBLIC_DIR, srcRel);
  const outAbs = resolve(PUBLIC_DIR, outRel);
  mkdirSync(dirname(outAbs), { recursive: true });
  execFileSync("ffmpeg", [
    "-y",
    "-ss", String(startSec),
    "-t", String(durSec),
    "-i", srcAbs,
    "-af", `loudnorm=I=-14:TP=-1.2:LRA=9,afade=t=in:st=0:d=0.35,afade=t=out:st=${(durSec - 0.6).toFixed(2)}:d=0.6`,
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
    outAbs,
  ], { stdio: "ignore" });

  // Extract 30fps RMS amplitude envelope for subtle audio-reactive visualizer
  const rawBuf = execFileSync("ffmpeg", [
    "-v", "error", "-i", outAbs, "-ac", "1", "-ar", "1500", "-f", "f32le", "pipe:1",
  ], { maxBuffer: 64 * 1024 * 1024 });
  const samples = new Float32Array(rawBuf.buffer, rawBuf.byteOffset, Math.floor(rawBuf.byteLength / 4));
  const perFrame = 50; // 1500Hz / 30fps
  const envArr: number[] = [];
  let maxV = 0.001;
  for (let i = 0; i < samples.length; i += perFrame) {
    let sum = 0;
    const end = Math.min(samples.length, i + perFrame);
    for (let j = i; j < end; j++) sum += samples[j] * samples[j];
    const rms = Math.sqrt(sum / Math.max(1, end - i));
    if (rms > maxV) maxV = rms;
    envArr.push(rms);
  }
  return envArr.map((v) => Number((v / maxV).toFixed(3)));
}

const DEFAULT_MANIFEST = {
  id: "promo-06-cinema-showcase",
  title: "一句话，谱写电影感",
  aspect: "16:9",
  images: [
    {
      id: "s1_start",
      file: "promo06/s1_guofeng_start.jpg",
      prompt: "Ultra-cinematic 16:9 theatrical live-action film still, anamorphic 35mm lens. A misty tranquil Chinese lakeside pavilion at twilight surrounded by dark jade-green pine trees, distant ink-wash mountains and glowing amber sunset haze over calm mirror water. Standing gracefully on the wooden waterside corridor in medium-wide shot, a poised young Chinese woman in flowing ivory-and-celadon silk hanfu gently holds a traditional wooden pipa lute, looking softly toward the misty mountains. Film grain, poetic Wong Kar-wai and Zhang Yimou color grading, soft volumetric dusk mist, zero text, zero watermark, zero UI."
    },
    {
      id: "s1_end",
      file: "promo06/s1_guofeng_end.jpg",
      refId: "s1_start",
      prompt: "Edit this exact cinematic film scene keeping the EXACT same Chinese woman in flowing ivory-and-celadon silk hanfu, the same traditional wooden pipa lute, the same misty twilight lakeside pavilion and golden-amber dusk mountains. Move the camera smoothly into an intimate cinematic medium close-up: her fingers gracefully pluck the pipa strings as warm golden lantern light illuminates her serene expression and drifting lake mist sparkles softly in shallow depth of field. Zero text, zero watermark."
    },
    {
      id: "s2_start",
      file: "promo06/s2_citypop_start.jpg",
      prompt: "Ultra-cinematic 16:9 theatrical film still, 35mm Kodak Vision3 night cinematography. A quiet rain-slicked Tokyo side street at 2:00 AM glowing with warm nostalgic cyan, magenta and amber neon reflections on wet asphalt. In medium shot, a stylish young East Asian woman with a chic short bob haircut wearing a minimalist beige trench coat holds a clear vinyl umbrella outside a glowing retro Japanese convenience store window, softly smiling as raindrops catch the neon bokeh. Moody dreamy City Pop aesthetic, rich lens reflections, zero text, zero readable signs, zero watermark."
    },
    {
      id: "s2_end",
      file: "promo06/s2_citypop_end.jpg",
      refId: "s2_start",
      prompt: "Edit this exact cinematic night scene keeping the EXACT same stylish young East Asian woman with short bob haircut, beige trench coat, clear umbrella, and rain-slicked Tokyo neon street outside the glowing convenience store. Shift to a dynamic wide-angle tracking frame as she turns slightly toward the glowing neon street lights with a carefree radiant smile, colorful cyan and pink bokeh streaking across the wet glass and puddles, warm nostalgic 1980s Tokyo City Pop film glow. Zero text, zero watermark."
    },
    {
      id: "s3_start",
      file: "promo06/s3_epic_start.jpg",
      prompt: "Ultra-cinematic 16:9 IMAX film still, Denis Villeneuve and Christopher Nolan epic cinematography. Close-up profile shot of a solitary traveler in a dark charcoal wool coat standing at the edge of a towering windswept basalt sea cliff above swirling golden-lit clouds at dawn. Wind gently lifts hair and coat collar, dramatic silver-blue ocean mist and first rays of golden sunrise illuminating the dramatic face, breathtaking atmospheric depth, natural film grain, zero text, zero watermark."
    },
    {
      id: "s3_end",
      file: "promo06/s3_epic_end.jpg",
      refId: "s3_start",
      prompt: "Edit this exact IMAX epic scene keeping the EXACT same solitary traveler in dark charcoal wool coat on the exact same towering basalt sea cliff and swirling golden-lit dawn clouds. Pull the camera far back and upward into a breathtaking grand aerial crane reveal: the traveler becomes a small heroic silhouette at the edge of monumental dramatic coastal cliffs stretching endlessly into a vast sunlit sea and glowing golden cloudscape. Epic cinematic scale, zero text, zero watermark."
    }
  ],
  clips: [
    {
      id: "clip_s1_guofeng",
      firstFrameId: "s1_start",
      duration: 6,
      prompt: "电影级 16:9 宽银幕实拍质感，严格延续<Picture 1>的暮色青黛水乡亭台、白青色汉服女子与手中琵琶造型。镜头缓慢优雅向前推近（中景柔推至中近景），女子指尖轻拨琵琶琴弦，衣袂与发丝随晚风轻轻飘动，湖面波光与暮色薄雾缓缓流转，远处灯火微闪，诗意克制高级，无台词，无字幕。"
    },
    {
      id: "clip_s2_citypop",
      firstFrameId: "s2_start",
      duration: 6,
      prompt: "电影级 16:9 柯达胶片夜景实拍质感，严格延续<Picture 1>的东京凌晨雨夜霓虹街道、短发米色风衣女孩与透明雨伞。镜头平顺流畅侧移微推，细密雨丝在青红暖黄霓虹光晕中轻落，湿润地面倒影微闪，女孩手握透明伞轻迈步回头露出温柔松弛微笑，复古都市 City Pop 氛围浓郁，无台词，无字幕。"
    },
    {
      id: "clip_s3_epic",
      firstFrameId: "s3_start",
      duration: 6,
      prompt: "IMAX 16:9 史诗电影实拍质感，严格延续<Picture 1>的黎明冰川玄武岩悬崖、金色云海与深灰羊毛大衣独行旅人。史诗级缓慢升降拉远运镜：镜头由旅人侧颜稳健向后上方缓缓拉开，大衣衣角与发丝在晨风中猎猎飘扬，身后辽阔海岸悬崖、滚滚金色云海与破晓天光壮阔展开，极致院线史诗命运感，无台词，无字幕。"
    }
  ],
  audioSpecs: [
    { id: "a0_intro", src: "music/melo-film-score.m4a", start: 0.0, dur: 3.6, out: "promo06/audio_intro.m4a" },
    { id: "a1_guofeng", src: "music/shanhai.m4a", start: 55.2, dur: 12.2, out: "promo06/audio_s1_guofeng.m4a" },
    { id: "a2_citypop", src: "music/mayonaka.m4a", start: 52.0, dur: 12.2, out: "promo06/audio_s2_citypop.m4a" },
    { id: "a3_epic", src: "music/melo-film-score.m4a", start: 11.5, dur: 15.2, out: "promo06/audio_s3_epic.m4a" }
  ]
};

async function main() {
  mkdirSync(ASSET_DIR, { recursive: true });
  const prepOnly = process.argv.includes("--prep-only");
  const m = existsSync(MANIFEST_PATH)
    ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
    : structuredClone(DEFAULT_MANIFEST);
  const save = () => writeFileSync(MANIFEST_PATH, `${JSON.stringify(m, null, 2)}\n`, "utf8");

  // 0. Copy official white transparent MELO logo
  const logoSrc = resolve(
    homedir(),
    "Documents/ChatGPT/GEO/视频样片/MELO音乐/把你的生活写成歌/00_总览与人物图库/03_品牌片尾资产/MELO音乐-白标透明底.png",
  );
  const logoDst = resolve(ASSET_DIR, "melo_logo_white.png");
  if (existsSync(logoSrc) && !existsSync(logoDst)) {
    copyFileSync(logoSrc, logoDst);
    console.log("🏷️ 已拷贝官方透明白标 -> promo06/melo_logo_white.png");
  }

  // 1. Prepare 100% real MELO audio clips + envelopes
  m.envelopes = m.envelopes || {};
  for (const a of m.audioSpecs) {
    const outAbs = resolve(PUBLIC_DIR, a.out);
    if (!existsSync(outAbs) || !m.envelopes[a.id]) {
      console.log(`🎵 裁剪 100% 真实 MELO 原声 ${a.id} (${a.src} @ ${a.start}s, ${a.dur}s)...`);
      m.envelopes[a.id] = cutMeloAudio(a.src, a.start, a.dur, a.out);
      save();
    }
  }
  writeFileSync(resolve(REPO, "studio/src/data/promo06Envelopes.json"), JSON.stringify(m.envelopes), "utf8");

  // 2. Generate 6 cinematic 16:9 keyframes (3 start + 3 chained edit end)
  const urlMap = new Map<string, string>();
  for (const img of m.images) {
    if (img.remoteUrl) urlMap.set(img.id, img.remoteUrl);
  }
  for (const img of m.images) {
    const dest = resolve(PUBLIC_DIR, img.file);
    if (img.remoteUrl && existsSync(dest)) {
      console.log(`⏭️ 复用首尾帧 ${img.id}`);
      urlMap.set(img.id, img.remoteUrl);
      continue;
    }
    const refs = img.refId ? [urlMap.get(img.refId)!] : [];
    const capability = refs.length > 0 ? "edit" : "gen";
    console.log(`🎨 [NB 2.1] 生成 ${img.id} (${capability}, 16:9)...`);
    const payload: Record<string, unknown> = {
      request_id: `promo06_nb_${img.id}_${Date.now().toString(36)}`,
      model: "nano-banana-2.1",
      prompt: img.prompt,
      capability,
      expectation: { aspect_ratio: "16:9" },
    };
    if (refs.length > 0) payload.image_urls = refs;
    const sub = await postJson("/api/tools/image/submit", payload);
    if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`NB ${img.id} fail: ${JSON.stringify(sub)}`);
    const url =
      sub.data.status === "completed" && sub.data.result_url
        ? sub.data.result_url
        : await pollTask(sub.data.task_id, `NB-${img.id}`, 240_000);
    await downloadFile(url, dest);
    img.remoteUrl = url;
    urlMap.set(img.id, url);
    save();
    console.log(`  🖼️ 已落盘 ${img.file}`);
  }

  if (prepOnly) {
    console.log("\n✅ 6 张电影级首尾帧与 4 段 MELO 真歌原声准备完成 (--prep-only)");
    return;
  }

  // 3. Submit all 3 H3 cinematic clips upfront so GPU runs continuously
  for (const c of m.clips) {
    const rel = `promo06/${c.id}.mp4`;
    const abs = resolve(PUBLIC_DIR, rel);
    if (existsSync(abs) && c.actualDurationSec) {
      console.log(`⏭️ 复用 H3 运镜 ${c.id} (${c.actualDurationSec}s)`);
      continue;
    }
    if (!c.taskId) {
      const firstUrl = urlMap.get(c.firstFrameId);
      if (!firstUrl) throw new Error(`Missing firstFrameUrl for ${c.id}`);
      console.log(`🎬 [H3 免费单卡] 提交排队 ${c.id} (${c.duration}s, 16:9)...`);
      const sub = await postJson("/api/tools/video/submit", {
        request_id: `promo06_h3_${c.id}_${Date.now().toString(36)}`,
        model: "h3-normal",
        prompt: c.prompt,
        image_urls: [firstUrl],
        expectation: { duration: c.duration, aspect_ratio: "16:9" },
      });
      if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`H3 ${c.id} fail: ${JSON.stringify(sub)}`);
      c.taskId = sub.data.task_id;
      c.localFile = rel;
      save();
      await new Promise((r) => setTimeout(r, 1200));
    }
  }

  for (const c of m.clips) {
    const rel = c.localFile || `promo06/${c.id}.mp4`;
    const abs = resolve(PUBLIC_DIR, rel);
    if (existsSync(abs) && c.actualDurationSec) continue;
    if (!c.taskId) continue;
    const url = await pollTask(c.taskId, `H3-${c.id}`, 1_800_000);
    await downloadFile(url, abs);
    c.remoteUrl = url;
    c.actualDurationSec = Number(
      execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", abs], { encoding: "utf8" }).trim(),
    );
    save();
    console.log(`  💾 已落盘 ${rel} (${c.actualDurationSec}s)`);
  }

  console.log("\n🎉 06 · cinema-showcase-reel 全部音视频素材就绪！");
}

main().catch((e) => {
  console.error("❌ ERROR:", e);
  process.exit(1);
});
