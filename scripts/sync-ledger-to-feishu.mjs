#!/usr/bin/env node
/**
 * 将本地共享生产与分发台账（production-ledger.json）一键同步至飞书在线表：
 * MELO GEO 运营中枢 -> 工作表 `32_视频生产与分发台账`
 *
 * 用法：
 *   node /Users/ziqing/melo-geo-video-skill/scripts/sync-ledger-to-feishu.mjs
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const LEDGER_PATH = "/Users/ziqing/melo-geo-video-skill/knowledge/production-ledger.json";
const SPREADSHEET_TOKEN = "YlSrsauQrhcWWHtGHNocdAXanzc";
const WIKI_BASE_URL = "https://miaoboai.feishu.cn/wiki/QswfwLeCni4MAjkdFLrcIpzZnVg";
const SHEET_NAME = "32_视频生产与分发台账";
const LARK_CLI = "/Users/ziqing/.local/bin/lark-cli";

const ledger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
const nowStr = new Date().toLocaleString("zh-CN", {
  timeZone: "Asia/Shanghai",
  hour12: false,
}).replace(/\//g, "-");

function fmtPlatform(p) {
  if (!p) return "⬜ 未安排";
  const acc = p.account || "";
  const at = p.scheduledAt ? ` | ${p.scheduledAt}` : "";
  switch (p.status) {
    case "published":
      return `🟢 已发 | ${acc}${at}`;
    case "scheduled":
      return `🗓️ 定时 | ${acc}${at}`;
    case "drafted":
      return `📝 草稿 | ${acc}${at}`;
    default:
      return acc ? `⬜ 待发 (${acc})` : "⬜ 待发";
  }
}

function detectTrack(v) {
  switch (v.contentTrack) {
    case "official-weekly":
      return "官方号·周一专栏";
    case "official-promo":
      return "官方品牌宣传片";
    case "xhs-qiqi":
      return "小红书·七七矩阵";
    case "geo":
      return "GEO通用矩阵";
  }
  const dy = v.platforms?.douyin;
  const xhs = v.platforms?.xiaohongshu;
  if (v.category === "official-promo") return "官方品牌宣传片";
  if (
    v.accountTrack === "official" ||
    dy?.account === "MELO音乐" ||
    (xhs?.account === "MELO音乐" && ["scheduled", "published"].includes(xhs?.status))
  ) {
    return "官方号·周一专栏";
  }
  if (v.id.startsWith("qiqi-") || xhs?.account === "七七") {
    return "小红书·七七矩阵";
  }
  return "GEO通用矩阵";
}

function collectNotes(v) {
  const notes = [];
  const pNames = {
    douyin: "抖音",
    xiaohongshu: "小红书",
    bilibili: "B站",
    channels: "视频号",
    kuaishou: "快手",
  };
  for (const [k, label] of Object.entries(pNames)) {
    const n = v.platforms?.[k]?.note?.trim();
    if (n) notes.push(`[${label}] ${n}`);
  }
  return notes.join("；");
}

const columns = [
  "序号",
  "视频ID",
  "赛道定位",
  "生产日期",
  "视频标题",
  "风格ID",
  "画幅",
  "时长(秒)",
  "抖音",
  "小红书",
  "B站",
  "微信视频号",
  "快手",
  "已排/已发平台数",
  "视频文件路径",
  "平台备注",
];

const rows = ledger.videos.map((v, idx) => {
  const keys = ["douyin", "xiaohongshu", "bilibili", "channels", "kuaishou"];
  let activeCount = 0;
  for (const k of keys) {
    const st = v.platforms?.[k]?.status;
    if (st === "published" || st === "scheduled") activeCount++;
  }
  return [
    idx + 1,
    v.id,
    detectTrack(v),
    v.createdAt || "",
    v.title || "",
    v.styleId || "custom",
    v.aspect || "",
    typeof v.durationSec === "number" ? v.durationSec : "",
    fmtPlatform(v.platforms?.douyin),
    fmtPlatform(v.platforms?.xiaohongshu),
    fmtPlatform(v.platforms?.bilibili),
    fmtPlatform(v.platforms?.channels),
    fmtPlatform(v.platforms?.kuaishou),
    activeCount,
    v.videoPath || v.filePath || "",
    collectNotes(v),
  ];
});

// 末尾增加一条汇总/同步时间戳行
const totalRowIdx = rows.length + 2; // 1-based row index including header
const dyActive = ledger.videos.filter((v) => ["published", "scheduled"].includes(v.platforms?.douyin?.status)).length;
const xhsActive = ledger.videos.filter((v) => ["published", "scheduled"].includes(v.platforms?.xiaohongshu?.status)).length;
const biliActive = ledger.videos.filter((v) => ["published", "scheduled"].includes(v.platforms?.bilibili?.status)).length;
const chActive = ledger.videos.filter((v) => ["published", "scheduled"].includes(v.platforms?.channels?.status)).length;
const ksActive = ledger.videos.filter((v) => ["published", "scheduled"].includes(v.platforms?.kuaishou?.status)).length;

const trackCounts = ledger.videos.reduce((acc, v) => {
  const label = detectTrack(v);
  acc[label] = (acc[label] || 0) + 1;
  return acc;
}, {});
const trackSummary = `共 ${ledger.videos.length} 条（GEO:${trackCounts["GEO通用矩阵"] || 0} | 官宣:${trackCounts["官方品牌宣传片"] || 0} | 周一:${trackCounts["官方号·周一专栏"] || 0} | 七七:${trackCounts["小红书·七七矩阵"] || 0}）`;

rows.push([
  "",
  "汇总",
  trackSummary,
  ledger.updatedAt || "",
  `同步时间：${nowStr}（数据源：production-ledger.json）`,
  "",
  "",
  "",
  `已排/已发 ${dyActive} 条`,
  `已排/已发 ${xhsActive} 条`,
  `已排/已发 ${biliActive} 条`,
  `已排/已发 ${chActive} 条`,
  `已排/已发 ${ksActive} 条`,
  dyActive + xhsActive + biliActive + chActive + ksActive,
  LEDGER_PATH,
  "本表由 sync-ledger-to-feishu.mjs 自动同步，请以本地 production-ledger.json 为准",
]);

const sheetsPayload = {
  sheets: [
    {
      name: SHEET_NAME,
      allow_overwrite: true,
      columns,
      dtypes: {
        "序号": "object",
        "时长(秒)": "object",
        "已排/已发平台数": "int64",
      },
      data: rows,
    },
  ],
};

const stylesPayload = {
  styles: [
    {
      name: SHEET_NAME,
      cell_styles: [
        {
          range: "A1:P1",
          font_weight: "bold",
          background_color: "#1E3A5F",
          font_color: "#FFFFFF",
          horizontal_alignment: "center",
          vertical_alignment: "middle",
        },
        {
          range: `A2:P${totalRowIdx - 1}`,
          vertical_alignment: "middle",
          word_wrap: true,
        },
        {
          range: `A${totalRowIdx}:P${totalRowIdx}`,
          font_weight: "bold",
          background_color: "#EEF4FB",
          vertical_alignment: "middle",
          word_wrap: true,
        },
      ],
      col_sizes: [
        { range: "A:A", size: 55 },
        { range: "B:B", size: 190 },
        { range: "C:C", size: 135 },
        { range: "D:D", size: 105 },
        { range: "E:E", size: 280 },
        { range: "F:F", size: 170 },
        { range: "G:G", size: 65 },
        { range: "H:H", size: 80 },
        { range: "I:I", size: 230 },
        { range: "J:J", size: 230 },
        { range: "K:K", size: 150 },
        { range: "L:L", size: 150 },
        { range: "M:M", size: 150 },
        { range: "N:N", size: 115 },
        { range: "O:O", size: 320 },
        { range: "P:P", size: 360 },
      ],
      row_sizes: [
        { range: "1:1", size: 36 },
        { range: `2:${totalRowIdx}`, size: 34 },
      ],
      freeze: { rows: 1, cols: 2 },
    },
  ],
};

// Step 1: Write data via +table-put (auto-creates sheet if missing)
const putOut = execFileSync(
  LARK_CLI,
  [
    "sheets",
    "+table-put",
    "--spreadsheet-token",
    SPREADSHEET_TOKEN,
    "--sheets",
    "-",
  ],
  { encoding: "utf8", input: JSON.stringify(sheetsPayload) }
);
console.log("TABLE PUT:", putOut.trim());

// Step 2: Apply styles & freeze via +styles-put
const styleOut = execFileSync(
  LARK_CLI,
  [
    "sheets",
    "+styles-put",
    "--spreadsheet-token",
    SPREADSHEET_TOKEN,
    "--styles",
    "-",
  ],
  { encoding: "utf8", input: JSON.stringify(stylesPayload) }
);
console.log("STYLES PUT:", styleOut.trim());

// Step 3: Get sheet_id and print direct URL
const infoOut = execFileSync(
  LARK_CLI,
  ["sheets", "+workbook-info", "--spreadsheet-token", SPREADSHEET_TOKEN],
  { encoding: "utf8" }
);
const info = JSON.parse(infoOut);
const targetSheet = info.data.sheets.find((s) => s.sheet_name === SHEET_NAME);
if (targetSheet) {
  // Move sheet to index 0 so user sees it immediately when opening Wiki
  try {
    execFileSync(
      LARK_CLI,
      [
        "sheets",
        "+sheet-move",
        "--spreadsheet-token",
        SPREADSHEET_TOKEN,
        "--sheet-id",
        targetSheet.sheet_id,
        "--index",
        "0",
      ],
      { encoding: "utf8" }
    );
  } catch (e) {
    console.warn("Move sheet warn:", e.message);
  }
  console.log(`\n✅ 飞书在线台账已同步: ${WIKI_BASE_URL}?sheet=${targetSheet.sheet_id}`);
  console.log(`   工作表名: ${SHEET_NAME} (sheet_id: ${targetSheet.sheet_id}, 共 ${ledger.videos.length} 条成片)`);
}
