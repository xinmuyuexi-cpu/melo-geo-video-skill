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

export interface Qiqi03Cue {
  id: string;
  text: string;
  file: string;
  durationSec: number;
}

export interface Qiqi03Episode {
  id: string;
  fps?: number;
  hostImg: string;
  openFile?: string;
  openDurSec: number;
  closeFile?: string;
  closeDurSec: number;
  parisImgs: string[];
  meloHomeImg: string;
  meloPlansImg: string;
  meloExportImg: string;
  meloTrackFile: string;
  meloTrackDurSec: number;
  bgmFile: string;
  cues: Qiqi03Cue[];
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Qiqi03Props = { episode: Qiqi03Episode };

export function computeQiqi03Timeline(ep: Qiqi03Episode, fps = 24) {
  const openF = Math.round((ep.openDurSec ?? 7.0) * fps);
  const s1F = Math.round(((ep.cues[0]?.durationSec ?? 5.2) + 0.3) * fps);
  const pureDropF = Math.round(7.8 * fps); // Act 1 pure French electronic showcase!
  const act1Total = s1F + pureDropF;

  const s2F = Math.round(((ep.cues[1]?.durationSec ?? 8.6) + 0.3) * fps);
  const s3F = Math.round(((ep.cues[2]?.durationSec ?? 6.0) + 0.3) * fps);
  const s4F = Math.round(((ep.cues[3]?.durationSec ?? 7.1) + 0.3) * fps);
  const act2Total = s2F + s3F + s4F;

  const closeF = Math.round((ep.closeDurSec ?? 6.0) * fps);

  return {
    openStart: 0,
    openF,
    act1Start: openF,
    s1F,
    pureDropStart: openF + s1F,
    pureDropF,
    act1Total,
    act2Start: openF + act1Total,
    s2Start: openF + act1Total,
    s2F,
    s3Start: openF + act1Total + s2F,
    s3F,
    s4Start: openF + act1Total + s2F + s3F,
    s4F,
    act2Total,
    closeStart: openF + act1Total + act2Total,
    closeF,
    totalFrames: openF + act1Total + act2Total + closeF,
  };
}

/** 原生 3:4 (1080×1440) 成品先炸 × Apple Music 毛玻璃歌词卡 × 真实手机实操教程 */
export const Qiqi03FrenchVlogGuide: React.FC<Qiqi03Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeQiqi03Timeline(episode, fps);

  const inOpen = frame < tl.act1Start;
  const inAct1 = frame >= tl.act1Start && frame < tl.act2Start;
  const inAct2 = frame >= tl.act2Start && frame < tl.closeStart;
  const inClose = frame >= tl.closeStart;

  // Subtitle selector
  let subText = "";
  if (inOpen) {
    const t = frame / fps;
    subText = t < 3.4 ? "深夜剪完一条很有氛围的日常片" : "翻遍曲库却找不到刚好对味的BGM？";
  } else if (frame >= tl.act1Start && frame < tl.pureDropStart) {
    subText = episode.cues[0]?.text || "";
  } else if (frame >= tl.s2Start && frame < tl.s3Start) {
    subText = episode.cues[1]?.text || "";
  } else if (frame >= tl.s3Start && frame < tl.s4Start) {
    subText = episode.cues[2]?.text || "";
  } else if (frame >= tl.s4Start && frame < tl.closeStart) {
    subText = episode.cues[3]?.text || "";
  } else if (inClose) {
    const t = (frame - tl.closeStart) / fps;
    subText = t < 3.0 ? "就这么几步，做出专属氛围原声" : "这条先收藏，下次剪片直接照着试";
  }

  // Step index in Act 2 (0, 1, 2)
  const stepIdx = frame < tl.s3Start ? 0 : frame < tl.s4Start ? 1 : 2;
  const stepsMeta = [
    { num: "01", label: "输入画面灵感", img: episode.meloHomeImg, zoom: 1.04, focusY: "52%", tip: "直接打中文画面与情绪，不用懂英文乐理词" },
    { num: "02", label: "AI 制作人挑方案", img: episode.meloPlansImg, zoom: 1.48, focusY: "48%", tip: "自动拆出多个编曲方向，确认后 1 分钟出成品" },
    { num: "03", label: "对话改局部 & 导出", img: episode.meloExportImg, zoom: 1.5, focusY: "50%", tip: "支持无损 WAV + 12 分轨导出，商用更省心" },
  ];

  // Act 1 rolling French/Chinese lyrics synced to Dernier métro
  const act1Sec = (frame - tl.act1Start) / fps;
  const frenchLyrics = [
    { t: 0.0, fr: "Dernier métro, on l'a gagné", zh: "午夜末班地铁，我们刚刚赶上" },
    { t: 4.0, fr: "Deux inconnus, presque essoufflés", zh: "两个陌生人，在站台微喘相视" },
    { t: 7.5, fr: "Tu ris encore, je perds le fil", zh: "你笑着转头，霓虹晃过车窗" },
    { t: 10.6, fr: "Le train nous prend dans la nuit", zh: "列车带我们滑进巴黎夜色里" },
  ];
  let activeLyricIdx = 0;
  for (let i = 0; i < frenchLyrics.length; i++) {
    if (act1Sec >= frenchLyrics[i].t) activeLyricIdx = i;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1015" }}>
      {/* Audio Layer */}
      {episode.bgmFile && (
        <Sequence from={tl.act2Start} durationInFrames={tl.act2Total}>
          <Audio src={staticFile(episode.bgmFile)} volume={0.12} />
        </Sequence>
      )}
      {/* Act 1 Real MELO French Electronic track (ducked under s1, full bloom in pureDrop!) */}
      <Sequence from={tl.act1Start} durationInFrames={tl.act1Total}>
        <Audio
          src={staticFile(episode.meloTrackFile)}
          volume={(f) => (f < tl.s1F ? 0.3 : interpolate(f, [tl.s1F, tl.s1F + 12], [0.32, 0.94], { extrapolateRight: "clamp" }))}
        />
      </Sequence>
      {/* Off-screen Qiqi TTS cues */}
      {episode.cues[0] && (
        <Sequence from={tl.act1Start} durationInFrames={tl.s1F}>
          <Audio src={staticFile(episode.cues[0].file)} volume={1.0} />
        </Sequence>
      )}
      {episode.cues[1] && (
        <Sequence from={tl.s2Start} durationInFrames={tl.s2F}>
          <Audio src={staticFile(episode.cues[1].file)} volume={1.0} />
        </Sequence>
      )}
      {episode.cues[2] && (
        <Sequence from={tl.s3Start} durationInFrames={tl.s3F}>
          <Audio src={staticFile(episode.cues[2].file)} volume={1.0} />
        </Sequence>
      )}
      {episode.cues[3] && (
        <Sequence from={tl.s4Start} durationInFrames={tl.s4F}>
          <Audio src={staticFile(episode.cues[3].file)} volume={1.0} />
        </Sequence>
      )}

      {/* ==================== OPEN: QIQI AT RAINY NIGHT WINDOW DESK (3:4) ==================== */}
      {inOpen && (
        <Sequence from={0} durationInFrames={tl.openF}>
          <AbsoluteFill>
            {episode.openFile ? (
              <OffthreadVideo src={staticFile(episode.openFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* ==================== ACT 1: PARIS MIDNIGHT CINEMA + FLOATING LYRIC CARD ==================== */}
      {inAct1 && (() => {
        const lf = frame - tl.act1Start;
        const imgIdx = Math.min(episode.parisImgs.length - 1, Math.floor((lf / tl.act1Total) * episode.parisImgs.length));
        const sc = interpolate(lf, [0, tl.act1Total], [1.02, 1.1]);
        return (
          <AbsoluteFill>
            <Img
              src={staticFile(episode.parisImgs[imgIdx] || episode.parisImgs[0])}
              style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${sc})` }}
            />
            <AbsoluteFill
              style={{
                background:
                  "linear-gradient(180deg, rgba(10,12,18,0.45) 0%, rgba(10,12,18,0.08) 42%, rgba(10,12,18,0.72) 100%)",
              }}
            />

            {/* Apple Music style Frosted Floating Lyric Card (Top-Left) */}
            <div
              style={{
                position: "absolute",
                top: 90,
                left: 52,
                right: 52,
                padding: "28px 32px",
                borderRadius: 28,
                background: "rgba(14, 17, 24, 0.72)",
                backdropFilter: "blur(18px)",
                border: "1.5px solid rgba(255,255,255,0.18)",
                boxShadow: "0 22px 54px rgba(0,0,0,0.48)",
                display: "flex",
                flexDirection: "column",
                gap: 16,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Img src={staticFile("brand/logo-melo.png")} style={{ width: 42, height: 42, borderRadius: 10 }} />
                  <span style={{ fontSize: 24, fontWeight: 800, color: "#7DD3FC" }}>
                    ▶ MELO 真实原声 · Dernier métro
                  </span>
                </div>
                <span style={{ fontSize: 20, fontWeight: 700, color: "rgba(255,255,255,0.65)" }}>法式电子流行</span>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 4 }}>
                {frenchLyrics.map((item, idx) => {
                  const isActive = idx === activeLyricIdx;
                  return (
                    <div
                      key={idx}
                      style={{
                        opacity: isActive ? 1 : 0.36,
                        transform: `scale(${isActive ? 1.02 : 0.96})`,
                        transformOrigin: "left center",
                      }}
                    >
                      <div style={{ fontFamily: "'Helvetica Neue', sans-serif", fontSize: isActive ? 34 : 26, fontWeight: 800, color: isActive ? "#FFFFFF" : "#CBD5E1" }}>
                        {item.fr}
                      </div>
                      <div style={{ fontFamily: "'PingFang SC', sans-serif", fontSize: isActive ? 26 : 21, fontWeight: 600, color: isActive ? "#FDE68A" : "#94A3B8" }}>
                        {item.zh}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ==================== ACT 2: 3-STEP REAL MOBILE GUIDE ON DARK OBSIDIAN STAGE ==================== */}
      {inAct2 && (() => {
        const curStep = stepsMeta[stepIdx];
        const stepStart = stepIdx === 0 ? tl.s2Start : stepIdx === 1 ? tl.s3Start : tl.s4Start;
        const stepDur = stepIdx === 0 ? tl.s2F : stepIdx === 1 ? tl.s3F : tl.s4F;
        const lf = frame - stepStart;
        const ent = spring({ frame: lf, fps, config: { damping: 15, stiffness: 135 } });
        return (
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 25%, #1F2433 0%, #10131C 62%, #0B0D14 100%)",
              padding: "66px 48px",
            }}
          >
            {/* Compact Top 3-Step Progress Bar */}
            <div style={{ display: "flex", gap: 14, marginBottom: 42 }}>
              {stepsMeta.map((st, idx) => {
                const active = idx === stepIdx;
                return (
                  <div
                    key={st.num}
                    style={{
                      flex: 1,
                      padding: "14px 16px",
                      borderRadius: 16,
                      background: active ? "#FACC15" : "rgba(255,255,255,0.08)",
                      color: active ? "#111318" : "rgba(255,255,255,0.58)",
                      fontFamily: "'PingFang SC', sans-serif",
                      fontSize: 24,
                      fontWeight: 800,
                      textAlign: "center",
                    }}
                  >
                    {st.num} · {st.label}
                  </div>
                );
              })}
            </div>

            {/* Center Real Interface Showcase */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 28,
                opacity: ent,
                transform: `translateY(${interpolate(ent, [0, 1], [24, 0])}px)`,
              }}
            >
              <div
                style={{
                  width: 960,
                  height: 760,
                  borderRadius: 28,
                  overflow: "hidden",
                  border: "2px solid rgba(250, 204, 21, 0.42)",
                  boxShadow: "0 26px 64px rgba(0,0,0,0.55)",
                  background: "#0B0C10",
                }}
              >
                <Img
                  src={staticFile(curStep.img)}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: stepIdx === 0 ? "contain" : "cover",
                    objectPosition: `center ${curStep.focusY}`,
                    transform: `scale(${interpolate(lf, [0, stepDur], [curStep.zoom, curStep.zoom + 0.06])})`,
                  }}
                />
              </div>

              <div
                style={{
                  width: 960,
                  padding: "22px 30px",
                  borderRadius: 20,
                  background: "rgba(255,255,255,0.07)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 30,
                  fontWeight: 700,
                  color: "#F8FAFC",
                  textAlign: "center",
                }}
              >
                {curStep.tip}
              </div>
            </div>
          </AbsoluteFill>
        );
      })()}

      {/* ==================== CLOSE: QIQI WARM SIGN-OFF ==================== */}
      {inClose && (
        <Sequence from={tl.closeStart} durationInFrames={tl.closeF}>
          <AbsoluteFill>
            {episode.closeFile ? (
              <OffthreadVideo src={staticFile(episode.closeFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            )}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Clean Bottom Subtitle (hidden during Act 1 pure music drop) */}
      {subText && (
        <div
          style={{
            position: "absolute",
            left: 48,
            right: 48,
            bottom: 118,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "12px 26px",
              borderRadius: 16,
              background: "rgba(10, 12, 18, 0.78)",
              border: "1px solid rgba(255,255,255,0.16)",
              textAlign: "center",
            }}
          >
            {splitBalancedLines(subText, 17).map((ln, i) => (
              <div
                key={i}
                style={{
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 35,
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
      )}
    </AbsoluteFill>
  );
};

/* ==================== Q3 专属小红书防限流封面（3:4 & 9:16） ==================== */
export const Qiqi03Cover: React.FC<{ episode: Qiqi03Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isXhs = ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#12100E", overflow: "hidden" }}>
      <Img
        src={staticFile(episode.hostImg)}
        style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 18%" }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(12,11,10,0.06) 0%, rgba(12,11,10,0) 44%, rgba(12,11,10,0.78) 72%, rgba(12,11,10,0.94) 100%)",
        }}
      />
      {/* Top-right tiny Paris cinema Polaroid teaser */}
      <div
        style={{
          position: "absolute",
          top: isXhs ? 56 : 165,
          right: 48,
          width: 210,
          height: 270,
          borderRadius: 20,
          overflow: "hidden",
          border: "3px solid rgba(253, 230, 138, 0.8)",
          boxShadow: "0 18px 40px rgba(0,0,0,0.52)",
          transform: "rotate(4deg)",
        }}
      >
        <Img src={staticFile(episode.parisImgs[0])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>

      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          bottom: isXhs ? 110 : 370,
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
            fontSize: isXhs ? 80 : 86,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.14,
            textShadow: "0 8px 28px rgba(0,0,0,0.84)",
          }}
        >
          剪Vlog找不到BGM？
        </div>
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 74 : 80,
            fontWeight: 900,
            color: "#7DD3FC",
            lineHeight: 1.15,
            textShadow: "0 8px 28px rgba(0,0,0,0.85)",
          }}
        >
          1句话写法式浪漫原声
        </div>
      </div>
    </AbsoluteFill>
  );
};
