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
import { FilmGrainOverlay } from "../components/EditorialPrimitives";
import {
  BrushTagPill,
  FONT_DISPLAY,
  Floating3DScreen,
  TRAILER_PALETTE,
  TrailerSubtitle,
  UnifiedScreenStage,
} from "../components/TrailerTutorialPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Orig09Cue {
  id: string;
  text: string;
  audioFile: string;
  durationSec: number;
  padSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface Orig09Episode {
  id: string;
  fps?: number;
  cues: Orig09Cue[];
}

export interface Orig09Props {
  episode: Orig09Episode;
}

/** 高潮 100% 真 MELO 原声《街角有灯》副歌实听段配置 */
const LISTEN_SEC = 19.2; // 70.6s -> 89.8s 完整唱完四句高潮副歌
const LISTEN_SOURCE_START_SEC = 70.6;

export function computeOrig09Timeline(episode: Orig09Episode, fps = 24) {
  const listenFrames = Math.round(LISTEN_SEC * fps);
  let cursor = 0;
  const scheduled: Array<Orig09Cue & { seqStart: number; seqDur: number; speakF: number }> = [];
  let listenStartFrame = 0;

  for (const cue of episode.cues) {
    // 在 c09_listen_intro 讲完之后，插入 19.2 秒《街角有灯》真歌实听高潮
    const speakF = cue.speakingFrames ?? Math.round(cue.durationSec * fps);
    const padF = Math.max(3, Math.round((cue.padSec ?? 0.16) * fps));
    const seqDur = speakF + padF;

    scheduled.push({
      ...cue,
      seqStart: cursor,
      seqDur,
      speakF,
    });
    cursor += seqDur;

    if (cue.id === "c09_listen_intro") {
      listenStartFrame = cursor;
      cursor += listenFrames;
    }
  }

  return {
    fps,
    cues: scheduled,
    listenStartFrame,
    listenFrames,
    totalFrames: cursor + 12,
  };
}

/** 镜 01：电影级破光开场大片 */
const Scene01HeroHook: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, durationFrames], [1.02, 1.11], { extrapolateRight: "clamp" });
  const titlePop = spring({ frame: Math.max(0, frame - 6), fps, config: { damping: 14, stiffness: 160 } });
  const titleFade = interpolate(frame, [durationFrames - 28, durationFrames - 8], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const glowDrift = Math.sin(frame * 0.06) * 16;

  return (
    <AbsoluteFill style={{ backgroundColor: TRAILER_PALETTE.obsidian, overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig09_hero_stage.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          transformOrigin: "55% 45%",
        }}
      />
      {/* 电影宽银幕暗角与温暖金光呼吸 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(8,10,16,0.45) 0%, rgba(8,10,16,0.18) 45%, rgba(8,10,16,0.72) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: 120 + glowDrift,
          top: 90,
          width: 640,
          height: 640,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(245,185,66,0.22) 0%, transparent 68%)",
          pointerEvents: "none",
        }}
      />

      {/* 开场立体重字破光弹入 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 90,
          opacity: titlePop * titleFade,
          transform: `scale(${interpolate(titlePop, [0, 1], [1.22, 1])})`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 32,
            fontWeight: 700,
            color: TRAILER_PALETTE.amberGold,
            letterSpacing: "0.26em",
            marginBottom: 14,
            textShadow: "0 4px 20px rgba(0,0,0,0.85)",
          }}
        >
          不用翻墙 · 不用背英文提示词
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 124,
            fontWeight: 900,
            letterSpacing: "0.04em",
            color: "#FFFFFF",
            lineHeight: 1.05,
            textShadow: "0 14px 42px rgba(0,0,0,0.78), 0 0 42px rgba(245,185,66,0.38)",
          }}
        >
          中文一句话写歌
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 镜 02：3D 倾斜浮空真实工作台（复刻原片 00:03 浮空界面灵魂） */
const Scene02FloatingUI: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pills = [
    { t: "全中文界面", delay: 14 },
    { t: "国内稳定直连", delay: 28 },
    { t: "词曲编唱一体", delay: 44 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      {/* 背景柔和虚化呼应开场光影 */}
      <Img
        src={staticFile("art/orig09_hero_stage.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(24px) brightness(0.28)",
          transform: `scale(${interpolate(frame, [0, durationFrames], [1.14, 1.2])})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 86px 76px 86px",
          gap: 54,
        }}
      >
        {/* 左侧精炼卖点列 */}
        <div style={{ display: "flex", flexDirection: "column", gap: 26, width: 450 }}>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 64,
              fontWeight: 900,
              color: TRAILER_PALETTE.warmWhite,
              lineHeight: 1.12,
              textShadow: "0 8px 24px rgba(0,0,0,0.6)",
            }}
          >
            打开 <span style={{ color: TRAILER_PALETTE.amberGold }}>MELO</span>
          </div>
          {pills.map((p, i) => {
            const sp = spring({ frame: Math.max(0, frame - p.delay), fps, config: { damping: 14, stiffness: 180 } });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  padding: "16px 24px",
                  borderRadius: 16,
                  background: "rgba(18, 22, 32, 0.84)",
                  border: "1.5px solid rgba(245, 185, 66, 0.38)",
                  transform: `translateX(${interpolate(sp, [0, 1], [-48, 0])}px)`,
                  opacity: sp,
                }}
              >
                <div
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: "50%",
                    background: TRAILER_PALETTE.amberGold,
                    boxShadow: "0 0 14px #F5B942",
                  }}
                />
                <span
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: 34,
                    fontWeight: 800,
                    color: TRAILER_PALETTE.warmWhite,
                  }}
                >
                  {p.t}
                </span>
              </div>
            );
          })}
        </div>

        {/* 右侧 3D 倾斜真实 h.51melo.com 工作台 */}
        <Floating3DScreen
          src="art/orig09_ui_2_prompt.png"
          enterFrame={4}
          width={1180}
          height={704}
          rotateYBase={-11}
          rotateXBase={4}
        />
      </div>
    </AbsoluteFill>
  );
};

/** 镜 03：中轴高定制作人 + 两侧 6 枚荧光笔刷曲风弹幕（复刻原片 00:05-00:07 灵魂） */
const Scene03GenreBurst: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, durationFrames], [1.0, 1.09], { extrapolateRight: "clamp" });

  const leftTags = [
    { label: "流 行", enter: 10, color: TRAILER_PALETTE.brightYellow, rot: -4 },
    { label: "摇 滚", enter: 24, color: TRAILER_PALETTE.limeBrush, rot: 2.5 },
    { label: "说 唱", enter: 38, color: TRAILER_PALETTE.amberGold, rot: -3 },
  ];
  const rightTags = [
    { label: "国 风", enter: 52, color: TRAILER_PALETTE.brightYellow, rot: 3.5 },
    { label: "电影配乐", enter: 68, color: TRAILER_PALETTE.cyanHalo, rot: -2.5 },
    { label: "方言民谣", enter: 86, color: TRAILER_PALETTE.limeBrush, rot: 3 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#080A0E", overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig09_genre_burst.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${zoom})`,
          transformOrigin: "50% 42%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(8,10,14,0.22) 0%, transparent 50%, rgba(8,10,14,0.72) 100%)",
        }}
      />

      {/* 左侧三枚手绘荧光笔刷曲风弹幕 */}
      <div
        style={{
          position: "absolute",
          left: 88,
          top: 150,
          bottom: 200,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-start",
        }}
      >
        {leftTags.map((t, idx) => (
          <BrushTagPill
            key={idx}
            label={t.label}
            enterFrame={t.enter}
            side="left"
            brushColor={t.color}
            rotate={t.rot}
          />
        ))}
      </div>

      {/* 右侧三枚手绘荧光笔刷曲风弹幕 */}
      <div
        style={{
          position: "absolute",
          right: 88,
          top: 150,
          bottom: 200,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        {rightTags.map((t, idx) => (
          <BrushTagPill
            key={idx}
            label={t.label}
            enterFrame={t.enter}
            side="right"
            brushColor={t.color}
            rotate={t.rot}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 镜 04：专业制作团队 vs 一个人三分钟（复刻原片 00:22-00:25 反差喜剧梗，彻底去廉价小熊） */
const Scene04TeamVsSolo: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const switchFrame = Math.round(durationFrames * 0.52);
  const switched = frame >= switchFrame;

  const teamEnter = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const soloPop = spring({
    frame: Math.max(0, frame - switchFrame),
    fps,
    config: { damping: 13, stiffness: 190 },
  });

  // 切换瞬间相机轻震
  const shakeX =
    frame >= switchFrame && frame < switchFrame + 8
      ? Math.sin((frame - switchFrame) * 2.6) * (8 - (frame - switchFrame)) * 1.4
      : 0;

  const roles = [
    { label: "写歌词", delay: 16 },
    { label: "作 曲", delay: 34 },
    { label: "编 曲", delay: 52 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: TRAILER_PALETTE.paperLight,
        backgroundImage:
          "radial-gradient(rgba(17,19,24,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "28px 28px",
        transform: `translateX(${shakeX}px)`,
        overflow: "hidden",
      }}
    >
      {/* 左侧：专业制作团队抠图 + 手写红字 */}
      <div
        style={{
          position: "absolute",
          left: switched ? 64 : 140,
          bottom: 92,
          width: 820,
          transform: `scale(${interpolate(teamEnter, [0, 1], [0.88, 1]) * (switched ? interpolate(soloPop, [0, 1], [1, 0.8]) : 1)})`,
          filter: switched ? `grayscale(${interpolate(soloPop, [0, 1], [0, 0.92])}) opacity(${interpolate(soloPop, [0, 1], [1, 0.42])})` : "none",
          transformOrigin: "left bottom",
        }}
      >
        <Img
          src={staticFile("art/orig09_band_cutout.png")}
          style={{
            width: "100%",
            height: "auto",
            display: "block",
            filter: "drop-shadow(12px 16px 26px rgba(0,0,0,0.22))",
          }}
        />
        {/* 顶部斜挂红印「专业团队」 */}
        <div
          style={{
            position: "absolute",
            top: -18,
            left: 24,
            background: TRAILER_PALETTE.crimsonAlert,
            color: "#FFFFFF",
            fontFamily: FONT_DISPLAY,
            fontSize: 44,
            fontWeight: 900,
            padding: "8px 28px",
            borderRadius: 10,
            transform: "rotate(-6deg)",
            boxShadow: "6px 8px 0 rgba(17,19,24,0.9)",
          }}
        >
          传统专业团队
        </div>
        {/* 切换后划过红斜叉 */}
        {switched ? (
          <svg
            viewBox="0 0 800 520"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" }}
          >
            <line
              x1="60"
              y1="440"
              x2={interpolate(soloPop, [0, 1], [60, 740])}
              y2={interpolate(soloPop, [0, 1], [440, 80])}
              stroke={TRAILER_PALETTE.crimsonAlert}
              strokeWidth="18"
              strokeLinecap="round"
            />
          </svg>
        ) : null}
      </div>

      {/* 前半段：三支红色箭头指向写歌词/作曲/编曲 */}
      {!switched ? (
        <div
          style={{
            position: "absolute",
            right: 140,
            top: 210,
            display: "flex",
            flexDirection: "column",
            gap: 44,
          }}
        >
          {roles.map((r, i) => {
            const rp = spring({ frame: Math.max(0, frame - r.delay), fps, config: { damping: 14, stiffness: 180 } });
            return (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 26,
                  opacity: rp,
                  transform: `translateX(${interpolate(rp, [0, 1], [-40, 0])}px)`,
                }}
              >
                <svg width="110" height="36" viewBox="0 0 110 36">
                  <path
                    d="M4 18 L94 18 M78 6 L98 18 L78 30"
                    stroke={TRAILER_PALETTE.crimsonAlert}
                    strokeWidth="7"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <div
                  style={{
                    background: TRAILER_PALETTE.brightYellow,
                    color: TRAILER_PALETTE.inkDark,
                    border: "4px solid #111318",
                    boxShadow: "8px 8px 0 #111318",
                    borderRadius: 16,
                    padding: "16px 46px",
                    fontFamily: FONT_DISPLAY,
                    fontSize: 48,
                    fontWeight: 900,
                    minWidth: 280,
                    textAlign: "center",
                  }}
                >
                  {r.label}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* 后半段：反差高光主角卡——一个人 + 一句中文全搞定 */
        <div
          style={{
            position: "absolute",
            right: 96,
            top: 120,
            width: 960,
            background: "#0B0D14",
            border: `4px solid ${TRAILER_PALETTE.amberGold}`,
            borderRadius: 28,
            padding: "42px 48px",
            boxShadow: "16px 20px 0 rgba(17,19,24,0.88)",
            transform: `scale(${interpolate(soloPop, [0, 1], [0.82, 1])}) translateY(${interpolate(soloPop, [0, 1], [40, 0])}px)`,
            opacity: soloPop,
          }}
        >
          <div
            style={{
              display: "inline-block",
              background: TRAILER_PALETTE.brightYellow,
              color: TRAILER_PALETTE.inkDark,
              fontFamily: FONT_DISPLAY,
              fontSize: 28,
              fontWeight: 900,
              padding: "6px 20px",
              borderRadius: 10,
              marginBottom: 20,
            }}
          >
            现在 · 零乐理基础
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: 64,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.15,
              marginBottom: 28,
            }}
          >
            一个人 · <span style={{ color: TRAILER_PALETTE.amberGold }}>3 分钟</span> 独立出歌
          </div>
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              border: "1.5px solid rgba(255,255,255,0.16)",
              height: 360,
            }}
          >
            <Img
              src={staticFile("art/orig09_ui_2_prompt.png")}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 68%" }}
            />
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

/** 镜 05：电影级快节奏 4 步总纲转场卡（彻底告别原片 15 秒死黑屏！） */
const Scene05BridgeCard: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const steps = [
    { num: "01", label: "中文4要素公式" },
    { num: "02", label: "三方案任选" },
    { num: "03", label: "对话精修成曲" },
    { num: "04", label: "12分轨商用导出" },
  ];

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 35%, #1A1E2B 0%, #07090E 74%)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 90,
        overflow: "hidden",
      }}
    >
      {/* 居中微光呼吸横线 */}
      <div
        style={{
          width: interpolate(frame, [0, 30], [0, 1240], { extrapolateRight: "clamp" }),
          height: 2,
          background: "linear-gradient(90deg, transparent, #F5B942, transparent)",
          marginBottom: 42,
        }}
      />
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 30,
          fontWeight: 700,
          color: TRAILER_PALETTE.amberGold,
          letterSpacing: "0.22em",
          marginBottom: 16,
          opacity: enter,
        }}
      >
        MELO 零基础实操指南
      </div>
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 88,
          fontWeight: 900,
          color: "#FFFFFF",
          letterSpacing: "0.04em",
          marginBottom: 56,
          transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
          opacity: enter,
        }}
      >
        4 步写出你的第一首完整单曲
      </div>

      {/* 四步卡片依次弹亮 */}
      <div style={{ display: "flex", gap: 28 }}>
        {steps.map((s, idx) => {
          const sp = spring({
            frame: Math.max(0, frame - (16 + idx * 14)),
            fps,
            config: { damping: 14, stiffness: 180 },
          });
          return (
            <div
              key={idx}
              style={{
                width: 340,
                padding: "28px 26px",
                borderRadius: 18,
                background: "rgba(255,255,255,0.04)",
                border: "1.5px solid rgba(245,185,66,0.34)",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                transform: `translateY(${interpolate(sp, [0, 1], [32, 0])}px)`,
                opacity: sp,
              }}
            >
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 38,
                  fontWeight: 900,
                  color: TRAILER_PALETTE.amberGold,
                }}
              >
                {s.num}
              </span>
              <span
                style={{
                  fontFamily: FONT_DISPLAY,
                  fontSize: 32,
                  fontWeight: 800,
                  color: TRAILER_PALETTE.warmWhite,
                }}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** 镜 06：Step 01 · 万能中文 4 要素公式 + 真实主界面输入 */
const Scene06Step1Formula: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    { k: "① 场景情绪", v: "下班街角便利店 · 舒缓治愈", delay: 20 },
    { k: "② 曲风定位", v: "中文流行 · 原声民谣", delay: 44 },
    { k: "③ 乐器编配", v: "木吉他 + 温暖钢琴", delay: 68 },
    { k: "④ 人声唱法", v: "温柔清甜女声", delay: 92 },
  ];

  const sideCard = (
    <div
      style={{
        position: "absolute",
        right: 44,
        top: 112,
        width: 472,
        padding: "28px 28px",
        borderRadius: 20,
        background: "rgba(11, 14, 22, 0.90)",
        border: "1.5px solid rgba(245, 185, 66, 0.45)",
        backdropFilter: "blur(14px)",
        boxShadow: "0 20px 52px rgba(0,0,0,0.62)",
      }}
    >
      <div
        style={{
          fontFamily: FONT_DISPLAY,
          fontSize: 28,
          fontWeight: 900,
          color: TRAILER_PALETTE.amberGold,
          marginBottom: 18,
          letterSpacing: "0.04em",
        }}
      >
        万能中文 4 要素公式
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {items.map((it, i) => {
          const sp = spring({ frame: Math.max(0, frame - it.delay), fps, config: { damping: 14, stiffness: 180 } });
          return (
            <div
              key={i}
              style={{
                padding: "12px 16px",
                borderRadius: 12,
                background: "rgba(255,255,255,0.05)",
                borderLeft: `4px solid ${TRAILER_PALETTE.brightYellow}`,
                opacity: sp,
                transform: `translateX(${interpolate(sp, [0, 1], [28, 0])}px)`,
              }}
            >
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 800, color: TRAILER_PALETTE.brightYellow }}>
                {it.k}
              </div>
              <div style={{ fontFamily: FONT_DISPLAY, fontSize: 22, fontWeight: 600, color: TRAILER_PALETTE.warmWhite, marginTop: 4 }}>
                {it.v}
              </div>
            </div>
          );
        })}
      </div>
      <div
        style={{
          marginTop: 18,
          paddingTop: 14,
          borderTop: "1px solid rgba(255,255,255,0.12)",
          fontFamily: FONT_DISPLAY,
          fontSize: 20,
          fontWeight: 700,
          color: "#86EFAC",
        }}
      >
        ✓ 全程纯中文直填 · 无需切翻译软件
      </div>
    </div>
  );

  return (
    <UnifiedScreenStage
      src="art/orig09_ui_2_prompt.png"
      stepNum={1}
      totalSteps={4}
      stepTitle="套用中文公式 · 直接输入点开始"
      zoomFrom={1.06}
      zoomTo={1.34}
      panXFrom={-60}
      panXTo={-140}
      panYFrom={-30}
      panYTo={-180}
      durationFrames={durationFrames}
      highlights={[
        {
          leftPct: 33.8,
          topPct: 58.2,
          widthPct: 32.4,
          heightPct: 16.5,
          label: "直接填中文需求",
          enterFrame: 18,
          color: TRAILER_PALETTE.amberGold,
        },
      ]}
      cursor={{
        fromX: 46,
        fromY: 66,
        toX: 61.5,
        toY: 70.6,
        moveStartFrame: Math.round(durationFrames * 0.65),
        clickFrame: Math.round(durationFrames * 0.84),
      }}
      sideCard={sideCard}
    />
  );
};

/** 镜 07：Step 02 · 制作人级三方案任选 */
const Scene07Step2Plan: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: Math.max(0, frame - 14), fps, config: { damping: 16, stiffness: 150 } });

  const sideCard = (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 140,
        width: 400,
        padding: "24px 26px",
        borderRadius: 18,
        background: "rgba(11, 14, 22, 0.88)",
        border: "1.5px solid rgba(56, 189, 248, 0.42)",
        backdropFilter: "blur(12px)",
        opacity: cardIn,
        transform: `translateY(${interpolate(cardIn, [0, 1], [22, 0])}px)`,
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 900, color: TRAILER_PALETTE.cyanHalo, marginBottom: 14 }}>
        像制作人一样先出方案
      </div>
      {["自动规划 3 种编曲方向", "给清 BPM 速度与乐器分工", "预搭副歌记忆点与人声唱法"].map((txt, i) => (
        <div
          key={i}
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 22,
            fontWeight: 600,
            color: TRAILER_PALETTE.warmWhite,
            padding: "9px 0",
            borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
          }}
        >
          • {txt}
        </div>
      ))}
    </div>
  );

  return (
    <UnifiedScreenStage
      src="art/orig09_ui_3_chat_plan.png"
      stepNum={2}
      totalSteps={4}
      stepTitle="三套编曲方向 · 挑中意的一键选定"
      zoomFrom={1.08}
      zoomTo={1.32}
      panXFrom={90}
      panXTo={110}
      panYFrom={40}
      panYTo={-70}
      durationFrames={durationFrames}
      highlights={[
        {
          leftPct: 33.0,
          topPct: 18.8,
          widthPct: 34.0,
          heightPct: 37.8,
          label: "方案构思 · 听感画像 · 结构落点",
          enterFrame: 16,
          color: TRAILER_PALETTE.cyanHalo,
        },
        {
          leftPct: 59.8,
          topPct: 50.8,
          widthPct: 6.4,
          heightPct: 4.4,
          enterFrame: Math.round(durationFrames * 0.56),
          color: TRAILER_PALETTE.brightYellow,
        },
      ]}
      cursor={{
        fromX: 48,
        fromY: 36,
        toX: 63.0,
        toY: 53.0,
        moveStartFrame: Math.round(durationFrames * 0.58),
        clickFrame: Math.round(durationFrames * 0.8),
      }}
      sideCard={sideCard}
    />
  );
};

/** 镜 08：Step 03 · 歌词风格自动补全 + 多轮对话局部精修 */
const Scene08Step3Refine: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: Math.max(0, frame - 16), fps, config: { damping: 16, stiffness: 150 } });

  const sideCard = (
    <div
      style={{
        position: "absolute",
        right: 44,
        top: 140,
        width: 430,
        padding: "24px 26px",
        borderRadius: 18,
        background: "rgba(11, 14, 22, 0.90)",
        border: "1.5px solid rgba(245, 185, 66, 0.42)",
        backdropFilter: "blur(12px)",
        opacity: cardIn,
        transform: `translateY(${interpolate(cardIn, [0, 1], [22, 0])}px)`,
      }}
    >
      <div style={{ fontFamily: FONT_DISPLAY, fontSize: 26, fontWeight: 900, color: TRAILER_PALETTE.amberGold, marginBottom: 14 }}>
        拒绝盲盒 · 对话式精修
      </div>
      {[
        "51 行完整歌词 + 专业风格自动补齐",
        "直接说「气声少一点 / 桥段留白长一点」",
        "局部改到满意再点确认生成",
      ].map((txt, i) => (
        <div
          key={i}
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 22,
            fontWeight: 600,
            color: TRAILER_PALETTE.warmWhite,
            padding: "9px 0",
            borderBottom: i < 2 ? "1px solid rgba(255,255,255,0.08)" : "none",
          }}
        >
          • {txt}
        </div>
      ))}
    </div>
  );

  return (
    <UnifiedScreenStage
      src="art/orig09_ui_4_lyrics_plan.png"
      stepNum={3}
      totalSteps={4}
      stepTitle="自动补齐词曲标签 · 对话局部精修"
      zoomFrom={1.08}
      zoomTo={1.34}
      panXFrom={-70}
      panXTo={-110}
      panYFrom={90}
      panYTo={-105}
      durationFrames={durationFrames}
      highlights={[
        {
          leftPct: 33.4,
          topPct: 19.2,
          widthPct: 33.2,
          heightPct: 13.8,
          label: "专业编曲风格自动补全",
          enterFrame: 12,
          exitFrame: Math.round(durationFrames * 0.38),
          color: TRAILER_PALETTE.cyanHalo,
        },
        {
          leftPct: 33.4,
          topPct: 62.5,
          widthPct: 28.5,
          heightPct: 17.5,
          label: "多轮对话局部修改",
          enterFrame: Math.round(durationFrames * 0.38),
          exitFrame: Math.round(durationFrames * 0.68),
          color: TRAILER_PALETTE.amberGold,
        },
        {
          leftPct: 34.4,
          topPct: 51.6,
          widthPct: 31.2,
          heightPct: 6.4,
          label: "确认并生成歌曲",
          enterFrame: Math.round(durationFrames * 0.68),
          color: TRAILER_PALETTE.brightYellow,
        },
      ]}
      cursor={{
        fromX: 46,
        fromY: 70,
        toX: 50.0,
        toY: 54.8,
        moveStartFrame: Math.round(durationFrames * 0.72),
        clickFrame: Math.round(durationFrames * 0.88),
      }}
      sideCard={sideCard}
    />
  );
};

/** 镜 09：每日免费积分 + 真实双版本《街角有灯》就绪 */
const Scene09ReadyPlayer: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dailyPop = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 160 } });
  const dailyFade = interpolate(frame, [Math.round(durationFrames * 0.54), Math.round(durationFrames * 0.66)], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const sideCard = (
    <div
      style={{
        position: "absolute",
        left: 44,
        top: 130,
        width: 390,
        borderRadius: 20,
        overflow: "hidden",
        border: `2px solid ${TRAILER_PALETTE.amberGold}`,
        boxShadow: "0 20px 50px rgba(0,0,0,0.68)",
        opacity: dailyPop * dailyFade,
        transform: `translateY(${interpolate(dailyPop, [0, 1], [24, 0])}px)`,
        background: "#12131A",
      }}
    >
      <div style={{ height: 290, overflow: "hidden" }}>
        <Img
          src={staticFile("art/orig09_ui_0_daily.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 48%",
            transform: "scale(2.35)",
          }}
        />
      </div>
      <div
        style={{
          padding: "14px 16px",
          fontFamily: FONT_DISPLAY,
          fontSize: 20,
          fontWeight: 800,
          color: TRAILER_PALETTE.brightYellow,
          textAlign: "center",
          background: "#0C0E14",
          whiteSpace: "nowrap",
        }}
      >
        每日重置免费积分 · 零门槛试听
      </div>
    </div>
  );

  return (
    <UnifiedScreenStage
      src="art/orig09_ui_5_player.png"
      stepNum={3}
      totalSteps={4}
      stepTitle="一次直出双版本 · 点击现场试听"
      zoomFrom={1.06}
      zoomTo={1.38}
      panXFrom={60}
      panXTo={0}
      panYFrom={-30}
      panYTo={-45}
      durationFrames={durationFrames}
      highlights={[
        {
          leftPct: 33.2,
          topPct: 42.4,
          widthPct: 33.6,
          heightPct: 14.0,
          label: "刚刚现场生成 · 《街角有灯》4:47",
          enterFrame: 22,
          color: TRAILER_PALETTE.brightYellow,
        },
      ]}
      cursor={{
        fromX: 52,
        fromY: 54,
        toX: 65.1,
        toY: 48.0,
        moveStartFrame: Math.round(durationFrames * 0.62),
        clickFrame: Math.round(durationFrames * 0.85),
      }}
      sideCard={sideCard}
    />
  );
};

/** 镜 10 高潮纯享：100% 真 MELO 原声《街角有灯》副歌实听 + 精确时间轴歌词同步 */
const Scene10RealListenStage: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const rot = sec * 56;
  const bgZoom = interpolate(frame, [0, durationFrames], [1.02, 1.12], { extrapolateRight: "clamp" });

  // 严格对应 street_lantern.lrc 减去 LISTEN_SOURCE_START_SEC (70.6s) 的毫秒级副歌时间轴
  const lyrics = [
    { start: 0.4, end: 5.8, text: "街角有灯 我站在这里" },
    { start: 5.8, end: 9.4, text: "晚风替我把今天 轻轻擦去" },
    { start: 9.4, end: 12.6, text: "不必赶路 也不必说话" },
    { start: 12.6, end: 19.2, text: "就站在光里 站一会儿" },
  ];

  const activeIdx = Math.max(
    0,
    lyrics.findIndex((l) => sec >= l.start && sec < l.end),
  );

  // 28 根细腻实时跳动频谱条
  const bars = Array.from({ length: 28 }, (_, i) => {
    const wave =
      0.28 +
      0.42 * Math.abs(Math.sin(sec * 5.2 + i * 0.55)) +
      0.3 * Math.abs(Math.cos(sec * 3.1 - i * 0.35));
    return Math.round(14 + wave * 48);
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070B", overflow: "hidden" }}>
      {/* 街角暖灯电影画面背景 */}
      <Img
        src={staticFile("art/orig09_street_lantern.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgZoom})`,
          filter: "brightness(0.54) contrast(1.06)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(6,8,14,0.82) 0%, rgba(6,8,14,0.52) 55%, rgba(6,8,14,0.78) 100%)",
        }}
      />

      {/* 右上角克制真实原声角标 */}
      <div
        style={{
          position: "absolute",
          top: 42,
          right: 54,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 22px",
          borderRadius: 999,
          background: "rgba(12, 14, 20, 0.78)",
          border: "1.5px solid rgba(245, 185, 66, 0.55)",
          backdropFilter: "blur(10px)",
          opacity: enter,
        }}
      >
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: TRAILER_PALETTE.amberGold,
            boxShadow: "0 0 12px #F5B942",
          }}
        />
        <span
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 22,
            fontWeight: 700,
            color: TRAILER_PALETTE.warmWhite,
            letterSpacing: "0.08em",
          }}
        >
          MELO 真实生成原声 · 现场实听
        </span>
      </div>

      {/* 主体左右布局：左旋转 33 转黑胶唱片 + 右同步电影歌词 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 110,
          padding: "0 120px",
          opacity: enter,
        }}
      >
        {/* 左侧黑胶唱片 */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 28 }}>
          <div
            style={{
              position: "relative",
              width: 440,
              height: 440,
              borderRadius: "50%",
              background:
                "repeating-radial-gradient(circle at center, #14151B 0px, #14151B 4px, #0A0B0F 5px, #1B1D26 8px)",
              boxShadow: "0 30px 90px rgba(0,0,0,0.8), 0 0 60px rgba(245,185,66,0.22)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${rot}deg)`,
              border: "2px solid rgba(255,255,255,0.12)",
            }}
          >
            {/* 唱片中心封面 */}
            <div
              style={{
                width: 196,
                height: 196,
                borderRadius: "50%",
                overflow: "hidden",
                border: "4px solid #F5B942",
              }}
            >
              <Img
                src={staticFile("art/orig09_street_lantern.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                position: "absolute",
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: "#0B0C10",
                border: "2px solid rgba(255,255,255,0.3)",
              }}
            />
          </div>

          {/* 歌名与编曲标签 */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 44,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "0.08em",
              }}
            >
              《街角有灯》
            </div>
            <div
              style={{
                fontFamily: FONT_DISPLAY,
                fontSize: 22,
                fontWeight: 600,
                color: "rgba(250,246,238,0.7)",
                marginTop: 8,
              }}
            >
              治愈中文流行 · 木吉他 + 温暖钢琴 · 96 BPM
            </div>
          </div>
        </div>

        {/* 右侧同步滚词与声波 */}
        <div style={{ width: 780, display: "flex", flexDirection: "column", gap: 32 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            {lyrics.map((l, idx) => {
              const isActive = idx === activeIdx;
              const isPast = idx < activeIdx;
              return (
                <div
                  key={idx}
                  style={{
                    fontFamily: FONT_DISPLAY,
                    fontSize: isActive ? 54 : 38,
                    fontWeight: isActive ? 900 : 600,
                    color: isActive
                      ? TRAILER_PALETTE.amberGold
                      : isPast
                        ? "rgba(250,246,238,0.44)"
                        : "rgba(250,246,238,0.28)",
                    textShadow: isActive ? "0 6px 28px rgba(245,185,66,0.4)" : "none",
                    transform: `translateX(${isActive ? 12 : 0}px)`,
                    lineHeight: 1.32,
                  }}
                >
                  {l.text}
                </div>
              );
            })}
          </div>

          {/* 细腻琥珀金动态频谱 */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 9, height: 68, marginTop: 18 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 10,
                  height: h,
                  borderRadius: 999,
                  background: "linear-gradient(180deg, #FACC15 0%, rgba(245,185,66,0.32) 100%)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 镜 11：Step 04 · 12 分轨无损导出与完整商用版权 */
const Scene11Step4Export: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const specs = [
    { badge: "专业交付", title: "无损 WAV + 最高 12 分轨 + MIDI", desc: "人声/伴奏/多乐器独立拆轨，直进 DAW 精修", delay: 18 },
    { badge: "清晰版权", title: "开通会员享完整商用版权", desc: "告别免费版不可商用烦恼，创作权益透明", delay: 62 },
    { badge: "多平台发行", title: "视频商用 + 各大音乐平台上架", desc: "支持 QQ音乐 / 网易云 / 汽水音乐及短视频配乐", delay: 112 },
  ];

  const sideCard = (
    <div
      style={{
        position: "absolute",
        right: 44,
        top: 118,
        width: 520,
        display: "flex",
        flexDirection: "column",
        gap: 18,
      }}
    >
      {specs.map((spItem, i) => {
        const sp = spring({ frame: Math.max(0, frame - spItem.delay), fps, config: { damping: 14, stiffness: 170 } });
        return (
          <div
            key={i}
            style={{
              padding: "22px 24px",
              borderRadius: 18,
              background: "rgba(11, 14, 22, 0.92)",
              border: "1.5px solid rgba(245, 185, 66, 0.42)",
              backdropFilter: "blur(14px)",
              boxShadow: "0 18px 44px rgba(0,0,0,0.58)",
              opacity: sp,
              transform: `translateX(${interpolate(sp, [0, 1], [36, 0])}px)`,
            }}
          >
            <div
              style={{
                display: "inline-block",
                padding: "3px 12px",
                borderRadius: 6,
                background: TRAILER_PALETTE.amberGold,
                color: TRAILER_PALETTE.inkDark,
                fontFamily: FONT_DISPLAY,
                fontSize: 18,
                fontWeight: 900,
                marginBottom: 8,
              }}
            >
              {spItem.badge}
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 27, fontWeight: 900, color: "#FFFFFF" }}>
              {spItem.title}
            </div>
            <div style={{ fontFamily: FONT_DISPLAY, fontSize: 20, fontWeight: 500, color: TRAILER_PALETTE.mutedText, marginTop: 6 }}>
              {spItem.desc}
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <UnifiedScreenStage
      src="art/orig09_ui_6_export.png"
      stepNum={4}
      totalSteps={4}
      stepTitle="一键导出 12 分轨无损 WAV · 完整商用版权"
      zoomFrom={1.08}
      zoomTo={1.24}
      panXFrom={-120}
      panXTo={-170}
      panYFrom={60}
      panYTo={-140}
      durationFrames={durationFrames}
      highlights={[
        {
          leftPct: 38.2,
          topPct: 29.8,
          widthPct: 23.8,
          heightPct: 8.4,
          label: "无损 WAV 导出",
          enterFrame: 14,
          exitFrame: 66,
          color: TRAILER_PALETTE.amberGold,
        },
        {
          leftPct: 38.2,
          topPct: 58.0,
          widthPct: 23.8,
          heightPct: 8.6,
          label: "全分轨拆轨",
          enterFrame: 66,
          exitFrame: 122,
          color: TRAILER_PALETTE.brightYellow,
        },
        {
          leftPct: 38.2,
          topPct: 70.0,
          widthPct: 23.8,
          heightPct: 8.4,
          label: "MIDI 工程分轨",
          enterFrame: 122,
          color: TRAILER_PALETTE.cyanHalo,
        },
      ]}
      sideCard={sideCard}
    />
  );
};

/** 镜 12：干净电影级落版收尾（零站外导流词、零扣666、零违禁词） */
const Scene12Outro: React.FC<{ durationFrames: number }> = ({ durationFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });
  const zoom = interpolate(frame, [0, durationFrames], [1.05, 1.12], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig09_street_lantern.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "blur(10px) brightness(0.32)",
          transform: `scale(${zoom})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          paddingBottom: 70,
          opacity: enter,
          transform: `translateY(${interpolate(enter, [0, 1], [20, 0])}px)`,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 78,
            fontWeight: 900,
            color: "#FFFFFF",
            letterSpacing: "0.08em",
            textShadow: "0 12px 36px rgba(0,0,0,0.7)",
          }}
        >
          把你的生活，翻译成音乐
        </div>
        <div
          style={{
            width: 140,
            height: 4,
            borderRadius: 999,
            background: TRAILER_PALETTE.amberGold,
            margin: "34px 0",
          }}
        />
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 44,
            fontWeight: 800,
            color: TRAILER_PALETTE.amberGold,
            letterSpacing: "0.18em",
          }}
        >
          MELO 音乐
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 09 号风格首期 16:9 原创导演总成片 */
export const Orig09ATrailerTutorial: React.FC<Orig09Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeOrig09Timeline(episode, fps);

  const byId = Object.fromEntries(tl.cues.map((c) => [c.id, c]));
  const trailerEndFrame = byId.c05_bridge.seqStart + byId.c05_bridge.seqDur;
  const tutorialEndFrame = tl.listenStartFrame;
  const listenEndFrame = tl.listenStartFrame + tl.listenFrames;

  // 当前处于哪一句口播（用于字幕）
  const activeCue = tl.cues.find((c) => frame >= c.seqStart && frame < c.seqStart + c.seqDur);
  const subtitleMode: "trailer" | "tutorial" = frame < trailerEndFrame ? "trailer" : "tutorial";

  return (
    <AbsoluteFill style={{ backgroundColor: TRAILER_PALETTE.obsidian }}>
      {/* ==================== 第一段：高燃电影大片预告钩子 ==================== */}
      <Sequence from={byId.c01_hook.seqStart} durationInFrames={byId.c01_hook.seqDur}>
        <Scene01HeroHook durationFrames={byId.c01_hook.seqDur} />
      </Sequence>
      <Sequence from={byId.c02_one_line.seqStart} durationInFrames={byId.c02_one_line.seqDur}>
        <Scene02FloatingUI durationFrames={byId.c02_one_line.seqDur} />
      </Sequence>
      <Sequence from={byId.c03_genres.seqStart} durationInFrames={byId.c03_genres.seqDur}>
        <Scene03GenreBurst durationFrames={byId.c03_genres.seqDur} />
      </Sequence>
      <Sequence from={byId.c04_team_vs_solo.seqStart} durationInFrames={byId.c04_team_vs_solo.seqDur}>
        <Scene04TeamVsSolo durationFrames={byId.c04_team_vs_solo.seqDur} />
      </Sequence>
      <Sequence from={byId.c05_bridge.seqStart} durationInFrames={byId.c05_bridge.seqDur}>
        <Scene05BridgeCard durationFrames={byId.c05_bridge.seqDur} />
      </Sequence>

      {/* ==================== 第二段：极简 4 步真实网页实操 ==================== */}
      <Sequence from={byId.c06_step1_formula.seqStart} durationInFrames={byId.c06_step1_formula.seqDur}>
        <Scene06Step1Formula durationFrames={byId.c06_step1_formula.seqDur} />
      </Sequence>
      <Sequence from={byId.c07_step2_plan.seqStart} durationInFrames={byId.c07_step2_plan.seqDur}>
        <Scene07Step2Plan durationFrames={byId.c07_step2_plan.seqDur} />
      </Sequence>
      <Sequence from={byId.c08_step3_refine.seqStart} durationInFrames={byId.c08_step3_refine.seqDur}>
        <Scene08Step3Refine durationFrames={byId.c08_step3_refine.seqDur} />
      </Sequence>
      <Sequence from={byId.c09_listen_intro.seqStart} durationInFrames={byId.c09_listen_intro.seqDur}>
        <Scene09ReadyPlayer durationFrames={byId.c09_listen_intro.seqDur} />
      </Sequence>

      {/* ==================== 第三段：100% 真 MELO 原声高潮实听 ==================== */}
      <Sequence from={tl.listenStartFrame} durationInFrames={tl.listenFrames}>
        <Scene10RealListenStage durationFrames={tl.listenFrames} />
      </Sequence>

      {/* ==================== 第四段：12 分轨商用导出 + 干净收尾 ==================== */}
      <Sequence from={byId.c10_step4_export.seqStart} durationInFrames={byId.c10_step4_export.seqDur}>
        <Scene11Step4Export durationFrames={byId.c10_step4_export.seqDur} />
      </Sequence>
      <Sequence from={byId.c11_outro.seqStart} durationInFrames={tl.totalFrames - byId.c11_outro.seqStart}>
        <Scene12Outro durationFrames={tl.totalFrames - byId.c11_outro.seqStart} />
      </Sequence>

      {/* 全局微弱胶片颗粒提升高级质感 */}
      <FilmGrainOverlay opacity={0.035} />

      {/* 两态底部字幕（实听高潮段自动隐去，把舞台完全交给同步滚动歌词） */}
      {activeCue ? (
        <TrailerSubtitle
          text={activeCue.text}
          cueFrame={frame - activeCue.seqStart}
          cueSpeakingFrames={activeCue.speakF}
          mode={subtitleMode}
          bottomOffset={44}
        />
      ) : null}

      {/* ==================== 音轨 1：11 句 Seed-TTS 3.0 干声配音 ==================== */}
      {tl.cues.map((c) => (
        <Sequence key={c.id} from={c.seqStart} durationInFrames={c.seqDur}>
          <Audio src={staticFile(c.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      {/* ==================== 音轨 2：三情绪无缝氛围纯器乐铺底（非真歌段） ==================== */}
      {/* 2A. 前段高燃预告：MELO 官方影视管弦纯器乐 */}
      <Sequence from={0} durationInFrames={trailerEndFrame}>
        <Audio
          src={staticFile("music/melo-film-score.m4a")}
          loop
          volume={(f) => {
            const fadeOut = interpolate(f, [trailerEndFrame - 18, trailerEndFrame], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.22 * fadeOut;
          }}
        />
      </Sequence>

      {/* 2B. 中段实操教学：轻快现代编辑部纯器乐铺底 */}
      <Sequence from={trailerEndFrame} durationInFrames={tutorialEndFrame - trailerEndFrame}>
        <Audio
          src={staticFile("sfx/pop_editorial_bgm.wav")}
          loop
          volume={(f) => {
            const dur = tutorialEndFrame - trailerEndFrame;
            const fadeIn = interpolate(f, [0, 14], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [dur - 16, dur], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.14 * fadeIn * fadeOut;
          }}
        />
      </Sequence>

      {/* 2C. 高潮实听段：100% 真 MELO 现场生成原声《街角有灯》副歌 */}
      <Sequence from={tl.listenStartFrame} durationInFrames={tl.listenFrames}>
        <Audio
          src={staticFile("music/melo-custom/street_lantern.m4a")}
          startFrom={Math.round(LISTEN_SOURCE_START_SEC * fps)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 12], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [tl.listenFrames - 22, tl.listenFrames], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.94 * fadeIn * fadeOut;
          }}
        />
      </Sequence>

      {/* 2D. 导出与尾声：温暖现代钢琴纯器乐收束 */}
      <Sequence from={listenEndFrame} durationInFrames={tl.totalFrames - listenEndFrame}>
        <Audio
          src={staticFile("sfx/authority_piano_bgm.wav")}
          loop
          volume={(f) => {
            const dur = tl.totalFrames - listenEndFrame;
            const fadeIn = interpolate(f, [0, 18], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [dur - 32, dur], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.18 * fadeIn * fadeOut;
          }}
        />
      </Sequence>

      {/* ==================== 音轨 3：精准卡点微拟音 ==================== */}
      <Sequence from={0} durationInFrames={36}>
        <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={byId.c02_one_line.seqStart} durationInFrames={24}>
        <Audio src={staticFile("sfx/pan.wav")} volume={0.34} />
      </Sequence>
      {[10, 24, 38, 52, 68, 86].map((offset, idx) => (
        <Sequence key={idx} from={byId.c03_genres.seqStart + offset} durationInFrames={16}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.28} />
        </Sequence>
      ))}
      <Sequence
        from={byId.c04_team_vs_solo.seqStart + Math.round(byId.c04_team_vs_solo.seqDur * 0.52)}
        durationInFrames={24}
      >
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.46} />
      </Sequence>
      <Sequence from={byId.c05_bridge.seqStart} durationInFrames={30}>
        <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.38} />
      </Sequence>
      <Sequence
        from={byId.c06_step1_formula.seqStart + Math.round(byId.c06_step1_formula.seqDur * 0.84)}
        durationInFrames={16}
      >
        <Audio src={staticFile("sfx/click.wav")} volume={0.45} />
      </Sequence>
      <Sequence
        from={byId.c07_step2_plan.seqStart + Math.round(byId.c07_step2_plan.seqDur * 0.8)}
        durationInFrames={16}
      >
        <Audio src={staticFile("sfx/click.wav")} volume={0.45} />
      </Sequence>
      <Sequence
        from={byId.c08_step3_refine.seqStart + Math.round(byId.c08_step3_refine.seqDur * 0.88)}
        durationInFrames={16}
      >
        <Audio src={staticFile("sfx/click.wav")} volume={0.45} />
      </Sequence>
      <Sequence
        from={byId.c09_listen_intro.seqStart + Math.round(byId.c09_listen_intro.seqDur * 0.85)}
        durationInFrames={24}
      >
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.42} />
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * 09 号风格配套 4 尺寸封面（严守封面反 AI 废话 4 条红线）：
 * - 零元数据泄漏（不写「白板」「实测」「深度拆解」「教程形态」「年月印章」）
 * - 零多余胶囊/边框/价格促销/站外导流词
 * - 一张电影大片画面 + 一句强网感强 GEO 活人标题
 */
export const Orig09ACover: React.FC<{ episode?: Orig09Episode; ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const isTall = ratio === "9:16";

  if (isVertical) {
    return (
      <AbsoluteFill style={{ backgroundColor: "#080A0F", overflow: "hidden" }}>
        <Img
          src={staticFile("art/orig09_genre_burst.jpg")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "50% 24%",
          }}
        />
        {/* 自然平滑渐变，保证中央 6:7 / 1:1 安全区主标题超高可读性 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(8,10,15,0.18) 0%, rgba(8,10,15,0.08) 38%, rgba(8,10,15,0.82) 72%, rgba(8,10,15,0.95) 100%)",
          }}
        />

        {/* 中央偏下安全区：干脆利落两行大字（严控在 9:16 中央 6:7 与 1:1 网格安全区内） */}
        <div
          style={{
            position: "absolute",
            left: 72,
            right: 72,
            bottom: isTall ? 430 : 120,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: isTall ? 88 : 82,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.12,
              letterSpacing: "0.02em",
              textShadow: "0 10px 30px rgba(0,0,0,0.85)",
            }}
          >
            AI写歌还在切翻译？
          </div>
          <div
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: isTall ? 94 : 88,
              fontWeight: 900,
              color: TRAILER_PALETTE.brightYellow,
              lineHeight: 1.12,
              letterSpacing: "0.02em",
              textShadow: "0 12px 34px rgba(0,0,0,0.92)",
            }}
          >
            4步中文直出完整歌
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_DISPLAY,
              fontSize: isTall ? 38 : 34,
              fontWeight: 700,
              color: "rgba(250,246,238,0.88)",
              letterSpacing: "0.08em",
              textShadow: "0 4px 18px rgba(0,0,0,0.9)",
            }}
          >
            MELO 音乐 · 12分轨可商用
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // 横版 16:9 / 4:3：金色音乐厅电影构图 + 右侧强视觉层次标题
  const is4x3 = ratio === "4:3";
  return (
    <AbsoluteFill style={{ backgroundColor: "#080A0F", overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig09_hero_stage.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "28% 50%",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(90deg, rgba(8,10,16,0.06) 0%, rgba(8,10,16,0.46) 44%, rgba(8,10,16,0.92) 76%, rgba(8,10,16,0.97) 100%)",
        }}
      />

      {/* 右侧大字标题区：干净无冗余胶囊 */}
      <div
        style={{
          position: "absolute",
          right: is4x3 ? 56 : 96,
          top: 0,
          bottom: 0,
          width: is4x3 ? 840 : 960,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "flex-end",
          textAlign: "right",
          gap: 24,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: is4x3 ? 74 : 96,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.12,
            whiteSpace: "nowrap",
            textShadow: "0 12px 32px rgba(0,0,0,0.78)",
          }}
        >
          AI写歌还在切翻译？
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: is4x3 ? 78 : 104,
            fontWeight: 900,
            color: TRAILER_PALETTE.brightYellow,
            lineHeight: 1.12,
            whiteSpace: "nowrap",
            textShadow: "0 14px 36px rgba(0,0,0,0.88)",
          }}
        >
          4步中文直出完整歌
        </div>
        <div
          style={{
            marginTop: 14,
            display: "flex",
            alignItems: "center",
            gap: 20,
          }}
        >
          <div
            style={{
              width: 68,
              height: 4,
              borderRadius: 999,
              background: TRAILER_PALETTE.amberGold,
            }}
          />
          <span
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: is4x3 ? 34 : 40,
              fontWeight: 800,
              color: TRAILER_PALETTE.warmWhite,
              letterSpacing: "0.08em",
            }}
          >
            MELO 音乐 · 12分轨无损可商用
          </span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
