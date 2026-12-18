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
import { MidnightVinylStage } from "../components/EditorialPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";

export interface GuideCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startFrame?: number;
  totalFrames?: number;
}

export interface Orig08Episode {
  id: string;
  fps?: number;
  cues: GuideCue[];
}

export type Orig08Props = { [key: string]: unknown; episode: Orig08Episode };

const SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";
const EXTRA_LISTEN_FRAMES = 96; // 3.2s pure MELO chorus showcase

export function computeOrig08Timeline(episode: Orig08Episode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments = cues.map((c, idx) => {
    const baseFrames = c.totalFrames || Math.round((c.durationSec || 5) * fps);
    const extra = idx === 4 ? EXTRA_LISTEN_FRAMES : 0; // c05_step3_a
    const start = cursor;
    const duration = baseFrames + extra;
    cursor += duration;
    return {
      ...c,
      startFrame: start,
      voiceFrames: baseFrames,
      durationFrames: duration,
    };
  });
  return {
    segments,
    totalFrames: Math.max(cursor, 300),
  };
}

const STEPS = ["1. 直接开写", "2. 一句话创作", "3. 成品试听", "4. 分轨与商用"];

const StepProgressHeader: React.FC<{ activeStep: number }> = ({ activeStep }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 84,
        backgroundColor: "#0B1120",
        borderBottom: "2px solid rgba(255,255,255,0.12)",
        display: "flex",
        alignItems: "center",
        padding: "0 28px",
        gap: 14,
        zIndex: 50,
      }}
    >
      {/* Left Brand */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "10px 22px",
          borderRadius: 12,
          backgroundColor: "#FACC15",
          color: "#0B1120",
          fontFamily: SANS,
          fontSize: 28,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        <Img
          src={staticFile("brand/melo-app.png")}
          style={{ width: 32, height: 32, objectFit: "contain", borderRadius: 6 }}
        />
        MELO 教程
      </div>

      {/* 4 Step Tabs */}
      <div style={{ flex: 1, display: "flex", gap: 12, height: 56 }}>
        {STEPS.map((label, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <div
              key={label}
              style={{
                flex: 1,
                borderRadius: 10,
                backgroundColor: isActive ? "#FACC15" : isDone ? "#1E3A8A" : "#1E293B",
                color: isActive ? "#0B1120" : isDone ? "#E0E7FF" : "#94A3B8",
                border: isActive ? "2px solid #FEF08A" : "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SANS,
                fontSize: 26,
                fontWeight: isActive ? 900 : 700,
                letterSpacing: 0.5,
              }}
            >
              {label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const TutorialYellowSubtitle: React.FC<{ text: string; voiceFrames: number }> = ({
  text,
  voiceFrames,
}) => {
  const frame = useCurrentFrame();
  if (frame > voiceFrames) return null;
  const lines = splitBalancedLines(text, 24, 2);
  const segCount = Math.max(1, lines.length);
  const perSeg = voiceFrames / segCount;
  const idx = Math.min(segCount - 1, Math.floor(frame / perSeg));
  const activeLine = lines[idx] || text;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 42,
        left: 80,
        right: 80,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
      }}
    >
      <div
        style={{
          backgroundColor: "#FACC15",
          border: "3px solid #0B1120",
          borderRadius: 10,
          padding: "12px 34px",
          boxShadow: "0 10px 28px rgba(0,0,0,0.45)",
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontSize: 38,
            fontWeight: 900,
            color: "#0B1120",
            letterSpacing: 0.5,
            lineHeight: 1.25,
          }}
        >
          {activeLine}
        </span>
      </div>
    </div>
  );
};

// Animated Red Circle Callout + Label
const RedCallout: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  label?: string;
  delayFrames?: number;
}> = ({ x, y, w, h, label, delayFrames = 10 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localF = Math.max(0, frame - delayFrames);
  const pop = spring({ frame: localF, fps, config: { damping: 14, stiffness: 160 } });
  const pulse = 1 + Math.sin(localF * 0.18) * 0.025;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        transform: `scale(${pop * pulse})`,
        opacity: pop,
        pointerEvents: "none",
        zIndex: 40,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 24,
          border: "6px solid #EF4444",
          boxShadow: "0 0 0 4px rgba(239,68,68,0.22), 0 12px 24px rgba(239,68,68,0.3)",
        }}
      />
      {label && (
        <div
          style={{
            position: "absolute",
            top: -54,
            left: 0,
            backgroundColor: "#EF4444",
            color: "#FFFFFF",
            fontFamily: SANS,
            fontSize: 26,
            fontWeight: 800,
            padding: "6px 20px",
            borderRadius: 999,
            whiteSpace: "nowrap",
            boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

// Animated Cursor Pointer
const CursorPointer: React.FC<{
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStart?: number;
  moveEnd?: number;
  clickFrame?: number;
}> = ({ fromX, fromY, toX, toY, moveStart = 12, moveEnd = 45, clickFrame = 55 }) => {
  const frame = useCurrentFrame();
  const t = interpolate(frame, [moveStart, moveEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // smooth ease
  const ease = t * t * (3 - 2 * t);
  const cx = fromX + (toX - fromX) * ease;
  const cy = fromY + (toY - fromY) * ease;
  const rippleProgress = interpolate(frame, [clickFrame, clickFrame + 22], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        left: cx,
        top: cy,
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      {frame >= clickFrame && rippleProgress < 1 && (
        <div
          style={{
            position: "absolute",
            left: -26,
            top: -26,
            width: 52,
            height: 52,
            borderRadius: "50%",
            border: "4px solid #FACC15",
            transform: `scale(${0.4 + rippleProgress * 1.4})`,
            opacity: 1 - rippleProgress,
          }}
        />
      )}
      <svg width="46" height="46" viewBox="0 0 24 24" style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))" }}>
        <path
          d="M5 3l14 9-6 1.8L10.5 20 5 3z"
          fill="#FFFFFF"
          stroke="#0B1120"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

// Unified Stage Container below the 84px Header: children share exact 1920x1147 screenshot coordinates and transform together!
const ScreenStage: React.FC<{
  src: string;
  zoomFrom?: number;
  zoomTo?: number;
  panYFrom?: number;
  panYTo?: number;
  duration?: number;
  originY?: number;
  children?: React.ReactNode;
}> = ({ src, zoomFrom = 1, zoomTo = 1.04, panYFrom = 0, panYTo = -20, duration = 180, originY = 650, children }) => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, duration], [zoomFrom, zoomTo], { extrapolateRight: "clamp" });
  const panY = interpolate(frame, [0, duration], [panYFrom, panYTo], { extrapolateRight: "clamp" });
  return (
    <div
      style={{
        position: "absolute",
        top: 84,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: "hidden",
        backgroundColor: "#05070D",
      }}
    >
      <div
        style={{
          position: "relative",
          width: 1920,
          height: 1147,
          transformOrigin: `960px ${originY}px`,
          transform: `translateY(${panY}px) scale(${zoom})`,
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: 1920,
            height: 1147,
            display: "block",
          }}
        />
        {children}
      </div>
    </div>
  );
};

export const Orig08AStepGuide: React.FC<Orig08Props> = ({ episode }) => {
  const { fps } = useVideoConfig();
  const tl = computeOrig08Timeline(episode, fps);
  const seg = tl.segments;
  const listenSeg = seg[4]; // c05_step3_a + extra showcase

  const bgmMidStart = listenSeg ? listenSeg.startFrame + listenSeg.durationFrames : tl.totalFrames;

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070D" }}>
      {/* BGM before and after real MELO song showcase */}
      <Sequence from={0} durationInFrames={listenSeg ? listenSeg.startFrame : tl.totalFrames}>
        <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} volume={0.14} loop />
      </Sequence>
      {listenSeg && bgmMidStart < tl.totalFrames && (
        <Sequence from={bgmMidStart} durationInFrames={tl.totalFrames - bgmMidStart}>
          <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} volume={0.14} loop />
        </Sequence>
      )}

      {/* Voiceover Cues */}
      {seg.map((s) =>
        s.audioFile ? (
          <Sequence key={`vo-${s.id}`} from={s.startFrame} durationInFrames={s.voiceFrames}>
            <Audio src={staticFile(s.audioFile)} volume={1.0} />
          </Sequence>
        ) : null
      )}

      {/* Real MELO Song during Step 3 */}
      {listenSeg && (
        <Sequence from={listenSeg.startFrame} durationInFrames={listenSeg.durationFrames}>
          <Audio
            src={staticFile("music/shanhai.m4a")}
            startFrom={Math.round(53.5 * fps)}
            volume={(f) => {
              if (f < listenSeg.voiceFrames - 8) return 0.2;
              return interpolate(f, [listenSeg.voiceFrames - 8, listenSeg.voiceFrames + 8], [0.2, 0.94], {
                extrapolateRight: "clamp",
              });
            }}
          />
        </Sequence>
      )}

      {/* STEP 1a: Intro (Home, no complex verification) */}
      {seg[0] && (
        <Sequence from={seg[0].startFrame} durationInFrames={seg[0].durationFrames}>
          <AbsoluteFill>
            <ScreenStage
              src="art/step08_1_home.png"
              zoomFrom={1.0}
              zoomTo={1.06}
              panYFrom={0}
              panYTo={-35}
              originY={740}
              duration={seg[0].durationFrames}
            >
              <RedCallout x={575} y={650} w={770} h={190} label="免审核 · 打开网页直接开写" delayFrames={55} />
              <CursorPointer fromX={1420} fromY={820} toX={960} toY={720} moveStart={20} moveEnd={70} clickFrame={80} />
            </ScreenStage>
            <StepProgressHeader activeStep={0} />
            <TutorialYellowSubtitle text={seg[0].text} voiceFrames={seg[0].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* STEP 1b: Daily free credits & home overview */}
      {seg[1] && (
        <Sequence from={seg[1].startFrame} durationInFrames={seg[1].durationFrames}>
          <AbsoluteFill>
            <ScreenStage
              src="art/step08_1_home.png"
              zoomFrom={1.06}
              zoomTo={1.12}
              panYFrom={-35}
              panYTo={-140}
              originY={740}
              duration={seg[1].durationFrames}
            >
              <RedCallout x={575} y={650} w={770} h={190} label="每日自动重置免费积分 · 直接创作" delayFrames={15} />
            </ScreenStage>
            <StepProgressHeader activeStep={0} />
            <TutorialYellowSubtitle text={seg[1].text} voiceFrames={seg[1].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* STEP 2a: Natural-language prompt input */}
      {seg[2] && (
        <Sequence from={seg[2].startFrame} durationInFrames={seg[2].durationFrames}>
          <AbsoluteFill>
            <ScreenStage
              src="art/step08_2_input.png"
              zoomFrom={1.12}
              zoomTo={1.24}
              panYFrom={-100}
              panYTo={-145}
              originY={740}
              duration={seg[2].durationFrames}
            >
              <RedCallout x={590} y={660} w={735} h={92} label="输入主题 · 情绪 · 人声需求" delayFrames={18} />
            </ScreenStage>
            <StepProgressHeader activeStep={1} />
            <TutorialYellowSubtitle text={seg[2].text} voiceFrames={seg[2].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* STEP 2b: Multimodal buttons + Start button */}
      {seg[3] && (
        <Sequence from={seg[3].startFrame} durationInFrames={seg[3].durationFrames}>
          <AbsoluteFill>
            <ScreenStage
              src="art/step08_2_input.png"
              zoomFrom={1.24}
              zoomTo={1.28}
              panYFrom={-145}
              panYTo={-165}
              originY={790}
              duration={seg[3].durationFrames}
            >
              <RedCallout x={600} y={766} w={265} h={64} label="图 / 视频 / 音频 / 哼唱" delayFrames={12} />
              <RedCallout x={1175} y={765} w={155} h={64} label="点这里开始" delayFrames={75} />
              <CursorPointer fromX={720} fromY={798} toX={1252} toY={797} moveStart={65} moveEnd={110} clickFrame={118} />
            </ScreenStage>
            <StepProgressHeader activeStep={1} />
            <TutorialYellowSubtitle text={seg[3].text} voiceFrames={seg[3].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* STEP 3: Discover list -> Real MELO Song Vinyl Showcase */}
      {seg[4] && (
        <Sequence from={seg[4].startFrame} durationInFrames={seg[4].durationFrames}>
          <Step3ListenView text={seg[4].text} voiceFrames={seg[4].voiceFrames} durationFrames={seg[4].durationFrames} />
        </Sequence>
      )}

      {/* STEP 4a: 12-Track Stems & Lossless WAV / MIDI Export */}
      {seg[5] && (
        <Sequence from={seg[5].startFrame} durationInFrames={seg[5].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#0B1120" }}>
            <StepProgressHeader activeStep={3} />
            <Step4StemsView />
            <TutorialYellowSubtitle text={seg[5].text} voiceFrames={seg[5].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* STEP 4b: Commercial Copyright & Outro */}
      {seg[6] && (
        <Sequence from={seg[6].startFrame} durationInFrames={seg[6].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#0B1120" }}>
            <StepProgressHeader activeStep={3} />
            <Step4CopyrightView />
            <TutorialYellowSubtitle text={seg[6].text} voiceFrames={seg[6].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Step3ListenView: React.FC<{ text: string; voiceFrames: number; durationFrames: number }> = ({
  text,
  voiceFrames,
  durationFrames,
}) => {
  const frame = useCurrentFrame();
  const splitAt = 75; // first 2.5s show real discover page, then transition to real vinyl audio stage

  return (
    <AbsoluteFill style={{ backgroundColor: "#05070D" }}>
      {frame < splitAt ? (
        <>
          <ScreenStage
            src="art/step08_3_discover.png"
            zoomFrom={1.0}
            zoomTo={1.08}
            panYFrom={0}
            panYTo={-25}
            originY={340}
            duration={splitAt}
          >
            <RedCallout x={334} y={115} w={294} h={455} label="海量真实作品 · 一键试听" delayFrames={15} />
          </ScreenStage>
        </>
      ) : (
        <Sequence from={splitAt} durationInFrames={Math.max(1, durationFrames - splitAt)}>
          <AbsoluteFill style={{ paddingTop: 84 }}>
            <MidnightVinylStage
              coverSrc="brand/cover-shanhai.jpg"
              songTitle="《山海之间》"
              lyricLine="老家的山，和我现在住的这片海"
              accentGlow="rgba(250, 204, 21, 0.25)"
              caption="▶ MELO 真实生成原声 · 国风民乐"
              vertical={false}
            />
            {/* Live Audio Bars */}
            <div
              style={{
                position: "absolute",
                bottom: 145,
                left: 360,
                right: 360,
                height: 64,
                display: "flex",
                alignItems: "flex-end",
                gap: 8,
                zIndex: 35,
              }}
            >
              {Array.from({ length: 36 }).map((_, i) => {
                const h = 12 + Math.abs(Math.sin(frame * 0.25 + i * 0.5)) * 48;
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: h,
                      borderRadius: 4,
                      backgroundColor: i % 2 === 0 ? "#FACC15" : "#38BDF8",
                    }}
                  />
                );
              })}
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
      <StepProgressHeader activeStep={2} />
      <TutorialYellowSubtitle text={text} voiceFrames={voiceFrames} />
    </AbsoluteFill>
  );
};

const STEMS_LIST = [
  { name: "1. 主唱人声 (Lead Vocal)", color: "#FACC15", s: 1.2 },
  { name: "2. 和声叠唱 (Backing)", color: "#4ADE80", s: 2.1 },
  { name: "3. 民族竹笛 / 琵琶", color: "#38BDF8", s: 3.3 },
  { name: "4. 鼓组打击乐 (Drums)", color: "#F472B6", s: 4.4 },
  { name: "5. 贝斯低频 (Bass)", color: "#A78BFA", s: 5.5 },
  { name: "6. 钢琴与弦乐群 (Strings)", color: "#FB923C", s: 6.6 },
];

const Step4StemsView: React.FC = () => {
  const frame = useCurrentFrame();
  const playX = (frame * 1.1) % 100;
  return (
    <div
      style={{
        position: "absolute",
        top: 120,
        left: 110,
        right: 110,
        bottom: 135,
        backgroundColor: "#0F172A",
        borderRadius: 24,
        border: "2px solid rgba(255,255,255,0.14)",
        padding: "36px 44px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <div style={{ fontFamily: SANS, fontSize: 42, fontWeight: 900, color: "#FFFFFF" }}>
            专业导出面板 · 最高支持 12 轨分轨
          </div>
          <div style={{ fontFamily: SANS, fontSize: 24, color: "#94A3B8", marginTop: 6 }}>
            支持直接导入 Logic / Cubase / 剪映 进行二次混音精修
          </div>
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {["无损 WAV", "MIDI 工程", "12 分轨打包"].map((tag, idx) => (
            <div
              key={tag}
              style={{
                padding: "12px 24px",
                borderRadius: 12,
                backgroundColor: idx === Math.floor(frame / 45) % 3 ? "#FACC15" : "#1E293B",
                color: idx === Math.floor(frame / 45) % 3 ? "#0B1120" : "#E2E8F0",
                fontFamily: SANS,
                fontSize: 24,
                fontWeight: 800,
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 18 }}>
        {STEMS_LIST.map((st) => (
          <div key={st.name} style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ width: 290, fontFamily: SANS, fontSize: 24, fontWeight: 700, color: "#E2E8F0" }}>
              {st.name}
            </div>
            <div
              style={{
                flex: 1,
                height: 54,
                borderRadius: 10,
                backgroundColor: "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                gap: 5,
                padding: "0 14px",
              }}
            >
              {Array.from({ length: 48 }).map((_, b) => {
                const bh = 10 + Math.abs(Math.sin(st.s * 2.7 + b * 0.55 + frame * 0.08)) * 34;
                return (
                  <div
                    key={b}
                    style={{
                      flex: 1,
                      height: bh,
                      borderRadius: 3,
                      backgroundColor: st.color,
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            top: -8,
            bottom: -8,
            left: `calc(310px + (100% - 310px) * ${playX / 100})`,
            width: 4,
            backgroundColor: "#FACC15",
            boxShadow: "0 0 12px #FACC15",
          }}
        />
      </div>

      <RedCallout x={1060} y={24} w={575} h={82} delayFrames={25} />
    </div>
  );
};

const Step4CopyrightView: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 16, stiffness: 130 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 84,
        left: 0,
        right: 0,
        bottom: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 110px 70px 110px",
        gap: 72,
        background: "radial-gradient(circle at 30% 50%, #172554 0%, #0B1120 75%)",
      }}
    >
      <div style={{ transform: `scale(${pop})` }}>
        <Img
          src={staticFile("art/orig07a_copyright_card.jpg")}
          style={{
            width: 680,
            height: 510,
            objectFit: "cover",
            borderRadius: 28,
            boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
          }}
        />
      </div>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ fontFamily: SANS, fontSize: 58, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.2 }}>
          会员享完整商用版权
        </div>
        <div style={{ fontFamily: SANS, fontSize: 32, color: "#FACC15", fontWeight: 800 }}>
          发音乐平台 · 视频配乐都合规
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 10 }}>
          {[
            "支持发行至 QQ 音乐 / 网易云 / 汽水音乐等主流平台",
            "支持抖音 / 快手 / 视频号 / B站商用配乐发布",
            "支持导出授权证明与后续版权登记",
          ].map((line) => (
            <div
              key={line}
              style={{
                padding: "16px 24px",
                borderRadius: 14,
                backgroundColor: "rgba(255,255,255,0.08)",
                borderLeft: "6px solid #FACC15",
                fontFamily: SANS,
                fontSize: 26,
                fontWeight: 700,
                color: "#F8FAFC",
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// High-clarity Step-Guide Cover (supports 16:9, 9:16, 3:4, 4:3)
export const Orig08ACover: React.FC<{ episode?: Orig08Episode; ratio: CoverRatio }> = ({ ratio }) => {
  const isPortrait = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0B1120" }}>
      {/* Top yellow step bar preview */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: isPortrait ? 64 : 56,
          backgroundColor: "#FACC15",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-around",
          padding: "0 24px",
          zIndex: 20,
        }}
      >
        {["1. 直接开写", "2. 一句话创作", "3. 成品试听", "4. 12轨商用"].map((s) => (
          <span
            key={s}
            style={{
              fontFamily: SANS,
              fontSize: isPortrait ? 24 : 26,
              fontWeight: 900,
              color: "#0B1120",
            }}
          >
            {s}
          </span>
        ))}
      </div>

      {/* Real UI Screenshot */}
      <Img
        src={staticFile("art/step08_2_input.png")}
        style={{
          position: "absolute",
          ...(isPortrait
            ? { bottom: 0, left: 0, width: "100%", height: "54%", objectFit: "cover", objectPosition: "center center" }
            : { right: 0, top: 56, width: "54%", height: "calc(100% - 56px)", objectFit: "cover", objectPosition: "center center" }),
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isPortrait
            ? "linear-gradient(to bottom, #0B1120 0%, #0B1120 46%, rgba(11,17,32,0.1) 66%)"
            : "linear-gradient(to right, #0B1120 0%, #0B1120 46%, rgba(11,17,32,0.15) 68%)",
        }}
      />

      {/* Safe-zone Title */}
      <div
        style={{
          position: "absolute",
          ...(isPortrait
            ? { top: ratio === "9:16" ? 290 : 140, left: 68, right: 68 }
            : { top: "53%", left: 84, width: "48%", transform: "translateY(-50%)" }),
          zIndex: 15,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? (ratio === "9:16" ? 86 : 78) : ratio === "4:3" ? 66 : 84,
            fontWeight: 900,
            lineHeight: 1.18,
            color: "#FFFFFF",
          }}
        >
          AI 写歌不用等审核
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? (ratio === "9:16" ? 86 : 78) : ratio === "4:3" ? 66 : 84,
            fontWeight: 900,
            lineHeight: 1.2,
            color: "#FACC15",
            marginTop: 12,
          }}
        >
          4 步做出可商用歌
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? 38 : 36,
            fontWeight: 800,
            color: "#CBD5E1",
            marginTop: 28,
          }}
        >
          MELO 零基础全流程 · 12 分轨导出
        </div>
      </div>
    </AbsoluteFill>
  );
};
