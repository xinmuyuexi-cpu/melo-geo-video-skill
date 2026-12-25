/**
 * 01-B · 东方诗意国风无台词演唱 MV《寄山海》素材全自动生产脚本
 * 原生 16:9 宽银幕 · 58 秒 · 100% MELO 官方真歌《山海之间》桥段+终极副歌+琵琶余韵
 *
 * 流水线：
 *   1. 裁剪 shanhai.m4a (02:51.8 -> 03:49.8, 58s, 统一 -14 LUFS) + 提取 30fps 物理音频包络
 *   2. Nano Banana 2.1 生成 7 张统一青黛烟雨色盘 16:9 电影首帧（链式 edit 锁定青年主角长相与青灰素衫）
 *   3. 批量排队提交 6 段免费内部 MiniMax H3 (h3-normal) 东方诗意电影动态镜头（每段 6-7s，零循环）
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, resolve } from "node:path";

const REPO = resolve(homedir(), "melo-geo-video-skill");
const PUBLIC_DIR = resolve(REPO, "studio/public");
const ASSET_DIR = resolve(PUBLIC_DIR, "promo01b");
const MANIFEST_PATH = resolve(REPO, "episodes/promo-01b-ji-shanhai.json");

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

function cutMasterAudio() {
  const srcAbs = resolve(PUBLIC_DIR, "music/shanhai.m4a");
  const outAbs = resolve(ASSET_DIR, "shanhai_mv_master.m4a");
  const startSec = 171.8; // 02:51.8 琵琶清冷独拨起音
  const durSec = 58.0; // 03:49.8 终极副歌+琵琶余韵自然落拍
  execFileSync("ffmpeg", [
    "-y",
    "-ss", String(startSec),
    "-t", String(durSec),
    "-i", srcAbs,
    "-af", "loudnorm=I=-14:TP=-1.2:LRA=9,afade=t=in:st=0:d=0.45,afade=t=out:st=55.8:d=2.2",
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
    outAbs,
  ], { stdio: "ignore" });

  const rawBuf = execFileSync("ffmpeg", [
    "-v", "error", "-i", outAbs, "-ac", "1", "-ar", "1500", "-f", "f32le", "pipe:1",
  ], { maxBuffer: 64 * 1024 * 1024 });
  const samples = new Float32Array(rawBuf.buffer, rawBuf.byteOffset, Math.floor(rawBuf.byteLength / 4));
  const perFrame = 50;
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
  const norm = envArr.map((v) => Number((v / maxV).toFixed(3)));
  writeFileSync(resolve(REPO, "studio/src/data/promo01bEnvelope.json"), JSON.stringify(norm), "utf8");
  return norm.length;
}

const AESTHETIC =
  "Ultra-cinematic 16:9 widescreen Chinese poetic period film still, anamorphic 35mm lens, muted celadon-slate and rainy ink-teal palette with warm amber oil-lantern accents, delicate fine falling rain, ethereal Jiangnan mist, Zhang Yimou and Hou Hsiao-hsien theatrical cinematography, organic 35mm film grain, zero text, zero watermark, zero UI";

const DEFAULT_MANIFEST = {
  id: "promo-01b-ji-shanhai",
  title: "寄山海",
  aspect: "16:9",
  images: [
    {
      id: "shot01_courtyard",
      file: "promo01b/s01_courtyard.jpg",
      prompt: `${AESTHETIC}. Atmospheric symmetrical wide shot looking through a dark carved wooden moon-gate of an ancient Jiangnan rain-drenched courtyard. Translucent white silk curtains billow softly in the rain breeze beside a wooden waterside pavilion, two warm amber paper lanterns glowing quietly under dark tiled eaves, wet bluestone paving reflecting misty gray sky and falling raindrops, deeply poetic solitude.`
    },
    {
      id: "shot02_mountain_path",
      file: "promo01b/s02_mountain_path.jpg",
      prompt: `${AESTHETIC}. Medium-wide cinematic shot of a gentle, refined 26-year-old Chinese young scholar-traveler in a minimalist flowing slate-blue and off-white linen traditional Chinese robe, holding a classic dark bamboo oiled-paper umbrella as he walks alone up a rain-slicked ancient stone stairway winding through misty emerald-teal mountain pines and drifting white mountain clouds. Poetic melancholic gaze, raindrops falling off the umbrella edge.`
    },
    {
      id: "shot03_empty_seat",
      file: "promo01b/s03_empty_seat.jpg",
      prompt: `${AESTHETIC}. Intimate poetic interior still inside a rain-veiled wooden waterside tea pavilion. A dark lacquered table holds an unfinished ink-wash landscape scroll painting of mountains and sea, a jade celadon vase on the left, a bronze mirror on the right, and two celadon teacups—one steaming gently, the other empty across from an empty wooden chair. Soft white sheer curtains billow in the misty rain window behind, warm amber candlelight illuminating the ink scroll.`
    },
    {
      id: "shot04_mountain_sea",
      file: "promo01b/s04_mountain_sea.jpg",
      refId: "shot02_mountain_path",
      prompt: `Keep the exact same gentle 26-year-old Chinese young man in the same flowing slate-blue and off-white traditional linen robe from <Picture 1>. Place him in a breathtaking epic widescreen Chinese film panorama: standing without umbrella at the edge of a dramatic misty coastal mountain cliff where ink-blue mountain peaks meet a vast churning silver-gold sea. At twilight, dramatic warm amber sunset rays break through indigo rain clouds, wind lifting his robe and dark hair as distant waves crash below. Pure poetic grandeur, zero text, zero watermark.`
    },
    {
      id: "shot05_writing_letter",
      file: "promo01b/s05_writing_letter.jpg",
      refId: "shot02_mountain_path",
      prompt: `Keep the exact same gentle 26-year-old Chinese young man in the same slate-blue and off-white linen traditional robe from <Picture 1>. Medium close-up inside a warm candlelit wooden study at rainy night: his graceful hand holds a traditional bamboo ink brush writing delicately on an aged rice-paper letter scroll beside a glowing warm amber oil lamp. Raindrops trickle down the dark lattice window behind him with blurred banana leaves swaying in the night rain, tender longing in his eyes. Zero readable text, zero watermark.`
    },
    {
      id: "shot06_bridge_memory",
      file: "promo01b/s06_bridge_memory.jpg",
      refId: "shot02_mountain_path",
      prompt: `Keep the exact same gentle 26-year-old Chinese young man in the same slate-blue and off-white linen traditional robe holding the bamboo oiled-paper umbrella from <Picture 1>. Dreamy poignant medium shot on an ancient arched stone bridge over a misty Jiangnan lake in soft golden-blue twilight rain: he turns back gently in wonder as a serene young Chinese woman in flowing ivory-white silk hanfu smiles tenderly beside him under the misty lantern glow, drifting peach-white petals and fine rain shimmering in backlit bokeh. Ethereal emotional reunion memory, zero text, zero watermark.`
    },
    {
      id: "shot07_ink_finale",
      file: "promo01b/s07_ink_finale.jpg",
      prompt: "Masterpiece Chinese fine-art traditional ink-and-wash mineral pigment painting (青绿水墨山水画) on warm textured handmade Xuan rice paper: misty emerald-celadon mountain peaks flowing seamlessly into tranquil silver-ink ocean waves, a tiny lone sailboat gliding between mountain and sea, delicate golden mist wash, generous poetic empty space on the right, and a single tiny refined vermilion traditional seal mark in the lower corner. Museum-grade gallery lighting, zero modern text, zero watermark."
    }
  ],
  clips: [
    {
      id: "c01_courtyard",
      firstFrameId: "shot01_courtyard",
      duration: 7,
      prompt: "电影级 16:9 宽银幕实拍东方诗意美学，严格延续<Picture 1>的烟雨深院月洞门与古亭构图。镜头极其缓慢平滑向前推进，细密江南春雨斜织落下，青石板水洼泛起轻轻涟漪，廊下白纱薄帘被湿润微风轻柔吹拂飘动，两盏暖黄纸灯笼在雨雾中微微摇曳，静谧苍凉，无台词，无字幕。"
    },
    {
      id: "c02_mountain_path",
      firstFrameId: "shot02_mountain_path",
      duration: 6,
      prompt: "电影级 16:9 宽银幕东方古风实拍，严格延续<Picture 1>的青灰素衫青年、竹骨油纸伞与烟雨青松古道。镜头平稳跟拍缓推，青年撑伞稳步踏上湿润青石阶，细密雨滴顺着伞沿轻轻滴落，素衫衣摆与发梢随山风轻扬，身后乳白色山岚云雾缓缓漫过翠松，诗意克制，无台词，无字幕。"
    },
    {
      id: "c03_empty_seat",
      firstFrameId: "shot03_empty_seat",
      duration: 6,
      prompt: "电影级 16:9 宽银幕古风室内空镜，严格延续<Picture 1>的水亭案头、青瓷瓶、铜镜、一满一空两只茶盏与未竟山海墨卷。镜头极缓右移微推，热茶袅袅升起一缕轻烟，窗外白纱帘被一阵细雨微风高高吹起又轻轻落下，暖黄烛火微微跳动，空座孤寂意难平，无台词，无字幕。"
    },
    {
      id: "c04_mountain_sea",
      firstFrameId: "shot04_mountain_sea",
      duration: 7,
      prompt: "IMAX 16:9 东方史诗诗意电影镜头，严格延续<Picture 1>立于苍茫山海悬崖的青衫青年与暮色紫金天光。史诗级缓慢升格拉远运镜：高空海风猎猎吹起青年衣袂与黑发，身后云海翻涌、紫金晚霞破云而出洒满辽阔海面，白浪拍打崖岸层层推开，天地壮阔深情，无台词，无字幕。"
    },
    {
      id: "c05_writing_letter",
      firstFrameId: "shot05_writing_letter",
      duration: 7,
      prompt: "电影级 16:9 宽银幕暖烛古风特写，严格延续<Picture 1>的青衫青年、暖黄油灯与书案宣纸。镜头缓慢柔和微推，青年修长手指执兼毫毛笔在宣纸上稳健轻缓落墨运笔，偶有微微抬眸望向窗外雨夜的深情眼神，暖黄烛光映照侧颜，窗格雨滴滑落，温柔思念，无台词，无字幕。"
    },
    {
      id: "c06_bridge_memory",
      firstFrameId: "shot06_bridge_memory",
      duration: 7,
      prompt: "电影级 16:9 宽银幕唯美烟雨回忆镜头，严格延续<Picture 1>石桥上的撑伞青衫青年与身侧素白汉服温柔女子。梦幻慢动作 0.85x 柔推运镜：两人在细密雨丝与逆光金雾中相视温柔微笑，素白衣袂与发丝随微风轻飘，淡淡白色花瓣与雨珠在暖光散景中缓缓飘落，极致唯美治愈，无台词，无字幕。"
    }
  ]
};

async function main() {
  mkdirSync(ASSET_DIR, { recursive: true });
  const prepOnly = process.argv.includes("--prep-only");
  const m = existsSync(MANIFEST_PATH)
    ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8"))
    : structuredClone(DEFAULT_MANIFEST);
  const save = () => writeFileSync(MANIFEST_PATH, `${JSON.stringify(m, null, 2)}\n`, "utf8");

  // Copy official transparent white MELO logo
  const logoSrc = resolve(
    homedir(),
    "Documents/ChatGPT/GEO/视频样片/MELO音乐/把你的生活写成歌/00_总览与人物图库/03_品牌片尾资产/MELO音乐-白标透明底.png",
  );
  const logoDst = resolve(ASSET_DIR, "melo_logo_white.png");
  if (existsSync(logoSrc) && !existsSync(logoDst)) {
    copyFileSync(logoSrc, logoDst);
  }

  // Cut 58s real MELO master audio
  if (!existsSync(resolve(ASSET_DIR, "shanhai_mv_master.m4a")) || !existsSync(resolve(REPO, "studio/src/data/promo01bEnvelope.json"))) {
    console.log("🎵 裁剪 100% 真实 MELO 国风《山海之间》58 秒完整桥段+终极高潮+余韵...");
    const frames = cutMasterAudio();
    console.log(`  ✅ 音频母带与 ${frames} 帧物理包络已就绪`);
  }

  // Generate 7 cinematic keyframes
  const urlMap = new Map<string, string>();
  for (const img of m.images) {
    if (img.remoteUrl) urlMap.set(img.id, img.remoteUrl);
  }
  for (const img of m.images) {
    const dest = resolve(PUBLIC_DIR, img.file);
    if (img.remoteUrl && existsSync(dest)) {
      console.log(`⏭️ 复用首帧 ${img.id}`);
      urlMap.set(img.id, img.remoteUrl);
      continue;
    }
    const refs = img.refId ? [urlMap.get(img.refId)!] : [];
    const capability = refs.length > 0 ? "edit" : "gen";
    console.log(`🎨 [NB 2.1] 生成 ${img.id} (${capability}, 16:9)...`);
    const payload: Record<string, unknown> = {
      request_id: `promo01b_nb_${img.id}_${Date.now().toString(36)}`,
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
    console.log("\n✅ 7 张青黛烟雨电影首帧 + 58s MELO 真歌母带准备完成 (--prep-only)");
    return;
  }

  // Submit all 6 H3 cinematic shots upfront
  for (const c of m.clips) {
    const rel = `promo01b/${c.id}.mp4`;
    const abs = resolve(PUBLIC_DIR, rel);
    if (existsSync(abs) && c.actualDurationSec) {
      console.log(`⏭️ 复用 H3 镜头 ${c.id} (${c.actualDurationSec}s)`);
      continue;
    }
    if (!c.taskId) {
      const firstUrl = urlMap.get(c.firstFrameId);
      if (!firstUrl) throw new Error(`Missing firstFrameUrl for ${c.id}`);
      console.log(`🎬 [H3 免费单卡] 提交排队 ${c.id} (${c.duration}s, 16:9)...`);
      const sub = await postJson("/api/tools/video/submit", {
        request_id: `promo01b_h3_${c.id}_${Date.now().toString(36)}`,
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
    const rel = c.localFile || `promo01b/${c.id}.mp4`;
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

  console.log("\n🎉 01-B 东方诗意国风 MV《寄山海》全部素材就绪！");
}

main().catch((e) => {
  console.error("❌ ERROR:", e);
  process.exit(1);
});
