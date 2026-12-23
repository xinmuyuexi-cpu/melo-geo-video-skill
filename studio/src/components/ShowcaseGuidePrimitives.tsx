import React from "react";
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const SHOWCASE_FONT_SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";
export const SHOWCASE_FONT_SERIF =
  "'Songti SC', 'Noto Serif SC', 'STSong', Georgia, serif";

export const SHOWCASE_PALETTE = {
  bgDark: "#0B0D13",
  bgCard: "rgba(14, 16, 24, 0.72)",
  bgCardDeep: "rgba(12, 14, 20, 0.88)",
  amber: "#F5B856",
  amberSoft: "#FBE1B2",
  ivory: "#F8F5EE",
  muted: "rgba(248, 245, 238, 0.62)",
  emerald: "#34D399",
  coral: "#FB7185",
  borderAmber: "rgba(245, 184, 86, 0.34)",
  borderSubtle: "rgba(255, 255, 255, 0.14)",
};

export interface LyricLine {
  sec: number;
  text: string;
}

/**
 * 3:4 电影感底图图层（支持平滑 Ken Burns 推拉、轻微漂移与顶部/底部柔暗安全压边）
 */
export const CinemaFilmLayer: React.FC<{
  src: string;
  durationFrames: number;
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  darkenBottom?: number;
  darkenTop?: number;
}> = ({
  src,
  durationFrames,
  zoomFrom = 1.02,
  zoomTo = 1.11,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = -16,
  darkenBottom = 0.78,
  darkenTop = 0.38,
}) => {
  const frame = useCurrentFrame();
  const safeDur = Math.max(1, durationFrames);
  const scale = interpolate(frame, [0, safeDur], [zoomFrom, zoomTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const tx = interpolate(frame, [0, safeDur], [panXFrom, panXTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const ty = interpolate(frame, [0, safeDur], [panYFrom, panYTo], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: SHOWCASE_PALETTE.bgDark }}>
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `translate(${tx}px, ${ty}px) scale(${scale})`,
          transformOrigin: "center center",
        }}
      />
      {/* Top & bottom subtle cinema gradient for crisp lyric card & subtitle readability */}
      <AbsoluteFill
        style={{
          background: `linear-gradient(180deg, rgba(10,12,18,${darkenTop}) 0%, rgba(10,12,18,0.06) 30%, rgba(10,12,18,0.08) 65%, rgba(10,12,18,${darkenBottom}) 100%)`,
          pointerEvents: "none",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 灵魂核心组件：左上角 Apple Music 级暗调毛玻璃「正在播放 · 实时同步滚动歌词卡」
 */
export const FloatingLyricCard: React.FC<{
  coverSrc: string;
  trackTitle: string;
  trackSubtitle: string;
  lyrics: LyricLine[];
  musicTimeSec: number;
  width?: number;
  top?: number;
  left?: number;
  opacity?: number;
}> = ({
  coverSrc,
  trackTitle,
  trackSubtitle,
  lyrics,
  musicTimeSec,
  width = 396,
  top = 48,
  left = 44,
  opacity = 1,
}) => {
  const frame = useCurrentFrame();

  // Find active lyric index based on real music timestamp
  let activeIdx = 0;
  for (let i = 0; i < lyrics.length; i++) {
    if (musicTimeSec >= lyrics[i].sec - 0.15) {
      activeIdx = i;
    }
  }

  const lineHeight = 40;
  const targetScrollY = Math.max(0, activeIdx * lineHeight - 16);

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        width,
        opacity,
        borderRadius: 24,
        backgroundColor: SHOWCASE_PALETTE.bgCard,
        border: `1.5px solid ${SHOWCASE_PALETTE.borderAmber}`,
        boxShadow: "0 20px 54px rgba(0, 0, 0, 0.48), inset 0 1px 0 rgba(255,255,255,0.12)",
        padding: "18px 20px 20px",
        backdropFilter: "blur(18px)",
        WebkitBackdropFilter: "blur(18px)",
        zIndex: 40,
      }}
    >
      {/* Header: cover + track title + animated audio wave */}
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
        <div
          style={{
            width: 68,
            height: 68,
            borderRadius: 14,
            overflow: "hidden",
            border: "1px solid rgba(255,255,255,0.18)",
            flexShrink: 0,
            boxShadow: "0 6px 16px rgba(0,0,0,0.4)",
          }}
        >
          <Img
            src={staticFile(coverSrc)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 24,
                fontWeight: 800,
                color: SHOWCASE_PALETTE.ivory,
                letterSpacing: 0.4,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {trackTitle}
            </span>
          </div>
          <div
            style={{
              marginTop: 4,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            {/* Mini equalizer bars */}
            <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 14 }}>
              {[0, 1, 2, 3].map((bar) => {
                const h = 4 + Math.abs(Math.sin(frame * 0.28 + bar * 1.4)) * 10;
                return (
                  <div
                    key={bar}
                    style={{
                      width: 3,
                      height: h,
                      borderRadius: 2,
                      backgroundColor: SHOWCASE_PALETTE.amber,
                    }}
                  />
                );
              })}
            </div>
            <span
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 17,
                fontWeight: 600,
                color: SHOWCASE_PALETTE.amberSoft,
                letterSpacing: 0.2,
              }}
            >
              {trackSubtitle}
            </span>
          </div>
        </div>
      </div>

      {/* Subtle gold divider */}
      <div
        style={{
          height: 1,
          background:
            "linear-gradient(90deg, rgba(245,184,86,0.45) 0%, rgba(255,255,255,0.08) 100%)",
          marginBottom: 12,
        }}
      />

      {/* Synchronized scrolling lyrics window */}
      <div
        style={{
          height: 136,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            transform: `translateY(${-targetScrollY}px)`,
            transition: "transform 0.35s ease-out",
          }}
        >
          {lyrics.map((line, i) => {
            const isCurrent = i === activeIdx;
            const isPast = i < activeIdx;
            return (
              <div
                key={`${line.sec}-${i}`}
                style={{
                  height: lineHeight,
                  display: "flex",
                  alignItems: "center",
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: isCurrent ? 23 : 19,
                  fontWeight: isCurrent ? 800 : 500,
                  color: isCurrent
                    ? SHOWCASE_PALETTE.ivory
                    : isPast
                      ? "rgba(248,245,238,0.42)"
                      : "rgba(248,245,238,0.56)",
                  textShadow: isCurrent ? "0 2px 12px rgba(245,184,86,0.38)" : "none",
                  letterSpacing: 0.3,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {isCurrent && (
                  <span
                    style={{
                      display: "inline-block",
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: SHOWCASE_PALETTE.amber,
                      marginRight: 8,
                      flexShrink: 0,
                    }}
                  />
                )}
                {line.text}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * 杂志风克制动态重点签（替代廉价模板花字）
 */
export const EditorialImpactBadge: React.FC<{
  text: string;
  accent?: "amber" | "coral" | "emerald";
  icon?: string;
  delayFrames?: number;
}> = ({ text, accent = "amber", icon, delayFrames = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delayFrames);
  const progress = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 170 },
  });
  if (frame < delayFrames) return null;

  const colorMap = {
    amber: {
      border: "rgba(245, 184, 86, 0.72)",
      dot: "#F5B856",
      text: "#FFF9EE",
      bg: "rgba(15, 17, 24, 0.88)",
    },
    coral: {
      border: "rgba(251, 113, 133, 0.78)",
      dot: "#FB7185",
      text: "#FFF5F7",
      bg: "rgba(26, 12, 18, 0.90)",
    },
    emerald: {
      border: "rgba(52, 211, 153, 0.75)",
      dot: "#34D399",
      text: "#F0FDF9",
      bg: "rgba(10, 24, 20, 0.90)",
    },
  }[accent];

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 12,
        padding: "14px 26px",
        borderRadius: 16,
        backgroundColor: colorMap.bg,
        border: `2px solid ${colorMap.border}`,
        boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
        transform: `translateY(${interpolate(progress, [0, 1], [24, 0])}px) scale(${interpolate(progress, [0, 1], [0.9, 1])})`,
        opacity: interpolate(progress, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {icon ? (
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 28,
            fontWeight: 900,
            color: colorMap.dot,
            lineHeight: 1,
          }}
        >
          {icon}
        </span>
      ) : (
        <span
          style={{
            width: 10,
            height: 10,
            borderRadius: "50%",
            backgroundColor: colorMap.dot,
            flexShrink: 0,
          }}
        />
      )}
      <span
        style={{
          fontFamily: SHOWCASE_FONT_SANS,
          fontSize: 32,
          fontWeight: 800,
          color: colorMap.text,
          letterSpacing: 0.6,
          lineHeight: 1.2,
        }}
      >
        {text}
      </span>
    </div>
  );
};

/**
 * 中段真机教学顶部极简 4 步进度栏（专为 3:4 竖屏紧凑设计）
 */
export const MobileStepHeader: React.FC<{
  steps: string[];
  activeStep: number;
  brandLabel?: string;
}> = ({ steps, activeStep, brandLabel = "MELO" }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 92,
        backgroundColor: "rgba(11, 13, 19, 0.94)",
        borderBottom: "1px solid rgba(255,255,255,0.1)",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 10,
        zIndex: 55,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "8px 14px",
          borderRadius: 12,
          backgroundColor: SHOWCASE_PALETTE.amber,
          color: "#111318",
          fontFamily: SHOWCASE_FONT_SANS,
          fontSize: 22,
          fontWeight: 900,
          flexShrink: 0,
        }}
      >
        <Img
          src={staticFile("brand/melo-app.png")}
          style={{ width: 24, height: 24, borderRadius: 6, objectFit: "contain" }}
        />
        {brandLabel}
      </div>

      <div style={{ flex: 1, display: "flex", gap: 8 }}>
        {steps.map((label, idx) => {
          const isActive = idx === activeStep;
          const isDone = idx < activeStep;
          return (
            <div
              key={label}
              style={{
                flex: 1,
                height: 48,
                borderRadius: 10,
                backgroundColor: isActive
                  ? SHOWCASE_PALETTE.amber
                  : isDone
                    ? "rgba(245, 184, 86, 0.16)"
                    : "rgba(255,255,255,0.06)",
                border: isActive
                  ? "1.5px solid #FDE68A"
                  : isDone
                    ? "1px solid rgba(245, 184, 86, 0.35)"
                    : "1px solid rgba(255,255,255,0.08)",
                color: isActive
                  ? "#111318"
                  : isDone
                    ? SHOWCASE_PALETTE.amberSoft
                    : "rgba(255,255,255,0.48)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 20,
                fontWeight: isActive ? 900 : 700,
                letterSpacing: 0.2,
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

/**
 * 统一坐标变换手机真机舞台：底图、柔光聚焦框、触控波纹、打字机覆盖层全部绑定同一变换容器，零偏移！
 */
export const RealMobileStage: React.FC<{
  screenshotSrc: string;
  zoom?: number;
  originXPercent?: number;
  originYPercent?: number;
  phoneWidth?: number;
  phoneHeight?: number;
  children?: React.ReactNode;
}> = ({
  screenshotSrc,
  zoom = 1,
  originXPercent = 50,
  originYPercent = 50,
  phoneWidth = 486,
  phoneHeight = 1052,
  children,
}) => {
  return (
    <div
      style={{
        width: phoneWidth,
        height: phoneHeight,
        borderRadius: 46,
        padding: 12,
        background: "linear-gradient(145deg, #2A2F3E 0%, #141720 55%, #0D0F16 100%)",
        boxShadow:
          "0 34px 80px rgba(0,0,0,0.68), 0 0 0 1.5px rgba(255,255,255,0.14), inset 0 1px 2px rgba(255,255,255,0.22)",
        position: "relative",
        flexShrink: 0,
      }}
    >
      {/* Dynamic Island pill */}
      <div
        style={{
          position: "absolute",
          top: 22,
          left: "50%",
          transform: "translateX(-50%)",
          width: 96,
          height: 22,
          borderRadius: 12,
          backgroundColor: "#050608",
          zIndex: 30,
        }}
      />

      {/* Screen viewport */}
      <div
        style={{
          width: "100%",
          height: "100%",
          borderRadius: 36,
          overflow: "hidden",
          position: "relative",
          backgroundColor: "#090A0F",
        }}
      >
        {/* Unified transform layer: screenshot + overlays stay pixel-locked */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${zoom})`,
            transformOrigin: `${originXPercent}% ${originYPercent}%`,
          }}
        >
          <Img
            src={staticFile(screenshotSrc)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * 柔光聚焦高亮框（用于 RealMobileStage 内部，使用百分比坐标像素锁死）
 */
export const FocusHaloBox: React.FC<{
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  radius?: number;
  label?: string;
  delayFrames?: number;
}> = ({ leftPct, topPct, widthPct, heightPct, radius = 16, label, delayFrames = 6 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - delayFrames);
  if (frame < delayFrames) return null;
  const pop = spring({ frame: local, fps, config: { damping: 14, stiffness: 180 } });
  const pulse = 1 + Math.sin(local * 0.2) * 0.018;

  return (
    <div
      style={{
        position: "absolute",
        left: `${leftPct}%`,
        top: `${topPct}%`,
        width: `${widthPct}%`,
        height: `${heightPct}%`,
        borderRadius: radius,
        border: "3px solid #F5B856",
        boxShadow:
          "0 0 0 4px rgba(245,184,86,0.22), 0 0 24px rgba(245,184,86,0.52), inset 0 0 12px rgba(245,184,86,0.16)",
        transform: `scale(${pop * pulse})`,
        opacity: interpolate(pop, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        pointerEvents: "none",
        zIndex: 18,
      }}
    >
      {label && (
        <div
          style={{
            position: "absolute",
            top: -36,
            left: 8,
            padding: "4px 12px",
            borderRadius: 8,
            backgroundColor: "#F5B856",
            color: "#111318",
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 16,
            fontWeight: 900,
            whiteSpace: "nowrap",
            boxShadow: "0 4px 12px rgba(0,0,0,0.38)",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

/**
 * 触控点击涟漪（用于 RealMobileStage 内部，百分比定位）
 */
export const TapRippleCursor: React.FC<{
  xPct: number;
  yPct: number;
  tapFrame: number;
}> = ({ xPct, yPct, tapFrame }) => {
  const frame = useCurrentFrame();
  if (frame < tapFrame - 12 || frame > tapFrame + 28) return null;
  const rel = frame - tapFrame;
  const rippleScale = interpolate(rel, [0, 22], [0.4, 2.4], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const rippleOpacity = interpolate(rel, [0, 5, 22], [0, 0.9, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dotScale = rel >= 0 && rel <= 8 ? 0.78 : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: `${xPct}%`,
        top: `${yPct}%`,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      {rel >= 0 && (
        <div
          style={{
            position: "absolute",
            left: -22,
            top: -22,
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "3px solid #F5B856",
            transform: `scale(${rippleScale})`,
            opacity: rippleOpacity,
          }}
        />
      )}
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: "50%",
          backgroundColor: "rgba(245, 184, 86, 0.92)",
          border: "3px solid #FFFFFF",
          boxShadow: "0 4px 14px rgba(0,0,0,0.45)",
          transform: `scale(${dotScale})`,
        }}
      />
    </div>
  );
};

/**
 * 按中文自然语义标点切分字幕，严禁把完整词语从中间硬劈开
 */
function splitNaturalSubtitleChunks(text: string, maxChars = 16): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  // 1. Split by Chinese/English punctuation while keeping cadence natural
  const rawClauses = clean
    .split(/(?<=[，。！？；：、])/)
    .map((s) => s.trim())
    .filter(Boolean);

  const merged: string[] = [];
  let buf = "";
  for (const clause of rawClauses) {
    if (!buf) {
      buf = clause;
    } else if ((buf + clause).length <= maxChars + 2) {
      buf += clause;
    } else {
      merged.push(buf);
      buf = clause;
    }
  }
  if (buf) merged.push(buf);

  // 2. If any single clause is still slightly too long, split cleanly at spaces or balanced midpoint without breaking English words
  const finalChunks: string[] = [];
  for (const seg of merged) {
    if (seg.length <= maxChars + 3) {
      finalChunks.push(seg);
    } else {
      const sub = splitBalancedLines(seg, maxChars, 2);
      finalChunks.push(...sub);
    }
  }
  return finalChunks;
}

/**
 * 3:4 竖屏克制高对比底部字幕（零影楼黑红描边，严控底部安全区，按语义自然断句绝不劈词）
 */
export const GuideCleanSubtitle: React.FC<{
  text: string;
  voiceFrames: number;
  bottom?: number;
}> = ({ text, voiceFrames, bottom = 56 }) => {
  const frame = useCurrentFrame();
  if (!text || frame > voiceFrames + 4) return null;

  const chunks = splitNaturalSubtitleChunks(text, 16);
  const totalChars = chunks.reduce((acc, s) => acc + s.length, 0) || 1;
  // Allocate display frames proportionally to chunk character length for tight lip-sync
  let accFrames = 0;
  let activeLine = chunks[chunks.length - 1] || text;
  for (let i = 0; i < chunks.length; i++) {
    const share = (chunks[i].length / totalChars) * voiceFrames;
    if (frame <= accFrames + share || i === chunks.length - 1) {
      activeLine = chunks[i];
      break;
    }
    accFrames += share;
  }

  return (
    <div
      style={{
        position: "absolute",
        bottom,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "center",
        zIndex: 70,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(10, 12, 18, 0.80)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          borderRadius: 16,
          padding: "12px 26px",
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
          maxWidth: "100%",
        }}
      >
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 36,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.ivory,
            letterSpacing: 0.6,
            lineHeight: 1.3,
            textAlign: "center",
            display: "block",
          }}
        >
          {activeLine}
        </span>
      </div>
    </div>
  );
};
