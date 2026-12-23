import React, { useMemo } from "react";
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const WB_PALETTE = {
  obsidian: "#070B11",
  surface: "#101622",
  surfaceElevated: "#161E2E",
  borderSubtle: "rgba(255, 255, 255, 0.11)",
  borderGlow: "rgba(134, 239, 172, 0.35)",
  accentGreen: "#84CC16",
  accentMint: "#34D399",
  accentGold: "#FACC15",
  accentViolet: "#A78BFA",
  textPrimary: "#F8FAFC",
  textMuted: "#94A3B8",
  dotGrid: "rgba(255, 255, 255, 0.09)",
};

export const WB_SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, sans-serif";
export const WB_MONO = "'JetBrains Mono', 'SF Mono', 'Menlo', monospace";

export interface CameraKeyframe {
  frame: number;
  focusX: number; // 0..1920 world coordinate to center
  focusY: number; // 0..1080 world coordinate to center
  zoom: number;   // 1.0 = full 1920x1080
}

/**
 * Screen Studio 级物理焦点跟随摄像机：
 * 将 1920×1080 桌面世界置于统一变换层，按关键帧丝滑推拉平移，保证光标、窗口、文字零像素偏移。
 */
export const ScreenStudioCamera: React.FC<{
  keyframes: CameraKeyframe[];
  children: React.ReactNode;
}> = ({ keyframes, children }) => {
  const frame = useCurrentFrame();

  const { focusX, focusY, zoom } = useMemo(() => {
    if (!keyframes.length) return { focusX: 960, focusY: 540, zoom: 1 };
    if (frame <= keyframes[0].frame) return keyframes[0];
    const last = keyframes[keyframes.length - 1];
    if (frame >= last.frame) return last;

    for (let i = 0; i < keyframes.length - 1; i++) {
      const a = keyframes[i];
      const b = keyframes[i + 1];
      if (frame >= a.frame && frame <= b.frame) {
        const span = Math.max(1, b.frame - a.frame);
        const rawT = (frame - a.frame) / span;
        const t = Easing.bezier(0.25, 0.1, 0.25, 1)(rawT);
        return {
          focusX: a.focusX + (b.focusX - a.focusX) * t,
          focusY: a.focusY + (b.focusY - a.focusY) * t,
          zoom: a.zoom + (b.zoom - a.zoom) * t,
        };
      }
    }
    return last;
  }, [frame, keyframes]);

  const tx = 960 - focusX * zoom;
  const ty = 540 - focusY * zoom;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1920,
        height: 1080,
        transformOrigin: "0 0",
        transform: `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${zoom.toFixed(4)})`,
        willChange: "transform",
      }}
    >
      {children}
    </div>
  );
};

/**
 * 极简暗色创作者工作台背景（零 Dock / 零菜单栏隐私 / 微光暗点阵质感）
 */
export const WorkbenchBackdrop: React.FC<{
  wallpaperFile?: string;
  showDotGrid?: boolean;
  dimWallpaper?: number;
}> = ({ wallpaperFile, showDotGrid = true, dimWallpaper = 0.72 }) => {
  const frame = useCurrentFrame();
  const drift = interpolate(frame, [0, 2600], [1.01, 1.06], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: WB_PALETTE.obsidian, overflow: "hidden" }}>
      {wallpaperFile ? (
        <Img
          src={staticFile(wallpaperFile)}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            transform: `scale(${drift})`,
            opacity: dimWallpaper,
          }}
        />
      ) : null}
      {showDotGrid ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: `radial-gradient(${WB_PALETTE.dotGrid} 1.3px, transparent 1.3px)`,
            backgroundSize: "30px 30px",
            opacity: 0.55,
          }}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 45%, rgba(7,11,17,0.06) 35%, rgba(5,8,13,0.74) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 纯净圆角桌面应用窗口外壳（剔除书签栏与杂乱插件，只留高级红黄绿三灯与精简地址栏）
 */
export const CleanBrowserWindow: React.FC<{
  x: number;
  y: number;
  width: number;
  height: number;
  urlLabel?: string;
  titleLabel?: string;
  accentDot?: string;
  opacity?: number;
  zIndex?: number;
  children: React.ReactNode;
}> = ({
  x,
  y,
  width,
  height,
  urlLabel = "h.51melo.com",
  titleLabel = "MELO 音乐工作台",
  accentDot = "#34D399",
  opacity = 1,
  zIndex = 10,
  children,
}) => {
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        width,
        height,
        opacity,
        zIndex,
        borderRadius: 18,
        overflow: "hidden",
        backgroundColor: "#06080D",
        border: `1.5px solid ${WB_PALETTE.borderSubtle}`,
        boxShadow:
          "0 34px 90px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.12)",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* 精简无杂物标题栏 */}
      <div
        style={{
          height: 40,
          flexShrink: 0,
          background: "linear-gradient(180deg, #1B2230 0%, #131924 100%)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 16px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
          <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
          <span style={{ width: 11, height: 11, borderRadius: "50%", backgroundColor: "#27C93F" }} />
          <span
            style={{
              marginLeft: 10,
              fontFamily: WB_SANS,
              fontSize: 13,
              fontWeight: 600,
              color: "rgba(226,232,240,0.72)",
            }}
          >
            {titleLabel}
          </span>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "4px 16px",
            borderRadius: 8,
            backgroundColor: "rgba(0,0,0,0.34)",
            border: "1px solid rgba(255,255,255,0.07)",
            fontFamily: WB_MONO,
            fontSize: 12.5,
            color: "rgba(226,232,240,0.8)",
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: accentDot }} />
          <span>{urlLabel}</span>
        </div>

        <div style={{ width: 64 }} />
      </div>

      {/* 内容区 */}
      <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: "#000" }}>
        {children}
      </div>
    </div>
  );
};

export interface CursorWaypoint {
  frame: number;
  x: number;
  y: number;
  click?: boolean;
}

/**
 * Screen Studio 级真实桌面鼠标光标（带柔和投影与点击瞬态波纹）
 */
export const MacPointerCursor: React.FC<{
  waypoints: CursorWaypoint[];
  visible?: boolean;
}> = ({ waypoints, visible = true }) => {
  const frame = useCurrentFrame();
  if (!visible || !waypoints.length) return null;

  let x = waypoints[0].x;
  let y = waypoints[0].y;
  let clickAge = 999;

  for (let i = 0; i < waypoints.length; i++) {
    const wp = waypoints[i];
    if (wp.click && frame >= wp.frame && frame - wp.frame < clickAge) {
      clickAge = frame - wp.frame;
    }
  }

  if (frame >= waypoints[waypoints.length - 1].frame) {
    x = waypoints[waypoints.length - 1].x;
    y = waypoints[waypoints.length - 1].y;
  } else {
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      if (frame >= a.frame && frame <= b.frame) {
        const span = Math.max(1, b.frame - a.frame);
        const t = Easing.bezier(0.22, 1, 0.36, 1)((frame - a.frame) / span);
        x = a.x + (b.x - a.x) * t;
        y = a.y + (b.y - a.y) * t;
        break;
      }
    }
  }

  const pressScale = clickAge < 7 ? interpolate(clickAge, [0, 3, 7], [1, 0.84, 1]) : 1;
  const rippleProgress = clickAge < 18 ? clickAge / 18 : -1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        zIndex: 95,
        pointerEvents: "none",
      }}
    >
      {rippleProgress >= 0 ? (
        <div
          style={{
            position: "absolute",
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: "50%",
            border: "2.5px solid rgba(250, 204, 21, 0.9)",
            backgroundColor: "rgba(250, 204, 21, 0.16)",
            transform: `scale(${0.35 + rippleProgress * 1.45})`,
            opacity: 1 - rippleProgress,
          }}
        />
      ) : null}
      <svg
        width="30"
        height="34"
        viewBox="0 0 28 32"
        style={{
          transform: `translate(-3px, -2px) scale(${pressScale})`,
          filter: "drop-shadow(0 5px 8px rgba(0,0,0,0.55))",
        }}
      >
        <path
          d="M3 2 L3 25 L9.2 19.3 L13.8 29 L17.3 27.3 L12.7 17.8 L21 17.8 Z"
          fill="#FFFFFF"
          stroke="#0B0F19"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};

/**
 * 极致微距高对比白卡音频播放器（向参考片 00:46 封神镜头致敬并升级：48 根真实振幅波形条）
 */
export const MicroWaveformPlayerCard: React.FC<{
  title: string;
  subtitle: string;
  durationLabel: string;
  bars: number[];
  frameEnergy: number[];
  playLocalFrame: number;
  playTotalFrames: number;
  thumbFile?: string;
}> = ({
  title,
  subtitle,
  durationLabel,
  bars,
  frameEnergy,
  playLocalFrame,
  playTotalFrames,
  thumbFile,
}) => {
  const { fps } = useVideoConfig();
  const isPlaying = playLocalFrame >= 0;
  const progress = isPlaying ? Math.min(1, Math.max(0, playLocalFrame / Math.max(1, playTotalFrames))) : 0;
  const energyIdx = Math.min(frameEnergy.length - 1, Math.max(0, Math.floor(playLocalFrame)));
  const liveEnergy = isPlaying ? (frameEnergy[energyIdx] ?? 0.45) : 0.08;
  const enterScale = spring({ frame: Math.max(0, playLocalFrame + 14), fps, config: { damping: 16, stiffness: 120 } });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 18,
        transform: `scale(${0.92 + enterScale * 0.08})`,
      }}
    >
      {/* 顶部悬浮暗色极简工具条（复刻原片播放器上方微工具栏气质） */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 18,
          padding: "10px 22px",
          borderRadius: 12,
          backgroundColor: "#141923",
          border: "1px solid rgba(255,255,255,0.14)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
          fontFamily: WB_MONO,
          fontSize: 15,
          color: "#E2E8F0",
        }}
      >
        <span style={{ color: isPlaying ? "#84CC16" : "#94A3B8", fontWeight: 700 }}>
          {isPlaying ? "❚❚ Playing" : "▶ Play"}
        </span>
        <span style={{ opacity: 0.25 }}>|</span>
        <span style={{ color: "#34D399", fontWeight: 600 }}>▶ MELO 真实生成原声</span>
        <span style={{ opacity: 0.25 }}>|</span>
        <span style={{ color: "#FACC15" }}>12 Stems · WAV</span>
      </div>

      {/* 核心高对比纯净白卡播放器 */}
      <div
        style={{
          width: 980,
          padding: "28px 34px 30px",
          borderRadius: 24,
          backgroundColor: "#F4F6F9",
          border: "2.5px solid #84CC16",
          boxShadow:
            "0 36px 100px rgba(0, 0, 0, 0.72), 0 0 0 6px rgba(132, 204, 22, 0.14)",
          display: "flex",
          flexDirection: "column",
          gap: 22,
        }}
      >
        {/* 顶栏：播放键 + 曲名 + 缩略图 + 总时长 */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div
              style={{
                width: 62,
                height: 62,
                borderRadius: "50%",
                backgroundColor: "#111827",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: isPlaying ? `0 0 ${16 + liveEnergy * 24}px rgba(132,204,22,0.55)` : "none",
              }}
            >
              {isPlaying ? (
                <div style={{ display: "flex", gap: 7 }}>
                  <div style={{ width: 7, height: 24, borderRadius: 3, backgroundColor: "#FFFFFF" }} />
                  <div style={{ width: 7, height: 24, borderRadius: 3, backgroundColor: "#FFFFFF" }} />
                </div>
              ) : (
                <div
                  style={{
                    width: 0,
                    height: 0,
                    marginLeft: 5,
                    borderTop: "13px solid transparent",
                    borderBottom: "13px solid transparent",
                    borderLeft: "22px solid #FFFFFF",
                  }}
                />
              )}
            </div>

            {thumbFile ? (
              <Img
                src={staticFile(thumbFile)}
                style={{
                  width: 84,
                  height: 54,
                  objectFit: "cover",
                  borderRadius: 10,
                  border: "1.5px solid rgba(15,23,42,0.16)",
                }}
              />
            ) : null}

            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <div
                style={{
                  fontFamily: WB_SANS,
                  fontSize: 32,
                  fontWeight: 800,
                  color: "#0F172A",
                  letterSpacing: -0.3,
                }}
              >
                {title}
              </div>
              <div style={{ fontFamily: WB_MONO, fontSize: 15.5, color: "#475569", fontWeight: 500 }}>
                {subtitle}
              </div>
            </div>
          </div>

          <div
            style={{
              fontFamily: WB_MONO,
              fontSize: 30,
              fontWeight: 700,
              color: "#334155",
              letterSpacing: 0.5,
            }}
          >
            {durationLabel}
          </div>
        </div>

        {/* 48 根真实音频振幅波形条 */}
        <div
          style={{
            height: 88,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 6,
            padding: "4px 2px",
          }}
        >
          {bars.map((amp, i) => {
            const barRatio = i / Math.max(1, bars.length - 1);
            const passed = barRatio <= progress;
            const nearHead = Math.abs(barRatio - progress) < 0.08;
            const dynamicBoost = isPlaying && nearHead ? 1 + liveEnergy * 0.55 : isPlaying && passed ? 1 + liveEnergy * 0.2 : 1;
            const h = Math.max(14, Math.min(84, (16 + amp * 58) * dynamicBoost));
            return (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: h,
                  borderRadius: 99,
                  backgroundColor: passed ? "#111827" : "#CBD5E1",
                  boxShadow: nearHead && isPlaying ? "0 0 10px rgba(132,204,22,0.5)" : "none",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* 底部尺寸标尺微标签（呼应原片绿底尺寸提示小标） */}
      <div
        style={{
          padding: "4px 12px",
          borderRadius: 6,
          backgroundColor: "#65A30D",
          color: "#FFFFFF",
          fontFamily: WB_MONO,
          fontSize: 14,
          fontWeight: 700,
        }}
      >
        48kHz · Stereo · Seamless Loop
      </div>
    </div>
  );
};

export interface HighlightCue {
  id: string;
  text: string;
  highlights?: string[];
  startFrame: number;
  speakingFrames: number;
}

/**
 * 原片灵魂字幕组件：透明无黑框底 + 锐利纯白粗黑边 + 重点实体词暖黄高亮放大
 */
export const DualColorScreencastSubtitle: React.FC<{
  cues: HighlightCue[];
  frame: number;
  maxCharsPerLine?: number;
  bottomOffset?: number;
}> = ({ cues, frame, maxCharsPerLine = 22, bottomOffset = 46 }) => {
  const active = useMemo(
    () => cues.find((c) => frame >= c.startFrame && frame < c.startFrame + c.speakingFrames + 6),
    [cues, frame],
  );

  // Split long cue into 2 timed clauses so screen only ever shows 1 clean line at a time (like reference!)
  const { activeText, highlights } = useMemo(() => {
    if (!active) return { activeText: "", highlights: [] as string[] };
    const clauses = active.text
      .split(/(?<=[，。！？；])/u)
      .map((s) => s.trim())
      .filter(Boolean);
    if (clauses.length <= 1) {
      return { activeText: active.text, highlights: active.highlights || [] };
    }
    const weights = clauses.map((c) => Math.max(3, c.length));
    const totalW = weights.reduce((a, b) => a + b, 0);
    const localF = Math.max(0, frame - active.startFrame);
    const ratio = Math.min(0.999, localF / Math.max(1, active.speakingFrames));
    let acc = 0;
    let chosen = clauses[clauses.length - 1];
    for (let i = 0; i < clauses.length; i++) {
      acc += weights[i] / totalW;
      if (ratio <= acc) {
        chosen = clauses[i];
        break;
      }
    }
    return { activeText: chosen.replace(/[，。；]$/u, ""), highlights: active.highlights || [] };
  }, [active, frame]);

  if (!active || !activeText) return null;

  const lines = splitBalancedLines(activeText, maxCharsPerLine);

  const renderHighlightedLine = (line: string) => {
    if (!highlights.length) return line;
    const escaped = highlights.map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const regex = new RegExp(`(${escaped.join("|")})`, "g");
    const parts = line.split(regex);
    return parts.map((part, idx) => {
      const isHi = highlights.includes(part);
      if (!isHi) return <span key={idx}>{part}</span>;
      return (
        <span
          key={idx}
          style={{
            color: WB_PALETTE.accentGold,
            fontSize: "1.12em",
            fontWeight: 900,
            margin: "0 2px",
          }}
        >
          {part}
        </span>
      );
    });
  };

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottomOffset,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
        zIndex: 120,
        padding: "0 90px",
      }}
    >
      {lines.map((line, i) => (
        <div
          key={i}
          style={{
            fontFamily: WB_SANS,
            fontSize: 44,
            fontWeight: 800,
            color: "#FFFFFF",
            lineHeight: 1.32,
            letterSpacing: 1.1,
            textAlign: "center",
            WebkitTextStroke: "2.2px rgba(6, 9, 15, 0.92)",
            paintOrder: "stroke fill",
            textShadow: "0 5px 18px rgba(0,0,0,0.95), 0 2px 5px rgba(0,0,0,0.98)",
          }}
        >
          {renderHighlightedLine(line)}
        </div>
      ))}
    </div>
  );
};
