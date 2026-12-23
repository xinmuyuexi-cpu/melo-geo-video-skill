import React, { useMemo } from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const DEVLOG_PALETTE = {
  bgDeep: "#090D16",
  windowBg: "#121826",
  windowHeader: "#1A2234",
  windowBorder: "rgba(148, 163, 184, 0.22)",
  textPrimary: "#F8FAFC",
  textMuted: "#94A3B8",
  calloutRed: "#F43F5E",
  calloutRedGlow: "rgba(244, 63, 94, 0.38)",
  amber: "#F59E0B",
  amberSoft: "#FEF3C7",
  jade: "#2DD4BF",
  jadeGlow: "rgba(45, 212, 191, 0.3)",
  inkGlass: "rgba(9, 13, 22, 0.84)",
};

export const DEVLOG_SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, sans-serif";
export const DEVLOG_SERIF = "'Songti SC', 'STSong', 'Noto Serif SC', Georgia, serif";
export const DEVLOG_MONO = "'JetBrains Mono', 'SF Mono', 'Menlo', monospace";

/**
 * 洁净暗色创作者桌面容器（零杂乱图标、零隐私泄露）
 */
export const DesktopEnvironment: React.FC<{
  wallpaperFile: string;
  workspaceTitle?: string;
  rightBadge?: string;
  children: React.ReactNode;
}> = ({ wallpaperFile, workspaceTitle = "Indie Dev Workspace", rightBadge = "16:9 · 1080p", children }) => {
  const frame = useCurrentFrame();
  const bgScale = interpolate(frame, [0, 2400], [1.02, 1.08], { extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ backgroundColor: DEVLOG_PALETTE.bgDeep, overflow: "hidden" }}>
      <Img
        src={staticFile(wallpaperFile)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale})`,
          filter: "brightness(0.76) saturate(0.92)",
        }}
      />
      {/* 细微暗角让窗口主体更立体 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, rgba(9,13,22,0.08) 40%, rgba(5,8,15,0.68) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 极简顶部桌面状态栏（无系统真实时间/个人隐私） */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 34,
          background: "rgba(10, 15, 26, 0.72)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 22px",
          zIndex: 60,
          fontFamily: DEVLOG_SANS,
          fontSize: 15,
          color: "rgba(226, 232, 240, 0.85)",
          letterSpacing: 0.4,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span style={{ fontWeight: 800, color: DEVLOG_PALETTE.jade }}>◆</span>
          <span style={{ fontWeight: 700 }}>{workspaceTitle}</span>
          <span style={{ color: "rgba(148,163,184,0.65)", fontSize: 14 }}>File</span>
          <span style={{ color: "rgba(148,163,184,0.65)", fontSize: 14 }}>Audio</span>
          <span style={{ color: "rgba(148,163,184,0.65)", fontSize: 14 }}>Build</span>
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            fontFamily: DEVLOG_MONO,
            fontSize: 13,
            color: "rgba(203, 213, 225, 0.78)",
          }}
        >
          <span>{rightBadge}</span>
        </div>
      </div>

      {/* 主桌面内容区域 */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      >
        {children}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 极客桌面应用窗口外壳（支持亮色/暗色网页内容无缝承载）
 */
export const AppWindowFrame: React.FC<{
  title: string;
  address?: string;
  accentColor?: string;
  width: number;
  height: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ title, address, accentColor = DEVLOG_PALETTE.jade, width, height, style, children }) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 16,
        overflow: "hidden",
        backgroundColor: DEVLOG_PALETTE.windowBg,
        border: `1.5px solid ${DEVLOG_PALETTE.windowBorder}`,
        boxShadow: "0 28px 70px rgba(0, 0, 0, 0.62), 0 0 0 1px rgba(255,255,255,0.06) inset",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* 窗口顶栏 */}
      <div
        style={{
          height: 44,
          flexShrink: 0,
          backgroundColor: DEVLOG_PALETTE.windowHeader,
          borderBottom: "1px solid rgba(255,255,255,0.09)",
          display: "flex",
          alignItems: "center",
          padding: "0 16px",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FF5F56" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#FFBD2E" }} />
          <span style={{ width: 12, height: 12, borderRadius: "50%", backgroundColor: "#27C93F" }} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: DEVLOG_SANS,
            fontSize: 15,
            fontWeight: 700,
            color: DEVLOG_PALETTE.textPrimary,
            marginLeft: 4,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              backgroundColor: accentColor,
              boxShadow: `0 0 10px ${accentColor}`,
            }}
          />
          {title}
        </div>
        {address ? (
          <div
            style={{
              marginLeft: "auto",
              padding: "4px 14px",
              borderRadius: 8,
              backgroundColor: "rgba(9, 13, 22, 0.65)",
              border: "1px solid rgba(255,255,255,0.08)",
              fontFamily: DEVLOG_MONO,
              fontSize: 13,
              color: DEVLOG_PALETTE.textMuted,
              maxWidth: "56%",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {address}
          </div>
        ) : null}
      </div>

      {/* 窗口内部视口 */}
      <div style={{ position: "relative", flex: 1, overflow: "hidden", backgroundColor: "#0B0F19" }}>
        {children}
      </div>
    </div>
  );
};

/**
 * 统一坐标系光学推镜舞台：内部按底图原生宽高比居中建图，底图与红框/下划线处于同一缩放空间，100% 数学级零像素偏移
 */
export const SpotlightZoomStage: React.FC<{
  imageSrc: string;
  imageAspect?: number;
  scale?: number;
  originX?: number; // 0-100 (%) 相对于原图
  originY?: number; // 0-100 (%) 相对于原图
  dimOpacity?: number;
  children?: React.ReactNode;
}> = ({ imageSrc, imageAspect = 1908 / 957, scale = 1, originX = 50, originY = 50, dimOpacity = 0, children }) => {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        overflow: "hidden",
        backgroundColor: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          height: "100%",
          aspectRatio: `${imageAspect}`,
          flexShrink: 0,
          transformOrigin: `${originX}% ${originY}%`,
          transform: `scale(${scale})`,
          willChange: "transform",
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "fill",
            display: "block",
          }}
        />
        {dimOpacity > 0 ? (
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: `rgba(6, 10, 18, ${dimOpacity})`,
              pointerEvents: "none",
            }}
          />
        ) : null}
        {children}
      </div>
    </div>
  );
};

/**
 * 精准动态红框 / 红下划线标注（坐标使用容器百分比，严格绑定底层界面）
 */
export const PrecisionCallout: React.FC<{
  x: number; // %
  y: number; // %
  w: number; // %
  h?: number; // % (mode="box" 时使用)
  mode?: "box" | "underline";
  label?: string;
  labelPos?: "top" | "bottom" | "right";
  color?: string;
  delayFrames?: number;
}> = ({
  x,
  y,
  w,
  h = 10,
  mode = "box",
  label,
  labelPos = "top",
  color = DEVLOG_PALETTE.calloutRed,
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = Math.max(0, frame - delayFrames);
  const prog = spring({ frame: localFrame, fps, config: { damping: 16, stiffness: 160 } });

  if (frame < delayFrames) return null;

  if (mode === "underline") {
    return (
      <div
        style={{
          position: "absolute",
          left: `${x}%`,
          top: `${y}%`,
          width: `${w * prog}%`,
          height: 5,
          borderRadius: 4,
          backgroundColor: color,
          boxShadow: `0 0 14px ${color}`,
          zIndex: 30,
        }}
      >
        {label && prog > 0.65 ? (
          <div
            style={{
              position: "absolute",
              right: 0,
              top: 10,
              padding: "4px 10px",
              borderRadius: 6,
              backgroundColor: color,
              color: "#FFFFFF",
              fontFamily: DEVLOG_SANS,
              fontSize: 16,
              fontWeight: 800,
              whiteSpace: "nowrap",
              boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
            }}
          >
            {label}
          </div>
        ) : null}
      </div>
    );
  }

  const labelStyle: React.CSSProperties =
    labelPos === "bottom"
      ? { left: 0, top: "calc(100% + 8px)" }
      : labelPos === "right"
        ? { left: "calc(100% + 10px)", top: 0 }
        : { left: 0, bottom: "calc(100% + 8px)" };

  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        width: `${w}%`,
        height: `${h}%`,
        border: `3.5px solid ${color}`,
        borderRadius: 10,
        boxShadow: `0 0 24px ${color}66, inset 0 0 18px ${color}22`,
        transform: `scale(${interpolate(prog, [0, 1], [1.08, 1])})`,
        opacity: interpolate(prog, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
        zIndex: 30,
        pointerEvents: "none",
      }}
    >
      {label ? (
        <div
          style={{
            position: "absolute",
            ...labelStyle,
            padding: "5px 12px",
            borderRadius: 7,
            backgroundColor: color,
            color: "#FFFFFF",
            fontFamily: DEVLOG_SANS,
            fontSize: 17,
            fontWeight: 800,
            letterSpacing: 0.4,
            whiteSpace: "nowrap",
            boxShadow: "0 8px 22px rgba(0,0,0,0.48)",
          }}
        >
          {label}
        </div>
      ) : null}
    </div>
  );
};

/**
 * 创作者硬核参数/同行批注卡（致敬原片左上角“我的电脑配置”直白表达，美学升维）
 */
export const CreatorSpecNote: React.FC<{
  title: string;
  items: Array<{ label: string; value: string; strike?: boolean; highlight?: boolean }>;
  accent?: string;
  style?: React.CSSProperties;
}> = ({ title, items, accent = DEVLOG_PALETTE.amber, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <div
      style={{
        background: "rgba(11, 15, 25, 0.90)",
        backdropFilter: "blur(14px)",
        border: `1.5px solid ${accent}88`,
        borderLeft: `6px solid ${accent}`,
        borderRadius: 14,
        padding: "20px 26px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.58)",
        fontFamily: DEVLOG_SANS,
        ...style,
      }}
    >
      <div
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: accent,
          marginBottom: 14,
          letterSpacing: 0.6,
        }}
      >
        {title}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {items.map((item, idx) => {
          const p = spring({ frame: Math.max(0, frame - idx * 6), fps, config: { damping: 16, stiffness: 150 } });
          return (
            <div
              key={item.label}
              style={{
                display: "flex",
                alignItems: "baseline",
                justifyContent: "space-between",
                gap: 20,
                opacity: p,
                transform: `translateX(${interpolate(p, [0, 1], [-18, 0])}px)`,
                fontSize: 21,
              }}
            >
              <span style={{ color: DEVLOG_PALETTE.textMuted, fontWeight: 600 }}>{item.label}</span>
              <span
                style={{
                  fontFamily: DEVLOG_MONO,
                  fontWeight: 800,
                  color: item.highlight ? DEVLOG_PALETTE.jade : item.strike ? "#FDA4AF" : "#F8FAFC",
                  textDecoration: item.strike ? "line-through" : "none",
                  textDecorationThickness: 2.5,
                  textDecorationColor: DEVLOG_PALETTE.calloutRed,
                }}
              >
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * 实时灵动音频波形条（用于真实 MELO 原声试听高光）
 */
export const LiveAudioBars: React.FC<{
  barCount?: number;
  color?: string;
  height?: number;
}> = ({ barCount = 18, color = DEVLOG_PALETTE.jade, height = 34 }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height }}>
      {Array.from({ length: barCount }).map((_, i) => {
        const wave =
          0.25 +
          0.75 *
            Math.abs(
              Math.sin(frame * 0.24 + i * 0.68) * 0.6 +
                Math.cos(frame * 0.17 - i * 0.42) * 0.4,
            );
        return (
          <div
            key={i}
            style={{
              width: 4,
              height: Math.max(5, Math.round(height * wave)),
              borderRadius: 3,
              backgroundColor: color,
              opacity: 0.72 + wave * 0.28,
            }}
          />
        );
      })}
    </div>
  );
};

/**
 * 原创独立游戏《仙山杂货铺》实机试听舞台（标题屏 / 坊市探索实机双模式）
 */
export const GameRuntimeStage: React.FC<{
  mode: "title" | "gameplay";
  bgImage: string;
  gameTitle?: string;
  subtitle?: string;
  trackLabel?: string;
  showWaveform?: boolean;
}> = ({
  mode,
  bgImage,
  gameTitle = "仙山杂货铺",
  subtitle = "CLOUDPEAK TAVERN · 独立游戏开发日志",
  trackLabel = "▶ MELO 真实生成原声 · 《青石巷谣》纯器乐",
  showWaveform = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bgScale = interpolate(frame, [0, 320], [1.0, 1.07], { extrapolateRight: "clamp" });
  const titlePop = spring({ frame, fps, config: { damping: 18, stiffness: 110 } });

  // 飘浮灵气微粒
  const particles = useMemo(
    () =>
      Array.from({ length: 18 }).map((_, i) => ({
        x: (i * 113 + 47) % 100,
        y: (i * 67 + 23) % 100,
        size: 3 + (i % 4) * 2,
        speed: 0.16 + (i % 5) * 0.05,
        phase: i * 1.1,
      })),
    [],
  );

  return (
    <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#071018" }}>
      <Img
        src={staticFile(bgImage)}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${bgScale})`,
        }}
      />

      {/* 电影级柔和光影渐层 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            mode === "title"
              ? "linear-gradient(180deg, rgba(8,18,28,0.42) 0%, rgba(8,18,28,0.12) 45%, rgba(6,12,20,0.62) 100%)"
              : "linear-gradient(180deg, rgba(8,16,24,0.45) 0%, rgba(8,16,24,0.04) 26%, rgba(6,12,20,0.58) 100%)",
        }}
      />

      {/* 灵气萤火粒子 */}
      {particles.map((pt, i) => {
        const py = (pt.y - frame * pt.speed + 120) % 100;
        const px = pt.x + Math.sin(frame * 0.03 + pt.phase) * 1.4;
        const op = 0.35 + 0.45 * Math.sin(frame * 0.08 + pt.phase);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${px}%`,
              top: `${py}%`,
              width: pt.size,
              height: pt.size,
              borderRadius: "50%",
              backgroundColor: "#FDE68A",
              boxShadow: "0 0 12px #F59E0B",
              opacity: op,
            }}
          />
        );
      })}

      {mode === "title" ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            paddingBottom: 60,
            transform: `translateY(${interpolate(titlePop, [0, 1], [18, 0])}px)`,
            opacity: titlePop,
          }}
        >
          <div
            style={{
              fontFamily: DEVLOG_SERIF,
              fontSize: 108,
              fontWeight: 900,
              color: "#FFFBEB",
              letterSpacing: 16,
              textShadow: "0 10px 36px rgba(5, 16, 28, 0.85), 0 0 28px rgba(251, 191, 36, 0.32)",
            }}
          >
            {gameTitle}
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: DEVLOG_MONO,
              fontSize: 20,
              letterSpacing: 4,
              color: "rgba(254, 243, 199, 0.86)",
              textShadow: "0 2px 12px rgba(0,0,0,0.8)",
            }}
          >
            {subtitle}
          </div>

          {/* 真实感独立游戏菜单按钮 */}
          <div style={{ marginTop: 58, display: "flex", flexDirection: "column", gap: 16, width: 300 }}>
            {["踏 入 仙 途", "继 续 游 历", "音 频 设 置"].map((btn, idx) => (
              <div
                key={btn}
                style={{
                  padding: "14px 24px",
                  textAlign: "center",
                  borderRadius: 8,
                  background:
                    idx === 0
                      ? "linear-gradient(90deg, rgba(15, 42, 54, 0.88), rgba(24, 66, 78, 0.92), rgba(15, 42, 54, 0.88))"
                      : "rgba(9, 18, 28, 0.72)",
                  border:
                    idx === 0
                      ? "2px solid rgba(251, 191, 36, 0.85)"
                      : "1px solid rgba(226, 232, 240, 0.32)",
                  color: idx === 0 ? "#FEF3C7" : "rgba(241, 245, 249, 0.84)",
                  fontFamily: DEVLOG_SERIF,
                  fontSize: 25,
                  fontWeight: 700,
                  letterSpacing: 6,
                  boxShadow: idx === 0 ? "0 8px 26px rgba(0,0,0,0.5)" : "none",
                }}
              >
                {btn}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* 实机探索 HUD 模式 */
        <>
          {/* 左上角修真经营状态栏 */}
          <div
            style={{
              position: "absolute",
              top: 28,
              left: 34,
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "12px 22px",
              borderRadius: 12,
              background: "rgba(9, 18, 28, 0.80)",
              backdropFilter: "blur(10px)",
              border: "1.5px solid rgba(251, 191, 36, 0.45)",
              fontFamily: DEVLOG_SANS,
              color: "#FEF3C7",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800 }}>青云历 · 第三日 午时</div>
            <div style={{ width: 1, height: 22, backgroundColor: "rgba(255,255,255,0.22)" }} />
            <div style={{ fontSize: 20, color: DEVLOG_PALETTE.jade, fontWeight: 700 }}>灵石 1,280</div>
            <div style={{ fontSize: 20, color: "#FDE68A", fontWeight: 700 }}>坊市人气 94</div>
          </div>

          {/* 右上角当前场景小标 */}
          <div
            style={{
              position: "absolute",
              top: 28,
              right: 34,
              padding: "10px 20px",
              borderRadius: 10,
              background: "rgba(9, 18, 28, 0.78)",
              border: "1px solid rgba(45, 212, 191, 0.45)",
              fontFamily: DEVLOG_SERIF,
              fontSize: 22,
              fontWeight: 700,
              color: "#E2E8F0",
              letterSpacing: 2,
            }}
          >
            青石竹巷 · 灵茶小铺
          </div>

          {/* 左下角实机对话日志卡（避免挡底部字幕） */}
          <div
            style={{
              position: "absolute",
              left: 34,
              bottom: 132,
              width: 560,
              padding: "18px 24px",
              borderRadius: 14,
              background: "rgba(10, 19, 30, 0.84)",
              backdropFilter: "blur(10px)",
              border: "1.5px solid rgba(251, 191, 36, 0.45)",
              boxShadow: "0 16px 36px rgba(0,0,0,0.48)",
              fontFamily: DEVLOG_SANS,
            }}
          >
            <div style={{ fontSize: 17, fontWeight: 800, color: "#FBBF24", marginBottom: 6 }}>
              【坊市掌柜 · 阿竹】
            </div>
            <div style={{ fontSize: 21, lineHeight: 1.5, color: "#F1F5F9", fontWeight: 500 }}>
              “客官，山雾刚散，新焙的青石云芽茶配这曲古筝竹笛，正好歇歇脚。”
            </div>
          </div>
        </>
      )}

      {/* 右下角（字幕上方）真实 MELO 实装波形浮标 */}
      {showWaveform ? (
        <div
          style={{
            position: "absolute",
            right: 34,
            bottom: 132,
            display: "flex",
            alignItems: "center",
            gap: 16,
            padding: "14px 22px",
            borderRadius: 14,
            background: "rgba(8, 14, 24, 0.86)",
            backdropFilter: "blur(12px)",
            border: "1.5px solid rgba(45, 212, 191, 0.55)",
            boxShadow: "0 14px 34px rgba(0,0,0,0.55)",
          }}
        >
          <LiveAudioBars barCount={14} color={DEVLOG_PALETTE.jade} height={32} />
          <div style={{ fontFamily: DEVLOG_SANS }}>
            <div style={{ fontSize: 19, fontWeight: 800, color: "#F8FAFC" }}>{trackLabel}</div>
            <div style={{ fontSize: 14, color: DEVLOG_PALETTE.jade, fontFamily: DEVLOG_MONO, marginTop: 2 }}>
              IN-ENGINE REALTIME AUDIO · 48kHz LOSSLESS
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * 极客创作者通透底部字幕（均衡中英混排，不抢界面焦点）
 */
export const DevlogSubtitle: React.FC<{
  text?: string;
  maxCharsPerLine?: number;
  bottomOffset?: number;
}> = ({ text, maxCharsPerLine = 26, bottomOffset = 34 }) => {
  const lines = useMemo(() => {
    if (!text) return [];
    return splitBalancedLines(text, maxCharsPerLine);
  }, [text, maxCharsPerLine]);

  if (!text || lines.length === 0) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: bottomOffset,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 90,
      }}
    >
      <div
        style={{
          maxWidth: "86%",
          padding: "11px 28px",
          borderRadius: 12,
          backgroundColor: "rgba(7, 11, 20, 0.84)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.55)",
          textAlign: "center",
        }}
      >
        {lines.map((line, i) => (
          <div
            key={i}
            style={{
              fontFamily: DEVLOG_SANS,
              fontSize: 34,
              fontWeight: 700,
              color: "#F8FAFC",
              letterSpacing: 0.7,
              lineHeight: 1.38,
              textShadow: "0 2px 8px rgba(0,0,0,0.65)",
            }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};
