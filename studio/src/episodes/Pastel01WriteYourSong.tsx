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
import type { CoverRatio } from "../scenes/CoverCard";

export interface PastelScene {
  id: string;
  title: string;
  spokenText: string;
  subtitleClauses: string[];
  imageRel?: string;
  voiceRel?: string;
  voiceDurationSec?: number;
  padAfterSec?: number;
}

export interface PastelEpisode {
  id: string;
  fps: number;
  width: number;
  height: number;
  bgmRel: string;
  realUiHomeRel: string;
  realUiPlansRel: string;
  realUiDoneRel: string;
  chorusAudioRel: string;
  chorusDurationSec: number;
  chorusEnvelope: number[];
  scenes: PastelScene[];
}

export interface PastelProps {
  episode: PastelEpisode;
}

const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", -apple-system, sans-serif';
const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

const PALETTE = {
  bg: "#FAF8F4",
  ink: "#232530",
  subInk: "#5A5F72",
  peach: "#FFD8BE",
  mint: "#CFE8E0",
  lavender: "#E5DDF7",
  butter: "#FFEAA8",
  coral: "#E56B4B",
  teal: "#2D8A7B",
};

export interface PastelTimelineSegment {
  id: string;
  from: number;
  duration: number;
  voiceFrames: number;
  scene?: PastelScene;
}

export function computePastelTimeline(ep: PastelEpisode) {
  const fps = ep.fps || 30;
  const segments: PastelTimelineSegment[] = [];
  let cursor = 0;
  for (const sc of ep.scenes) {
    const vFrames = Math.round((sc.voiceDurationSec || 5.0) * fps);
    const padF = Math.round((sc.padAfterSec ?? 0.45) * fps);
    const dur = Math.max(30, vFrames + padF);
    segments.push({ id: sc.id, from: cursor, duration: dur, voiceFrames: vFrames, scene: sc });
    cursor += dur;
    if (sc.id === "s6_listen_intro") {
      const chorusF = Math.round((ep.chorusDurationSec || 14.5) * fps);
      segments.push({ id: "s6_chorus_pure", from: cursor, duration: chorusF, voiceFrames: 0 });
      cursor += chorusF;
    }
  }
  return { segments, totalFrames: cursor };
}

function getTimedClause(clauses: string[], frame: number, voiceFrames: number): string {
  if (!clauses || clauses.length === 0) return "";
  if (clauses.length === 1) return clauses[0];
  const weights = clauses.map((c) => Math.max(4, c.replace(/[，。！？、\s]/g, "").length));
  const total = weights.reduce((a, b) => a + b, 0);
  const ratio = Math.min(0.999, Math.max(0, frame / Math.max(1, voiceFrames)));
  let acc = 0;
  for (let i = 0; i < clauses.length; i++) {
    acc += weights[i] / total;
    if (ratio <= acc) return clauses[i];
  }
  return clauses[clauses.length - 1];
}

const CleanSubtitle: React.FC<{ text: string; dark?: boolean }> = ({ text, dark = false }) => {
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        bottom: 44,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      <div
        style={{
          padding: "14px 36px",
          borderRadius: 999,
          backgroundColor: dark ? "rgba(24, 24, 32, 0.72)" : "rgba(35, 37, 48, 0.86)",
          color: "#FFFDF9",
          fontFamily: FONT_SANS,
          fontSize: 34,
          fontWeight: 600,
          letterSpacing: "0.03em",
          boxShadow: "0 10px 30px rgba(0,0,0,0.14)",
          backdropFilter: "blur(8px)",
        }}
      >
        {text}
      </div>
    </div>
  );
};

const SceneWrap: React.FC<{ duration: number; children: React.ReactNode }> = ({ duration, children }) => {
  const frame = useCurrentFrame();
  const fadeIn = interpolate(frame, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [duration - 10, duration], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bg, opacity: Math.min(fadeIn, fadeOut) }}>
      {children}
    </AbsoluteFill>
  );
};

const S1Hook: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, duration], [1.0, 1.055], { extrapolateRight: "clamp" });
  const pop = spring({ frame: frame - 8, fps, config: { damping: 18, stiffness: 120 } });
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);

  return (
    <SceneWrap duration={duration}>
      {scene.imageRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(scene.imageRel)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          right: 88,
          top: 230,
          width: 610,
          padding: "46px 52px",
          borderRadius: 34,
          backgroundColor: "rgba(250, 248, 244, 0.88)",
          border: "2px solid rgba(35, 37, 48, 0.08)",
          boxShadow: "0 20px 60px rgba(45, 38, 28, 0.10)",
          transform: `translateY(${interpolate(pop, [0, 1], [28, 0])}px)`,
          opacity: pop,
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PALETTE.coral, letterSpacing: "0.14em" }}>
          2026 · 给普通人的音乐创作指南
        </div>
        <div style={{ marginTop: 20, fontFamily: FONT_SANS, fontSize: 56, fontWeight: 900, color: PALETTE.ink, lineHeight: 1.28 }}>
          不懂乐理，
          <br />
          还能写自己的歌吗？
        </div>
        <div style={{ marginTop: 24, width: 88, height: 6, borderRadius: 99, backgroundColor: PALETTE.coral }} />
      </div>
      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const S2Break: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, duration], [1.0, 1.045], { extrapolateRight: "clamp" });
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const pills = [
    { icon: "✕", label: "不用买昂贵乐器", bg: PALETTE.peach, delay: 18 },
    { icon: "✕", label: "不用啃枯燥乐理书", bg: PALETTE.lavender, delay: 48 },
    { icon: "✓", label: "会说中文大白话就能写歌", bg: PALETTE.mint, delay: 82 },
  ];

  return (
    <SceneWrap duration={duration}>
      {scene.imageRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(scene.imageRel)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
        </div>
      )}
      <div
        style={{
          position: "absolute",
          right: 92,
          top: 210,
          width: 650,
          display: "flex",
          flexDirection: "column",
          gap: 28,
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 52, fontWeight: 900, color: PALETTE.ink, marginBottom: 6 }}>
          写歌门槛，彻底变了
        </div>
        {pills.map((p, i) => {
          const sp = spring({ frame: Math.max(0, frame - p.delay), fps, config: { damping: 16, stiffness: 140 } });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 22,
                padding: "26px 34px",
                borderRadius: 28,
                backgroundColor: p.bg,
                border: "2px solid rgba(35, 37, 48, 0.08)",
                boxShadow: "0 12px 32px rgba(35,37,48,0.08)",
                transform: `translateX(${interpolate(sp, [0, 1], [48, 0])}px) scale(${interpolate(sp, [0, 1], [0.94, 1])})`,
                opacity: sp,
              }}
            >
              <div
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 999,
                  backgroundColor: i === 2 ? PALETTE.teal : "#FFFFFF",
                  color: i === 2 ? "#FFFFFF" : PALETTE.coral,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 28,
                  fontWeight: 900,
                }}
              >
                {p.icon}
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 38, fontWeight: 800, color: PALETTE.ink }}>
                {p.label}
              </div>
            </div>
          );
        })}
      </div>
      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const S3Inputs: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const zoom = interpolate(frame, [0, duration], [1.0, 1.045], { extrapolateRight: "clamp" });
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const cards = [
    { num: "01", name: "写一句心情", desc: "大白话描述故事和曲风", bg: PALETTE.peach, delay: 22 },
    { num: "02", name: "贴一段歌词", desc: "直接谱曲匹配人声唱腔", bg: PALETTE.butter, delay: 56 },
    { num: "03", name: "传一张照片", desc: "看图自动读懂氛围写歌", bg: PALETTE.mint, delay: 90 },
    { num: "04", name: "随口哼两句", desc: "清唱旋律自动完善编曲", bg: PALETTE.lavender, delay: 124 },
  ];

  return (
    <SceneWrap duration={duration}>
      {scene.imageRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(scene.imageRel)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
        </div>
      )}
      <div style={{ position: "absolute", right: 76, top: 150, width: 760 }}>
        <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PALETTE.teal, letterSpacing: "0.1em" }}>
          MELO音乐 · 4 种零门槛入口
        </div>
        <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 50, fontWeight: 900, color: PALETTE.ink }}>
          手边有什么，就用什么开写
        </div>
        <div
          style={{
            marginTop: 34,
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 24,
          }}
        >
          {cards.map((c, idx) => {
            const sp = spring({ frame: Math.max(0, frame - c.delay), fps, config: { damping: 16, stiffness: 140 } });
            return (
              <div
                key={idx}
                style={{
                  padding: "30px 30px",
                  borderRadius: 28,
                  backgroundColor: c.bg,
                  border: "2px solid rgba(35,37,48,0.08)",
                  boxShadow: "0 14px 36px rgba(35,37,48,0.08)",
                  transform: `translateY(${interpolate(sp, [0, 1], [26, 0])}px)`,
                  opacity: sp,
                }}
              >
                <div style={{ fontFamily: FONT_SERIF, fontSize: 28, fontWeight: 700, color: PALETTE.coral }}>{c.num}</div>
                <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 36, fontWeight: 900, color: PALETTE.ink }}>{c.name}</div>
                <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 24, color: PALETTE.subInk, lineHeight: 1.4 }}>{c.desc}</div>
              </div>
            );
          })}
        </div>
      </div>
      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const S4RealUi: React.FC<{
  ep: PastelEpisode;
  scene: PastelScene;
  duration: number;
  voiceFrames: number;
}> = ({ ep, scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const phase = frame < duration * 0.36 ? 0 : frame < duration * 0.68 ? 1 : 2;
  const uiFiles = [ep.realUiHomeRel, ep.realUiPlansRel, ep.realUiDoneRel];
  const steps = [
    { n: "STEP 1", t: "输入中文大白话", d: "说出情绪、场景与曲风，无需英文提示词", bg: PALETTE.peach },
    { n: "STEP 2", t: "AI 制作人搭方案", d: "自动梳理乐器配器、人声与段落结构", bg: PALETTE.butter },
    { n: "STEP 3", t: "一两分钟直出两版", d: "同步试听挑最顺耳的一版继续微调", bg: PALETTE.mint },
  ];
  const subtleScale = interpolate(frame, [0, duration], [1.0, 1.035], { extrapolateRight: "clamp" });

  return (
    <SceneWrap duration={duration}>
      <div style={{ position: "absolute", top: 62, left: 86, right: 86, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <div style={{ fontFamily: FONT_SANS, fontSize: 44, fontWeight: 900, color: PALETTE.ink }}>
          打开 <span style={{ color: PALETTE.coral }}>MELO音乐</span> 网页，三步就能听见成品
        </div>
        <div style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 600, color: PALETTE.subInk }}>
          h.51melo.com 真实界面实录
        </div>
      </div>

      {/* Left: Clean browser window with authentic MELO UI */}
      <div
        style={{
          position: "absolute",
          top: 155,
          left: 86,
          width: 1120,
          height: 730,
          borderRadius: 26,
          overflow: "hidden",
          backgroundColor: "#14161D",
          border: "3px solid rgba(35,37,48,0.12)",
          boxShadow: "0 26px 70px rgba(35,37,48,0.18)",
        }}
      >
        <div style={{ height: 42, backgroundColor: "#1F222C", display: "flex", alignItems: "center", padding: "0 20px", gap: 10 }}>
          <div style={{ width: 13, height: 13, borderRadius: 99, backgroundColor: "#FF5F56" }} />
          <div style={{ width: 13, height: 13, borderRadius: 99, backgroundColor: "#FFBD2E" }} />
          <div style={{ width: 13, height: 13, borderRadius: 99, backgroundColor: "#27C93F" }} />
          <div style={{ marginLeft: 18, fontFamily: FONT_SANS, fontSize: 18, color: "rgba(255,255,255,0.65)" }}>
            h.51melo.com
          </div>
        </div>
        <div style={{ position: "relative", width: "100%", height: 688, overflow: "hidden" }}>
          <Img
            src={staticFile(uiFiles[phase])}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${subtleScale})` }}
          />
        </div>
      </div>

      {/* Right: 3 soft pastel progress cards */}
      <div style={{ position: "absolute", top: 175, right: 86, width: 570, display: "flex", flexDirection: "column", gap: 28 }}>
        {steps.map((st, idx) => {
          const active = idx === phase;
          const passed = idx < phase;
          return (
            <div
              key={idx}
              style={{
                padding: "30px 32px",
                borderRadius: 28,
                backgroundColor: active ? st.bg : "#FFFFFF",
                border: active ? `3px solid ${PALETTE.ink}` : "2px solid rgba(35,37,48,0.1)",
                boxShadow: active ? "0 18px 42px rgba(35,37,48,0.12)" : "0 6px 18px rgba(35,37,48,0.04)",
                transform: active ? "scale(1.03)" : "scale(0.98)",
                opacity: active || passed ? 1 : 0.62,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: FONT_SANS, fontSize: 20, fontWeight: 800, color: PALETTE.coral, letterSpacing: "0.1em" }}>
                  {st.n}
                </span>
                {passed && <span style={{ fontSize: 24, fontWeight: 900, color: PALETTE.teal }}>✓</span>}
              </div>
              <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 34, fontWeight: 900, color: PALETTE.ink }}>{st.t}</div>
              <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 23, color: PALETTE.subInk, lineHeight: 1.45 }}>{st.d}</div>
            </div>
          );
        })}
      </div>

      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const S5Structure: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const blocks = [
    { name: "01 · 前奏", sub: "氛围铺垫引入", w: 300, bg: PALETTE.butter, delay: 28 },
    { name: "02 · 主歌", sub: "温柔人声叙事", w: 420, bg: PALETTE.mint, delay: 62 },
    { name: "03 · 副歌", sub: "旋律爆发记忆点", w: 520, bg: PALETTE.peach, delay: 96 },
    { name: "04 · 尾奏", sub: "自然余韵收束", w: 320, bg: PALETTE.lavender, delay: 132 },
  ];

  return (
    <SceneWrap duration={duration}>
      {scene.imageRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(scene.imageRel)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [0, duration], [1.0, 1.04], { extrapolateRight: "clamp" })})`,
            }}
          />
        </div>
      )}

      {/* Bottom clean song architecture blocks */}
      <div
        style={{
          position: "absolute",
          left: 96,
          right: 96,
          bottom: 145,
          padding: "34px 40px",
          borderRadius: 32,
          backgroundColor: "rgba(250, 248, 244, 0.92)",
          border: "2px solid rgba(35,37,48,0.08)",
          boxShadow: "0 20px 54px rgba(35,37,48,0.10)",
        }}
      >
        <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 800, color: PALETTE.ink, marginBottom: 22 }}>
          完整歌曲结构，而不是零碎循环片段
        </div>
        <div style={{ display: "flex", alignItems: "stretch", gap: 18 }}>
          {blocks.map((b, i) => {
            const sp = spring({ frame: Math.max(0, frame - b.delay), fps, config: { damping: 16, stiffness: 130 } });
            return (
              <div
                key={i}
                style={{
                  flex: b.w,
                  padding: "24px 26px",
                  borderRadius: 22,
                  backgroundColor: b.bg,
                  border: "2px solid rgba(35,37,48,0.08)",
                  transform: `scaleY(${interpolate(sp, [0, 1], [0.75, 1])}) translateY(${interpolate(sp, [0, 1], [20, 0])}px)`,
                  opacity: sp,
                }}
              >
                <div style={{ fontFamily: FONT_SANS, fontSize: 30, fontWeight: 900, color: PALETTE.ink }}>{b.name}</div>
                <div style={{ marginTop: 8, fontFamily: FONT_SANS, fontSize: 22, color: PALETTE.subInk }}>{b.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const CHORUS_LYRICS = [
  { startSec: 0.0, endSec: 5.4, text: "街角有灯，我站在这里" },
  { startSec: 5.4, endSec: 9.6, text: "晚风替我把今天轻轻擦去" },
  { startSec: 9.6, endSec: 13.6, text: "不必赶路，也不必说话" },
  { startSec: 13.6, endSec: 18.0, text: "就站在光里站一会儿" },
];

const S6ChorusPure: React.FC<{ ep: PastelEpisode; duration: number }> = ({ ep, duration }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sec = frame / fps;
  const imgRel = ep.scenes.find((s) => s.id === "s6_listen_intro")?.imageRel;
  const zoom = interpolate(frame, [0, duration], [1.36, 1.45], { extrapolateRight: "clamp" });
  const spinDeg = (frame / fps) * 45;
  const env = ep.chorusEnvelope || [];
  const energy = env.length > 0 ? env[Math.min(env.length - 1, Math.max(0, frame))] : 0.6;
  const curLyric = CHORUS_LYRICS.find((l) => sec >= l.startSec && sec < l.endSec) || CHORUS_LYRICS[CHORUS_LYRICS.length - 1];

  return (
    <SceneWrap duration={duration}>
      {imgRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(imgRel)}
            style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "linear-gradient(180deg, rgba(22,22,34,0.34) 0%, rgba(22,22,34,0.52) 100%)",
            }}
          />
        </div>
      )}

      {/* Centered frosted glass vinyl + live synced lyrics */}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div
          style={{
            width: 1280,
            padding: "56px 72px",
            borderRadius: 40,
            backgroundColor: "rgba(250, 248, 244, 0.88)",
            border: "2px solid rgba(255,255,255,0.65)",
            boxShadow: "0 30px 90px rgba(15, 16, 26, 0.35)",
            backdropFilter: "blur(16px)",
            display: "flex",
            alignItems: "center",
            gap: 64,
          }}
        >
          {/* Rotating minimalist vinyl */}
          <div
            style={{
              width: 280,
              height: 280,
              flexShrink: 0,
              borderRadius: 999,
              background: "radial-gradient(circle at center, #FFD8BE 0%, #E56B4B 24%, #232530 26%, #181A22 72%, #2B2E3B 100%)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${spinDeg}deg)`,
              boxShadow: "0 18px 46px rgba(35,37,48,0.28)",
            }}
          >
            <div style={{ width: 26, height: 26, borderRadius: 99, backgroundColor: "#FAF8F4" }} />
          </div>

          {/* Right: Track info, synced lyrics, 24-bar physical waveform */}
          <div style={{ flex: 1 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <span
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  backgroundColor: PALETTE.coral,
                  color: "#FFFFFF",
                  fontFamily: FONT_SANS,
                  fontSize: 20,
                  fontWeight: 800,
                  letterSpacing: "0.06em",
                }}
              >
                MELO 现场生成真实原声
              </span>
              <span style={{ fontFamily: FONT_SANS, fontSize: 24, fontWeight: 700, color: PALETTE.subInk }}>
                《街角有灯》· 中文治愈民谣
              </span>
            </div>

            <div
              style={{
                marginTop: 32,
                minHeight: 86,
                fontFamily: FONT_SERIF,
                fontSize: 54,
                fontWeight: 700,
                color: PALETTE.ink,
                lineHeight: 1.35,
                letterSpacing: "0.04em",
              }}
            >
              “{curLyric.text}”
            </div>

            {/* 24-bar real physical audio spectrum */}
            <div style={{ marginTop: 34, display: "flex", alignItems: "flex-end", gap: 10, height: 64 }}>
              {Array.from({ length: 24 }).map((_, i) => {
                const wave = Math.sin(frame * 0.28 + i * 0.55) * 0.5 + 0.5;
                const bell = 1 - Math.abs(i - 11.5) / 14;
                const h = Math.max(10, Math.min(62, 10 + (0.2 + energy * 0.8) * (0.4 + wave * 0.6) * 56 * bell));
                return (
                  <div
                    key={i}
                    style={{
                      width: 14,
                      height: h,
                      borderRadius: 8,
                      backgroundColor: i % 4 === 0 ? PALETTE.coral : PALETTE.teal,
                      opacity: 0.88,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>
      <Audio src={staticFile(ep.chorusAudioRel)} volume={0.96} />
    </SceneWrap>
  );
};

const S7Scenarios: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const items = [
    { t: "短视频原创 BGM", d: "告别千篇一律素材库", bg: PALETTE.peach, delay: 14 },
    { t: "纪念日专属礼物", d: "把共同回忆写成一首歌", bg: PALETTE.butter, delay: 46 },
    { t: "无损 12 分轨导出", d: "WAV / MIDI 二次精修", bg: PALETTE.mint, delay: 82 },
    { t: "商用版权清晰", d: "安心上架发行与接商单", bg: PALETTE.lavender, delay: 112 },
  ];

  return (
    <SceneWrap duration={duration}>
      {scene.imageRel && (
        <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
          <Img
            src={staticFile(scene.imageRel)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [0, duration], [1.0, 1.04], { extrapolateRight: "clamp" })})`,
            }}
          />
        </div>
      )}

      <div
        style={{
          position: "absolute",
          left: 88,
          right: 88,
          bottom: 140,
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 24,
        }}
      >
        {items.map((it, idx) => {
          const sp = spring({ frame: Math.max(0, frame - it.delay), fps, config: { damping: 16, stiffness: 140 } });
          return (
            <div
              key={idx}
              style={{
                padding: "30px 28px",
                borderRadius: 28,
                backgroundColor: it.bg,
                border: "2px solid rgba(35,37,48,0.08)",
                boxShadow: "0 16px 40px rgba(35,37,48,0.10)",
                transform: `translateY(${interpolate(sp, [0, 1], [30, 0])}px)`,
                opacity: sp,
              }}
            >
              <div style={{ fontFamily: FONT_SANS, fontSize: 32, fontWeight: 900, color: PALETTE.ink }}>{it.t}</div>
              <div style={{ marginTop: 10, fontFamily: FONT_SANS, fontSize: 23, color: PALETTE.subInk, lineHeight: 1.4 }}>{it.d}</div>
            </div>
          );
        })}
      </div>

      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

const S8Outro: React.FC<{ scene: PastelScene; duration: number; voiceFrames: number }> = ({ scene, duration, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const clause = getTimedClause(scene.subtitleClauses, frame, voiceFrames);
  const sp = spring({ frame, fps, config: { damping: 18, stiffness: 120 } });
  const lineW = interpolate(frame, [10, 36], [0, 220], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <SceneWrap duration={duration}>
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", paddingBottom: 70 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            transform: `translateY(${interpolate(sp, [0, 1], [24, 0])}px)`,
            opacity: sp,
          }}
        >
          <div
            style={{
              padding: "10px 26px",
              borderRadius: 999,
              backgroundColor: PALETTE.peach,
              fontFamily: FONT_SANS,
              fontSize: 24,
              fontWeight: 800,
              color: PALETTE.ink,
              letterSpacing: "0.08em",
            }}
          >
            不会乐理，也能写出你的第一首歌
          </div>
          <div
            style={{
              marginTop: 32,
              fontFamily: FONT_SERIF,
              fontSize: 96,
              fontWeight: 700,
              color: PALETTE.ink,
              letterSpacing: "0.08em",
            }}
          >
            MELO音乐
          </div>
          <div style={{ width: lineW, height: 4, borderRadius: 99, backgroundColor: PALETTE.coral, marginTop: 26, marginBottom: 26 }} />
          <div style={{ fontFamily: FONT_SANS, fontSize: 40, fontWeight: 700, color: PALETTE.subInk, letterSpacing: "0.06em" }}>
            把你的生活，写成一首只属于自己的歌
          </div>
          <div style={{ marginTop: 28, fontFamily: FONT_SANS, fontSize: 25, color: PALETTE.teal, fontWeight: 700 }}>
            51melo.com · 中文直出 · 12 分轨无损 WAV · 清晰商用版权
          </div>
        </div>
      </AbsoluteFill>
      <CleanSubtitle text={clause} />
    </SceneWrap>
  );
};

export const Pastel01WriteYourSong: React.FC<PastelProps> = ({ episode }) => {
  const { segments, totalFrames } = computePastelTimeline(episode);
  const chorusSeg = segments.find((s) => s.id === "s6_chorus_pure");
  const chorusStart = chorusSeg?.from ?? 999999;
  const chorusEnd = chorusStart + (chorusSeg?.duration ?? 0);

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bg }}>
      {/* Soft healing Lo-fi BGM that ducks cleanly to 0 during authentic MELO chorus */}
      <Audio
        src={staticFile(episode.bgmRel)}
        volume={(f) => {
          if (f >= chorusStart - 12 && f <= chorusEnd + 10) {
            if (f < chorusStart) return interpolate(f, [chorusStart - 12, chorusStart], [0.14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            if (f > chorusEnd) return interpolate(f, [chorusEnd, chorusEnd + 10], [0, 0.14], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return 0;
          }
          if (f > totalFrames - 30) {
            return interpolate(f, [totalFrames - 30, totalFrames], [0.14, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
          }
          return 0.14;
        }}
      />

      {segments.map((seg) => {
        const sc = seg.scene;
        return (
          <Sequence key={seg.id} from={seg.from} durationInFrames={seg.duration}>
            {seg.id === "s1_hook" && sc && <S1Hook scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s2_break" && sc && <S2Break scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s3_inputs" && sc && <S3Inputs scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s4_real_ui" && sc && <S4RealUi ep={episode} scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s5_structure" && sc && <S5Structure scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s6_listen_intro" && sc && (
              <SceneWrap duration={seg.duration}>
                {sc.imageRel && (
                  <Img
                    src={staticFile(sc.imageRel)}
                    style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.36)" }}
                  />
                )}
                <CleanSubtitle text={sc.subtitleClauses[0]} />
              </SceneWrap>
            )}
            {seg.id === "s6_chorus_pure" && <S6ChorusPure ep={episode} duration={seg.duration} />}
            {seg.id === "s7_scenarios" && sc && <S7Scenarios scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {seg.id === "s8_outro" && sc && <S8Outro scene={sc} duration={seg.duration} voiceFrames={seg.voiceFrames} />}
            {sc?.voiceRel && <Audio src={staticFile(sc.voiceRel)} volume={1.0} />}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

export const Pastel01Cover: React.FC<{ episode: PastelEpisode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isWide = ratio === "16:9" || ratio === "4:3";
  const heroImg = episode.scenes[0]?.imageRel;

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.bg, overflow: "hidden" }}>
      {heroImg && (
        <Img
          src={staticFile(heroImg)}
          style={{
            position: "absolute",
            top: isWide ? 0 : 0,
            left: 0,
            width: "100%",
            height: isWide ? "100%" : "64%",
            objectFit: "cover",
            objectPosition: isWide ? "center center" : "24% 28%",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isWide
            ? "linear-gradient(90deg, rgba(250,248,244,0.08) 0%, rgba(250,248,244,0.55) 45%, rgba(250,248,244,0.92) 78%)"
            : "linear-gradient(180deg, rgba(250,248,244,0.0) 0%, rgba(250,248,244,0.0) 46%, rgba(250,248,244,0.95) 62%, #FAF8F4 100%)",
        }}
      />
      <AbsoluteFill
        style={{
          justifyContent: isWide ? "center" : "flex-end",
          alignItems: isWide ? "flex-end" : "center",
          padding: isWide ? "0 110px" : ratio === "9:16" ? "0 64px 270px 64px" : "0 64px 120px 64px",
        }}
      >
        <div
          style={{
            maxWidth: isWide ? 820 : 920,
            textAlign: isWide ? "left" : "center",
            display: "flex",
            flexDirection: "column",
            alignItems: isWide ? "flex-start" : "center",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: isWide ? 94 : 92,
              fontWeight: 900,
              color: PALETTE.ink,
              lineHeight: 1.15,
              letterSpacing: "0.02em",
            }}
          >
            不会乐理
            <br />
            也能写自己的歌
          </div>
          <div
            style={{
              marginTop: 28,
              padding: "16px 34px",
              borderRadius: 22,
              backgroundColor: PALETTE.coral,
              color: "#FFFDF9",
              fontFamily: FONT_SANS,
              fontSize: isWide ? 50 : 48,
              fontWeight: 800,
              letterSpacing: "0.04em",
              boxShadow: "0 16px 40px rgba(229, 107, 75, 0.30)",
            }}
          >
            MELO 大白话直出成品
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
