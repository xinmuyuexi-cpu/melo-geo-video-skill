import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BalancedSubtitle, type TimedCue } from "../components/BalancedSubtitle";
import { FilmGrainOverlay, RealLivePhone } from "../components/EditorialPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2104Cue extends TimedCue {
  audioFile?: string;
  startSec?: number;
  durationSec?: number;
}

export interface Ep2104Episode {
  id: string;
  fps: number;
  totalFrames?: number;
  cues: Ep2104Cue[];
}

export type Ep2104Props = {
  episode: Ep2104Episode;
};

const CINEMA_SERIF = '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif';
const CINEMA_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

/** 2.5D Ken Burns + Layered Dust Motes Cinema Plate */
const CinemaParallaxPlate: React.FC<{
  src: string;
  startFrame: number;
  endFrame: number;
  scaleFrom: number;
  scaleTo: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  fadeIn?: number;
  fadeOut?: number;
}> = ({
  src,
  startFrame,
  endFrame,
  scaleFrom,
  scaleTo,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  fadeIn = 18,
  fadeOut = 18,
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame - fadeIn || frame > endFrame + fadeOut) return null;

  const progress = interpolate(frame, [startFrame, endFrame], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opIn = interpolate(frame, [startFrame - fadeIn, startFrame], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opOut = interpolate(frame, [endFrame, endFrame + fadeOut], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const scale = scaleFrom + (scaleTo - scaleFrom) * progress;
  const tx = panXFrom + (panXTo - panXFrom) * progress;
  const ty = panYFrom + (panYTo - panYFrom) * progress;

  return (
    <AbsoluteFill style={{ opacity: Math.min(opIn, opOut), overflow: "hidden" }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate(${tx}px, ${ty}px)`,
        }}
      />
      {/* Warm depth vignette */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(8,10,16,0.42) 0%, rgba(8,10,16,0.12) 45%, rgba(8,10,16,0.72) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

export const Ep2104CinemaOst: React.FC<Ep2104Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = episode.cues;
  const f = (idx: number, fallback: number) => cues[idx]?.startFrame ?? fallback;
  const sp = (idx: number, fallback = 80) => cues[idx]?.speakingFrames ?? fallback;

  const t0 = f(0, 0);
  const t3 = f(3, 390);
  const t6 = f(6, 790);
  const t7 = f(7, 1020);
  const t8 = f(8, 1180);
  const totalF = episode.totalFrames ?? 1380;

  const dropStart = t6 + sp(6, 86);
  const dropEnd = t7 - 8;
  const isPureDrop = frame >= dropStart && frame < dropEnd;

  return (
    <AbsoluteFill style={{ backgroundColor: "#090B11", overflow: "hidden" }}>
      {/* Track 1: MELO official pure instrumental orchestral film score before vocal climax */}
      <Audio
        src={staticFile("music/melo-film-score.m4a")}
        loop
        volume={(fr) => {
          if (fr >= dropStart - 10) return 0;
          return 0.24;
        }}
      />

      {/* Track 2: Authentic MELO Chinese Guofeng climax (《山海之间》53.5s chorus drop -> soft tail) */}
      <Sequence from={dropStart} durationInFrames={Math.max(24, totalF - dropStart)}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(localFr) => {
            const pureLen = Math.max(12, dropEnd - dropStart);
            if (localFr < 12) return interpolate(localFr, [0, 12], [0.15, 0.96]);
            if (localFr < pureLen) return 0.96;
            if (localFr < pureLen + 18) return interpolate(localFr, [pureLen, pureLen + 18], [0.96, 0.28]);
            return 0.28;
          }}
        />
      </Sequence>

      {/* Narration cues */}
      {cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame} durationInFrames={c.totalFrames + 10}>
            <Audio src={staticFile(c.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* Scene 1: New Year Stage Red Velvet Curtain & Spotlight Piano */}
      <CinemaParallaxPlate src="art/ep2104_stage_curtain.jpg" startFrame={t0} endFrame={t3} scaleFrom={1.03} scaleTo={1.14} panYFrom={10} panYTo={-14} fadeIn={1} />

      {/* Scene 2: Hong Kong Neon Rainy Alleyway & Cassette Player */}
      <CinemaParallaxPlate src="art/ep2104_neon_alley.jpg" startFrame={t3} endFrame={t6} scaleFrom={1.08} scaleTo={1.02} panXFrom={-18} panXTo={18} />

      {/* Scene 3: Misty Mountain Cliffside Guzheng & Pipa Starlight */}
      <CinemaParallaxPlate src="art/ep2104_mountain_guzheng.jpg" startFrame={t6} endFrame={totalF} scaleFrom={1.12} scaleTo={1.01} panYFrom={-12} panYTo={8} fadeOut={1} />

      {/* Floating Atmospheric Gold Dust Layer (2.5D foreground parallax) */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        {Array.from({ length: 30 }).map((_, i) => {
          const x = ((i * 193 + frame * (0.45 + (i % 3) * 0.2)) % 1960) - 20;
          const y = 1080 - (((i * 149 + frame * (0.55 + (i % 4) * 0.18)) % 1120) - 20);
          const r = 1.6 + (i % 3) * 1.4;
          const op = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(frame * 0.05 + i));
          return <circle key={i} cx={x} cy={y} r={r} fill="#FDE68A" opacity={op} />;
        })}
      </svg>

      {/* Poetic Opening Title Whisper (Act 1) */}
      {frame >= 18 && frame < t3 - 10 && (
        <div
          style={{
            position: "absolute",
            top: 120,
            left: 110,
            fontFamily: CINEMA_SERIF,
            opacity: Math.min(
              interpolate(frame, [18, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              interpolate(frame, [t3 - 34, t3 - 10], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            ),
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: "0.32em", color: "#FCD34D", fontFamily: CINEMA_SANS, marginBottom: 14 }}>
            CINEMA SCORE · 旋律里的半拍留白
          </div>
          <div style={{ fontSize: 64, fontWeight: 700, color: "#FAF5E8", letterSpacing: "0.1em", textShadow: "0 8px 28px rgba(0,0,0,0.85)" }}>
            前奏两秒，眼泪先掉下来
          </div>
          <div style={{ width: 220, height: 2, background: "linear-gradient(90deg, #FCD34D, transparent)", marginTop: 22 }} />
        </div>
      )}

      {/* Act 2 Subtle Real MELO Phone Overlay (no plastic cards!) */}
      {frame >= f(4, 520) && frame < t6 - 8 && (
        <div
          style={{
            position: "absolute",
            right: 110,
            top: "50%",
            transform: `translateY(-50%) scale(${spring({ frame: Math.max(0, frame - f(4, 520)), fps, config: { damping: 18, stiffness: 110 } })})`,
            opacity: interpolate(frame, [t6 - 24, t6 - 8], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
            display: "flex",
            alignItems: "center",
            gap: 36,
          }}
        >
          <div style={{ textAlign: "right", fontFamily: CINEMA_SERIF }}>
            <div style={{ fontSize: 44, fontWeight: 700, color: "#FEF3C7", textShadow: "0 4px 18px rgba(0,0,0,0.9)" }}>
              二胡 · 古筝 · 琵琶 · 笛子
            </div>
            <div style={{ fontSize: 26, color: "#E2E8F0", fontFamily: CINEMA_SANS, marginTop: 12, textShadow: "0 2px 10px rgba(0,0,0,0.9)" }}>
              中文描述画面与乐器 · 最长 8 分钟史诗结构
            </div>
          </div>
          <RealLivePhone src="real_ui/real_02_composer.png" width={270} height={520} rotate={-2} borderColor="#D4A359" />
        </div>
      )}

      {/* Climax Authentic MELO Song Label (during pure chorus drop) */}
      {isPureDrop && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            fontFamily: CINEMA_SERIF,
            opacity: interpolate(frame, [dropStart, dropStart + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          <div style={{ fontSize: 24, letterSpacing: "0.24em", color: "#FCD34D", fontFamily: CINEMA_SANS, fontWeight: 600 }}>
            ▶ MELO 真实生成原声 · 国风民乐示范
          </div>
          <div style={{ fontSize: 82, fontWeight: 700, color: "#FFFDF7", letterSpacing: "0.14em", textShadow: "0 10px 36px rgba(0,0,0,0.9)" }}>
            《山海之间》
          </div>
          {/* Delicate thin audio pulse line */}
          <div style={{ display: "flex", alignItems: "center", gap: 8, height: 56 }}>
            {Array.from({ length: 24 }).map((_, i) => {
              const h = 10 + Math.abs(Math.sin(frame * 0.22 + i * 0.55)) * 42;
              return <div key={i} style={{ width: 4, height: h, borderRadius: 4, background: "rgba(253, 224, 71, 0.86)" }} />;
            })}
          </div>
        </div>
      )}

      {/* Closing Poetic End Card */}
      {frame >= t8 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "rgba(7, 10, 16, 0.58)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 22,
            opacity: interpolate(frame, [t8, t8 + 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
          }}
        >
          <Img src={staticFile("brand/cat-front-cutout.png")} style={{ width: 130, height: 130, objectFit: "contain", opacity: 0.96, filter: "drop-shadow(0 8px 18px rgba(0,0,0,0.6))" }} />
          <div style={{ fontFamily: CINEMA_SERIF, fontSize: 64, fontWeight: 700, color: "#FEF3C7", letterSpacing: "0.14em" }}>
            万物皆可成音乐
          </div>
          <div style={{ fontFamily: CINEMA_SANS, fontSize: 28, color: "#E2E8F0", letterSpacing: "0.08em" }}>
            搜「MELO 音乐」 · 12 分轨无损 WAV · 每日免费积分
          </div>
        </div>
      )}

      {/* Anamorphic Cinema Letterbox Bars (ultra-clean film feel) */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 42, background: "#050608", zIndex: 40 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 42, background: "#050608", zIndex: 40 }} />

      <FilmGrainOverlay vignetteOpacity={0.34} />

      {!isPureDrop && <BalancedSubtitle cues={cues} frame={frame} variant="cinema" maxCharsPerLine={24} bottomOffset={56} />}
    </AbsoluteFill>
  );
};

/** 04 配套原创 4 尺寸电影画卷封面 */
export const Ep2104Cover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#090B11", overflow: "hidden" }}>
      <Img src={staticFile("art/ep2104_mountain_guzheng.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }} />
      <AbsoluteFill
        style={{
          background: isVert
            ? "linear-gradient(180deg, rgba(6,8,14,0.48) 0%, rgba(6,8,14,0.68) 50%, rgba(6,8,14,0.52) 100%)"
            : "linear-gradient(90deg, rgba(6,8,14,0.82) 0%, rgba(6,8,14,0.42) 55%, rgba(6,8,14,0.18) 100%)",
          display: "flex",
          flexDirection: "column",
          alignItems: isVert ? "center" : "flex-start",
          justifyContent: "center",
          padding: isVert ? "200px 84px 260px" : "80px 120px",
          textAlign: isVert ? "center" : "left",
        }}
      >
        <div
          style={{
            fontFamily: CINEMA_SERIF,
            fontSize: isVert ? 86 : 96,
            fontWeight: 700,
            color: "#FFFDF7",
            lineHeight: 1.24,
            letterSpacing: "0.04em",
            textShadow: "0 10px 34px rgba(0,0,0,0.92)",
          }}
        >
          为什么好影视配乐
          <br />
          <span style={{ color: "#FCD34D" }}>一响就破防？</span>
        </div>
        <div
          style={{
            width: isVert ? 220 : 280,
            height: 3,
            background: "linear-gradient(90deg, #FCD34D, rgba(252,211,77,0.1))",
            marginTop: 34,
            marginBottom: 30,
          }}
        />
        <div
          style={{
            fontFamily: CINEMA_SANS,
            fontSize: isVert ? 48 : 52,
            fontWeight: 700,
            color: "#F1F5F9",
            letterSpacing: "0.06em",
            textShadow: "0 6px 20px rgba(0,0,0,0.9)",
          }}
        >
          普通人也能写出这股画面感
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
