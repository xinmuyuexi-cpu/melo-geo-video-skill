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

export interface Qiqi01Clip {
  id: string;
  file?: string;
  durationSec: number;
  subtitles: Array<{ startSec: number; endSec: number; text: string }>;
}

export interface Qiqi01Episode {
  id: string;
  fps?: number;
  hostImg: string;
  dogImg: string;
  meloHomeImg: string;
  meloExportImg: string;
  meloTrackFile: string;
  meloTrackDurationSec: number;
  bgmFile: string;
  clips: Qiqi01Clip[];
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Qiqi01Props = { episode: Qiqi01Episode };

export function computeQiqi01Timeline(ep: Qiqi01Episode, fps = 24) {
  const c1 = Math.round((ep.clips[0]?.durationSec ?? 7.0) * fps);
  const c2 = Math.round((ep.clips[1]?.durationSec ?? 8.0) * fps);
  const drop = Math.round((ep.meloTrackDurationSec ?? 14.5) * fps);
  const c3 = Math.round((ep.clips[2]?.durationSec ?? 7.0) * fps);
  return {
    c1Start: 0,
    c1Frames: c1,
    c2Start: c1,
    c2Frames: c2,
    dropStart: c1 + c2,
    dropFrames: drop,
    c3Start: c1 + c2 + drop,
    c3Frames: c3,
    totalFrames: c1 + c2 + drop + c3,
  };
}

const SplitSubtitleBar: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;
  const lines = splitBalancedLines(text, 16);
  return (
    <div
      style={{
        position: "absolute",
        top: 760,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "center",
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "13px 28px",
          borderRadius: 16,
          background: "rgba(22, 18, 15, 0.86)",
          border: "1.5px solid rgba(246, 206, 142, 0.42)",
          boxShadow: "0 12px 30px rgba(0,0,0,0.42)",
          textAlign: "center",
        }}
      >
        {lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: "'PingFang SC', sans-serif",
              fontSize: 36,
              fontWeight: 700,
              color: "#FFFBF5",
              lineHeight: 1.36,
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Qiqi01DogSplit: React.FC<Qiqi01Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeQiqi01Timeline(episode, fps);
  const inDrop = frame >= tl.dropStart && frame < tl.c3Start;

  // Determine active subtitle during talking clips
  let activeSub = "";
  const findSub = (clipIdx: number, startFrame: number) => {
    const clip = episode.clips[clipIdx];
    if (!clip) return "";
    const t = (frame - startFrame) / fps;
    return clip.subtitles.find((s) => t >= s.startSec && t <= s.endSec)?.text || "";
  };
  if (frame < tl.c2Start) activeSub = findSub(0, tl.c1Start);
  else if (frame < tl.dropStart) activeSub = findSub(1, tl.c2Start);
  else if (frame >= tl.c3Start) activeSub = findSub(2, tl.c3Start);

  const dropLocalSec = (frame - tl.dropStart) / fps;
  const vinylRot = (frame - tl.dropStart) * 2.2;
  const dogLyrics = [
    { s: 0.2, e: 3.4, en: "There's my dog at the door", zh: "推开门，我的狗狗就在门边" },
    { s: 3.5, e: 7.2, en: "Doing that little welcome dance", zh: "跳着只给我的小小欢迎舞" },
    { s: 7.3, e: 11.2, en: "Like I've been gone for a year", zh: "仿佛我离开了一整年那么久" },
    { s: 11.3, e: 14.3, en: "My dog at the door, best part of coming home", zh: "门口等我的你，是回家最暖的瞬间" },
  ];
  const curLyric = dogLyrics.find((l) => dropLocalSec >= l.s && dropLocalSec <= l.e);

  return (
    <AbsoluteFill style={{ backgroundColor: "#F6EFE4" }}>
      {/* Subtle lo-fi underscore ONLY during talking parts */}
      {episode.bgmFile && (
        <>
          <Sequence from={0} durationInFrames={tl.dropStart}>
            <Audio src={staticFile(episode.bgmFile)} volume={0.14} />
          </Sequence>
          <Sequence from={tl.c3Start} durationInFrames={tl.c3Frames}>
            <Audio src={staticFile(episode.bgmFile)} volume={0.14} />
          </Sequence>
        </>
      )}

      {/* ==================== SPLIT SCREEN MODE (C1, C2, C3) ==================== */}
      {!inDrop && (
        <AbsoluteFill>
          {/* TOP 42% (0..806px): Qiqi in cream hoodie on warm sunlit sofa */}
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 806, overflow: "hidden", background: "#1C1713" }}>
            <Sequence from={tl.c1Start} durationInFrames={tl.c1Frames}>
              {episode.clips[0]?.file ? (
                <OffthreadVideo src={staticFile(episode.clips[0].file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </Sequence>
            <Sequence from={tl.c2Start} durationInFrames={tl.c2Frames}>
              {episode.clips[1]?.file ? (
                <OffthreadVideo src={staticFile(episode.clips[1].file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </Sequence>
            <Sequence from={tl.c3Start} durationInFrames={tl.c3Frames}>
              {episode.clips[2]?.file ? (
                <OffthreadVideo src={staticFile(episode.clips[2].file)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              )}
            </Sequence>
          </div>

          {/* Warm editorial divider line */}
          <div style={{ position: "absolute", top: 804, left: 0, right: 0, height: 5, background: "#D97706", zIndex: 20 }} />

          {/* BOTTOM 58% (809..1920px): Warm Editorial Magazine Canvas */}
          <div
            style={{
              position: "absolute",
              top: 809,
              left: 0,
              right: 0,
              bottom: 0,
              background: "linear-gradient(180deg, #FAF4EA 0%, #EFE4D2 100%)",
              overflow: "hidden",
            }}
          >
            {/* Subtle paper grid texture */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                backgroundImage: "radial-gradient(rgba(120, 90, 60, 0.14) 1.5px, transparent 1.5px)",
                backgroundSize: "26px 26px",
              }}
            />

            {/* Scene 1 Bottom: Polaroid Dog Film Photo + Handwritten Inspiration Note */}
            {frame < tl.c2Start && (() => {
              const ent = spring({ frame, fps, config: { damping: 14, stiffness: 120 } });
              return (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 105,
                    gap: 28,
                    opacity: ent,
                    transform: `translateY(${interpolate(ent, [0, 1], [38, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 780,
                      padding: "20px 20px 44px 20px",
                      background: "#FFFFFF",
                      borderRadius: 16,
                      boxShadow: "0 20px 48px rgba(68, 44, 22, 0.18)",
                      transform: "rotate(-1.8deg)",
                    }}
                  >
                    <div style={{ width: "100%", height: 470, borderRadius: 10, overflow: "hidden" }}>
                      <Img
                        src={staticFile(episode.dogImg)}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          transform: `scale(${interpolate(frame, [0, tl.c1Frames], [1.0, 1.07])})`,
                        }}
                      />
                    </div>
                    <div
                      style={{
                        marginTop: 22,
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0 10px",
                      }}
                    >
                      <span style={{ fontFamily: "'PingFang SC', sans-serif", fontSize: 32, fontWeight: 800, color: "#2D2218" }}>
                        「每天傍晚，都在门口等我回家」
                      </span>
                      <span style={{ fontFamily: "'Helvetica Neue', sans-serif", fontSize: 22, fontWeight: 700, color: "#B45309" }}>
                        18:30 PM
                      </span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Scene 2 Bottom: Real h.51melo.com Mobile UI + One-Sentence Prompt Card */}
            {frame >= tl.c2Start && frame < tl.dropStart && (() => {
              const lf = frame - tl.c2Start;
              const ent = spring({ frame: lf, fps, config: { damping: 14, stiffness: 130 } });
              return (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 34,
                    padding: "80px 48px 260px 48px",
                    opacity: ent,
                    transform: `translateY(${interpolate(ent, [0, 1], [36, 0])}px)`,
                  }}
                >
                  {/* Real phone frame showing actual MELO mobile screenshot */}
                  <div
                    style={{
                      width: 360,
                      height: 700,
                      borderRadius: 42,
                      padding: 10,
                      background: "#16181D",
                      boxShadow: "0 24px 56px rgba(24, 18, 12, 0.34)",
                      border: "3px solid #353842",
                      overflow: "hidden",
                      flexShrink: 0,
                    }}
                  >
                    <div style={{ width: "100%", height: "100%", borderRadius: 32, overflow: "hidden" }}>
                      <Img src={staticFile(episode.meloHomeImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  </div>

                  {/* Right editorial workflow note */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 22, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <Img src={staticFile("brand/logo-melo.png")} style={{ width: 52, height: 52, borderRadius: 12 }} />
                      <span style={{ fontFamily: "'PingFang SC', sans-serif", fontSize: 34, fontWeight: 900, color: "#1F1914" }}>
                        MELO 音乐
                      </span>
                    </div>
                    <div
                      style={{
                        padding: "22px 24px",
                        borderRadius: 20,
                        background: "#FFFFFF",
                        border: "2px solid #E7D5BA",
                        boxShadow: "0 12px 28px rgba(80, 52, 24, 0.1)",
                      }}
                    >
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#B45309", marginBottom: 8 }}>输入一句话灵感</div>
                      <div style={{ fontSize: 28, fontWeight: 800, color: "#1E1915", lineHeight: 1.45 }}>
                        「我家的狗每天傍晚都在门口等我，温暖木吉他卧室流行」
                      </div>
                    </div>
                    <div
                      style={{
                        padding: "18px 22px",
                        borderRadius: 18,
                        background: "#261E18",
                        color: "#FDE68A",
                        fontSize: 25,
                        fontWeight: 700,
                        lineHeight: 1.45,
                      }}
                    >
                      ✓ 零乐理直接对话写歌
                      <br />✓ 局部不满意随时再改
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Scene 3 Bottom: Warm Wrap-up Spec Card + Dog Memory */}
            {frame >= tl.c3Start && (() => {
              const lf = frame - tl.c3Start;
              const ent = spring({ frame: lf, fps, config: { damping: 14, stiffness: 130 } });
              return (
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    paddingTop: 120,
                    gap: 28,
                    opacity: ent,
                    transform: `translateY(${interpolate(ent, [0, 1], [32, 0])}px)`,
                  }}
                >
                  <div
                    style={{
                      width: 880,
                      padding: "30px 34px",
                      borderRadius: 26,
                      background: "#FFFFFF",
                      border: "2px solid #E6D2B5",
                      boxShadow: "0 18px 42px rgba(72, 46, 20, 0.14)",
                      display: "flex",
                      alignItems: "center",
                      gap: 28,
                    }}
                  >
                    <Img src={staticFile(episode.dogImg)} style={{ width: 220, height: 220, borderRadius: 20, objectFit: "cover" }} />
                    <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1 }}>
                      <div style={{ fontSize: 24, fontWeight: 800, color: "#B45309" }}>MELO 音乐 · 真实成品</div>
                      <div style={{ fontSize: 36, fontWeight: 900, color: "#1D1712" }}>《My Dog at the Door》</div>
                      <div style={{ fontSize: 25, fontWeight: 600, color: "#57483A", lineHeight: 1.45 }}>
                        写给毛孩子 / 家人 / 朋友的专属记忆，每天还能领免费积分体验
                      </div>
                    </div>
                  </div>
                  <div
                    style={{
                      padding: "16px 32px",
                      borderRadius: 999,
                      background: "#261E18",
                      color: "#FFF7ED",
                      fontSize: 28,
                      fontWeight: 700,
                    }}
                  >
                    → 你最想把谁的故事写成一首歌？
                  </div>
                </div>
              );
            })()}
          </div>

          <SplitSubtitleBar text={activeSub} />
        </AbsoluteFill>
      )}

      {/* ==================== FULL-SCREEN MIDNIGHT VINYL STAGE (100% REAL MELO TRACK!) ==================== */}
      {inDrop && (
        <Sequence from={tl.dropStart} durationInFrames={tl.dropFrames}>
          <AbsoluteFill style={{ backgroundColor: "#14100D" }}>
            <Audio src={staticFile(episode.meloTrackFile)} volume={0.96} />
            {/* Blurred warm dog photo backdrop */}
            <Img
              src={staticFile(episode.dogImg)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "blur(28px) brightness(0.42) saturate(1.15)",
                transform: "scale(1.15)",
              }}
            />
            <AbsoluteFill
              style={{
                background: "linear-gradient(180deg, rgba(16,12,9,0.55) 0%, rgba(16,12,9,0.18) 45%, rgba(16,12,9,0.82) 100%)",
              }}
            />

            {/* Top authentic MELO badge */}
            <div
              style={{
                position: "absolute",
                top: 180,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 26px",
                  borderRadius: 999,
                  background: "rgba(20, 15, 11, 0.72)",
                  border: "1px solid rgba(251, 191, 36, 0.45)",
                }}
              >
                <span style={{ color: "#FBBF24", fontSize: 24, fontWeight: 900 }}>▶</span>
                <span style={{ fontFamily: "'PingFang SC', sans-serif", fontSize: 26, fontWeight: 700, color: "#FFFBEB" }}>
                  MELO 音乐真实原声 · My Dog at the Door
                </span>
              </div>
            </div>

            {/* Spinning 33 RPM Vinyl Record */}
            <div
              style={{
                position: "absolute",
                top: 390,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <div
                style={{
                  width: 650,
                  height: 650,
                  borderRadius: "50%",
                  background:
                    "repeating-radial-gradient(circle at center, #18181B 0px, #18181B 6px, #27272A 7px, #18181B 9px)",
                  boxShadow: "0 30px 80px rgba(0,0,0,0.68), inset 0 0 0 8px rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transform: `rotate(${vinylRot}deg)`,
                }}
              >
                <div
                  style={{
                    width: 340,
                    height: 340,
                    borderRadius: "50%",
                    overflow: "hidden",
                    border: "6px solid #F59E0B",
                    position: "relative",
                  }}
                >
                  <Img src={staticFile(episode.dogImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  <div
                    style={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      width: 36,
                      height: 36,
                      marginLeft: -18,
                      marginTop: -18,
                      borderRadius: "50%",
                      background: "#14100D",
                      border: "4px solid #FDE68A",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Bilingual synced chorus lyrics */}
            {curLyric && (
              <div
                style={{
                  position: "absolute",
                  top: 1140,
                  left: 60,
                  right: 60,
                  textAlign: "center",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                }}
              >
                <div
                  style={{
                    fontFamily: "'Helvetica Neue', sans-serif",
                    fontSize: 40,
                    fontWeight: 800,
                    color: "#FDE68A",
                    textShadow: "0 4px 18px rgba(0,0,0,0.75)",
                  }}
                >
                  {curLyric.en}
                </div>
                <div
                  style={{
                    fontFamily: "'PingFang SC', sans-serif",
                    fontSize: 38,
                    fontWeight: 700,
                    color: "#FFFFFF",
                    textShadow: "0 4px 18px rgba(0,0,0,0.8)",
                  }}
                >
                  {curLyric.zh}
                </div>
              </div>
            )}
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/* ==================== Q1 专属小红书防限流封面（3:4 & 9:16） ==================== */
export const Qiqi01Cover: React.FC<{ episode: Qiqi01Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isXhs = ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#1D1611", overflow: "hidden" }}>
      {/* Top 52%: Sunlit golden retriever photo */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: isXhs ? "52%" : "48%", overflow: "hidden" }}>
        <Img src={staticFile(episode.dogImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* Bottom 52%: Qiqi in warm cream hoodie */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: isXhs ? "50%" : "54%", overflow: "hidden" }}>
        <Img
          src={staticFile(episode.hostImg)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 22%" }}
        />
      </div>
      {/* Soft center dark gradient band for ultra-legible 2-line hook */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(20,15,10,0.1) 0%, rgba(20,15,10,0.22) 32%, rgba(20,15,10,0.82) 50%, rgba(20,15,10,0.25) 70%, rgba(20,15,10,0.4) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 54,
          right: 54,
          top: isXhs ? 560 : 790,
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
            fontSize: isXhs ? 86 : 92,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.14,
            textShadow: "0 8px 30px rgba(0,0,0,0.82)",
          }}
        >
          把我家的狗写成歌
        </div>
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 74 : 80,
            fontWeight: 900,
            color: "#FDE68A",
            lineHeight: 1.16,
            textShadow: "0 8px 30px rgba(0,0,0,0.85)",
          }}
        >
          2分钟真听哭了
        </div>
      </div>
    </AbsoluteFill>
  );
};
