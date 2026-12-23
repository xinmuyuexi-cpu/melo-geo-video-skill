import React from "react";
import { Img, interpolate, spring, staticFile, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const DUEL_PALETTE = {
  inkDark: "#111318",
  glassBg: "rgba(14, 16, 22, 0.72)",
  glassBorder: "rgba(255, 255, 255, 0.16)",
  warmAmber: "#F59E0B",
  sunoCoral: "#FF6B4A",
  sunoGold: "#FFB347",
  meloTeal: "#38BDF8",
  meloGold: "#E8C67A",
  textPrimary: "#F8FAFC",
  textMuted: "rgba(241, 245, 249, 0.72)",
};

/**
 * 真实音频能量驱动的发光双层动态波形（叠加在当前播放专辑封面中央）
 * peaks 为按视频帧率预采样的归一化 RMS/峰值数组 [0..1]
 */
export const RealAudioWaveform: React.FC<{
  width: number;
  height: number;
  frame: number;
  peaks: number[];
  localFrame: number;
  accentColor: string;
  secondaryColor: string;
  opacity?: number;
}> = ({ width, height, frame, peaks, localFrame, accentColor, secondaryColor, opacity = 1 }) => {
  const idx = Math.max(0, Math.min(peaks.length - 1, Math.floor(localFrame)));
  const prev = peaks[Math.max(0, idx - 1)] ?? 0.25;
  const curr = peaks[idx] ?? 0.25;
  const next = peaks[Math.min(peaks.length - 1, idx + 1)] ?? curr;
  const energy = Math.min(1, Math.max(0.08, prev * 0.25 + curr * 0.55 + next * 0.2));

  const pointsCount = 64;
  const midY = height / 2;
  const maxAmp = height * 0.42;

  const buildPath = (phaseShift: number, freqMult: number, ampMult: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= pointsCount; i++) {
      const t = i / pointsCount;
      const x = t * width;
      // Hann window tapering cleanly to zero at edges
      const edgeEnv = Math.sin(t * Math.PI);
      const env = Math.pow(edgeEnv, 1.35);
      // Sample nearby frames for organic horizontal wave travel
      const sampleOffset = Math.round((t - 0.5) * 8);
      const localPeak = peaks[Math.max(0, Math.min(peaks.length - 1, idx + sampleOffset))] ?? energy;
      const carrier =
        Math.sin(t * Math.PI * 6 * freqMult - frame * 0.42 + phaseShift) * 0.52 +
        Math.sin(t * Math.PI * 13 * freqMult + frame * 0.28 + phaseShift * 1.7) * 0.32 +
        Math.cos(t * Math.PI * 21 * freqMult - frame * 0.65) * 0.16;
      const y = midY + carrier * maxAmp * env * (0.28 + localPeak * 0.92) * ampMult;
      pts.push(`${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    return pts.join(" ");
  };

  const mainPath = buildPath(0, 1.0, 1.0);
  const ghostPath = buildPath(1.85, 1.25, 0.72);
  const gradId = `waveGrad_${accentColor.replace("#", "")}`;

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ overflow: "visible", opacity }}
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={secondaryColor} stopOpacity="0.2" />
          <stop offset="25%" stopColor={accentColor} stopOpacity="0.95" />
          <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
          <stop offset="75%" stopColor={secondaryColor} stopOpacity="0.95" />
          <stop offset="100%" stopColor={accentColor} stopOpacity="0.2" />
        </linearGradient>
        <filter id="waveGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Subtle center baseline */}
      <line
        x1={8}
        y1={midY}
        x2={width - 8}
        y2={midY}
        stroke="rgba(255,255,255,0.28)"
        strokeWidth={1.5}
      />

      {/* Secondary harmonic glow wave */}
      <path
        d={ghostPath}
        fill="none"
        stroke={secondaryColor}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.58}
        filter="url(#waveGlow)"
      />

      {/* Primary luminous audio-driven wave */}
      <path
        d={mainPath}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth={3.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        filter="url(#waveGlow)"
      />
    </svg>
  );
};

/**
 * 双专辑封面 PK 卡片：播放方丝滑放大 + 柔光描边 + 实时动态波形；待机方优雅缩小降饱和
 */
export const DuelAlbumCard: React.FC<{
  coverSrc: string;
  brandName: string;
  subLabel?: string;
  activeProgress: number; // 0 = standby, 1 = playing
  frame: number;
  localAudioFrame: number;
  peaks: number[];
  accentColor: string;
  secondaryColor: string;
  baseSize?: number;
}> = ({
  coverSrc,
  brandName,
  subLabel,
  activeProgress,
  frame,
  localAudioFrame,
  peaks,
  accentColor,
  secondaryColor,
  baseSize = 428,
}) => {
  const scale = interpolate(activeProgress, [0, 1], [0.76, 1.0]);
  const cardOpacity = interpolate(activeProgress, [0, 1], [0.74, 1.0]);
  const filterBright = interpolate(activeProgress, [0, 1], [0.72, 1.04]);
  const filterSat = interpolate(activeProgress, [0, 1], [0.72, 1.06]);
  const borderAlpha = interpolate(activeProgress, [0, 1], [0.22, 0.92]);
  const waveOpacity = interpolate(activeProgress, [0.3, 1], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const pulse = 0.55 + 0.45 * Math.sin(frame * 0.28);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `scale(${scale})`,
        transformOrigin: "center bottom",
        opacity: cardOpacity,
        width: baseSize,
      }}
    >
      <div
        style={{
          position: "relative",
          width: baseSize,
          height: baseSize,
          borderRadius: 24,
          overflow: "hidden",
          border: `3px solid ${activeProgress > 0.4 ? accentColor : `rgba(255,255,255,${borderAlpha})`}`,
          boxShadow:
            activeProgress > 0.4
              ? `0 20px 52px rgba(0, 0, 0, 0.55), 0 0 36px ${accentColor}66`
              : "0 12px 32px rgba(0, 0, 0, 0.42)",
          background: "#12151E",
        }}
      >
        <Img
          src={staticFile(coverSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: `brightness(${filterBright}) saturate(${filterSat})`,
            transform: `scale(${interpolate(activeProgress, [0, 1], [1.0, 1.04])})`,
          }}
        />

        {/* Subtle center dark band for waveform contrast */}
        {waveOpacity > 0.02 && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(0,0,0,0.22) 0%, rgba(0,0,0,0.06) 30%, rgba(0,0,0,0.34) 50%, rgba(0,0,0,0.08) 72%, rgba(0,0,0,0.38) 100%)",
              opacity: waveOpacity,
            }}
          />
        )}

        {/* Top-left subtle PLAYING dot */}
        {waveOpacity > 0.05 && (
          <div
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "6px 14px",
              borderRadius: 999,
              background: "rgba(10, 12, 18, 0.72)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255,255,255,0.18)",
              opacity: waveOpacity,
            }}
          >
            <div
              style={{
                width: 9,
                height: 9,
                borderRadius: "50%",
                background: accentColor,
                opacity: pulse,
                boxShadow: `0 0 10px ${accentColor}`,
              }}
            />
            <span
              style={{
                fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
                fontSize: 18,
                fontWeight: 700,
                color: "#FFFFFF",
                letterSpacing: 1.2,
              }}
            >
              正在播放
            </span>
          </div>
        )}

        {/* Audio-driven waveform centered across the cover */}
        {waveOpacity > 0.02 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: "50%",
              transform: "translateY(-50%)",
              display: "flex",
              justifyContent: "center",
              pointerEvents: "none",
            }}
          >
            <RealAudioWaveform
              width={baseSize}
              height={144}
              frame={frame}
              peaks={peaks}
              localFrame={localAudioFrame}
              accentColor={accentColor}
              secondaryColor={secondaryColor}
              opacity={waveOpacity}
            />
          </div>
        )}
      </div>

      {/* Clean brand name below cover */}
      <div
        style={{
          marginTop: 14,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 2,
        }}
      >
        <div
          style={{
            fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
            fontSize: activeProgress > 0.5 ? 36 : 30,
            fontWeight: 800,
            color: activeProgress > 0.5 ? "#FFFFFF" : "rgba(255,255,255,0.82)",
            letterSpacing: 0.6,
            textShadow: "0 3px 14px rgba(0, 0, 0, 0.78)",
          }}
        >
          {brandName}
        </div>
        {subLabel && (
          <div
            style={{
              fontFamily: "'PingFang SC', sans-serif",
              fontSize: 20,
              fontWeight: 500,
              color: activeProgress > 0.5 ? accentColor : "rgba(255,255,255,0.58)",
              textShadow: "0 2px 10px rgba(0,0,0,0.85)",
            }}
          >
            {subLabel}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * 顶部安全区 A/B 盲听双段进度条（彻底消除纯听歌无进度焦虑）
 */
export const DuelTopProgressBar: React.FC<{
  labelA: string;
  labelB: string;
  progressA: number; // 0..1
  progressB: number; // 0..1
  activeSide: "A" | "B";
  colorA: string;
  colorB: string;
  opacity?: number;
}> = ({ labelA, labelB, progressA, progressB, activeSide, colorA, colorB, opacity = 1 }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 158,
        left: 56,
        right: 56,
        opacity,
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "14px 20px",
        borderRadius: 22,
        background: "rgba(12, 14, 20, 0.64)",
        backdropFilter: "blur(14px)",
        border: "1px solid rgba(255, 255, 255, 0.16)",
        boxShadow: "0 12px 34px rgba(0, 0, 0, 0.34)",
      }}
    >
      {/* Track A */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontFamily: "'PingFang SC', sans-serif",
              fontSize: 22,
              fontWeight: activeSide === "A" ? 800 : 600,
              color: activeSide === "A" ? "#FFFFFF" : "rgba(255,255,255,0.58)",
            }}
          >
            01 · {labelA}
          </span>
          {activeSide === "A" && (
            <span style={{ fontSize: 18, fontWeight: 700, color: colorA }}>试听中</span>
          )}
        </div>
        <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.min(100, Math.max(0, progressA * 100))}%`,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${colorA}, #FFFFFF)`,
            }}
          />
        </div>
      </div>

      <div style={{ width: 1, height: 34, background: "rgba(255,255,255,0.16)" }} />

      {/* Track B */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 7 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span
            style={{
              fontFamily: "'PingFang SC', sans-serif",
              fontSize: 22,
              fontWeight: activeSide === "B" ? 800 : 600,
              color: activeSide === "B" ? "#FFFFFF" : "rgba(255,255,255,0.58)",
            }}
          >
            02 · {labelB}
          </span>
          {activeSide === "B" && (
            <span style={{ fontSize: 18, fontWeight: 700, color: colorB }}>试听中</span>
          )}
        </div>
        <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.16)", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              width: `${Math.min(100, Math.max(0, progressB * 100))}%`,
              borderRadius: 99,
              background: `linear-gradient(90deg, ${colorB}, #FFFFFF)`,
            }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 开场双品牌圆角 Logo 对决徽章（优雅升级原片 00:02 双图标弹入）
 */
export const BrandVersusBadges: React.FC<{
  logoLeft: string;
  nameLeft: string;
  logoRight: string;
  nameRight: string;
  frame: number;
  startFrame: number;
  endFrame: number;
}> = ({ logoLeft, nameLeft, logoRight, nameRight, frame, startFrame, endFrame }) => {
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame > endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 14, stiffness: 150, mass: 0.75 },
  });
  const exit = interpolate(frame, [endFrame - 10, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = enter * exit;
  const dy = interpolate(enter, [0, 1], [36, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 72,
        right: 72,
        top: 1020,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
        opacity: op,
        transform: `translateY(${dy}px)`,
      }}
    >
      {[
        { logo: logoLeft, name: nameLeft, glow: "rgba(255, 107, 74, 0.35)" },
        { logo: logoRight, name: nameRight, glow: "rgba(56, 189, 248, 0.35)" },
      ].map((item, idx) => (
        <React.Fragment key={item.name}>
          {idx === 1 && (
            <div
              style={{
                fontFamily: "'Helvetica Neue', 'PingFang SC', sans-serif",
                fontSize: 40,
                fontWeight: 900,
                fontStyle: "italic",
                color: "#FFFFFF",
                letterSpacing: 2,
                textShadow: "0 4px 20px rgba(0,0,0,0.8)",
                padding: "8px 16px",
                borderRadius: 14,
                background: "rgba(15, 18, 26, 0.62)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              VS
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 190,
                height: 190,
                borderRadius: 42,
                overflow: "hidden",
                border: "2.5px solid rgba(255,255,255,0.28)",
                boxShadow: `0 18px 40px rgba(0,0,0,0.48), 0 0 28px ${item.glow}`,
                background: "#0B0D12",
              }}
            >
              <Img
                src={staticFile(item.logo)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <div
              style={{
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 30,
                fontWeight: 800,
                color: "#FFFFFF",
                textShadow: "0 3px 12px rgba(0,0,0,0.85)",
              }}
            >
              {item.name}
            </div>
          </div>
        </React.Fragment>
      ))}
    </div>
  );
};

/**
 * 高级半透明深色磨砂杂志风「同题 Prompt 浮层卡片」（取代原片粗糙糊脸白底毛笔块）
 */
export const FrostedPromptCard: React.FC<{
  eyebrow: string;
  lines: string[];
  frame: number;
  startFrame: number;
  endFrame: number;
}> = ({ eyebrow, lines, frame, startFrame, endFrame }) => {
  const { fps } = useVideoConfig();
  if (frame < startFrame || frame > endFrame) return null;

  const enter = spring({
    frame: frame - startFrame,
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.8 },
  });
  const exit = interpolate(frame, [endFrame - 10, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const op = enter * exit;
  const dy = interpolate(enter, [0, 1], [32, 0]);

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 985,
        opacity: op,
        transform: `translateY(${dy}px)`,
        padding: "28px 34px",
        borderRadius: 26,
        background: "rgba(15, 17, 24, 0.78)",
        backdropFilter: "blur(18px)",
        border: "1.5px solid rgba(255, 255, 255, 0.18)",
        boxShadow: "0 22px 54px rgba(0, 0, 0, 0.52)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div
          style={{
            width: 8,
            height: 22,
            borderRadius: 4,
            background: "linear-gradient(180deg, #FBBF24, #F97316)",
          }}
        />
        <span
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: 24,
            fontWeight: 700,
            color: "#FCD34D",
            letterSpacing: 1.2,
          }}
        >
          {eyebrow}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: "'PingFang SC', 'Hiragino Sans GB', sans-serif",
              fontSize: i === 1 ? 38 : 32,
              fontWeight: i === 1 ? 800 : 600,
              color: i === 1 ? "#FFFFFF" : "rgba(241, 245, 249, 0.88)",
              lineHeight: 1.38,
              letterSpacing: 0.4,
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 试听 Reaction 段极简单行歌词 / 听感微标（落在双封面正上方）
 */
export const LyricWhisperPill: React.FC<{
  text: string;
  accentColor: string;
  opacity: number;
}> = ({ text, accentColor, opacity }) => {
  if (!text || opacity <= 0.02) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        right: 54,
        top: 938,
        display: "flex",
        justifyContent: "center",
        opacity,
      }}
    >
      <div
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "11px 26px",
          borderRadius: 999,
          background: "rgba(12, 14, 20, 0.68)",
          backdropFilter: "blur(12px)",
          border: `1px solid ${accentColor}66`,
          boxShadow: "0 10px 26px rgba(0,0,0,0.4)",
        }}
      >
        <span style={{ color: accentColor, fontSize: 22, fontWeight: 800 }}>♪</span>
        <span
          style={{
            fontFamily: "'PingFang SC', 'Songti SC', sans-serif",
            fontSize: 28,
            fontWeight: 600,
            color: "#F8FAFC",
            letterSpacing: 0.8,
          }}
        >
          {text}
        </span>
      </div>
    </div>
  );
};

/**
 * 竖屏 Vlog 风格安全区克制短字幕（避开底部 35% 平台文案/按钮遮挡区）
 */
export const DuelVlogSubtitle: React.FC<{
  text: string;
  bottomPx?: number;
}> = ({ text, bottomPx = 455 }) => {
  if (!text) return null;
  const lines = splitBalancedLines(text, 15);
  return (
    <div
      style={{
        position: "absolute",
        left: 54,
        right: 54,
        bottom: bottomPx,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 6,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          padding: "12px 28px",
          borderRadius: 16,
          background: "rgba(12, 14, 20, 0.66)",
          backdropFilter: "blur(10px)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 10px 28px rgba(0,0,0,0.42)",
          textAlign: "center",
        }}
      >
        {lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: "'PingFang SC', 'Helvetica Neue', sans-serif",
              fontSize: 38,
              fontWeight: 700,
              color: "#FFFFFF",
              lineHeight: 1.38,
              letterSpacing: 0.6,
              textShadow: "0 2px 10px rgba(0,0,0,0.7)",
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </div>
  );
};
