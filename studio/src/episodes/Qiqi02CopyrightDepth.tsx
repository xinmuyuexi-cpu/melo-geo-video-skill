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
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Qiqi02Clip {
  id: string;
  file?: string;
  alphaFile?: string;
  durationSec: number;
  behindWord?: string;
  behindSub?: string;
  spotlight?: boolean;
  subtitles: Array<{ startSec: number; endSec: number; text: string }>;
}

export interface Qiqi02Episode {
  id: string;
  fps?: number;
  hostImg: string;
  hostCutout: string;
  meloExportImg: string;
  meloTrackFile: string;
  meloTrackDurationSec: number;
  bgmFile: string;
  clips: Qiqi02Clip[];
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Qiqi02Props = { episode: Qiqi02Episode };

export function computeQiqi02Timeline(ep: Qiqi02Episode, fps = 24) {
  let cursor = 0;
  const starts: number[] = [];
  const durs: number[] = [];
  for (let i = 0; i < 4; i++) {
    starts.push(cursor);
    const d = Math.round((ep.clips[i]?.durationSec ?? 7.0) * fps);
    durs.push(d);
    cursor += d;
  }
  const proofStart = cursor;
  const proofFrames = Math.round((ep.meloTrackDurationSec ?? 11.5) * fps);
  return {
    starts,
    durs,
    proofStart,
    proofFrames,
    totalFrames: proofStart + proofFrames,
  };
}

export const Qiqi02CopyrightDepth: React.FC<Qiqi02Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeQiqi02Timeline(episode, fps);
  const inProof = frame >= tl.proofStart;

  // Find current clip index (0..3)
  let curIdx = -1;
  if (!inProof) {
    for (let i = 0; i < 4; i++) {
      if (frame >= tl.starts[i] && frame < tl.starts[i] + tl.durs[i]) {
        curIdx = i;
        break;
      }
    }
  }
  const curClip = curIdx >= 0 ? episode.clips[curIdx] : undefined;
  const localFrame = curIdx >= 0 ? frame - tl.starts[curIdx] : 0;
  const localSec = localFrame / fps;
  const activeSub = curClip?.subtitles.find((s) => localSec >= s.startSec && localSec <= s.endSec)?.text || "";

  // Subtle breathing zoom alternating per clip
  const breathScale =
    curIdx >= 0
      ? interpolate(localFrame, [0, tl.durs[curIdx]], curIdx % 2 === 0 ? [1.0, 1.04] : [1.05, 1.01])
      : 1.0;

  // Behind-person gliding giant serif word (appears 0.6s..4.2s of clips that have behindWord)
  const curDur = curIdx >= 0 ? tl.durs[curIdx] : 160;
  const showBehind = Boolean(curClip?.behindWord) && localSec >= 0.5 && localSec <= 4.6;
  const wordSlide = interpolate(localFrame, [12, 34, Math.max(40, curDur - 24)], [180, 0, -40], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const wordOp = interpolate(localSec, [0.5, 0.9, 4.1, 4.6], [0, 0.92, 0.92, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Spotlight iris overlay on dramatic hook (clip 0 from 2.2s..5.5s)
  const spotAlpha =
    curClip?.spotlight
      ? interpolate(localSec, [2.0, 2.5, 5.2, 5.8], [0, 0.68, 0.68, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        })
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#141816" }}>
      {/* Quiet underscore during talking */}
      {episode.bgmFile && (
        <Sequence from={0} durationInFrames={tl.proofStart}>
          <Audio src={staticFile(episode.bgmFile)} volume={0.13} />
        </Sequence>
      )}

      {/* ==================== TALKING SEGMENTS WITH BEHIND-PERSON BIG WORD & SPOTLIGHT ==================== */}
      {!inProof &&
        [0, 1, 2, 3].map((idx) => {
          const clip = episode.clips[idx];
          if (!clip) return null;
          return (
            <Sequence key={clip.id} from={tl.starts[idx]} durationInFrames={tl.durs[idx]}>
              <AbsoluteFill style={{ transform: `scale(${breathScale})` }}>
                {/* Layer 1: Full background video (Qiqi in warm walnut study) */}
                {clip.file ? (
                  <OffthreadVideo
                    src={staticFile(clip.file)}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                )}

                {/* Layer 2: Giant serif keyword gliding BEHIND Qiqi's head & hair! */}
                {showBehind && curIdx === idx && (
                  <div
                    style={{
                      position: "absolute",
                      top: 390,
                      left: -40,
                      right: -40,
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      opacity: wordOp,
                      transform: `translateX(${wordSlide}px)`,
                      pointerEvents: "none",
                    }}
                  >
                    <div
                      style={{
                        fontFamily: "'Songti SC', 'STSong', 'PingFang SC', serif",
                        fontSize: 235,
                        fontWeight: 900,
                        color: "#F3D391",
                        letterSpacing: 16,
                        lineHeight: 1.0,
                        textShadow: "0 14px 44px rgba(0,0,0,0.65)",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {clip.behindWord}
                    </div>
                  </div>
                )}

                {/* Layer 3: True foreground person alpha occlusion (VP9 alpha video if extracted, else hairline PNG) */}
                {showBehind && curIdx === idx && (
                  clip.alphaFile ? (
                    <OffthreadVideo
                      src={staticFile(clip.alphaFile)}
                      muted
                      style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }}
                    />
                  ) : (
                    <Img
                      src={staticFile(episode.hostCutout)}
                      style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }}
                    />
                  )
                )}
              </AbsoluteFill>
            </Sequence>
          );
        })}

      {/* Spotlight Iris Overlay */}
      {spotAlpha > 0.01 && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(circle at 50% 42%, rgba(0,0,0,0) 24%, rgba(6,10,8,0.88) 58%, rgba(4,7,6,0.96) 100%)",
            opacity: spotAlpha,
            pointerEvents: "none",
          }}
        />
      )}

      {/* Top clean authority header (no plastic pill box) */}
      {!inProof && (
        <div
          style={{
            position: "absolute",
            top: 155,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              fontFamily: "'Songti SC', 'PingFang SC', serif",
              fontSize: 48,
              fontWeight: 900,
              color: "#FFFBEB",
              letterSpacing: 2,
              textShadow: "0 4px 20px rgba(0,0,0,0.8)",
            }}
          >
            剪视频商用配乐避坑
          </div>
          <div style={{ width: 96, height: 3, background: "#E8C67A", borderRadius: 99 }} />
        </div>
      )}

      {/* Glass Evidence Card during Clip 2 (idx === 2: 12 stems & commercial copyright) */}
      {curIdx === 2 && (() => {
        const ent = spring({ frame: localFrame, fps, config: { damping: 15, stiffness: 130 } });
        return (
          <div
            style={{
              position: "absolute",
              left: 58,
              right: 58,
              top: 1090,
              opacity: ent,
              transform: `translateY(${interpolate(ent, [0, 1], [28, 0])}px)`,
              padding: "26px 30px",
              borderRadius: 24,
              background: "rgba(15, 22, 18, 0.82)",
              backdropFilter: "blur(16px)",
              border: "1.5px solid rgba(232, 198, 122, 0.42)",
              boxShadow: "0 18px 46px rgba(0,0,0,0.5)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ fontSize: 24, fontWeight: 800, color: "#E8C67A", letterSpacing: 1 }}>
              MELO 音乐 · 商用交付清单
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.48 }}>
              ① 无损 WAV + 最高 12 分轨导出
              <br />② 会员商用版权清晰 · 支持全平台配乐
            </div>
          </div>
        );
      })()}

      {/* Clean bottom subtitle in safe zone */}
      {!inProof && activeSub && (() => {
        const lines = splitBalancedLines(activeSub, 15);
        return (
          <div
            style={{
              position: "absolute",
              left: 52,
              right: 52,
              bottom: 425,
              display: "flex",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                padding: "13px 28px",
                borderRadius: 16,
                background: "rgba(11, 15, 13, 0.76)",
                border: "1px solid rgba(232, 198, 122, 0.3)",
                textAlign: "center",
              }}
            >
              {lines.map((ln, i) => (
                <div
                  key={i}
                  style={{
                    fontFamily: "'PingFang SC', sans-serif",
                    fontSize: 38,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    lineHeight: 1.38,
                  }}
                >
                  {ln}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ==================== ENDING PROOF STAGE: REAL MELO EXPORT UI + REAL FILM SCORE ==================== */}
      {inProof && (
        <Sequence from={tl.proofStart} durationInFrames={tl.proofFrames}>
          <AbsoluteFill style={{ backgroundColor: "#0D110F" }}>
            <Audio src={staticFile(episode.meloTrackFile)} volume={0.96} />
            <AbsoluteFill
              style={{
                background:
                  "radial-gradient(circle at 50% 34%, rgba(232, 198, 122, 0.16) 0%, #0E1310 64%, #090C0A 100%)",
              }}
            />

            {/* Header */}
            <div style={{ position: "absolute", top: 190, left: 60, right: 60, textAlign: "center" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "10px 24px",
                  borderRadius: 999,
                  background: "rgba(232, 198, 122, 0.14)",
                  border: "1px solid rgba(232, 198, 122, 0.45)",
                  color: "#F3D391",
                  fontSize: 25,
                  fontWeight: 800,
                }}
              >
                ▶ MELO 音乐真实原声 · 影视管弦纯配乐
              </div>
              <div
                style={{
                  marginTop: 24,
                  fontFamily: "'Songti SC', 'PingFang SC', serif",
                  fontSize: 54,
                  fontWeight: 900,
                  color: "#FFFFFF",
                }}
              >
                无损 WAV · 12 分轨直出
              </div>
            </div>

            {/* Real MELO Export UI card zoomed cleanly */}
            <div
              style={{
                position: "absolute",
                top: 455,
                left: 56,
                right: 56,
                height: 690,
                borderRadius: 28,
                overflow: "hidden",
                border: "2px solid rgba(232, 198, 122, 0.38)",
                boxShadow: "0 28px 70px rgba(0,0,0,0.65)",
                background: "#121316",
              }}
            >
              <Img
                src={staticFile(episode.meloExportImg)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center center",
                  transform: `scale(${interpolate(frame - tl.proofStart, [0, tl.proofFrames], [1.45, 1.56])})`,
                }}
              />
            </div>

            {/* Animated audio equalizer bars */}
            <div
              style={{
                position: "absolute",
                top: 1215,
                left: 120,
                right: 120,
                height: 110,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 12,
              }}
            >
              {Array.from({ length: 28 }).map((_, i) => {
                const lf = frame - tl.proofStart;
                const h = 18 + Math.abs(Math.sin(lf * 0.22 + i * 0.65) * Math.cos(lf * 0.13 - i * 0.35)) * 78;
                return (
                  <div
                    key={i}
                    style={{
                      width: 14,
                      height: h,
                      borderRadius: 99,
                      background: "linear-gradient(180deg, #FDE68A, #D97706)",
                    }}
                  />
                );
              })}
            </div>

            {/* Circular Qiqi avatar sign-off */}
            <div
              style={{
                position: "absolute",
                bottom: 390,
                left: 60,
                right: 60,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 20,
              }}
            >
              <Img
                src={staticFile(episode.hostImg)}
                style={{
                  width: 94,
                  height: 94,
                  borderRadius: "50%",
                  objectFit: "cover",
                  objectPosition: "center 20%",
                  border: "3px solid #E8C67A",
                }}
              />
              <div style={{ color: "#E2E8F0", fontSize: 30, fontWeight: 700 }}>
                听完记住 MELO 音乐，剪片再也不怕踩版权坑
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/* ==================== Q2 专属小红书防限流封面（3:4 & 9:16） ==================== */
export const Qiqi02Cover: React.FC<{ episode: Qiqi02Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isXhs = ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#141816", overflow: "hidden" }}>
      <Img
        src={staticFile(episode.hostImg)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 18%",
          transform: isXhs ? "scale(1.06)" : "scale(1.0)",
        }}
      />
      {/* Behind-head dramatic gold word on cover too! */}
      <div
        style={{
          position: "absolute",
          top: isXhs ? 115 : 220,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: "'Songti SC', serif",
          fontSize: isXhs ? 220 : 250,
          fontWeight: 900,
          color: "rgba(243, 211, 145, 0.85)",
          letterSpacing: 20,
        }}
      >
        版权
      </div>
      <Img
        src={staticFile(episode.hostCutout)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 18%",
          transform: isXhs ? "scale(1.06)" : "scale(1.0)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(12,16,14,0.08) 0%, rgba(12,16,14,0) 48%, rgba(12,16,14,0.82) 76%, rgba(12,16,14,0.94) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          bottom: isXhs ? 115 : 370,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 12,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 78 : 84,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.15,
            textShadow: "0 8px 28px rgba(0,0,0,0.85)",
          }}
        >
          剪视频乱用免费BGM？
        </div>
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 74 : 80,
            fontWeight: 900,
            color: "#F3D391",
            lineHeight: 1.15,
            textShadow: "0 8px 28px rgba(0,0,0,0.85)",
          }}
        >
          3招搞定商用纯配乐
        </div>
      </div>
    </AbsoluteFill>
  );
};
