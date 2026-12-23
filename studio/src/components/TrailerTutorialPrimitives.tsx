import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const TRAILER_PALETTE = {
  obsidian: "#090B10",
  charcoal: "#121620",
  amberGold: "#F5B942",
  brightYellow: "#FACC15",
  limeBrush: "#E4FF3B",
  cyanHalo: "#38BDF8",
  crimsonAlert: "#EF4444",
  paperLight: "#F3EFE6",
  inkDark: "#111318",
  warmWhite: "#FAF6EE",
  mutedText: "rgba(250, 246, 238, 0.72)",
} as const;

export const FONT_DISPLAY = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";

/**
 * 09 号风格核心视觉积木之一：手绘荧光笔刷曲风弹幕标签
 * 保留爆款参考片 00:05-00:07 的高能节奏，剔除网游粗描边廉价感，升级为潮酷编辑部笔刷质感
 */
export const BrushTagPill: React.FC<{
  label: string;
  enterFrame: number;
  side: "left" | "right";
  brushColor?: string;
  textColor?: string;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({
  label,
  enterFrame,
  side,
  brushColor = TRAILER_PALETTE.brightYellow,
  textColor = TRAILER_PALETTE.inkDark,
  rotate = -2.5,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - enterFrame;
  if (local < 0) return null;

  const pop = spring({
    frame: local,
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.75 },
  });
  const slideX = interpolate(pop, [0, 1], [side === "left" ? -130 : 130, 0]);
  const scale = interpolate(pop, [0, 1], [0.72, 1]);
  const opacity = interpolate(local, [0, 4], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "relative",
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px 36px",
        transform: `translateX(${slideX}px) scale(${scale}) rotate(${rotate}deg)`,
        opacity,
        ...style,
      }}
    >
      {/* 手绘荧光笔刷底层 */}
      <svg
        viewBox="0 0 320 94"
        preserveAspectRatio="none"
        style={{
          position: "absolute",
          inset: -6,
          width: "calc(100% + 12px)",
          height: "calc(100% + 12px)",
          filter: "drop-shadow(0 12px 24px rgba(0,0,0,0.52))",
        }}
      >
        <path
          d="M14 22 C 62 10, 240 8, 304 18 C 314 28, 312 68, 298 78 C 235 88, 72 86, 16 74 C 4 64, 6 30, 14 22 Z"
          fill={brushColor}
        />
        <path
          d="M22 79 C 110 86, 215 84, 296 73"
          stroke="rgba(255,255,255,0.45)"
          strokeWidth="3.5"
          fill="none"
          strokeLinecap="round"
        />
      </svg>
      <span
        style={{
          position: "relative",
          zIndex: 2,
          fontFamily: FONT_DISPLAY,
          fontSize: 52,
          fontWeight: 900,
          letterSpacing: "0.06em",
          color: textColor,
          lineHeight: 1.05,
          whiteSpace: "nowrap",
        }}
      >
        {label}
      </span>
    </div>
  );
};

/**
 * 09 号风格核心视觉积木之二：3D 透视浮空真实界面玻璃展台
 * 保留参考片 00:03-00:04 浮空真实界面飞入的震撼，同时自带玻璃扫光与微妙 3D 呼吸
 */
export const Floating3DScreen: React.FC<{
  src: string;
  enterFrame?: number;
  width?: number;
  height?: number;
  rotateYBase?: number;
  rotateXBase?: number;
}> = ({
  src,
  enterFrame = 0,
  width = 1140,
  height = 680,
  rotateYBase = -9,
  rotateXBase = 4,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - enterFrame);
  const enter = spring({ frame: local, fps, config: { damping: 16, stiffness: 120 } });
  const rotY = interpolate(enter, [0, 1], [rotateYBase - 14, rotateYBase]) + Math.sin(local * 0.045) * 1.6;
  const rotX = interpolate(enter, [0, 1], [rotateXBase + 8, rotateXBase]) + Math.cos(local * 0.04) * 0.8;
  const scale = interpolate(enter, [0, 1], [0.86, 1]);
  const y = interpolate(enter, [0, 1], [54, 0]) + Math.sin(local * 0.05) * 5;
  const sheenX = interpolate(local % 110, [0, 65], [-35, 135], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        perspective: 1800,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          borderRadius: 24,
          overflow: "hidden",
          border: "2px solid rgba(245, 185, 66, 0.42)",
          backgroundColor: "#06070B",
          boxShadow: "0 36px 90px rgba(0,0,0,0.72), 0 0 60px rgba(245, 185, 66, 0.16)",
          transform: `translateY(${y}px) scale(${scale}) rotateY(${rotY}deg) rotateX(${rotX}deg)`,
          transformStyle: "preserve-3d",
        }}
      >
        <Img
          src={staticFile(src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center center",
          }}
        />
        {/* 动态玻璃扫光 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(112deg, transparent ${sheenX - 16}%, rgba(255,244,210,0.16) ${sheenX}%, transparent ${sheenX + 16}%)`,
            pointerEvents: "none",
          }}
        />
      </div>
    </div>
  );
};

export interface FocusHighlight {
  /** 相对于 1440x860 原图坐标的百分比 (0-100) */
  leftPct: number;
  topPct: number;
  widthPct: number;
  heightPct: number;
  label?: string;
  enterFrame?: number;
  exitFrame?: number;
  color?: string;
}

export interface CursorAction {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  moveStartFrame: number;
  clickFrame: number;
}

/**
 * 09 号风格核心视觉积木之三：统一变换容器实操舞台
 * 真实网页截图 + 琥珀金聚焦框 + 虚拟鼠标点击波纹绑定于同一变换容器，彻底零像素偏移；
 * 顶部不使用 08 号宽进度条，改用极简悬浮步骤角标（STEP 0X / 04），视觉辨识度独立清晰。
 */
export const UnifiedScreenStage: React.FC<{
  src: string;
  stepNum: number;
  totalSteps: number;
  stepTitle: string;
  /** 镜头缩放与偏移插值（相对原图中心） */
  zoomFrom?: number;
  zoomTo?: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
  durationFrames: number;
  highlights?: FocusHighlight[];
  cursor?: CursorAction;
  /** 右侧/左侧可选浮卡 */
  sideCard?: React.ReactNode;
}> = ({
  src,
  stepNum,
  totalSteps,
  stepTitle,
  zoomFrom = 1.0,
  zoomTo = 1.12,
  panXFrom = 0,
  panXTo = 0,
  panYFrom = 0,
  panYTo = 0,
  durationFrames,
  highlights = [],
  cursor,
  sideCard,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const t = interpolate(frame, [0, Math.max(1, durationFrames - 1)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // 平滑缓动
  const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const zoom = interpolate(eased, [0, 1], [zoomFrom, zoomTo]);
  const panX = interpolate(eased, [0, 1], [panXFrom, panXTo]);
  const panY = interpolate(eased, [0, 1], [panYFrom, panYTo]);

  const badgePop = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#06070A", overflow: "hidden" }}>
      {/* 统一变换容器：16:9 舞台内按 1440x860 等比铺满居中，所有框与指针严格绑定在此容器坐标 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            position: "relative",
            width: 1760,
            height: 1051,
            transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
            transformOrigin: "center center",
            borderRadius: 18,
            overflow: "hidden",
            boxShadow: "0 24px 80px rgba(0,0,0,0.65)",
          }}
        >
          <Img
            src={staticFile(src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
            }}
          />

          {/* 绑定同一坐标系的动态琥珀金高亮框 */}
          {highlights.map((h, idx) => {
            const hlLocal = frame - (h.enterFrame ?? 8);
            if (hlLocal < 0) return null;
            if (h.exitFrame !== undefined && frame > h.exitFrame + 8) return null;
            const hlPop = spring({ frame: hlLocal, fps, config: { damping: 14, stiffness: 180 } });
            const fadeOut =
              h.exitFrame !== undefined
                ? interpolate(frame, [h.exitFrame - 4, h.exitFrame + 6], [1, 0], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                  })
                : 1;
            const pulse = 1 + Math.sin(hlLocal * 0.16) * 0.014;
            const strokeColor = h.color ?? TRAILER_PALETTE.amberGold;
            return (
              <div
                key={idx}
                style={{
                  position: "absolute",
                  left: `${h.leftPct}%`,
                  top: `${h.topPct}%`,
                  width: `${h.widthPct}%`,
                  height: `${h.heightPct}%`,
                  border: `3.5px solid ${strokeColor}`,
                  borderRadius: 14,
                  boxShadow: `0 0 28px ${strokeColor}66, inset 0 0 20px ${strokeColor}18`,
                  transform: `scale(${interpolate(hlPop, [0, 1], [0.92, 1]) * pulse})`,
                  opacity: interpolate(hlLocal, [0, 6], [0, 1], { extrapolateRight: "clamp" }) * fadeOut,
                  pointerEvents: "none",
                }}
              >
                {h.label ? (
                  <div
                    style={{
                      position: "absolute",
                      top: -36,
                      left: 0,
                      background: strokeColor,
                      color: TRAILER_PALETTE.inkDark,
                      fontFamily: FONT_DISPLAY,
                      fontSize: 20,
                      fontWeight: 800,
                      padding: "4px 14px",
                      borderRadius: 8,
                      whiteSpace: "nowrap",
                      boxShadow: "0 6px 18px rgba(0,0,0,0.45)",
                    }}
                  >
                    {h.label}
                  </div>
                ) : null}
              </div>
            );
          })}

          {/* 绑定同一坐标系的虚拟指针与点击波纹 */}
          {cursor && frame >= cursor.moveStartFrame ? (() => {
            const moveDur = Math.max(12, cursor.clickFrame - cursor.moveStartFrame);
            const p = interpolate(frame, [cursor.moveStartFrame, cursor.moveStartFrame + moveDur], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            const mp = 1 - Math.pow(1 - p, 3);
            const cx = interpolate(mp, [0, 1], [cursor.fromX, cursor.toX]);
            const cy = interpolate(mp, [0, 1], [cursor.fromY, cursor.toY]);
            const sinceClick = frame - cursor.clickFrame;
            const pressScale =
              sinceClick >= 0 && sinceClick < 7 ? interpolate(sinceClick, [0, 3, 7], [1, 0.82, 1]) : 1;
            const rippleScale =
              sinceClick >= 0 && sinceClick < 22 ? interpolate(sinceClick, [0, 22], [0.4, 2.8]) : 0;
            const rippleOp =
              sinceClick >= 0 && sinceClick < 22 ? interpolate(sinceClick, [0, 22], [0.9, 0]) : 0;

            return (
              <div
                style={{
                  position: "absolute",
                  left: `${cx}%`,
                  top: `${cy}%`,
                  transform: "translate(-4px, -4px)",
                  pointerEvents: "none",
                  zIndex: 12,
                }}
              >
                {rippleOp > 0 ? (
                  <div
                    style={{
                      position: "absolute",
                      left: -24,
                      top: -24,
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      border: `4px solid ${TRAILER_PALETTE.brightYellow}`,
                      transform: `scale(${rippleScale})`,
                      opacity: rippleOp,
                    }}
                  />
                ) : null}
                <svg
                  width="42"
                  height="48"
                  viewBox="0 0 36 42"
                  style={{
                    transform: `scale(${pressScale})`,
                    filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.7))",
                  }}
                >
                  <path
                    d="M3 2 L3 34 L11 26 L18 39 L23 36 L16 23 L28 23 Z"
                    fill="#FFFFFF"
                    stroke="#0A0B0F"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            );
          })() : null}
        </div>
      </div>

      {/* 四周轻压暗角，保持界面锐利且突出悬浮信息 */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at center, transparent 58%, rgba(5,6,10,0.58) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 左上角电影极简步数浮标（区别于 08 号顶部横条） */}
      <div
        style={{
          position: "absolute",
          top: 34,
          left: 42,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "12px 24px",
          borderRadius: 14,
          background: "rgba(12, 15, 22, 0.86)",
          border: "1.5px solid rgba(245, 185, 66, 0.42)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
          transform: `translateY(${interpolate(badgePop, [0, 1], [-18, 0])}px)`,
          opacity: badgePop,
        }}
      >
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 24,
            fontWeight: 900,
            color: TRAILER_PALETTE.inkDark,
            background: TRAILER_PALETTE.amberGold,
            padding: "4px 12px",
            borderRadius: 8,
            letterSpacing: "0.06em",
          }}
        >
          0{stepNum} / 0{totalSteps}
        </div>
        <div
          style={{
            fontFamily: FONT_DISPLAY,
            fontSize: 28,
            fontWeight: 800,
            color: TRAILER_PALETTE.warmWhite,
            letterSpacing: "0.03em",
          }}
        >
          {stepTitle}
        </div>
      </div>

      {/* 可选侧边精炼公式/要点浮卡 */}
      {sideCard}
    </AbsoluteFill>
  );
};

/**
 * 09 号风格两态字幕条：
 * - trailer 模式：参考片前 34 秒招牌亮黄圆角黑字（抓眼、节奏猛）
 * - tutorial 模式：电影暗透黑底白字（清爽不抢暗黑产品界面）
 * 自动按句长拆分分片显示，保证单行短句零换行臃肿！
 */
export const TrailerSubtitle: React.FC<{
  text: string;
  cueFrame: number;
  cueSpeakingFrames: number;
  mode: "trailer" | "tutorial";
  bottomOffset?: number;
}> = ({ text, cueFrame, cueSpeakingFrames, mode, bottomOffset = 46 }) => {
  if (!text || cueFrame < 0 || cueFrame > cueSpeakingFrames + 6) return null;

  // 按标点拆分为多个干净短句，按字数权重精准分配帧区间
  const rawClauses = text
    .split(/(?<=[，。！？；：])/)
    .map((s) => s.trim())
    .filter(Boolean);

  // 合并过短片段（<=5字），避免一闪而过
  const clauses: string[] = [];
  for (const c of rawClauses) {
    if (clauses.length > 0 && (clauses[clauses.length - 1].length <= 6 || c.length <= 5)) {
      const merged = `${clauses[clauses.length - 1]}${c}`;
      if (merged.length <= 24) {
        clauses[clauses.length - 1] = merged;
        continue;
      }
    }
    clauses.push(c);
  }

  const weights = clauses.map((c) => Math.max(4, c.replace(/[，。！？、；：“”《》\s]/g, "").length));
  const totalW = weights.reduce((a, b) => a + b, 0);

  let activeClause = clauses[clauses.length - 1] ?? text;
  let acc = 0;
  for (let i = 0; i < clauses.length; i++) {
    const startF = Math.round((acc / totalW) * cueSpeakingFrames);
    acc += weights[i];
    const endF = Math.round((acc / totalW) * cueSpeakingFrames);
    if (cueFrame >= startF && (cueFrame < endF || i === clauses.length - 1)) {
      activeClause = clauses[i];
      break;
    }
  }

  const display = activeClause.replace(/[，。！？；：]$/, "");
  const lines = splitBalancedLines(display, 24);
  const isTrailer = mode === "trailer";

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
        zIndex: 50,
      }}
    >
      <div
        style={{
          background: isTrailer ? TRAILER_PALETTE.brightYellow : "rgba(10, 12, 18, 0.86)",
          color: isTrailer ? TRAILER_PALETTE.inkDark : TRAILER_PALETTE.warmWhite,
          border: isTrailer ? "none" : "1.5px solid rgba(245, 185, 66, 0.35)",
          borderRadius: 14,
          padding: isTrailer ? "12px 30px" : "12px 32px",
          boxShadow: isTrailer
            ? "0 10px 28px rgba(0,0,0,0.48)"
            : "0 12px 34px rgba(0,0,0,0.62)",
          backdropFilter: isTrailer ? undefined : "blur(10px)",
          textAlign: "center",
          maxWidth: "82%",
        }}
      >
        {lines.map((ln, idx) => (
          <div
            key={idx}
            style={{
              fontFamily: FONT_DISPLAY,
              fontSize: isTrailer ? 40 : 38,
              fontWeight: isTrailer ? 900 : 700,
              lineHeight: 1.28,
              letterSpacing: "0.02em",
            }}
          >
            {ln}
          </div>
        ))}
      </div>
    </div>
  );
};
