#!/usr/bin/env node
/**
 * 自动将本地全部视频风格库（melo-geo-video + melo-video-promo）
 * 按「用途大类 + 零背号大白话点菜示例」一键同步至飞书在线点菜表：
 * MELO GEO 运营中枢 -> 工作表 `33_视频风格点菜菜单`
 *
 * 用法：
 *   node "$HOME/melo-geo-video-skill/scripts/sync-style-menu-to-feishu.mjs"
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const HOME = os.homedir();
const REPO = path.join(HOME, "melo-geo-video-skill");
const GEO_REG_PATH = path.join(REPO, "knowledge/style-registry.json");
const PROMO_REG_PATH = path.join(REPO, "knowledge/promo-style-registry.json");
const LEDGER_PATH = path.join(REPO, "knowledge/production-ledger.json");

const SPREADSHEET_TOKEN = "YlSrsauQrhcWWHtGHNocdAXanzc";
const WIKI_BASE_URL = "https://miaoboai.feishu.cn/wiki/QswfwLeCni4MAjkdFLrcIpzZnVg";
const SHEET_NAME = "33_视频风格点菜菜单";
const LARK_CLI = fs.existsSync(path.join(HOME, ".local/bin/lark-cli"))
  ? path.join(HOME, ".local/bin/lark-cli")
  : "lark-cli";

const geoReg = JSON.parse(fs.readFileSync(GEO_REG_PATH, "utf8"));
const promoReg = JSON.parse(fs.readFileSync(PROMO_REG_PATH, "utf8"));
const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));

const nowStr = new Date()
  .toLocaleString("zh-CN", { timeZone: "Asia/Shanghai", hour12: false })
  .replace(/\//g, "-");

// 统计每个 styleId（含 legacyId）已出成片数
const countByStyle = new Map();
for (const v of ledger.videos || []) {
  const sid = v.styleId || "";
  if (!sid) continue;
  countByStyle.set(sid, (countByStyle.get(sid) || 0) + 1);
}
function getCount(s) {
  let n = countByStyle.get(s.id) || 0;
  if (s.legacyId && s.legacyId !== s.id) n += countByStyle.get(s.legacyId) || 0;
  return n;
}

// 精选大白话简介 & 一句话点菜口令（无需记任何编号）
const PLAIN_MAP = {
  // ===== 官方宣传片 6 大赛道 (/melo-video-promo) =====
  "epic-mv": {
    group: "🏆 官方宣传片 · 视觉大片与MV",
    plainName: "史诗概念 MV（含国风 / 90s港风 / 奇幻子线）",
    visual: "0口播全屏宽银幕电影奇观，纯靠 MELO 高燃原声卡点驱动（可选：青铜巨物 / 东方诗意国风 / 零可灵奇幻对白 / 90s 王家卫港风竖排歌词）",
    orderCmd: "/melo-video-promo 做一个 90s 港风粤语雨夜单曲微电影（或：做一条清明国风概念 MV）",
  },
  "surreal-film": {
    group: "🏆 官方宣传片 · 视觉大片与MV",
    plainName: "猫眼视角 × 超现实复古微电影",
    visual: "0台词高奢时尚微电影：黄铜猫眼窥视 → 潮酷主角打响指破壁推门 → 音符魔法变形黑胶塔，门外闷声瞬间破壁全开",
    orderCmd: "/melo-video-promo 做一个猫眼超现实复古微电影，主题是新年送礼写首歌",
  },
  "kinetic-launch": {
    group: "🚀 官方宣传片 · 官网与功能发布",
    plainName: "官网 3D 动效产品发布片（横竖双屏同出）",
    visual: "18–26 秒高燃/克制双档位发布片：真实 51melo.com 界面 3D 冲镜、精准点击生成歌曲、12 分轨展开、鼓点卡点短旁白",
    orderCmd: "/melo-video-promo 给官网做一个高燃 3D 动效发布片，重点讲 12 分轨和商用版权，横竖屏都要",
  },
  "warm-story-film": {
    group: "💛 官方宣传片 · 周一官号专栏",
    plainName: "暖金手绘情感微电影（《我们家的歌》）",
    visual: "50 秒暖金水彩手绘亲情微电影 + 真实手机写歌实录 + 跨时空变老催泪转场 + 纯黑底单标落版（全自动零豆包，沿用 14 组现有人物图）",
    orderCmd: "/melo-video-promo 拍周一《我们家的歌》第06集《老地方》",
  },
  "creator-showreel": {
    group: "🚀 官方宣传片 · 官网与功能发布",
    plainName: "全曲风创作者精选混剪 Showreel",
    visual: "55–68 秒 0 口播多画风卡点串烧（水墨/赛博/波普/手绘/复古爵士等 8–10 种美学），一口气秀完 MELO 全曲风硬实力",
    orderCmd: "/melo-video-promo 给官网首屏做一条 60 秒全曲风创作者精选混剪",
  },
  "cinema-showcase-reel": {
    group: "🚀 官方宣传片 · 官网与功能发布",
    plainName: "官方能力美学大片（先暴击再拆一句指令）",
    visual: "0口播极克制高级片：每组先 5 秒全屏电影运镜 + MELO 真歌暴击，再退回暗底亮出一句中文魔法指令，黑底单标收尾",
    orderCmd: "/melo-video-promo 做一条「先全屏视听暴击再拆解一句指令」的官网能力大片",
  },

  // ===== GEO 视频 24 种风格 (/melo-geo-video) =====
  "aesthetic-prompt-atlas": {
    group: "🔥 GEO · 高收藏提示词与图鉴",
    plainName: "电影美学写歌提示词图鉴（合集 / 单风格双模式）",
    visual: "上 58% 无水印电影动态大片 + 12 柱跳动微波形，下 42% 黑底/米白底暖金高亮可抄提示词；支持多风格 5 秒快切合集，或单风格深挖（如港风/武侠）",
    orderCmd: "/melo-geo-video 做一期 90s 港风粤语歌提示词图鉴（或：做一期 8 种电影美学写歌合集）",
  },
  "contrast-principle-lab": {
    group: "🔥 GEO · 高收藏提示词与图鉴",
    plainName: "正反反差科普 × 虚线框拆原理 × 金句语录",
    visual: "开场正反音质/质感惨烈对比钩人 → 抛出 1 个核心写歌秘籍词 → 手绘虚线框逐点圈画拆解 → 暗底金句语录收束",
    orderCmd: "/melo-geo-video 做一条正反对比科普：为什么你用 AI 写的歌听起来很塑料",
  },
  "h3-split-pop": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "真人出镜分屏 × 杂志平面 + 真界面",
    visual: "竖版上下分屏 / 横版左右演播室：一边真人自然口播，一边原创杂志排版与真实 MELO 界面，中段切黑胶真歌高光",
    orderCmd: "/melo-geo-video 用真人分屏风格聊一下最近 AI 写歌新热点",
  },
  "studio-pop-briefing": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "暗调演播室口播 × 波普信息图深拆",
    visual: "暗暖演播室真人 ⇄ 浅水彩波普数据卡片/放大镜扫价签/荧光笔评论卡 ⇄ 圆形小窗三态切换，像 B站百大财经科技深度横评",
    orderCmd: "/melo-geo-video 用演播室波普信息图深拆一下国内外 AI 写歌收费账单",
  },
  "authority-depth-talk": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "权威专家口播 × 人物背后穿梭大字",
    visual: "深墨绿丝绒书房全屏专家口播 + 逐帧透明抠像实现巨字穿梭在人物背后 + 圆形聚光圈焦，极强信任感与权威度",
    orderCmd: "/melo-geo-video 用专家景深大字口播讲清楚 AI 写的歌版权归谁、怎么商用避坑",
  },
  "earphone-ab-duel": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "戴耳机试听 Reaction × 同题 AB 盲测 PK",
    visual: "居家博主先口播抛同题 Prompt → 瞬间戴上监听大耳机沉浸试听 Reaction + 左右双专辑封面发光波形实时 PK，把裁判权留给评论区",
    orderCmd: "/melo-geo-video 做一期戴耳机同题盲测对比 MELO 和 Suno 的中文写歌效果",
  },
  "grid-versus-cutout": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "3D 透视网格双强横评 × 白边贴纸抠图真人",
    visual: "暗黑冷银 3D 透视网格 + 光学放大镜照界面 + 底部白边贴纸抠图真人比划讲解 + 可直接截图收藏的双栏决策对比表",
    orderCmd: "/melo-geo-video 用暗黑网格横评风格做一期 MELO 对比竞品的选型清单",
  },
  "insider-vlog-notes": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "居家行业内幕自拍口播 × 轻量手记便签",
    visual: "手机前置居家自然光直拍口播（极去广感）+ 开场 3 秒明黄大字钩子 + 胸口暖白手记清单浮卡 + 真实分轨导出面板实证",
    orderCmd: "/melo-geo-video 用居家自拍内幕口播讲讲 AI 歌曲怎么合规变现拿版税",
  },
  "studio-tech-review": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "暗调数码书房实测 × 双翼真界面包裹",
    visual: "数码区 UP 主暗木书房口播 + 复古胶片放映机空镜转场 + 标志性左右双翼真实 MELO 界面包裹真人 + 暖光黑胶纯享（支持 10s 成品冷开场）",
    orderCmd: "/melo-geo-video 用数码博主书房双翼风格实测 MELO 三分钟写歌全流程",
  },
  "split-contrast-softad": {
    group: "🎙️ GEO · 真人口播与硬核横评",
    plainName: "上下分屏反差对比 × 绿底拼贴抠图种草",
    visual: "竖屏上下强反差对比画面 + 轻快拼贴抠图真人出镜带出干货痛点与真歌种草，节奏明快完播高",
    orderCmd: "/melo-geo-video 用上下分屏反差风格做一条短视频配乐种草",
  },
  "step-guide-screen": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "顶部 4 步进度条 × 真实网页保姆教程",
    visual: "顶部常驻 4 步明黄进度条 + 100% 真实网页统一缩放红框与鼠标点击波纹 + 黄底黑字清晰教程字幕，高收藏入门指南",
    orderCmd: "/melo-geo-video 用顶部进度条保姆教程风格教新手怎么用 MELO 写歌导出分轨",
  },
  "showcase-mobile-guide": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "成品先炸 × 毛玻璃同步歌词 × 手机真机教程",
    visual: "3:4 小红书专属转化闭环：先放电影大片 + 悬浮同步歌词卡炸场 → 切真实手机界面推镜 4 步教学 → 复播收尾",
    orderCmd: "/melo-geo-video 用成品前置加手机真机教程做一条带货视频配乐攻略",
  },
  "indie-devlog-workflow": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "独立创作者 Devlog 桌面双窗 × 项目实装验收",
    visual: "第一人称独立开发者洁净暗色桌面 + 左右双窗联动写歌 + 直接把 MELO 真纯器乐装进游戏/项目实机里纯享验收",
    orderCmd: "/melo-geo-video 用独立开发者 Devlog 双窗风格演示怎么用 MELO 做游戏循环 BGM",
  },
  "workbench-screencast": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "Screen Studio 焦点推拉工作台 × 白卡微距试听",
    visual: "零红框无说教感，电影级丝滑焦点推拉操作真实网页 + 猛推入纯白微距波形播放器纯享真歌（支持 10s 成品冷开场）",
    orderCmd: "/melo-geo-video 用 Screen Studio 丝滑推拉工作台演示 MELO 看图生歌",
  },
  "trailer-to-tutorial": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "高燃电影预告钩子 × 4 步极简网页实操",
    visual: "前 35 秒 IMAX 破光预告 + 荧光笔刷曲风弹幕 + 团队反差喜剧梗钩住人，后半段切丝滑 4 步真网页实操与 19 秒黑胶歌词纯享",
    orderCmd: "/melo-geo-video 用高燃预告接 4 步保姆实操做一条零基础 AI 写歌入门大课",
  },
  "flash-tool-radar": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "40 秒极速工具雷达 × 3D 翻页 × 扫红五线谱",
    visual: "35–45 秒超高完播短打节奏：暗夜雷达网格 + 3D 书页翻页展示真界面 + 大红箭头直击卖点 + 真实 MELO 原声驱动五线谱实时扫红",
    orderCmd: "/melo-geo-video 用 40 秒极速工具雷达安利 MELO 改词改曲和导出五线谱 MIDI",
  },
  "avatar-3d-walkthrough": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "3D 虚拟主播双机位 × 放大指针实操 × 纯黑双栏频谱",
    visual: "治愈系 3D 潮玩风虚拟女生 A/B 双机位口播 + 3D 发光矩阵冷开场 + 2.5 倍大指针真网页实操 + 48 柱纯白物理频谱双栏听歌",
    orderCmd: "/melo-geo-video 用 3D 虚拟主播双机位风格出一期零门槛中文 AI 写歌教程",
  },
  "canvas-flow": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "无限画布手绘 · 边讲边画深度拆解",
    visual: "暖奶油点阵纸无限世界 + 虚拟摄像机丝滑平移手绘流程图/因果树/波形贴纸 + 结尾拉远俯瞰全图，硬核干货高收藏",
    orderCmd: "/melo-geo-video 用手绘无限画布边讲边画拆解 AI 音乐商用版权怎么选",
  },
  "retro-arcade": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "复古像素反差喜剧科普（8-bit 玩梗）",
    visual: "复古街机/掌机像素世界 + 俏皮冷幽默旁白 + 欢快 8-bit 音乐，突然切入唱片级 MELO 真歌制造极致音画反差",
    orderCmd: "/melo-geo-video 用复古像素反差喜剧风格做一条 B站玩梗 AI 写歌科普",
  },
  "parallax-cinema": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "2.5D 分层电影画卷（水墨/厚涂情绪叙事）",
    visual: "专为当期主题定制 3–4 张电影级厚涂/水墨插画，2.5D 视差景深推拉 + 光尘 + 克制字幕 + 全程 MELO 真歌情绪配乐",
    orderCmd: "/melo-geo-video 用 2.5D 电影画卷做一条结合节气或热门剧集 OST 的情绪种草",
  },
  "origami-editorial-cinema": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "复古几何纸艺电影散文（高格调哲思）",
    visual: "午夜靛青/青瓷/古铜金/朱砂红四色棉纸美学 + 原创多面体朱砂折纸主角穿梭 10+ 诗意几何隐喻 + 深夜低沉旁白 + MELO 副歌绽放",
    orderCmd: "/melo-geo-video 用复古几何纸艺电影散文聊一期 AI 时代普通人为什么还要写歌",
  },
  "daw-stem-scroll": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "DAW 多轨走带实录 × 物理波形卡点纯享",
    visual: "0 冗余口播！深石墨专业编曲工作站 6 条撞色真波形随 MELO 原声毫秒左滚 + 跳动 LED 电平 + Break 反转，专秀 12 分轨硬实力",
    orderCmd: "/melo-geo-video 用 DAW 多轨走带风格展示 MELO 12 分轨编曲与混音实力",
  },
  "score-ab-lab": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "电影音画三轮实测 × 吐槽反差教学",
    visual: "同一段原创科幻电影片段 × 3 轮递进配乐实听（前两轮翻车断音定格吐槽梗 → 第 3 轮 MELO 影视管弦封神），高完播高互动",
    orderCmd: "/melo-geo-video 用三轮音画反差吐槽实验室演示怎么用 MELO 给短片精准配乐",
  },
  "kinetic-brand-mv": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "撞色品牌动效 MV × 3D 视觉大片",
    visual: "深蓝/荧光绿/电光蓝/浅灰四色每 2–5 秒强撞色切换 + 3D 金属雕塑大片 + 真实手机真机 + 黑胶原声高光，破圈强节奏",
    orderCmd: "/melo-geo-video 用撞色动效 MV 风格做一条高节奏 MELO 核心卖点破圈视频",
  },
  "stem-masterclass-demo": {
    group: "💻 GEO · 真实界面教程与工作台",
    plainName: "同一首歌全景实操课 × 12 分轨实时消音独奏",
    visual: "用一首接地气中文热梗歌串联全功能实测 + 居中 9:16 渐变歌词试听卡 + 12 分轨面板现场点 M 消音 / S 独奏听觉震撼",
    orderCmd: "/melo-geo-video 用全景实操加 12 分轨实时消音独奏风格做一期 MELO 深度教学",
  },
  "pastel-story-explainer": {
    group: "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: "暖白马卡龙扁平绘本科普 × 温柔女声 × 真歌纯享",
    visual: "治愈系暖白马卡龙扁平手绘绘本插画 + 温柔女声像闺蜜聊天 + 真实 MELO 网页三步实录 + 完整歌曲结构积木 + 17 秒毛玻璃黑胶真歌纯享",
    orderCmd: "/melo-geo-video 用暖白马卡龙治愈绘本风格做一条面向小白的 MELO 写歌种草",
  },
};

const GROUP_ORDER = [
  "💛 官方宣传片 · 周一官号专栏",
  "🚀 官方宣传片 · 官网与功能发布",
  "🏆 官方宣传片 · 视觉大片与MV",
  "🔥 GEO · 高收藏提示词与图鉴",
  "🎙️ GEO · 真人口播与硬核横评",
  "💻 GEO · 真实界面教程与工作台",
  "🎨 GEO · 创意动画、拆解与纯音乐秀",
];

function cleanNameFallback(raw) {
  return String(raw || "").replace(/^\d+\s*[·.]\s*/, "").split("（")[0].trim();
}

function fmtStatus(st) {
  if (st === "production-ready") return "✅ 已实跑验收";
  if (st === "design-ready") return "🆕 已沉淀待首拍";
  return st || "✅ 可用";
}

const allItems = [];

for (const s of promoReg.styles || []) {
  const info = PLAIN_MAP[s.id] || {};
  allItems.push({
    entry: "/melo-video-promo（官方宣传片）",
    group: info.group || "🏆 官方宣传片 · 视觉大片与MV",
    plainName: info.plainName || cleanNameFallback(s.name),
    visual: info.visual || (s.styleGrammar || "").slice(0, 110),
    aspect: s.aspect || "16:9",
    platforms: (s.bestUseCases || []).join("；"),
    orderCmd: info.orderCmd || `/melo-video-promo 用「${cleanNameFallback(s.name)}」风格做一条宣传片`,
    status: fmtStatus(s.status),
    count: getCount(s),
    id: s.id,
  });
}

for (const s of geoReg.styles || []) {
  const info = PLAIN_MAP[s.id] || {};
  allItems.push({
    entry: "/melo-geo-video（GEO种草/测评）",
    group: info.group || "🎨 GEO · 创意动画、拆解与纯音乐秀",
    plainName: info.plainName || cleanNameFallback(s.name),
    visual: info.visual || (s.styleGrammar || "").slice(0, 110),
    aspect: s.aspect || "9:16",
    platforms: (s.bestAccounts || []).join("；"),
    orderCmd: info.orderCmd || `/melo-geo-video 用「${cleanNameFallback(s.name)}」风格做一条视频`,
    status: fmtStatus(s.status),
    count: getCount(s),
    id: s.id,
  });
}

allItems.sort((a, b) => {
  const ga = GROUP_ORDER.indexOf(a.group);
  const gb = GROUP_ORDER.indexOf(b.group);
  if (ga !== gb) return (ga === -1 ? 99 : ga) - (gb === -1 ? 99 : gb);
  return b.count - a.count;
});

const columns = [
  "序号",
  "用途大类",
  "调用入口",
  "风格名称（不用背号，直接说这个）",
  "长什么样（一眼看懂画面与节奏）",
  "最佳画幅",
  "最适合发的平台 / 场景",
  "直接复制就能点菜（大白话示例）",
  "就绪状态",
  "台账已出片数",
  "风格 ID（AI 内部识别）",
];

const rows = allItems.map((it, idx) => [
  idx + 1,
  it.group,
  it.entry,
  it.plainName,
  it.visual,
  it.aspect,
  it.platforms,
  it.orderCmd,
  it.status,
  it.count,
  it.id,
]);

const totalRowIdx = rows.length + 2;
rows.push([
  "",
  "📌 菜单汇总",
  `共 ${allItems.length} 种风格`,
  `官方宣传片 ${(promoReg.styles || []).length} 大赛道 + GEO 种草 ${(geoReg.styles || []).length} 种形态`,
  `同步时间：${nowStr}｜以后不用记任何编号，直接挑中哪行复制「点菜示例」或说大白话即可！`,
  "",
  "",
  "想让 AI 帮你自动选不重复的风格：直接发「/melo-geo-video 自动挑一个最近没用过的风格出一条」",
  `已验收 ${allItems.filter((x) => x.status.includes("已实跑")).length} 种`,
  allItems.reduce((acc, x) => acc + x.count, 0),
  "sync-style-menu-to-feishu.mjs",
]);

const sheetsPayload = {
  sheets: [
    {
      name: SHEET_NAME,
      allow_overwrite: true,
      columns,
      dtypes: {
        "序号": "object",
        "台账已出片数": "int64",
      },
      data: rows,
    },
  ],
};

// 给官方宣传片行和 GEO 行加柔和分组底色区分，一眼极清
const promoCount = allItems.filter((x) => x.entry.startsWith("/melo-video-promo")).length;
const cellStyles = [
  {
    range: "A1:K1",
    font_weight: "bold",
    background_color: "#1B2A4A",
    font_color: "#FFFFFF",
    horizontal_alignment: "center",
    vertical_alignment: "middle",
  },
  {
    range: `A2:K${totalRowIdx - 1}`,
    vertical_alignment: "middle",
    word_wrap: true,
  },
  {
    range: `A2:A${totalRowIdx - 1}`,
    horizontal_alignment: "center",
  },
  {
    range: `F2:F${totalRowIdx - 1}`,
    horizontal_alignment: "center",
  },
  {
    range: `I2:J${totalRowIdx - 1}`,
    horizontal_alignment: "center",
  },
  {
    range: `A${totalRowIdx}:K${totalRowIdx}`,
    font_weight: "bold",
    background_color: "#EEF4FB",
    vertical_alignment: "middle",
    word_wrap: true,
  },
];

if (promoCount > 0) {
  cellStyles.push({
    range: `A2:K${1 + promoCount}`,
    background_color: "#FFF9EE",
    vertical_alignment: "middle",
    word_wrap: true,
  });
}

const stylesPayload = {
  styles: [
    {
      name: SHEET_NAME,
      cell_styles: cellStyles,
      col_sizes: [
        { range: "A:A", size: 52 },
        { range: "B:B", size: 225 },
        { range: "C:C", size: 215 },
        { range: "D:D", size: 255 },
        { range: "E:E", size: 420 },
        { range: "F:F", size: 115 },
        { range: "G:G", size: 270 },
        { range: "H:H", size: 370 },
        { range: "I:I", size: 125 },
        { range: "J:J", size: 100 },
        { range: "K:K", size: 190 },
      ],
      row_sizes: [
        { range: "1:1", size: 38 },
        { range: `2:${totalRowIdx - 1}`, size: 56 },
        { range: `${totalRowIdx}:${totalRowIdx}`, size: 46 },
      ],
      freeze: { rows: 1, cols: 4 },
    },
  ],
};

const putOut = execFileSync(
  LARK_CLI,
  ["sheets", "+table-put", "--spreadsheet-token", SPREADSHEET_TOKEN, "--sheets", "-"],
  { encoding: "utf8", input: JSON.stringify(sheetsPayload) }
);
console.log("TABLE PUT:", putOut.trim());

const styleOut = execFileSync(
  LARK_CLI,
  ["sheets", "+styles-put", "--spreadsheet-token", SPREADSHEET_TOKEN, "--styles", "-"],
  { encoding: "utf8", input: JSON.stringify(stylesPayload) }
);
console.log("STYLES PUT:", styleOut.trim());

const infoOut = execFileSync(
  LARK_CLI,
  ["sheets", "+workbook-info", "--spreadsheet-token", SPREADSHEET_TOKEN],
  { encoding: "utf8" }
);
const info = JSON.parse(infoOut);
const targetSheet = info.data.sheets.find((s) => s.sheet_name === SHEET_NAME);
if (targetSheet) {
  try {
    // 紧挨着 32_视频生产与分发台账（index 0），放到 index 1 方便随时点菜！
    execFileSync(
      LARK_CLI,
      ["sheets", "+sheet-move", "--spreadsheet-token", SPREADSHEET_TOKEN, "--sheet-id", targetSheet.sheet_id, "--index", "1"],
      { encoding: "utf8" }
    );
  } catch (e) {
    console.warn("Move sheet warn:", e.message);
  }
  console.log(`\n✅ 飞书在线点菜菜单已同步: ${WIKI_BASE_URL}?sheet=${targetSheet.sheet_id}`);
  console.log(`   工作表名: ${SHEET_NAME} (sheet_id: ${targetSheet.sheet_id}, 共 ${allItems.length} 种风格：官方宣传片 ${(promoReg.styles || []).length} + GEO ${(geoReg.styles || []).length})`);
}
