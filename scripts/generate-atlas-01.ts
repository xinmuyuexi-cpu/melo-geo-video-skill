/**
 * 电影美学提示词图鉴合集（aesthetic-prompt-atlas）全自动素材生产脚本
 * - Nano Banana 2.1 生成 4:3 高级电影首帧（严丝合缝贴合 3:4 上半屏 1080x835）
 * - 免费内部 MiniMax H3 (h3-normal) 批量生成 5s 电影级动态镜头（零静止图）
 * - FFmpeg 从 100% 真实 MELO 曲库精准裁剪对应高潮乐段（统一 -14 LUFS）并提取 30fps 音频包络
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const REPO = "/Users/ziqing/melo-geo-video-skill";
const EP_ID = "atlas-01-cinema-8styles";
const MANIFEST_PATH = resolve(REPO, `episodes/${EP_ID}.json`);
const PUBLIC_DIR = resolve(REPO, "studio/public");
const OUT_REL_DIR = `atlas/${EP_ID}`;
const OUT_ABS_DIR = resolve(PUBLIC_DIR, OUT_REL_DIR);
mkdirSync(OUT_ABS_DIR, { recursive: true });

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

interface StyleSlide {
  index: number;
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  trackLabel: string;
  trackSourceRel: string;
  trackStartSec: number;
  promptCopy: string;
  highlights: string[];
  imagePrompt: string;
  motionPrompt: string;
  imageRel?: string;
  imageRemoteUrl?: string;
  clipTaskId?: string;
  clipRel?: string;
  clipRemoteUrl?: string;
  clipDurationSec?: number;
  audioRel?: string;
  envelope?: number[];
}

const DEFAULT_SLIDES: StyleSlide[] = [
  {
    index: 1,
    id: "01_french_realism",
    tag: "法语 · French Touch",
    title: "法式纪实风",
    subtitle: "巴黎午后逆光 × 浪漫电子流行",
    trackLabel: "MELO 原声 · 法语电子《Dernier métro》",
    trackSourceRel: "music/dernier-metro.m4a",
    trackStartSec: 38.0,
    promptCopy: "法式浪漫电子流行，118 BPM，复古模拟合成器贝斯配轻快鼓点，慵懒法语男女对唱，巴黎午后微风穿过地铁口的电影感氛围。",
    highlights: ["法式浪漫电子流行", "118 BPM", "复古模拟合成器", "慵懒法语"],
    imagePrompt: "French realist cinema still, 4:3 frame, low-angle 28mm medium close-up of a charismatic young European man in a dark vintage work jacket over a cream linen shirt standing before sunlit Parisian limestone buildings at golden hour, warm natural rim light on tousled dark hair, subtle 35mm Kodak film grain, shallow depth of field, authentic unretouched cinema aesthetics, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>法式纪实电影35mm胶片质感与暖金逆光。极轻微手持呼吸感慢推镜，男子微微转眸望向远方暖阳，发丝与衣领随巴黎午后微风轻动，背景散景光斑柔和微颤，无台词。",
  },
  {
    index: 2,
    id: "02_ink_wuxia",
    tag: "国风 · 民乐流行",
    title: "水墨武侠风",
    subtitle: "青墨竹林剑意 × 琵琶壮阔民乐",
    trackLabel: "MELO 原声 · 国风民乐《山海之间》",
    trackSourceRel: "music/shanhai.m4a",
    trackStartSec: 53.5,
    promptCopy: "国风武侠民乐流行，92 BPM，清脆琵琶轮指与苍茫竹笛引出大气副歌，鼓点铿锵，清亮有张力的中文演唱，江湖山海写意质感。",
    highlights: ["国风武侠民乐", "92 BPM", "琵琶轮指", "苍茫竹笛"],
    imagePrompt: "Chinese ink-wash wuxia cinema still, 4:3 frame, asymmetrical poetic composition of a lone ancient Chinese swordsman in flowing dark indigo coarse linen robes holding a scabbarded sword amidst misty emerald bamboo forest, dramatic cool silver-blue rim light piercing fog, rich ink contrast, subtle 35mm film grain, epic martial arts cinematography, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>水墨武侠电影青灰胶片质感。镜头缓慢右移推近，山间冷雾如水墨般流动，翠竹与宽大靛青衣袂随风翻飞，几片竹叶掠过前景虚化，剑客眉眼沉静微抬，无台词。",
  },
  {
    index: 3,
    id: "03_hk_neon_90s",
    tag: "都市 · 复古 City Pop",
    title: "90s 霓虹港风",
    subtitle: "雨夜红绿光影 × 迷离合成器律动",
    trackLabel: "MELO 原声 · 复古夜色《真夜中のコンビニ》",
    trackSourceRel: "music/mayonaka.m4a",
    trackStartSec: 45.0,
    promptCopy: "90年代都市霓虹 City Pop，112 BPM，清脆电吉他切音配温暖复古电钢琴与丝滑贝斯，微醺慵懒夜色人声，雨后反光街头的浪漫律动。",
    highlights: ["90年代都市霓虹", "City Pop", "电吉他切音", "复古电钢琴"],
    imagePrompt: "1990s Hong Kong Wong Kar-wai cinema still, 4:3 frame, rain-soaked neon night street seen through a wet taxi window with vivid emerald-cyan and crimson neon bokeh reflections, a stylish young East Asian woman with wavy bob hair in a burgundy velvet dress gazing wistfully past the glass, moody high-contrast 35mm film grain, lush nostalgic atmosphere, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>90年代王家卫港风35mm胶片质感与青红霓虹对比。车窗雨滴缓缓滑落折射霓虹光斑，红丝绒短发女子轻眨眼微微侧头望向窗外流光，背景街灯柔和流动，迷离浪漫，无台词。",
  },
  {
    index: 4,
    id: "04_midnight_rnb",
    tag: "深夜 · 氛围 R&B",
    title: "美式复古胶片",
    subtitle: "暗调爵士吧台 × 深夜微醺 R&B",
    trackLabel: "MELO 原声 · 深夜 R&B《새벽 네 시》",
    trackSourceRel: "music/saebyeok.m4a",
    trackStartSec: 40.0,
    promptCopy: "深夜美式复古氛围 R&B，78 BPM，温暖电钢和弦配克制沉稳低音鼓，贴耳气声灵魂唱腔，暗调木质酒吧独自微醺的情绪张力。",
    highlights: ["深夜氛围 R&B", "78 BPM", "温暖电钢", "贴耳气声"],
    imagePrompt: "American retro noir cinema still, 4:3 frame, dimly lit vintage mahogany jazz bar at midnight, an elegant woman in a black silk dress resting her chin on one hand beside an amber glass on the polished wooden counter, warm tungsten pendant light creating rich chiaroscuro shadows, glowing amber bottles in deep soft bokeh behind, authentic 35mm cinema grain, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>美式复古暗调35mm电影胶片质感。镜头极缓推进，吧台暖琥珀灯光在玻璃杯沿轻闪，女子垂眸轻叹后缓缓抬眼望向远方，空气中极轻柔的暖光微尘缓缓流动，无台词。",
  },
  {
    index: 5,
    id: "05_xianxia_ost",
    tag: "纯器乐 · 游戏/影视 BGM",
    title: "国风仙侠意境",
    subtitle: "烟雨青石古巷 × 古筝竹笛纯器乐",
    trackLabel: "MELO 原声 · 纯器乐《青石巷谣》",
    trackSourceRel: "music/melo-custom/qingshi_xiangyao.m4a",
    trackStartSec: 21.5,
    promptCopy: "纯器乐无歌词，国风仙侠古镇循环 BGM，清越古筝拨弦配空灵竹笛与轻敲木鱼，悠然雅致不抢戏，适配国风短剧与独立游戏配乐。",
    highlights: ["纯器乐无歌词", "古筝拨弦", "空灵竹笛", "独立游戏配乐"],
    imagePrompt: "Poetic Chinese xianxia cinema still, 4:3 frame, misty twilight bamboo pavilion and wet bluestone courtyard beside a tranquil mountain lake, warm glowing paper lanterns hanging under dark eaves, a graceful white-robed figure seen from three-quarter back holding an oiled-paper umbrella watching silver moonlight mist drift over water, 35mm cinema film look, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>国风仙侠电影青绿水墨胶片质感。湖面月光薄雾缓缓流淌，檐下暖黄纸灯笼随晚风轻轻摇曳，白衣身影衣袖微扬，细雨丝在灯影中轻飘，意境空灵，无台词。",
  },
  {
    index: 6,
    id: "06_forest_healing",
    tag: "中文 · 治愈民谣",
    title: "森系治愈风",
    subtitle: "林间暖阳微风 × 清甜木吉他民谣",
    trackLabel: "MELO 原声 · 中文民谣《街角有灯》",
    trackSourceRel: "music/melo-custom/street_lantern.m4a",
    trackStartSec: 70.6,
    promptCopy: "中文治愈系原声民谣，88 BPM，指弹木吉他搭配温润毛毡钢琴，温柔清甜女声自然叙事，像下班晚风吹散疲惫的林间暖阳感。",
    highlights: ["中文治愈系民谣", "88 BPM", "指弹木吉他", "清甜女声"],
    imagePrompt: "Healing forest indie cinema still, 4:3 frame, soft morning sunlight filtering through golden pine trees in a quiet woodland clearing, a smiling young East Asian woman in a cozy oatmeal knit sweater kneeling softly holding a warm ceramic cup as golden light beams illuminate floating forest pollen, Fuji Provia 100F organic film colors, serene breathing aesthetic, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>森系日系胶片柔和电影感。晨光丁达尔光束在林间微微呼吸摇曳，暖白毛衣女孩温柔浅笑低头轻嗅热茶香气，几缕碎发与茶杯袅袅白雾随微风轻扬，治愈松弛，无台词。",
  },
  {
    index: 7,
    id: "07_vintage_bossa",
    tag: "葡语 · 波萨诺瓦",
    title: "暖调文艺胶片",
    subtitle: "海风阳台午后 × 慵懒 Bossa Nova",
    trackLabel: "MELO 原声 · 葡语波萨诺瓦《Domingo na Varanda》",
    trackSourceRel: "music/domingo.m4a",
    trackStartSec: 35.0,
    promptCopy: "慵懒波萨诺瓦 Bossa Nova，104 BPM，尼龙弦木吉他切分节奏配轻刷爵士鼓与柔声葡语浅唱，适合探店咖啡馆与旅行 Vlog 配乐。",
    highlights: ["波萨诺瓦 Bossa Nova", "尼龙弦木吉他", "轻刷爵士鼓", "Vlog 配乐"],
    imagePrompt: "Warm literary arthouse cinema still, 4:3 frame, sunlit vintage balcony overlooking a calm golden sea in late afternoon, sheer ivory linen curtains billowing gently beside a rustic wooden table with an espresso cup, open notebook, and potted olive branch, dappled warm amber shadows, Kodak Portra 400 nostalgic grain, serene Mediterranean mood, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>暖调文艺胶片电影质感。海风轻柔吹起米白亚麻纱帘缓慢飘荡，桌面上橄榄枝叶影与咖啡微雾在午后金色阳光里轻摇，远方海面泛起细碎金光，悠闲松弛，无台词。",
  },
  {
    index: 8,
    id: "08_epic_symphonic",
    tag: "纯器乐 · 史诗交响金属",
    title: "史诗电影奇观",
    subtitle: "惊雷青铜巨迹 × 编钟交响金属",
    trackLabel: "MELO 原声 · 东方交响金属《十二钟鸣》",
    trackSourceRel: "music/melo-custom/twelve_bells_cut.m4a",
    trackStartSec: 26.0,
    promptCopy: "纯器乐史诗电影配乐，152 BPM，青铜编钟与古战鼓打底，疾速交响弦乐顿弓叠加失真电吉他，大场面巨物苏醒与高燃预告片专用。",
    highlights: ["史诗电影配乐", "152 BPM", "青铜编钟", "交响弦乐顿弓"],
    imagePrompt: "Epic dark fantasy IMAX cinema still, 4:3 frame, colossal weathered ancient bronze monolith gate towering out of turbulent storm ocean waves under dramatic breaking gold-amber lightning clouds, tiny glowing amber fire sparks drifting across monumental scale stone arches, sweeping cinematic atmosphere, crisp filmic texture, zero text, zero watermark",
    motionPrompt: "延续<Picture 1>史诗暗黑 IMAX 电影大片质感。镜头宏大缓推，巨浪翻涌拍击远古青铜巨门，厚重雷云裂开耀眼暖金闪电光束，炽热金色火星随狂风斜掠长空，极具震撼压迫感，无台词。",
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

async function pollTask(taskId: string, label: string, maxWaitMs = 1_800_000) {
  const t0 = Date.now();
  let errs = 0;
  while (Date.now() - t0 < maxWaitMs) {
    await new Promise((r) => setTimeout(r, 4000));
    try {
      const q = await postJson("/api/tools/query_task", { task_id: taskId }, 35_000);
      errs = 0;
      const st = q.data?.status;
      if (st === "completed" && q.data?.result_url) {
        console.log(`  ✅ [${label}] done in ${Math.round((Date.now() - t0) / 1000)}s`);
        return q.data.result_url;
      }
      if (st === "failed") throw new Error(`[${label}] failed: ${q.data?.error_message || q.msg}`);
      const el = Math.round((Date.now() - t0) / 1000);
      if (el % 28 < 4) console.log(`  ⏳ [${label}] ${st || "pending"} (${el}s)`);
    } catch (e) {
      if (String(e).includes("failed:")) throw e;
      errs++;
      if (errs >= 12) throw e;
    }
  }
  throw new Error(`[${label}] timeout`);
}

async function download(url: string, dest: string) {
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

function cutMeloAudioAndEnvelope(slide: StyleSlide, durSec = 5.5) {
  const srcAbs = resolve(PUBLIC_DIR, slide.trackSourceRel);
  if (!existsSync(srcAbs)) throw new Error(`找不到真曲文件: ${srcAbs}`);
  const outRel = `${OUT_REL_DIR}/audio_${slide.id}.m4a`;
  const outAbs = resolve(PUBLIC_DIR, outRel);
  // 精准裁剪 5.5s 真歌高光，统一 -14 LUFS 响度，柔和淡入淡出避免生硬切换爆音
  execFileSync("ffmpeg", [
    "-y",
    "-ss", String(slide.trackStartSec),
    "-t", String(durSec),
    "-i", srcAbs,
    "-af", `loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=in:st=0:d=0.28,afade=t=out:st=${(durSec - 0.35).toFixed(2)}:d=0.35`,
    "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
    outAbs,
  ], { stdio: "ignore" });

  // 提取 30fps RMS 能量包络（0~1）驱动右下角微波形
  const raw = execFileSync("ffmpeg", [
    "-v", "error",
    "-i", outAbs,
    "-ac", "1", "-ar", "6000", "-f", "s16le", "-",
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
  slide.audioRel = outRel;
  slide.envelope = rawEnv.map((v) => Number(Math.min(1, v / maxV).toFixed(3)));
}

async function main() {
  const prepOnly = process.argv.includes("--prep-only");
  const slides: StyleSlide[] = existsSync(MANIFEST_PATH)
    ? JSON.parse(readFileSync(MANIFEST_PATH, "utf8")).slides
    : DEFAULT_SLIDES;
  const save = () =>
    writeFileSync(
      MANIFEST_PATH,
      JSON.stringify({ id: EP_ID, slideDurationSec: 5.5, outroDurationSec: 3.5, fps: 30, width: 1080, height: 1440, slides }, null, 2) + "\n",
      "utf8",
    );

  // 1) 音频先瞬间裁完 + 抽包络
  for (const s of slides) {
    if (!s.audioRel || !existsSync(resolve(PUBLIC_DIR, s.audioRel)) || !s.envelope?.length) {
      console.log(`🎵 裁剪 MELO 真曲 ${s.id} (${s.trackLabel})...`);
      cutMeloAudioAndEnvelope(s, 5.5);
      save();
    }
  }

  // 2) 并行生成所有缺失的 4:3 电影美学首帧（分 2 批，每批 4 张，超快！）
  const missingImgs = slides.filter((s) => !s.imageRemoteUrl || !s.imageRel || !existsSync(resolve(PUBLIC_DIR, s.imageRel)));
  for (let i = 0; i < missingImgs.length; i += 4) {
    const batch = missingImgs.slice(i, i + 4);
    await Promise.all(
      batch.map(async (s) => {
        const rel = `${OUT_REL_DIR}/kf_${s.id}.jpg`;
        console.log(`🎨 [NB 2.1] 生成首帧 ${s.id} (4:3)...`);
        const sub = await postJson("/api/tools/image/submit", {
          request_id: `atlas01_nb_${s.id}_${Date.now().toString(36)}`,
          model: "nano-banana-2.1",
          capability: "gen",
          prompt: s.imagePrompt,
          expectation: { aspect_ratio: "4:3" },
        });
        if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`NB ${s.id} 失败: ${JSON.stringify(sub)}`);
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

  if (prepOnly) {
    console.log("\n✅ 8 段 MELO 真曲高光 + 8 张电影美学首帧已就绪！");
    return;
  }

  // 3) 一次性全部入队免费 H3 动态镜头（避免单卡空闲）
  for (const s of slides) {
    const rel = `${OUT_REL_DIR}/clip_${s.id}.mp4`;
    if (s.clipRel && existsSync(resolve(PUBLIC_DIR, rel)) && s.clipDurationSec) {
      console.log(`⏭️ 复用 H3 动态镜头 ${s.id}`);
      continue;
    }
    if (!s.clipTaskId) {
      console.log(`🎬 [H3 免费单卡] 入队 ${s.id} (5s, 4:3)...`);
      const sub = await postJson("/api/tools/video/submit", {
        request_id: `atlas01_h3_${s.id}_${Date.now().toString(36)}`,
        model: "h3-normal",
        prompt: s.motionPrompt,
        image_urls: [s.imageRemoteUrl!],
        expectation: { duration: 5, aspect_ratio: "4:3" },
      });
      if (sub.status !== 20000 || !sub.data?.task_id) throw new Error(`H3 ${s.id} 入队失败: ${JSON.stringify(sub)}`);
      s.clipTaskId = sub.data.task_id;
      s.clipRel = rel;
      save();
      await new Promise((r) => setTimeout(r, 1000));
    }
  }

  // 4) 轮询下载全部 8 段动态镜头
  for (const s of slides) {
    const rel = s.clipRel || `${OUT_REL_DIR}/clip_${s.id}.mp4`;
    const abs = resolve(PUBLIC_DIR, rel);
    if (existsSync(abs) && s.clipDurationSec) continue;
    const url = await pollTask(s.clipTaskId!, `H3-${s.id}`, 2_400_000);
    await download(url, abs);
    const dur = Number(
      execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", abs], { encoding: "utf8" }).trim(),
    );
    s.clipRemoteUrl = url;
    s.clipDurationSec = Number(dur.toFixed(3));
    save();
    console.log(`  💾 落盘 ${rel} (${s.clipDurationSec}s)`);
  }

  console.log("\n🎉 全部 8 种电影美学动态镜头 + MELO 真歌音频准备完毕！");
}

main().catch((e) => {
  console.error("❌ ERROR:", e);
  process.exit(1);
});
