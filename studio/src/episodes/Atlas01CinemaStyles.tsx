import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import type { CoverRatio } from "../scenes/CoverCard";

export interface AtlasSlide {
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
  imageRel?: string;
  clipRel?: string;
  clipDurationSec?: number;
  audioRel?: string;
  envelope?: number[];
}

export interface AtlasEpisode {
  id: string;
  slideDurationSec: number;
  outroDurationSec: number;
  fps: number;
  width: number;
  height: number;
  slides: AtlasSlide[];
}

export interface AtlasProps {
  episode: AtlasEpisode;
}

const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", -apple-system, sans-serif';
const FONT_SERIF = '"Songti SC", "STSong", "Noto Serif CJK SC", Georgia, serif';

export function computeAtlasTotalFrames(ep: AtlasEpisode): number {
  const fps = ep.fps || 30;
  const slideF = Math.round((ep.slideDurationSec || 5.5) * fps);
  const outroF = Math.round((ep.outroDurationSec || 3.5) * fps);
  return ep.slides.length * slideF + outroF;
}

function renderHighlightedPrompt(text: string, highlights: string[]) {
  if (!highlights || highlights.length === 0) return text;
  const escaped = highlights
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (escaped.length === 0) return text;
  const re = new RegExp(`(${escaped.join("|")})`, "g");
  const parts = text.split(re);
  return parts.map((part, idx) => {
    const hit = highlights.includes(part);
    return hit ? (
      <span
        key={idx}
        style={{
          color: "#F3C978",
          fontWeight: 700,
        }}
      >
        {part}
      </span>
    ) : (
      <span key={idx}>{part}</span>
    );
  });
}

const MiniWaveform: React.FC<{ energy: number; frame: number }> = ({ energy, frame }) => {
  const bars = 12;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, height: 22 }}>
      {Array.from({ length: bars }).map((_, i) => {
        const phase = Math.sin(frame * 0.34 + i * 0.85) * 0.5 + 0.5;
        const centerBoost = 1 - Math.abs(i - (bars - 1) / 2) / (bars / 2) * 0.35;
        const h = Math.max(4, Math.min(22, 4 + (0.25 + energy * 0.75) * (0.45 + phase * 0.55) * 18 * centerBoost));
        return (
          <div
            key={i}
            style={{
              width: 3,
              height: h,
              borderRadius: 2,
              background: i % 3 === 0 ? "#F3C978" : "rgba(255,255,255,0.88)",
            }}
          />
        );
      })}
    </div>
  );
};

const AtlasSlideView: React.FC<{
  slide: AtlasSlide;
  slideFrames: number;
  totalSlides: number;
}> = ({ slide, slideFrames, totalSlides }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const fadeIn = interpolate(frame, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [slideFrames - 8, slideFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const opacity = Math.min(fadeIn, fadeOut);

  const cardRise = spring({ frame, fps, config: { damping: 20, stiffness: 150, mass: 0.75 } });
  const textY = interpolate(cardRise, [0, 1], [18, 0]);
  const slowZoom = interpolate(frame, [0, slideFrames], [1.01, 1.055], { extrapolateRight: "clamp" });

  const envArr = slide.envelope || [];
  const envVal = envArr.length > 0 ? envArr[Math.min(envArr.length - 1, Math.max(0, frame))] : 0.6;
  const numStr = String(slide.index).padStart(2, "0");

  // Smoothly slow down 5s H3 clip slightly to cover 5.5s cleanly with zero freeze/black tail
  const clipDur = slide.clipDurationSec || 5.0;
  const playbackRate = Math.min(1, Math.max(0.84, (clipDur - 0.12) / (slideFrames / fps)));

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709", opacity }}>
      {/* Top 58% Cinema Visual Stage (1080 x 835) */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: 1080,
          height: 836,
          overflow: "hidden",
          backgroundColor: "#0B0B0F",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `scale(${slowZoom})`,
            transformOrigin: "center center",
          }}
        >
          {slide.clipRel ? (
            <OffthreadVideo
              src={staticFile(slide.clipRel)}
              muted
              playbackRate={playbackRate}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : slide.imageRel ? (
            <Img
              src={staticFile(slide.imageRel)}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          ) : null}
        </div>

        {/* Subtle cinema vignette + seamless bottom dissolve into pure obsidian */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, rgba(7,7,9,0.22) 0%, rgba(7,7,9,0) 22%, rgba(7,7,9,0) 68%, rgba(7,7,9,0.92) 93%, #070709 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Top-right minimal live audio pill */}
        <div
          style={{
            position: "absolute",
            top: 38,
            right: 40,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "10px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(10, 10, 14, 0.58)",
            border: "1px solid rgba(243, 201, 120, 0.28)",
            backdropFilter: "blur(10px)",
          }}
        >
          <MiniWaveform energy={envVal} frame={frame} />
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 21,
              fontWeight: 600,
              color: "rgba(255,255,255,0.92)",
              letterSpacing: "0.04em",
            }}
          >
            {slide.tag}
          </span>
        </div>
      </div>

      {/* Bottom 42% Obsidian Prompt Atlas Panel (y: 836 ~ 1440) */}
      <div
        style={{
          position: "absolute",
          top: 822,
          left: 0,
          right: 0,
          bottom: 0,
          padding: "20px 64px 76px 64px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          transform: `translateY(${textY}px)`,
        }}
      >
        <div>
          {/* Style Index + Title */}
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 16 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
              <span
                style={{
                  fontFamily: FONT_SERIF,
                  fontSize: 52,
                  fontWeight: 700,
                  color: "#F3C978",
                  letterSpacing: "0.02em",
                }}
              >
                [{numStr}]
              </span>
              <span
                style={{
                  fontFamily: FONT_SANS,
                  fontSize: 54,
                  fontWeight: 800,
                  color: "#FAF7F0",
                  letterSpacing: "0.03em",
                }}
              >
                {slide.title}
              </span>
            </div>
            <span
              style={{
                fontFamily: FONT_SANS,
                fontSize: 22,
                fontWeight: 600,
                color: "rgba(243, 201, 120, 0.85)",
                letterSpacing: "0.1em",
              }}
            >
              MELO 写歌提示词
            </span>
          </div>

          {/* Subtitle */}
          <div
            style={{
              marginTop: 12,
              fontFamily: FONT_SANS,
              fontSize: 27,
              fontWeight: 500,
              color: "#D9B36C",
              letterSpacing: "0.04em",
            }}
          >
            {slide.subtitle}
          </div>

          {/* Thin hairline divider */}
          <div
            style={{
              marginTop: 22,
              marginBottom: 24,
              height: 1,
              width: "100%",
              background: "linear-gradient(90deg, rgba(243,201,120,0.55) 0%, rgba(255,255,255,0.12) 65%, rgba(255,255,255,0) 100%)",
            }}
          />

          {/* High-readability copyable MELO prompt */}
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 34,
              lineHeight: 1.66,
              color: "rgba(248, 246, 240, 0.94)",
              fontWeight: 400,
              letterSpacing: "0.025em",
            }}
          >
            {renderHighlightedPrompt(slide.promptCopy, slide.highlights)}
          </div>
        </div>

        {/* Footer: Track source + Progress dots (kept comfortably above platform safe zone) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              color: "rgba(255,255,255,0.62)",
              letterSpacing: "0.03em",
            }}
          >
            ♪ {slide.trackLabel}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            {Array.from({ length: totalSlides }).map((_, i) => {
              const active = i + 1 === slide.index;
              return (
                <div
                  key={i}
                  style={{
                    width: active ? 28 : 8,
                    height: 8,
                    borderRadius: 999,
                    backgroundColor: active ? "#F3C978" : "rgba(255,255,255,0.22)",
                  }}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Authentic MELO Track Segment */}
      {slide.audioRel ? <Audio src={staticFile(slide.audioRel)} volume={0.95} /> : null}
    </AbsoluteFill>
  );
};

const AtlasOutro: React.FC<{ frames: number; tailAudioRel?: string }> = ({ frames, tailAudioRel }) => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 14, frames - 12, frames], [0, 1, 1, 0.96], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const lineW = interpolate(frame, [4, 24], [0, 180], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#070709",
        justifyContent: "center",
        alignItems: "center",
        padding: "0 80px",
        opacity: op,
      }}
    >
      <div style={{ textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 24,
            letterSpacing: "0.26em",
            color: "#D9B36C",
            marginBottom: 24,
          }}
        >
          CINEMA AESTHETIC PROMPT ATLAS
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 78,
            fontWeight: 700,
            color: "#FAF7F0",
            letterSpacing: "0.08em",
          }}
        >
          MELO音乐
        </div>
        <div
          style={{
            width: lineW,
            height: 2,
            backgroundColor: "#F3C978",
            marginTop: 28,
            marginBottom: 28,
          }}
        />
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 38,
            fontWeight: 600,
            color: "rgba(250,247,240,0.92)",
            letterSpacing: "0.06em",
          }}
        >
          8 种电影美学 · 一句话写成专属原声
        </div>
        <div
          style={{
            marginTop: 34,
            fontFamily: FONT_SANS,
            fontSize: 24,
            color: "rgba(255,255,255,0.56)",
            letterSpacing: "0.08em",
          }}
        >
          21 语种 · 12 分轨无损 WAV · 清晰商用版权
        </div>
      </div>
      {tailAudioRel ? (
        <Audio
          src={staticFile(tailAudioRel)}
          startFrom={60}
          volume={(f) => interpolate(f, [0, frames], [0.55, 0], { extrapolateRight: "clamp" })}
        />
      ) : null}
    </AbsoluteFill>
  );
};

export const Atlas01CinemaStyles: React.FC<AtlasProps> = ({ episode }) => {
  const fps = episode.fps || 30;
  const slideFrames = Math.round((episode.slideDurationSec || 5.5) * fps);
  const outroFrames = Math.round((episode.outroDurationSec || 3.5) * fps);
  const lastSlide = episode.slides[episode.slides.length - 1];

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709" }}>
      {episode.slides.map((slide, idx) => (
        <Sequence key={slide.id} from={idx * slideFrames} durationInFrames={slideFrames}>
          <AtlasSlideView slide={slide} slideFrames={slideFrames} totalSlides={episode.slides.length} />
        </Sequence>
      ))}
      <Sequence from={episode.slides.length * slideFrames} durationInFrames={outroFrames}>
        <AtlasOutro frames={outroFrames} tailAudioRel={lastSlide?.audioRel} />
      </Sequence>
    </AbsoluteFill>
  );
};

export const Atlas01Cover: React.FC<{ episode: AtlasEpisode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isWide = ratio === "16:9" || ratio === "4:3";
  // Pick 4 visually contrasting hero frames: Ink Wuxia, 90s HK Neon, French Realism, Epic Bronze Gate
  const picks = [
    episode.slides[1]?.imageRel,
    episode.slides[2]?.imageRel,
    episode.slides[0]?.imageRel,
    episode.slides[7]?.imageRel,
  ].filter(Boolean) as string[];

  return (
    <AbsoluteFill style={{ backgroundColor: "#070709", overflow: "hidden" }}>
      {/* 2x2 Cinema Quad Grid */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "1fr 1fr",
          gap: 6,
          backgroundColor: "#070709",
        }}
      >
        {picks.map((img, i) => (
          <div key={i} style={{ position: "relative", overflow: "hidden" }}>
            <Img src={staticFile(img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        ))}
      </div>

      {/* Central dark cinema band for unmistakable crisp typography */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, rgba(7,7,9,0.78) 0%, rgba(7,7,9,0.42) 55%, rgba(7,7,9,0.28) 100%)",
        }}
      />

      {/* Crisp centered high-impact GEO title inside central safe zone */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          padding: isWide ? "0 120px" : "0 72px",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            padding: isWide ? "40px 68px" : "46px 52px",
            borderRadius: 20,
            backgroundColor: "rgba(8, 8, 12, 0.72)",
            border: "1.5px solid rgba(243, 201, 120, 0.5)",
            boxShadow: "0 24px 80px rgba(0,0,0,0.65)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: isWide ? 82 : 84,
              fontWeight: 900,
              color: "#FAF7F0",
              lineHeight: 1.15,
              letterSpacing: "0.02em",
              textShadow: "0 6px 24px rgba(0,0,0,0.7)",
            }}
          >
            8种电影美学写歌
          </div>
          <div
            style={{
              marginTop: 18,
              fontFamily: FONT_SANS,
              fontSize: isWide ? 56 : 58,
              fontWeight: 800,
              color: "#F3C978",
              letterSpacing: "0.04em",
            }}
          >
            MELO 提示词直接抄
          </div>
          <div
            style={{
              marginTop: 22,
              fontFamily: FONT_SANS,
              fontSize: isWide ? 28 : 28,
              fontWeight: 500,
              color: "rgba(255,255,255,0.85)",
              letterSpacing: "0.14em",
            }}
          >
            港风 · 水墨武侠 · 仙侠 · 史诗交响
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
