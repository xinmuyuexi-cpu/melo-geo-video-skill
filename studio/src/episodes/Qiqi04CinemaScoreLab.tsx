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

export interface Qiqi04Cue {
  id: string;
  text: string;
  file: string;
  durationSec: number;
}

export interface Qiqi04Episode {
  id: string;
  fps?: number;
  hostImg: string;
  openFile?: string;
  openDurSec: number;
  closeFile?: string;
  closeDurSec: number;
  cineImgs: string[];
  bad1File: string;
  bad1DurSec: number;
  bad2File: string;
  bad2DurSec: number;
  epicFile: string;
  epicDurSec: number;
  epicPeaks: number[];
  bgmFile: string;
  cues: Qiqi04Cue[];
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Qiqi04Props = { episode: Qiqi04Episode };

export function computeQiqi04Timeline(ep: Qiqi04Episode, fps = 24) {
  const openF = Math.round((ep.openDurSec ?? 7.0) * fps);
  const s1F = Math.round(((ep.cues[0]?.durationSec ?? 7.3) + 0.25) * fps);
  const t1F = Math.round((ep.bad1DurSec ?? 6.5) * fps);
  const s2F = Math.round(((ep.cues[1]?.durationSec ?? 8.6) + 0.25) * fps);
  const t2F = Math.round((ep.bad2DurSec ?? 5.6) * fps);
  const s3F = Math.round(((ep.cues[2]?.durationSec ?? 7.7) + 0.25) * fps);
  const t3F = Math.round((ep.epicDurSec ?? 15.0) * fps);
  const s4F = Math.round(((ep.cues[3]?.durationSec ?? 5.8) + 0.25) * fps);
  const closeF = Math.round((ep.closeDurSec ?? 6.0) * fps);

  let c = 0;
  const openStart = c; c += openF;
  const s1Start = c; c += s1F;
  const t1Start = c; c += t1F;
  const s2Start = c; c += s2F;
  const t2Start = c; c += t2F;
  const s3Start = c; c += s3F;
  const t3Start = c; c += t3F;
  const s4Start = c; c += s4F;
  const closeStart = c; c += closeF;

  return {
    openStart, openF,
    s1Start, s1F,
    t1Start, t1F,
    s2Start, s2F,
    t2Start, t2F,
    s3Start, s3F,
    t3Start, t3F,
    s4Start, s4F,
    closeStart, closeF,
    totalFrames: c,
  };
}

/** 12 号风格 · 电影音画三轮实测 × 吐槽反差实验室（原生 9:16） */
export const Qiqi04CinemaScoreLab: React.FC<Qiqi04Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeQiqi04Timeline(episode, fps);

  const inOpen = frame < tl.s1Start;
  const inClose = frame >= tl.closeStart;
  const inLab = !inOpen && !inClose;

  // Determine current test round & speaking state
  let roundLabel = "ROUND 01 · 错位翻车对照";
  let roundColor = "#F97316";
  let memeBadge = "";
  let isSilentFreeze = false;
  let subText = "";
  let cineIdx = 0;
  let waveEnergy = 0.2;

  if (inOpen) {
    const t = frame / fps;
    subText = t < 3.5 ? "同一段电影空镜换上3种完全不同的配乐" : "画面气质能差出多少倍？直接开测！";
  } else if (frame < tl.t1Start) {
    subText = episode.cues[0]?.text || "";
    cineIdx = 0;
  } else if (frame < tl.s2Start) {
    roundLabel = "TEST 01 · 欢快小游戏音色（反面对照）";
    roundColor = "#FB7185";
    memeBadge = "史诗古堡变小游戏？！";
    cineIdx = 0;
    waveEnergy = 0.6 + 0.35 * Math.sin(frame * 0.6);
  } else if (frame < tl.t2Start) {
    roundLabel = "ROUND 02 · 断音踩坑对照";
    roundColor = "#F59E0B";
    subText = episode.cues[1]?.text || "";
    cineIdx = 1;
  } else if (frame < tl.s3Start) {
    const localSec = (frame - tl.t2Start) / fps;
    roundLabel = "TEST 02 · 高潮前突然断音（反面对照）";
    roundColor = "#EF4444";
    cineIdx = 1;
    if (localSec >= 3.5) {
      isSilentFreeze = true;
      memeBadge = "？？？ 我高潮呢？！";
      waveEnergy = 0.02;
    } else {
      waveEnergy = 0.35 + localSec * 0.14;
    }
  } else if (frame < tl.t3Start) {
    roundLabel = "ROUND 03 · MELO 音乐影视管弦直出";
    roundColor = "#38BDF8";
    subText = episode.cues[2]?.text || "";
    cineIdx = 2;
  } else if (frame < tl.s4Start) {
    const lf = frame - tl.t3Start;
    roundLabel = "▶ MELO 真实原声 · 电影级管弦纯配乐";
    roundColor = "#FBBF24";
    cineIdx = Math.min(2, Math.floor((lf / tl.t3F) * 3));
    waveEnergy = episode.epicPeaks?.[Math.min(episode.epicPeaks.length - 1, lf)] ?? 0.72;
  } else if (frame < tl.closeStart) {
    roundLabel = "MELO 音乐 · 多轮精修 + 12 分轨对点";
    roundColor = "#38BDF8";
    subText = episode.cues[3]?.text || "";
    cineIdx = 2;
    waveEnergy = 0.45;
  } else {
    const t = (frame - tl.closeStart) / fps;
    subText = t < 2.8 ? "是不是一下就有大银幕那味了？" : "这三轮里哪一版把你笑到了，评论区聊聊";
  }

  const mm = String(Math.floor(frame / fps / 60)).padStart(2, "0");
  const ss = String(Math.floor((frame / fps) % 60)).padStart(2, "0");
  const ff = String(frame % fps).padStart(2, "0");

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D12" }}>
      {/* Audio tracks */}
      {episode.cues[0] && (
        <Sequence from={tl.s1Start} durationInFrames={tl.s1F}>
          <Audio src={staticFile(episode.cues[0].file)} volume={1.0} />
          {episode.bgmFile && <Audio src={staticFile(episode.bgmFile)} volume={0.11} />}
        </Sequence>
      )}
      <Sequence from={tl.t1Start} durationInFrames={tl.t1F}>
        <Audio src={staticFile(episode.bad1File)} volume={0.92} />
      </Sequence>
      {episode.cues[1] && (
        <Sequence from={tl.s2Start} durationInFrames={tl.s2F}>
          <Audio src={staticFile(episode.cues[1].file)} volume={1.0} />
          {episode.bgmFile && <Audio src={staticFile(episode.bgmFile)} volume={0.11} />}
        </Sequence>
      )}
      <Sequence from={tl.t2Start} durationInFrames={tl.t2F}>
        <Audio src={staticFile(episode.bad2File)} volume={0.95} />
      </Sequence>
      {episode.cues[2] && (
        <Sequence from={tl.s3Start} durationInFrames={tl.s3F}>
          <Audio src={staticFile(episode.cues[2].file)} volume={1.0} />
          {episode.bgmFile && <Audio src={staticFile(episode.bgmFile)} volume={0.11} />}
        </Sequence>
      )}
      <Sequence from={tl.t3Start} durationInFrames={tl.t3F}>
        <Audio src={staticFile(episode.epicFile)} volume={0.96} />
      </Sequence>
      {episode.cues[3] && (
        <Sequence from={tl.s4Start} durationInFrames={tl.s4F}>
          <Audio src={staticFile(episode.cues[3].file)} volume={1.0} />
          {episode.bgmFile && <Audio src={staticFile(episode.bgmFile)} volume={0.14} />}
        </Sequence>
      )}

      {/* ==================== OPEN & CLOSE: QIQI AT EDITING DESK ==================== */}
      {inOpen && (
        <Sequence from={0} durationInFrames={tl.openF}>
          {episode.openFile ? (
            <OffthreadVideo src={staticFile(episode.openFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </Sequence>
      )}
      {inClose && (
        <Sequence from={tl.closeStart} durationInFrames={tl.closeF}>
          {episode.closeFile ? (
            <OffthreadVideo src={staticFile(episode.closeFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <Img src={staticFile(episode.hostImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          )}
        </Sequence>
      )}

      {/* ==================== DIRECTOR MONITOR LAB STAGE ==================== */}
      {inLab && (
        <AbsoluteFill
          style={{
            background: "radial-gradient(circle at 50% 40%, #19202D 0%, #0C0F16 70%, #07090D 100%)",
          }}
        >
          {/* Top Director REC + Timecode + Round Badge (safe zone top 165px) */}
          <div
            style={{
              position: "absolute",
              top: 165,
              left: 48,
              right: 48,
              display: "flex",
              flexDirection: "column",
              gap: 18,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    background: isSilentFreeze ? "#64748B" : "#EF4444",
                    opacity: frame % 24 < 14 ? 1 : 0.3,
                  }}
                />
                <span style={{ fontFamily: "'Menlo', monospace", fontSize: 24, fontWeight: 700, color: "#E2E8F0" }}>
                  REC · 00:{mm}:{ss}:{ff}
                </span>
              </div>
              <span style={{ fontFamily: "'Menlo', monospace", fontSize: 22, color: "#94A3B8" }}>
                AUDIO LAB 48kHz
              </span>
            </div>

            <div
              style={{
                alignSelf: "flex-start",
                padding: "12px 24px",
                borderRadius: 14,
                background: `${roundColor}24`,
                border: `2px solid ${roundColor}`,
                color: "#FFFFFF",
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 28,
                fontWeight: 800,
              }}
            >
              {roundLabel}
            </div>
          </div>

          {/* Center 16:9 Cinema Monitor Window (y = 360..920) */}
          <div
            style={{
              position: "absolute",
              top: 355,
              left: 36,
              right: 36,
              height: 568,
              borderRadius: 22,
              overflow: "hidden",
              border: `3px solid ${isSilentFreeze ? "#EF4444" : "rgba(255,255,255,0.22)"}`,
              boxShadow: "0 26px 68px rgba(0,0,0,0.65)",
              background: "#000",
            }}
          >
            <Img
              src={staticFile(episode.cineImgs[cineIdx] || episode.cineImgs[0])}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: isSilentFreeze ? "grayscale(0.85) contrast(1.1)" : "contrast(1.04) saturate(1.08)",
                transform: isSilentFreeze ? "scale(1.04)" : `scale(${1.02 + ((frame % 180) / 180) * 0.08})`,
              }}
            />
            {/* Meme tilted sticker stamp on funny fails */}
            {memeBadge && (
              <div
                style={{
                  position: "absolute",
                  top: 34,
                  right: 30,
                  padding: "14px 26px",
                  borderRadius: 14,
                  background: "#FEF08A",
                  border: "4px solid #111318",
                  boxShadow: "6px 6px 0 #111318",
                  transform: "rotate(-5deg)",
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 34,
                  fontWeight: 900,
                  color: "#111318",
                }}
              >
                {memeBadge}
              </div>
            )}
          </div>

          {/* Lower Oscilloscope / Waveform Deck (y = 975..1240) */}
          <div
            style={{
              position: "absolute",
              top: 975,
              left: 48,
              right: 48,
              height: 225,
              borderRadius: 22,
              background: "rgba(15, 20, 30, 0.85)",
              border: "1.5px solid rgba(255,255,255,0.14)",
              padding: "24px 30px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'PingFang SC', sans-serif", fontSize: 22, color: "#94A3B8", fontWeight: 700 }}>
              <span>实时音轨波形示波器</span>
              <span style={{ color: isSilentFreeze ? "#EF4444" : roundColor }}>
                {isSilentFreeze ? "SIGNAL LOST · 0 dB" : "ACTIVE · -14 LUFS"}
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", height: 120, gap: 8 }}>
              {Array.from({ length: 32 }).map((_, i) => {
                const mod = isSilentFreeze
                  ? 0.04
                  : Math.abs(Math.sin(frame * 0.28 + i * 0.52) * Math.cos(frame * 0.17 - i * 0.31)) * waveEnergy;
                const h = Math.max(6, Math.min(112, 10 + mod * 110));
                return (
                  <div
                    key={i}
                    style={{
                      flex: 1,
                      height: h,
                      borderRadius: 99,
                      background: isSilentFreeze ? "#475569" : roundColor,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Clean Bottom Subtitle in safe zone */}
      {subText && (
        <div
          style={{
            position: "absolute",
            left: 50,
            right: 50,
            bottom: 425,
            display: "flex",
            justifyContent: "center",
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              padding: "13px 28px",
              borderRadius: 16,
              background: "rgba(10, 12, 18, 0.8)",
              border: "1px solid rgba(251, 191, 36, 0.35)",
              textAlign: "center",
            }}
          >
            {splitBalancedLines(subText, 16).map((ln, idx) => (
              <div
                key={idx}
                style={{
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 37,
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

/* ==================== Q4 专属小红书防限流封面（3:4 & 9:16） ==================== */
export const Qiqi04Cover: React.FC<{ episode: Qiqi04Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isXhs = ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1117", overflow: "hidden" }}>
      {/* Top 44%: Epic cinema still */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: isXhs ? "46%" : "44%", overflow: "hidden" }}>
        <Img src={staticFile(episode.cineImgs[0])} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      {/* Bottom 56%: Qiqi in denim shirt at editing desk */}
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: isXhs ? "56%" : "58%", overflow: "hidden" }}>
        <Img
          src={staticFile(episode.hostImg)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 32%" }}
        />
      </div>
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,18,0.12) 0%, rgba(10,12,18,0.84) 46%, rgba(10,12,18,0.22) 66%, rgba(10,12,18,0.45) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 50,
          right: 50,
          top: isXhs ? 520 : 730,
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
            textShadow: "0 8px 28px rgba(0,0,0,0.86)",
          }}
        >
          同段空镜换3种配乐
        </div>
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 74 : 80,
            fontWeight: 900,
            color: "#FBBF24",
            lineHeight: 1.15,
            textShadow: "0 8px 28px rgba(0,0,0,0.86)",
          }}
        >
          最后1版大片感炸了
        </div>
      </div>
    </AbsoluteFill>
  );
};
