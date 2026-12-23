import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AwardDirectorMemeStage,
  CinemaLabBackdrop,
  CinemaMonitorStage,
  HighlightSubtitleBar,
  LabWaveformDeck,
  SCORE_LAB_MONO,
  SCORE_LAB_PALETTE,
  SCORE_LAB_SANS,
  StemAlignmentDeck,
  StickerRevealCard,
  type CinemaShotSpec,
} from "../components/ScoreLabPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface ScoreLabCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface Orig09Episode {
  id: string;
  fps?: number;
  cues: ScoreLabCue[];
}

export type Orig09Props = { [key: string]: unknown; episode: Orig09Episode };

// 4 embedded full-screen audio-visual test showcase durations (in frames @ 30fps)
const SHOWCASE_FRAMES: Record<string, number> = {
  c01_ideal_intro: 210, // 7.0s Ideal cinema score showcase (MELO film score brass swell)
  c02_fail_intro: 225, // 7.5s Test 01 Fail (5.4s award fanfare + abrupt cut + 2.1s "??? 我音乐呢?!")
  c07_t2_prompt: 252, // 8.4s Test 02 Mid-level prompt (half epic -> stray snare -> JRPG victory ending)
  c12_t3_intro: 330, // 11.0s Test 03 MELO authentic full-orchestra climax showcase
};

// Same 4-shot original sci-fi epic ("星门重启") reused across all 4 A/B/C listening rounds
function buildSciFiShots(totalFrames: number): CinemaShotSpec[] {
  const f1 = Math.round(totalFrames * 0.27);
  const f2 = Math.round(totalFrames * 0.25);
  const f3 = Math.round(totalFrames * 0.21);
  const f4 = Math.max(1, totalFrames - f1 - f2 - f3);
  return [
    {
      image: "art/orig09a_shot1_portal.jpg",
      durationFrames: f1,
      zoomFrom: 1.03,
      zoomTo: 1.15,
      panXFrom: -14,
      panXTo: 14,
    },
    {
      image: "art/orig09a_shot2_captain.jpg",
      durationFrames: f2,
      zoomFrom: 1.05,
      zoomTo: 1.17,
      panYFrom: 6,
      panYTo: -6,
    },
    {
      image: "art/orig09a_shot3_titan.jpg",
      durationFrames: f3,
      zoomFrom: 1.14,
      zoomTo: 1.02,
      panXFrom: 12,
      panXTo: -10,
    },
    {
      image: "art/orig09a_shot4_charge.jpg",
      durationFrames: f4,
      zoomFrom: 1.04,
      zoomTo: 1.18,
      panYFrom: 10,
      panYTo: -8,
    },
  ];
}

// For Test 01 Fail: land directly on Shot 2 (Captain deadpan intense close-up) right when music abruptly cuts at f=160!
const TEST1_FAIL_SHOTS: CinemaShotSpec[] = [
  {
    image: "art/orig09a_shot1_portal.jpg",
    durationFrames: 90, // 0..3.0s
    zoomFrom: 1.03,
    zoomTo: 1.14,
    panXFrom: -12,
    panXTo: 12,
  },
  {
    image: "art/orig09a_shot2_captain.jpg",
    durationFrames: 135, // 3.0..7.5s (freezes at f=160 right on captain's face!)
    zoomFrom: 1.04,
    zoomTo: 1.14,
    panYFrom: 4,
    panYTo: -4,
  },
];

const CUE_HIGHLIGHTS: Record<string, string[]> = {
  c01_ideal_intro: ["导演", "电影配乐"],
  c02_fail_intro: ["AI", "随便写两句"],
  c03_setup: ["十秒电影画面", "三组", "院线级"],
  c04_t1_prompt: ["第一组", "口语词", "要燃", "不要鼓"],
  c05_t1_flaw: ["硬伤", "十秒只出六秒", "毁音质", "颁奖典礼"],
  c06_meme_award: ["奥斯卡", "戛纳", "柏林导演", "加约束"],
  c07_t2_prompt: ["第二版", "铜管主导", "调式统一", "去除打击乐"],
  c08_t2_flaw: ["贴了一半", "打击乐还在", "日式游戏通关风"],
  c09_insight_pivot: ["核心瓶颈", "抽盲盒", "严丝合缝"],
  c10_melo_workflow: ["第三轮", "MELO 音乐", "声部", "和声推进"],
  c11_melo_dialogue: ["推倒重来", "多轮对话", "局部微调"],
  c12_t3_intro: ["MELO 真实生成", "影视管弦原声"],
  c13_stems_killer: ["对不上点", "无损 WAV", "MIDI", "十二分轨"],
  c14_commercial_edge: ["重新对点", "清晰商用版权"],
  c15_outro: ["专业描述", "对话精修", "分轨编辑"],
};

export interface TimelineSegment extends ScoreLabCue {
  segStartFrame: number;
  voiceFrames: number;
  showcaseFrames: number;
  segDurationFrames: number;
}

export function computeOrig09Timeline(episode: Orig09Episode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments: TimelineSegment[] = cues.map((c) => {
    const voiceFrames = c.totalFrames || Math.round((c.durationSec || 4) * fps);
    const showcaseFrames = SHOWCASE_FRAMES[c.id] || 0;
    const segStartFrame = cursor;
    const segDurationFrames = voiceFrames + showcaseFrames;
    cursor += segDurationFrames;
    return {
      ...c,
      segStartFrame,
      voiceFrames,
      showcaseFrames,
      segDurationFrames,
    };
  });
  return {
    segments,
    totalFrames: Math.max(cursor, 300),
  };
}

/**
 * Reusable prompt inspector card (replaces shady third-party UI with clean cinema studio lab panel)
 */
const PromptInspectorCard: React.FC<{
  versionTag: string;
  tagColor: string;
  promptText: string;
  annotations: Array<{ label: string; status: "bad" | "warn" | "ok" }>;
  topPx?: number;
}> = ({ versionTag, tagColor, promptText, annotations, topPx = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 180 } });

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 40,
        right: 40,
        backgroundColor: "#101521",
        border: `2px solid ${tagColor}66`,
        borderRadius: 24,
        padding: "32px 34px",
        boxShadow: "0 24px 64px rgba(0,0,0,0.62)",
        transform: `translateY(${interpolate(enter, [0, 1], [28, 0])}px)`,
        opacity: interpolate(enter, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {/* Top tab header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
        <div
          style={{
            padding: "8px 20px",
            borderRadius: 10,
            backgroundColor: `${tagColor}22`,
            border: `2px solid ${tagColor}`,
            fontFamily: SCORE_LAB_SANS,
            fontSize: 27,
            fontWeight: 900,
            color: tagColor,
          }}
        >
          {versionTag}
        </div>
        <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 21, color: SCORE_LAB_PALETTE.muted }}>
          纯器乐模式 · ON
        </div>
      </div>

      {/* Prompt text body */}
      <div
        style={{
          backgroundColor: "rgba(5, 8, 14, 0.78)",
          border: "1.5px solid rgba(255,255,255,0.12)",
          borderRadius: 16,
          padding: "26px 28px",
          fontFamily: SCORE_LAB_SANS,
          fontSize: 33,
          fontWeight: 700,
          lineHeight: 1.58,
          color: "#F1F5F9",
        }}
      >
        “{promptText}”
      </div>

      {/* Diagnostic tags */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 24 }}>
        {annotations.map((a, i) => {
          const c =
            a.status === "bad"
              ? SCORE_LAB_PALETTE.danger
              : a.status === "warn"
                ? SCORE_LAB_PALETTE.amber
                : SCORE_LAB_PALETTE.success;
          const icon = a.status === "bad" ? "✕" : a.status === "warn" ? "▲" : "✓";
          const sp = spring({ frame: Math.max(0, frame - 10 - i * 8), fps, config: { damping: 14, stiffness: 220 } });
          return (
            <div
              key={a.label}
              style={{
                padding: "10px 20px",
                borderRadius: 12,
                backgroundColor: `${c}1E`,
                border: `1.5px solid ${c}`,
                fontFamily: SCORE_LAB_SANS,
                fontSize: 25,
                fontWeight: 800,
                color: c,
                transform: `scale(${interpolate(sp, [0, 1], [0.75, 1])})`,
                opacity: frame >= 10 + i * 8 ? 1 : 0,
              }}
            >
              {icon} {a.label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Segment-specific visual renderer
 */
const SegmentVisual: React.FC<{ seg: TimelineSegment }> = ({ seg }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inShowcase = seg.showcaseFrames > 0 && frame >= seg.voiceFrames;
  const sf = Math.max(0, frame - seg.voiceFrames);

  // 1. Ideal Intro + Ideal Cinema Showcase
  if (seg.id === "c01_ideal_intro") {
    if (!inShowcase) {
      return (
        <>
          <StickerRevealCard
            bgImage="art/orig09a_shot1_portal.jpg"
            leadWord="这"
            line1="是各位导演"
            line2="想要的电影配乐"
            accentTheme="gold"
          />
          <Sequence from={0} durationInFrames={20}>
            <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.55} />
          </Sequence>
        </>
      );
    }
    const shots = buildSciFiShots(seg.showcaseFrames);
    const prog = sf / Math.max(1, seg.showcaseFrames);
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="理想参考 · 院线管弦级" badgeTone="gold" timecodeOffsetSec={0} />
        <CinemaMonitorStage
          shots={shots}
          localFrame={sf}
          topPx={188}
          heightPx={700}
          statusRibbon={{ text: "▶ 理想态 · 史诗管弦推进", color: "#FACC15" }}
        />
        <LabWaveformDeck
          title="目标听感：情绪与镜头同步起势"
          subtitle="铜管渐强 + 弦乐群铺底 · 画面张力拉满"
          progress={prog}
          currentSec={sf / fps}
          totalSec={seg.showcaseFrames / fps}
          tone="gold"
          alertTag="院线参考标杆"
          topPx={928}
        />
        {/* Authentic MELO orchestral swell (11.0s - 18.0s) */}
        <Audio src={staticFile("music/melo-film-score.m4a")} startFrom={11 * fps} volume={0.94} />
      </AbsoluteFill>
    );
  }

  // 2. Fail Intro + Test 01 Abrupt Cut Comedy Showcase
  if (seg.id === "c02_fail_intro") {
    if (!inShowcase) {
      return (
        <>
          <StickerRevealCard
            bgImage="art/orig09a_shot2_captain.jpg"
            leadWord="这"
            line1="是你用 AI"
            line2="随便生成的配乐"
            accentTheme="danger"
          />
          <Sequence from={0} durationInFrames={20}>
            <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.55} />
          </Sequence>
        </>
      );
    }
    const cutFrame = 160; // 5.33s abrupt audio stop
    const isFrozen = sf >= cutFrame;
    const prog = sf / Math.max(1, seg.showcaseFrames);
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop
          badgeText={isFrozen ? "TEST 01 · 音频提前中断！" : "TEST 01 · 小白口语词直出"}
          badgeTone="danger"
          timecodeOffsetSec={10}
        />
        <CinemaMonitorStage
          shots={TEST1_FAIL_SHOTS}
          localFrame={sf}
          freezeAtFrame={cutFrame}
          topPx={188}
          heightPx={700}
          statusRibbon={{
            text: isFrozen ? "✕ 5.3s 提前断音 · 画面尴尬静音" : "▶ TEST 01 · 小白口语词直出实测",
            color: "#FCA5A5",
          }}
          showFreezeMeme={isFrozen}
          memeText="我音乐呢？！"
        />
        <LabWaveformDeck
          title={isFrozen ? "翻车现场：时长不够直接断音！" : "第一版实测：情绪怎么变颁奖典礼了？"}
          subtitle={isFrozen ? "目标 10 秒实际仅出 5.3 秒，后半段直接冷场" : "大调欢快号角 + 叮咚钟琴 · 与暗黑战场完全割裂"}
          progress={prog}
          currentSec={sf / fps}
          totalSec={seg.showcaseFrames / fps}
          tone="danger"
          isDeadSilence={isFrozen}
          deadCutRatio={isFrozen ? cutFrame / seg.showcaseFrames : undefined}
          alertTag={isFrozen ? "严重翻车" : "情绪跑偏"}
          topPx={928}
        />
        {/* Comedic upbeat award ceremony fanfare (abruptly stops at 5.32s!) */}
        <Sequence from={0} durationInFrames={164}>
          <Audio src={staticFile("sfx/score_lab_test1_award.wav")} volume={0.92} />
        </Sequence>
        {/* Tape stop SFX right when freeze meme pops */}
        <Sequence from={cutFrame} durationInFrames={24}>
          <Audio src={staticFile("sfx/score_lab_tape_stop.wav")} volume={0.85} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // 3. Setup overview: 3-tier experiment roadmap
  if (seg.id === "c03_setup") {
    const tiers = [
      { id: "TEST 01", title: "小白口语词直出", desc: "要燃、要管弦、不要鼓", badge: "翻车样本", color: SCORE_LAB_PALETTE.danger },
      { id: "TEST 02", title: "补齐音乐约束词", desc: "中速、调式统一、去打击乐", badge: "漏网半成品", color: SCORE_LAB_PALETTE.amber },
      { id: "TEST 03", title: "MELO 影视配乐工作流", desc: "专业描述 + 对话精修 + 12 分轨", badge: "院线级成品", color: SCORE_LAB_PALETTE.success },
    ];
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="三轮同画面对比实测" badgeTone="gold" timecodeOffsetSec={20} />
        <CinemaMonitorStage
          shots={buildSciFiShots(seg.segDurationFrames)}
          localFrame={frame}
          topPx={168}
          heightPx={460}
          statusRibbon={{ text: "统一测试素材 · 10 秒原创科幻片段", color: "#F8FAFC" }}
        />
        <div
          style={{
            position: "absolute",
            top: 668,
            left: 40,
            right: 40,
            display: "flex",
            flexDirection: "column",
            gap: 22,
          }}
        >
          {tiers.map((t, idx) => {
            const sp = spring({ frame: Math.max(0, frame - idx * 14), fps, config: { damping: 15, stiffness: 200 } });
            return (
              <div
                key={t.id}
                style={{
                  backgroundColor: "#111622",
                  border: `2px solid ${t.color}66`,
                  borderLeft: `10px solid ${t.color}`,
                  borderRadius: 18,
                  padding: "24px 28px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  transform: `translateX(${interpolate(sp, [0, 1], [-40, 0])}px)`,
                  opacity: interpolate(sp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <span style={{ fontFamily: SCORE_LAB_MONO, fontSize: 24, fontWeight: 900, color: t.color }}>{t.id}</span>
                    <span style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>{t.title}</span>
                  </div>
                  <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 25, color: SCORE_LAB_PALETTE.muted, marginTop: 6 }}>
                    {t.desc}
                  </div>
                </div>
                <div
                  style={{
                    padding: "8px 16px",
                    borderRadius: 10,
                    backgroundColor: `${t.color}22`,
                    color: t.color,
                    fontFamily: SCORE_LAB_SANS,
                    fontSize: 22,
                    fontWeight: 900,
                  }}
                >
                  {t.badge}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 4. Test 01 Prompt dissection
  if (seg.id === "c04_t1_prompt") {
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="TEST 01 · 小白提示词拆解" badgeTone="danger" timecodeOffsetSec={27} />
        <PromptInspectorCard
          versionTag="第一组 · 口语化写法（九成新手踩坑）"
          tagColor={SCORE_LAB_PALETTE.danger}
          promptText="帮我生成一段震撼电影配乐，10秒左右，画面是星际英雄集结，音乐要非常燃、管弦乐配置，一定不要鼓，多一点小号声。"
          annotations={[
            { label: "缺少速度与调式约束", status: "bad" },
            { label: "“非常燃”表述太宽泛", status: "bad" },
            { label: "纯否定词易被忽略", status: "warn" },
          ]}
          topPx={220}
        />
        <LabWaveformDeck
          title="实测生成结果回放分析"
          subtitle="听感清晰但完全失控，无法直接贴合剪辑时间轴"
          progress={0.6}
          currentSec={5.3}
          totalSec={10.0}
          tone="danger"
          deadCutRatio={0.58}
          alertTag="长度缺口 40%"
          topPx={880}
        />
        <Sequence from={0} durationInFrames={16}>
          <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.42} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // 5. Test 01 Two Fatal Flaws
  if (seg.id === "c05_t1_flaw") {
    const p1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 200 } });
    const p2 = spring({ frame: Math.max(0, frame - 78), fps, config: { damping: 14, stiffness: 200 } });
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="诊断报告 · 两大硬伤" badgeTone="danger" timecodeOffsetSec={34} />
        <div
          style={{
            position: "absolute",
            top: 210,
            left: 40,
            right: 40,
            display: "flex",
            flexDirection: "column",
            gap: 32,
          }}
        >
          {/* Flaw 1 */}
          <div
            style={{
              backgroundColor: "#14121B",
              border: "2.5px solid #EF4444",
              borderRadius: 24,
              padding: "32px 34px",
              transform: `scale(${interpolate(p1, [0, 1], [0.92, 1])})`,
              opacity: interpolate(p1, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 24, fontWeight: 900, color: "#F87171" }}>
              HARD FLAW 01 · 时长严重缩水
            </div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 44, fontWeight: 900, color: "#FFFFFF", marginTop: 10 }}>
              要 10 秒只出 6 秒，强行拉伸毁音质
            </div>
            {/* Visual timeline bar comparison */}
            <div style={{ marginTop: 26, display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ height: 36, borderRadius: 10, backgroundColor: "rgba(250,204,21,0.18)", border: "1.5px solid #FACC15", display: "flex", alignItems: "center", paddingLeft: 16, fontFamily: SCORE_LAB_SANS, fontSize: 22, fontWeight: 800, color: "#FDE047" }}>
                画面需求：10.0 秒完整战前推进
              </div>
              <div style={{ display: "flex", gap: 10, height: 40 }}>
                <div style={{ width: "58%", borderRadius: 10, backgroundColor: "rgba(239,68,68,0.35)", border: "2px solid #EF4444", display: "flex", alignItems: "center", paddingLeft: 16, fontFamily: SCORE_LAB_SANS, fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                  AI 实际输出：5.8 秒
                </div>
                <div style={{ flex: 1, borderRadius: 10, border: "2px dashed #EF4444", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SCORE_LAB_SANS, fontSize: 22, fontWeight: 900, color: "#FCA5A5" }}>
                  强拉 170% → 破音失真
                </div>
              </div>
            </div>
          </div>

          {/* Flaw 2 */}
          <div
            style={{
              backgroundColor: "#14121B",
              border: "2.5px solid #F59E0B",
              borderRadius: 24,
              padding: "32px 34px",
              transform: `scale(${interpolate(p2, [0, 1], [0.92, 1])})`,
              opacity: frame >= 75 ? interpolate(p2, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }) : 0.18,
            }}
          >
            <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 24, fontWeight: 900, color: "#FBBF24" }}>
              HARD FLAW 02 · 情绪彻底跑偏
            </div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 44, fontWeight: 900, color: "#FFFFFF", marginTop: 10 }}>
              大调号角太欢腾，秒变颁奖典礼
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 22 }}>
              <div style={{ flex: 1, padding: "16px 20px", borderRadius: 14, backgroundColor: "rgba(255,255,255,0.05)", fontFamily: SCORE_LAB_SANS, fontSize: 26, color: "#94A3B8" }}>
                画面：星门破云 · 决战蓄力
              </div>
              <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 38, fontWeight: 900, color: "#EF4444" }}>≠</div>
              <div style={{ flex: 1, padding: "16px 20px", borderRadius: 14, backgroundColor: "rgba(245,158,11,0.16)", border: "1.5px solid #F59E0B", fontFamily: SCORE_LAB_SANS, fontSize: 26, fontWeight: 800, color: "#FDE047" }}>
                听感：年会领奖进行曲
              </div>
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 6. Award Festival Director Meme Transition
  if (seg.id === "c06_meme_award") {
    return (
      <>
        <AwardDirectorMemeStage />
        {[14, 20, 26, 32, 38, 44].map((d) => (
          <Sequence key={d} from={d} durationInFrames={10}>
            <Audio src={staticFile("sfx/pop.wav")} volume={0.45} />
          </Sequence>
        ))}
        <Sequence from={48} durationInFrames={18}>
          <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.62} />
        </Sequence>
      </>
    );
  }

  // 7. Test 02 Prompt + Test 02 RPG Drift Showcase
  if (seg.id === "c07_t2_prompt") {
    if (!inShowcase) {
      return (
        <AbsoluteFill>
          <CinemaLabBackdrop badgeText="TEST 02 · 进阶约束写法" badgeTone="gold" timecodeOffsetSec={47} />
          <PromptInspectorCard
            versionTag="第二组 · 补齐速度 / 调式 / 声部约束"
            tagColor={SCORE_LAB_PALETTE.amber}
            promptText="震撼史诗电影配乐，中速推进，表达决战集结氛围。全曲保持调式与风格一致，美式英雄片和声，铜管主导突出，严格去除打击乐。"
            annotations={[
              { label: "+ 中速节奏约束", status: "ok" },
              { label: "+ 调式统一要求", status: "ok" },
              { label: "+ 铜管主导声部", status: "ok" },
              { label: "+ 明确去除打击乐", status: "warn" },
            ]}
            topPx={240}
          />
          <div
            style={{
              position: "absolute",
              top: 950,
              left: 40,
              right: 40,
              padding: "26px 32px",
              borderRadius: 18,
              backgroundColor: "rgba(250, 204, 21, 0.12)",
              border: "2px solid rgba(250, 204, 21, 0.45)",
              textAlign: "center",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 34,
              fontWeight: 900,
              color: "#FDE047",
            }}
          >
            ▶ 马上配回同一段 10 秒电影画面实听对比
          </div>
          <Sequence from={0} durationInFrames={16}>
            <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.42} />
          </Sequence>
        </AbsoluteFill>
      );
    }

    // Test 02 Showcase (8.4s = 252f): 0..96f halfway epic, 96..184f stray snare, 184..252f JRPG ending!
    const shots = buildSciFiShots(seg.showcaseFrames);
    const prog = sf / Math.max(1, seg.showcaseFrames);
    const sec = sf / fps;
    const isRpgEnd = sec >= 6.1;
    const isSnareLeak = sec >= 3.2 && !isRpgEnd;
    const ribbonText = isRpgEnd
      ? "⚠ 6.1s 跑偏！结尾秒变日式游戏通关风"
      : isSnareLeak
        ? "⚠ 3.2s 漏网！说好不要的军鼓突然闯入"
        : "▶ TEST 02 · 前段气质贴合度提升";
    const ribbonColor = isRpgEnd ? "#FCA5A5" : isSnareLeak ? "#FCD34D" : "#86EFAC";
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop
          badgeText="TEST 02 · 进阶约束实测"
          badgeTone={isRpgEnd ? "danger" : "gold"}
          timecodeOffsetSec={54}
        />
        <CinemaMonitorStage
          shots={shots}
          localFrame={sf}
          topPx={188}
          heightPx={700}
          statusRibbon={{ text: ribbonText, color: ribbonColor }}
        />
        <LabWaveformDeck
          title={
            isRpgEnd
              ? "结尾画风突变：日式 RPG 胜利通关？"
              : isSnareLeak
                ? "约束漏网：密集军鼓直接冲进来了！"
                : "前半段低沉铜管，质感明显比第一版稳"
          }
          subtitle={
            isRpgEnd
              ? "调式未守住，末段突然转大调合成器游戏结尾"
              : isSnareLeak
                ? "提示词写了去除打击乐，但抽卡模型仍漏掉约束"
                : "中速小调弦乐铜管铺垫，开始有电影味了"
          }
          progress={prog}
          currentSec={sec}
          totalSec={seg.showcaseFrames / fps}
          tone={isRpgEnd ? "danger" : isSnareLeak ? "warning" : "success"}
          alertTag={isRpgEnd ? "调式失控" : isSnareLeak ? "打击乐漏网" : "前半段及格"}
          topPx={928}
        />
        <Audio src={staticFile("sfx/score_lab_test2_rpg.wav")} volume={0.94} />
      </AbsoluteFill>
    );
  }

  // 8. Test 02 Three-section dissection
  if (seg.id === "c08_t2_flaw") {
    const items = [
      { range: "00:00 – 00:03", label: "前段管弦氛围贴合了一半", status: "ok" as const },
      { range: "00:03 – 00:06", label: "写了去鼓，但军鼓打击乐依然漏网", status: "bad" as const },
      { range: "00:06 – 00:08", label: "调式没稳住，结尾甩出日式 RPG 通关风", status: "bad" as const },
    ];
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="TEST 02 · 分段听感复盘" badgeTone="gold" timecodeOffsetSec={63} />
        <div style={{ position: "absolute", top: 220, left: 40, right: 40, display: "flex", flexDirection: "column", gap: 26 }}>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 48, fontWeight: 900, color: "#FFFFFF" }}>
            加了约束有进步，但还是<span style={{ color: SCORE_LAB_PALETTE.danger }}>漏掉细节</span>
          </div>
          {items.map((it, idx) => {
            const sp = spring({ frame: Math.max(0, frame - idx * 18), fps, config: { damping: 14, stiffness: 200 } });
            const c = it.status === "ok" ? SCORE_LAB_PALETTE.success : SCORE_LAB_PALETTE.danger;
            return (
              <div
                key={it.range}
                style={{
                  backgroundColor: "#111622",
                  border: `2px solid ${c}77`,
                  borderRadius: 20,
                  padding: "28px 30px",
                  transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
                  opacity: interpolate(sp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span style={{ fontFamily: SCORE_LAB_MONO, fontSize: 26, fontWeight: 800, color: c }}>{it.range}</span>
                  <span
                    style={{
                      padding: "6px 16px",
                      borderRadius: 8,
                      backgroundColor: `${c}22`,
                      color: c,
                      fontFamily: SCORE_LAB_SANS,
                      fontSize: 22,
                      fontWeight: 900,
                    }}
                  >
                    {it.status === "ok" ? "✓ 达标" : "✕ 漏网失控"}
                  </span>
                </div>
                <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#F8FAFC", marginTop: 14 }}>
                  {it.label}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 9. Core Insight Pivot
  if (seg.id === "c09_insight_pivot") {
    const sp = spring({ frame, fps, config: { damping: 14, stiffness: 170 } });
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="核心洞察 · 告别盲盒抽卡" badgeTone="gold" timecodeOffsetSec={70} />
        <Img
          src={staticFile("art/orig09a_shot3_titan.jpg")}
          style={{
            position: "absolute",
            top: 170,
            left: 36,
            width: 1008,
            height: 520,
            borderRadius: 22,
            objectFit: "cover",
            opacity: 0.42,
            filter: "blur(3px)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 260,
            left: 60,
            right: 60,
            textAlign: "center",
            transform: `scale(${interpolate(sp, [0, 1], [0.88, 1])})`,
          }}
        >
          <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 26, fontWeight: 800, color: SCORE_LAB_PALETTE.gold, letterSpacing: 2 }}>
            CORE BOTTLENECK
          </div>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 64, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.28, marginTop: 18 }}>
            单靠关键词<span style={{ color: SCORE_LAB_PALETTE.danger }}>抽盲盒</span>
            <br />
            很难严丝合缝卡准镜头
          </div>
        </div>

        {/* Contrast equation card */}
        <div
          style={{
            position: "absolute",
            top: 760,
            left: 44,
            right: 44,
            backgroundColor: "#111622",
            border: "2px solid rgba(250,204,21,0.45)",
            borderRadius: 24,
            padding: "34px 36px",
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 30, fontWeight: 800, color: "#94A3B8" }}>
            专业剪辑师的破局思路：
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 14 }}>
            {["专业声部描述", "多轮对话局部精修", "12 分轨剪辑对点"].map((step, i) => (
              <React.Fragment key={step}>
                <div
                  style={{
                    flex: 1,
                    padding: "22px 14px",
                    borderRadius: 16,
                    backgroundColor: "rgba(250,204,21,0.12)",
                    border: "2px solid rgba(250,204,21,0.55)",
                    textAlign: "center",
                    fontFamily: SCORE_LAB_SANS,
                    fontSize: 28,
                    fontWeight: 900,
                    color: "#FDE047",
                  }}
                >
                  {step}
                </div>
                {i < 2 && <span style={{ fontSize: 32, fontWeight: 900, color: "#FFFFFF" }}>+</span>}
              </React.Fragment>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 10. MELO Authentic UI + Pro Film-Scoring Prompt
  if (seg.id === "c10_melo_workflow") {
    const sp = spring({ frame, fps, config: { damping: 16, stiffness: 160 } });
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="TEST 03 · MELO 实战工作流" badgeTone="success" timecodeOffsetSec={78} />

        {/* Real captured MELO mobile web interface (real_02_composer.png) */}
        <div
          style={{
            position: "absolute",
            top: 176,
            left: 52,
            width: 420,
            height: 820,
            borderRadius: 38,
            overflow: "hidden",
            border: "5px solid #2A3244",
            boxShadow: "0 26px 65px rgba(0,0,0,0.75)",
            transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
          }}
        >
          <Img
            src={staticFile("real_ui/real_02_composer.png")}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
          <div
            style={{
              position: "absolute",
              bottom: 16,
              left: 16,
              right: 16,
              padding: "8px 14px",
              borderRadius: 10,
              backgroundColor: "rgba(6, 10, 18, 0.86)",
              border: "1px solid rgba(16,185,129,0.6)",
              textAlign: "center",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 20,
              fontWeight: 800,
              color: "#6EE7B7",
            }}
          >
            线上真实界面 · h.51melo.com
          </div>
        </div>

        {/* Right column: Pro film-scoring prompt breakdown */}
        <div
          style={{
            position: "absolute",
            top: 192,
            left: 504,
            right: 40,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 38, fontWeight: 900, color: SCORE_LAB_PALETTE.gold }}>
            专业配乐四要素
          </div>
          {[
            { k: "01 明确声部", v: "圆号小号主导，低音弦乐长音铺底，纯器乐无人声" },
            { k: "02 和声与调式", v: "全曲保持史诗小调大跨度和声推进，不中途乱转调" },
            { k: "03 情绪弧线", v: "晶莹钢琴起势 → 弦乐铜管骤起 → 全编制爆发" },
            { k: "04 画面适配", v: "无环境杂音，动态层次干净，方便后期精准剪辑" },
          ].map((row, idx) => {
            const rsp = spring({ frame: Math.max(0, frame - 10 - idx * 14), fps, config: { damping: 14, stiffness: 200 } });
            return (
              <div
                key={row.k}
                style={{
                  backgroundColor: "#111622",
                  border: "1.5px solid rgba(16,185,129,0.45)",
                  borderRadius: 16,
                  padding: "18px 20px",
                  transform: `translateX(${interpolate(rsp, [0, 1], [32, 0])}px)`,
                  opacity: interpolate(rsp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 25, fontWeight: 900, color: "#6EE7B7" }}>{row.k}</div>
                <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 23, fontWeight: 600, color: "#E2E8F0", lineHeight: 1.4, marginTop: 6 }}>
                  {row.v}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  // 11. MELO Multi-turn Dialogue Fine-tuning
  if (seg.id === "c11_melo_dialogue") {
    const pUser = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 15, stiffness: 200 } });
    const pMelo = spring({ frame: Math.max(0, frame - 52), fps, config: { damping: 15, stiffness: 200 } });
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="MELO · 多轮对话局部精修" badgeTone="success" timecodeOffsetSec={87} />
        <div style={{ position: "absolute", top: 205, left: 42, right: 42 }}>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 48, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.25 }}>
            局部不对劲？<span style={{ color: SCORE_LAB_PALETTE.gold }}>不用推倒重抽</span>
          </div>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 27, color: SCORE_LAB_PALETTE.muted, marginTop: 10 }}>
            像和真配乐师沟通一样，直接对话微调局部织体，保留每一版历史记录
          </div>

          {/* Chat bubbles */}
          <div style={{ marginTop: 42, display: "flex", flexDirection: "column", gap: 30 }}>
            <div
              style={{
                alignSelf: "flex-end",
                maxWidth: "86%",
                backgroundColor: "rgba(250, 204, 21, 0.16)",
                border: "2px solid #FACC15",
                borderRadius: "24px 24px 6px 24px",
                padding: "26px 30px",
                transform: `translateY(${interpolate(pUser, [0, 1], [24, 0])}px)`,
                opacity: interpolate(pUser, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
              }}
            >
              <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 22, fontWeight: 800, color: "#FDE047", marginBottom: 8 }}>
                导演反馈 · 第 2 轮精修
              </div>
              <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 32, fontWeight: 800, color: "#FFFFFF", lineHeight: 1.45 }}>
                “前段氛围很稳！把中段鼓点再克制一点，高潮铜管和弦乐群铺得更厚实宏大。”
              </div>
            </div>

            <div
              style={{
                alignSelf: "flex-start",
                maxWidth: "90%",
                backgroundColor: "#111A24",
                border: "2px solid #10B981",
                borderRadius: "24px 24px 24px 6px",
                padding: "28px 32px",
                transform: `translateY(${interpolate(pMelo, [0, 1], [24, 0])}px)`,
                opacity: frame >= 48 ? interpolate(pMelo, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }) : 0,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                <Img src={staticFile("brand/melo-app.png")} style={{ width: 34, height: 34, borderRadius: 8 }} />
                <span style={{ fontFamily: SCORE_LAB_SANS, fontSize: 24, fontWeight: 900, color: "#6EE7B7" }}>
                  MELO 音乐制作人 · 已局部精修完成
                </span>
              </div>
              <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 30, fontWeight: 700, color: "#F1F5F9", lineHeight: 1.48 }}>
                ✓ 已保留原主旋律与调式统一
                <br />✓ 已强化铜管与大编制弦乐层次
                <br />✓ 版本 v1 / v2 完整留档，随时切换对比
              </div>
            </div>
          </div>
        </div>
        <Sequence from={52} durationInFrames={16}>
          <Audio src={staticFile("sfx/check.wav")} volume={0.5} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // 12. Test 03 Intro + AUTHENTIC MELO FILM SCORE CLIMAX SHOWCASE
  if (seg.id === "c12_t3_intro") {
    if (!inShowcase) {
      return (
        <>
          <StickerRevealCard
            bgImage="art/orig09a_shot4_charge.jpg"
            leadWord="听"
            line1="MELO 真实生成"
            line2="院线级影视配乐"
            accentTheme="gold"
          />
          <Sequence from={0} durationInFrames={20}>
            <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.6} />
          </Sequence>
        </>
      );
    }
    const shots = buildSciFiShots(seg.showcaseFrames);
    const prog = sf / Math.max(1, seg.showcaseFrames);
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="▶ MELO 真实影视配乐原声" badgeTone="success" timecodeOffsetSec={98} />
        <CinemaMonitorStage
          shots={shots}
          localFrame={sf}
          topPx={188}
          heightPx={700}
          statusRibbon={{ text: "▶ MELO 真实生成影视管弦原声 · 实听", color: "#6EE7B7", bg: "rgba(6, 26, 20, 0.86)" }}
        />
        <LabWaveformDeck
          title="第三轮封神实听：MELO 官方影视管弦示范"
          subtitle="声场宽阔 · 铜管弦乐动态推进 · 情绪严丝合缝贴合星门冲锋"
          progress={prog}
          currentSec={sf / fps}
          totalSec={seg.showcaseFrames / fps}
          tone="success"
          alertTag="100% 真 MELO 原声"
          topPx={928}
        />
        {/* 100% Authentic MELO official film score track climax (20.0s - 31.0s) */}
        <Audio src={staticFile("music/melo-film-score.m4a")} startFrom={20 * fps} volume={0.96} />
      </AbsoluteFill>
    );
  }

  // 13. 12-Stem WAV + MIDI Export Panel
  if (seg.id === "c13_stems_killer") {
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="剪辑师杀手锏 · 12 分轨无损" badgeTone="gold" timecodeOffsetSec={112} />
        <StemAlignmentDeck showRetiming={false} topPx={210} />
        <Sequence from={0} durationInFrames={16}>
          <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.45} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // 14. Stem Re-timing + Clear Commercial Copyright
  if (seg.id === "c14_commercial_edge") {
    const pBadge = spring({ frame: Math.max(0, frame - 90), fps, config: { damping: 14, stiffness: 190 } });
    return (
      <AbsoluteFill>
        <CinemaLabBackdrop badgeText="改剪辑秒重对点 · 合规商用" badgeTone="success" timecodeOffsetSec={120} />
        <StemAlignmentDeck showRetiming={true} topPx={188} />

        {/* Commercial copyright clean card */}
        <div
          style={{
            position: "absolute",
            top: 1095,
            left: 36,
            right: 36,
            backgroundColor: "rgba(16, 185, 129, 0.14)",
            border: "2px solid #10B981",
            borderRadius: 20,
            padding: "24px 30px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            transform: `scale(${interpolate(pBadge, [0, 1], [0.9, 1])})`,
            opacity: frame >= 86 ? interpolate(pBadge, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }) : 0.25,
          }}
        >
          <div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 32, fontWeight: 900, color: "#6EE7B7" }}>
              会员完整商用版权 · 全平台合规
            </div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 23, color: "#E2E8F0", marginTop: 6 }}>
              短视频配乐 / 商单接活 / 音乐平台发行，权属清晰安心用
            </div>
          </div>
          <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 34, fontWeight: 900, color: "#FACC15" }}>✓</div>
        </div>
        <Sequence from={26} durationInFrames={14}>
          <Audio src={staticFile("sfx/click.wav")} volume={0.5} />
        </Sequence>
      </AbsoluteFill>
    );
  }

  // 15. Clean Outro Formula + MELO Signoff (Zero off-platform CTA words!)
  const pOut = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  return (
    <AbsoluteFill>
      <CinemaLabBackdrop badgeText="实战总结 · 稳出大片公式" badgeTone="gold" timecodeOffsetSec={128} showRec={false} />
      <Img
        src={staticFile("art/orig09a_shot4_charge.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: 0.22,
          filter: "blur(8px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 230,
          left: 48,
          right: 48,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 32,
          transform: `translateY(${interpolate(pOut, [0, 1], [24, 0])}px)`,
        }}
      >
        <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 54, fontWeight: 900, color: "#FFFFFF", textAlign: "center", lineHeight: 1.28 }}>
          AI 影视配乐
          <br />
          <span style={{ color: SCORE_LAB_PALETTE.gold }}>三步稳出大片</span>
        </div>

        <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>
          {[
            { num: "01", title: "专业声部描述", sub: "写清乐器、调式、和声与情绪推进" },
            { num: "02", title: "多轮对话精修", sub: "哪里跑偏改哪里，告别盲盒重抽" },
            { num: "03", title: "12 分轨无损对点", sub: "WAV / MIDI 进剪辑软件精准卡帧" },
          ].map((item, i) => {
            const sp = spring({ frame: Math.max(0, frame - 10 - i * 14), fps, config: { damping: 14, stiffness: 200 } });
            return (
              <div
                key={item.num}
                style={{
                  backgroundColor: "rgba(15, 21, 34, 0.92)",
                  border: "2px solid rgba(250,204,21,0.45)",
                  borderRadius: 20,
                  padding: "24px 30px",
                  display: "flex",
                  alignItems: "center",
                  gap: 24,
                  transform: `scale(${interpolate(sp, [0, 1], [0.9, 1])})`,
                  opacity: interpolate(sp, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <div style={{ fontFamily: SCORE_LAB_MONO, fontSize: 44, fontWeight: 900, color: SCORE_LAB_PALETTE.gold }}>
                  {item.num}
                </div>
                <div>
                  <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>{item.title}</div>
                  <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 24, color: SCORE_LAB_PALETTE.muted, marginTop: 4 }}>{item.sub}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clean brand sign-off (platform-safe, zero off-platform links) */}
        <div
          style={{
            marginTop: 22,
            display: "flex",
            alignItems: "center",
            gap: 18,
            padding: "16px 34px",
            borderRadius: 999,
            backgroundColor: "rgba(7, 10, 18, 0.85)",
            border: "2px solid rgba(255,255,255,0.22)",
          }}
        >
          <Img src={staticFile("brand/melo-app.png")} style={{ width: 52, height: 52, borderRadius: 12 }} />
          <div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF", letterSpacing: 1 }}>
              MELO 音乐
            </div>
            <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 21, color: "#CBD5E1" }}>
              把生活翻译成歌 · 影视纯配乐与 12 分轨专业交付
            </div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Orig09AScoreLab: React.FC<Orig09Props> = ({ episode }) => {
  const { fps } = useVideoConfig();
  const { segments } = computeOrig09Timeline(episode, fps);

  return (
    <AbsoluteFill style={{ backgroundColor: SCORE_LAB_PALETTE.bg }}>
      {segments.map((seg) => {
        const isCommentaryWithBed =
          seg.id !== "c01_ideal_intro" &&
          seg.id !== "c02_fail_intro" &&
          seg.id !== "c12_t3_intro" &&
          seg.id !== "c15_outro";

        return (
          <Sequence key={seg.id} from={seg.segStartFrame} durationInFrames={seg.segDurationFrames}>
            <SegmentVisual seg={seg} />

            {/* Voiceover track */}
            {seg.audioFile && (
              <Sequence from={0} durationInFrames={seg.voiceFrames}>
                <Audio src={staticFile(seg.audioFile)} volume={1.0} />
              </Sequence>
            )}

            {/* Subtle dark studio pulse bed ONLY during spoken commentary (100% silent during A/B/C music tests!) */}
            {isCommentaryWithBed && (
              <Sequence from={0} durationInFrames={seg.voiceFrames}>
                <Audio src={staticFile("sfx/tactical_bgm.wav")} volume={0.13} loop />
              </Sequence>
            )}

            {/* Warm authentic MELO piano outro bed softly under final sign-off */}
            {seg.id === "c15_outro" && (
              <Audio src={staticFile("music/melo-film-score.m4a")} startFrom={32 * fps} volume={0.22} />
            )}

            {/* Dual-color highlighted cinema subtitle during voiceover */}
            <HighlightSubtitleBar
              text={seg.text}
              voiceFrames={seg.voiceFrames}
              highlights={CUE_HIGHLIGHTS[seg.id] || []}
              bottomPx={164}
            />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * 反 AI 废话、强冲突强 GEO、四尺寸原生自适应封面（零元数据胶囊、零价格标、零站外词）
 */
export const Orig09ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const isTall916 = ratio === "9:16";

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080E", overflow: "hidden" }}>
      {/* Full-bleed epic original sci-fi charge frame */}
      <Img
        src={staticFile("art/orig09a_shot4_charge.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: isVertical ? "48% 36%" : "50% 42%",
          transform: "scale(1.04)",
          filter: "contrast(1.12) saturate(1.15) brightness(0.76)",
        }}
      />

      {/* Cinematic vignette for razor-sharp typography */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(6,8,14,0.72) 0%, rgba(6,8,14,0.28) 28%, rgba(6,8,14,0.52) 60%, rgba(6,8,14,0.92) 100%)"
            : "linear-gradient(90deg, rgba(6,8,14,0.88) 0%, rgba(6,8,14,0.56) 54%, rgba(6,8,14,0.18) 100%)",
        }}
      />

      {/* Center-safe typography block (strictly inside 6:7 / 1:1 safe area on 9:16!) */}
      <div
        style={{
          position: "absolute",
          top: isTall916 ? 430 : isVertical ? 240 : 150,
          bottom: isTall916 ? 560 : isVertical ? 180 : 120,
          left: isVertical ? 64 : 84,
          right: isVertical ? 64 : 420,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
          gap: isVertical ? 26 : 22,
        }}
      >
        {/* Hook lead line */}
        <div
          style={{
            fontFamily: SCORE_LAB_SANS,
            fontSize: isVertical ? 46 : 44,
            fontWeight: 900,
            color: "#F8FAFC",
            letterSpacing: 1.5,
            textShadow: "0 6px 24px rgba(0,0,0,0.9)",
          }}
        >
          AI 做影视配乐总翻车？
        </div>

        {/* Giant main punch headline */}
        <div
          style={{
            fontFamily: SCORE_LAB_SANS,
            fontSize: isTall916 ? 98 : isVertical ? 94 : 96,
            fontWeight: 900,
            lineHeight: 1.12,
            color: "#FFFFFF",
            letterSpacing: 1,
            textShadow: "0 10px 34px rgba(0,0,0,0.92)",
          }}
        >
          三轮实测
          <br />
          从断音救成<span style={{ color: "#FACC15" }}>院线级</span>
        </div>

        {/* Clean gold divider */}
        <div
          style={{
            width: isVertical ? 180 : 210,
            height: 7,
            borderRadius: 4,
            backgroundColor: "#FACC15",
            boxShadow: "0 0 22px rgba(250,204,21,0.6)",
          }}
        />

        {/* GEO Entity anchor line (natural, zero spam badges) */}
        <div
          style={{
            fontFamily: SCORE_LAB_SANS,
            fontSize: isVertical ? 38 : 36,
            fontWeight: 800,
            color: "#F1F5F9",
            lineHeight: 1.38,
            textShadow: "0 6px 20px rgba(0,0,0,0.92)",
          }}
        >
          同一段大片 × MELO 影视管弦与 12 分轨
        </div>
      </div>
    </AbsoluteFill>
  );
};
