import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const GRID_VERSUS_PALETTE = {
  bg: "#050609",
  bgDeep: "#020305",
  gridSilver: "rgba(232, 240, 255, 0.52)",
  entityBlue: "#2563EB",
  entityBlueLight: "#3B82F6",
  accentYellow: "#FACC15",
  accentRed: "#F43F5E",
  accentGreen: "#34D399",
  white: "#FFFFFF",
  strokeDark: "#040508",
} as const;

const FONT_STACK = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

/**
 * 暗黑上下双面 3D 透视网格演播舞台（升级版：带景深衰减与微速推进呼吸感，剔除原片刺眼死白与空洞感）
 */
export const PerspectiveGridStage: React.FC<{
  accentGlow?: string;
  scrollSpeed?: number;
  children?: React.ReactNode;
}> = ({ accentGlow = "rgba(37, 99, 235, 0.16)", scrollSpeed = 1.4, children }) => {
  const frame = useCurrentFrame();
  const offset = (frame * scrollSpeed) % 72;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: GRID_VERSUS_PALETTE.bg,
        overflow: "hidden",
        fontFamily: FONT_STACK,
      }}
    >
      {/* Subtle deep ambient center glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 76% 42% at 50% 48%, ${accentGlow} 0%, rgba(5,6,9,0) 72%)`,
        }}
      />

      {/* Top 3D Perspective Ceiling Grid */}
      <div
        style={{
          position: "absolute",
          top: -40,
          left: -260,
          right: -260,
          height: 540,
          perspective: "460px",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: "100%",
            height: 760,
            transformOrigin: "50% 0%",
            transform: "rotateX(-66deg)",
            backgroundImage: `
              linear-gradient(to right, rgba(235,243,255,0.48) 2px, transparent 2px),
              linear-gradient(to bottom, rgba(235,243,255,0.48) 2px, transparent 2px)
            `,
            backgroundSize: "108px 72px",
            backgroundPosition: `center ${offset}px`,
            WebkitMaskImage: "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 96%)",
            maskImage: "linear-gradient(to bottom, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 96%)",
          }}
        />
      </div>

      {/* Bottom 3D Perspective Floor Grid */}
      <div
        style={{
          position: "absolute",
          bottom: -40,
          left: -260,
          right: -260,
          height: 560,
          perspective: "460px",
          overflow: "hidden",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 780,
            transformOrigin: "50% 100%",
            transform: "rotateX(66deg)",
            backgroundImage: `
              linear-gradient(to right, rgba(235,243,255,0.48) 2px, transparent 2px),
              linear-gradient(to bottom, rgba(235,243,255,0.48) 2px, transparent 2px)
            `,
            backgroundSize: "108px 72px",
            backgroundPosition: `center ${-offset}px`,
            WebkitMaskImage: "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 96%)",
            maskImage: "linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.68) 54%, rgba(0,0,0,0) 96%)",
          }}
        />
      </div>

      {/* Subtle top/bottom vignette for cinema depth */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(2,3,5,0.34) 0%, rgba(2,3,5,0) 18%, rgba(2,3,5,0) 80%, rgba(2,3,5,0.48) 100%)",
          pointerEvents: "none",
        }}
      />

      {children}
    </AbsoluteFill>
  );
};

/**
 * 顶部亮蓝实体主语胶囊（锁死当前对比主角，0.2s 识别主语，严格避开顶部 14% 平台 UI）
 */
export const EntityHeaderPill: React.FC<{
  label: string;
  accent?: string;
  enterFrame?: number;
}> = ({ label, accent = GRID_VERSUS_PALETTE.entityBlue, enterFrame = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - enterFrame), fps, config: { damping: 14, stiffness: 210 } });

  return (
    <div
      style={{
        position: "absolute",
        top: 196,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        zIndex: 25,
        transform: `translateY(${interpolate(p, [0, 1], [-24, 0])}px) scale(${interpolate(p, [0, 1], [0.84, 1])})`,
        opacity: interpolate(p, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      <div
        style={{
          background: `linear-gradient(180deg, ${accent} 0%, #1D4ED8 100%)`,
          color: "#FFFFFF",
          fontSize: 54,
          fontWeight: 900,
          letterSpacing: "0.06em",
          padding: "14px 54px",
          borderRadius: 24,
          boxShadow: `0 12px 34px rgba(37, 99, 235, 0.45), inset 0 1px 0 rgba(255,255,255,0.34)`,
          border: "2px solid rgba(191, 219, 254, 0.35)",
          fontFamily: FONT_STACK,
        }}
      >
        {label}
      </div>
    </div>
  );
};

/**
 * 原片灵魂字体：极粗斜体无衬线 + 纯黑重描边（高对比冲击力，支持白/黄/红三色）
 */
export const SlantedImpactText: React.FC<{
  children: React.ReactNode;
  size?: number;
  color?: string;
  strokeWidth?: number;
  enterFrame?: number;
  italic?: boolean;
  style?: React.CSSProperties;
}> = ({
  children,
  size = 64,
  color = GRID_VERSUS_PALETTE.white,
  strokeWidth = 10,
  enterFrame = 0,
  italic = true,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - enterFrame), fps, config: { damping: 13, stiffness: 240 } });

  return (
    <div
      style={{
        fontFamily: FONT_STACK,
        fontSize: size,
        fontWeight: 900,
        fontStyle: italic ? "italic" : "normal",
        color,
        lineHeight: 1.2,
        letterSpacing: "0.02em",
        WebkitTextStroke: `${strokeWidth}px ${GRID_VERSUS_PALETTE.strokeDark}`,
        paintOrder: "stroke fill",
        textShadow: "0 6px 18px rgba(0,0,0,0.85)",
        transform: `scale(${interpolate(p, [0, 1], [0.76, 1])}) translateY(${interpolate(p, [0, 1], [18, 0])}px)`,
        opacity: interpolate(p, [0, 0.35], [0, 1], { extrapolateRight: "clamp" }),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 品牌图标圆角卡片（搭配蓝底实体标签或黄色出品方说明）
 */
export const BrandIconCard: React.FC<{
  logoSrc: string;
  badgeText?: string;
  badgeColor?: string;
  subLabel?: string;
  size?: number;
  enterFrame?: number;
}> = ({
  logoSrc,
  badgeText,
  badgeColor = GRID_VERSUS_PALETTE.entityBlue,
  subLabel,
  size = 240,
  enterFrame = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: Math.max(0, frame - enterFrame), fps, config: { damping: 13, stiffness: 210 } });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 20,
        transform: `scale(${interpolate(p, [0, 1], [0.62, 1])}) translateY(${interpolate(p, [0, 1], [28, 0])}px)`,
        opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      <div
        style={{
          width: size,
          height: size,
          borderRadius: Math.round(size * 0.22),
          overflow: "hidden",
          border: "4px solid rgba(255,255,255,0.85)",
          boxShadow: "0 18px 46px rgba(0,0,0,0.72), 0 0 0 1px rgba(255,255,255,0.18)",
          backgroundColor: "#0A0C12",
        }}
      >
        <Img
          src={staticFile(logoSrc)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>

      {badgeText ? (
        <div
          style={{
            background: badgeColor,
            color: "#FFFFFF",
            fontSize: 42,
            fontWeight: 900,
            padding: "8px 34px",
            borderRadius: 14,
            boxShadow: "0 8px 20px rgba(0,0,0,0.5)",
            letterSpacing: "0.04em",
          }}
        >
          {badgeText}
        </div>
      ) : null}

      {subLabel ? (
        <SlantedImpactText size={40} color={GRID_VERSUS_PALETTE.accentYellow} strokeWidth={8} enterFrame={enterFrame + 4}>
          {subLabel}
        </SlantedImpactText>
      ) : null}
    </div>
  );
};

/**
 * 圆形光学放大镜局部特写（严格绑定真实产品界面，零像素偏移）
 */
export const OpticalMagnifierShowcase: React.FC<{
  imageSrc: string;
  imageAspect?: "portrait" | "landscape";
  focusXPercent: number; // 0-100 on image
  focusYPercent: number; // 0-100 on image
  zoom?: number;
  lensSize?: number;
  lensOffsetX?: number;
  lensOffsetY?: number;
  calloutText?: string;
  calloutColor?: string;
  lensEnterFrame?: number;
}> = ({
  imageSrc,
  imageAspect = "portrait",
  focusXPercent,
  focusYPercent,
  zoom = 2.05,
  lensSize = 370,
  lensOffsetX = -150,
  lensOffsetY = 90,
  calloutText,
  calloutColor = GRID_VERSUS_PALETTE.accentYellow,
  lensEnterFrame = 12,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardEnter = spring({ frame, fps, config: { damping: 16, stiffness: 170 } });
  const lensP = spring({ frame: Math.max(0, frame - lensEnterFrame), fps, config: { damping: 13, stiffness: 200 } });

  const baseW = imageAspect === "portrait" ? 490 : 930;
  const baseH = imageAspect === "portrait" ? 860 : 540;

  // Subtle scan drift inside lens
  const driftX = Math.sin(frame * 0.06) * 2.5;
  const driftY = Math.cos(frame * 0.05) * 1.8;

  const imgW = baseW * zoom;
  const imgH = baseH * zoom;
  const targetPxX = ((focusXPercent + driftX) / 100) * imgW;
  const targetPxY = ((focusYPercent + driftY) / 100) * imgH;
  const translateX = lensSize / 2 - targetPxX;
  const translateY = lensSize / 2 - targetPxY;

  return (
    <div
      style={{
        position: "relative",
        width: 960,
        height: 920,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Real UI Base Card */}
      <div
        style={{
          width: baseW,
          height: baseH,
          borderRadius: 34,
          overflow: "hidden",
          border: "3px solid rgba(255,255,255,0.22)",
          boxShadow: "0 26px 68px rgba(0,0,0,0.78)",
          background: "#0B0C10",
          transform: `scale(${interpolate(cardEnter, [0, 1], [0.88, 1])})`,
          opacity: interpolate(cardEnter, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top center" }}
        />
        {/* Slight dim when lens activates so magnified circle pops dramatically */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(0,0,0,${interpolate(lensP, [0, 1], [0, 0.36])})`,
          }}
        />
      </div>

      {/* Magnifying Glass Circular Lens */}
      <div
        style={{
          position: "absolute",
          left: `calc(50% + ${lensOffsetX}px - ${lensSize / 2}px)`,
          top: `calc(50% + ${lensOffsetY}px - ${lensSize / 2}px)`,
          width: lensSize,
          height: lensSize,
          borderRadius: "50%",
          overflow: "hidden",
          border: "7px solid rgba(255,255,255,0.92)",
          boxShadow:
            "0 22px 60px rgba(0,0,0,0.88), 0 0 0 3px rgba(37,99,235,0.65), inset 0 0 24px rgba(255,255,255,0.22)",
          transform: `scale(${interpolate(lensP, [0, 1], [0.25, 1])})`,
          opacity: interpolate(lensP, [0, 0.3], [0, 1], { extrapolateRight: "clamp" }),
          backgroundColor: "#06070A",
          zIndex: 10,
        }}
      >
        <Img
          src={staticFile(imageSrc)}
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: imgW,
            height: imgH,
            objectFit: "cover",
            objectPosition: "top center",
            transform: `translate(${translateX}px, ${translateY}px)`,
          }}
        />
        {/* Specular curved glass highlight */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background:
              "radial-gradient(circle at 28% 22%, rgba(255,255,255,0.26) 0%, rgba(255,255,255,0.04) 38%, rgba(0,0,0,0.16) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Punchy Callout Label beside lens */}
      {calloutText ? (
        <div
          style={{
            position: "absolute",
            right: 12,
            bottom: 112,
            zIndex: 14,
            maxWidth: 420,
          }}
        >
          <SlantedImpactText size={54} color={calloutColor} strokeWidth={11} enterFrame={lensEnterFrame + 6}>
            {calloutText}
          </SlantedImpactText>
        </div>
      ) : null}
    </div>
  );
};

/**
 * 纯白贴纸描边动态抠图真人容器（8向硬描边叠加，让 Apple Vision 透明人像视频呈现原片 0:36-0:47 同款高质感贴纸描边！）
 */
export const StickerCutoutContainer: React.FC<{
  outlinePx?: number;
  outlineColor?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ outlinePx = 6, outlineColor = "#FFFFFF", style, children }) => {
  const o = outlinePx;
  const d = Math.round(o * 0.72);
  const stickerFilter = [
    `drop-shadow(${o}px 0 0 ${outlineColor})`,
    `drop-shadow(${-o}px 0 0 ${outlineColor})`,
    `drop-shadow(0 ${o}px 0 ${outlineColor})`,
    `drop-shadow(0 ${-o}px 0 ${outlineColor})`,
    `drop-shadow(${d}px ${d}px 0 ${outlineColor})`,
    `drop-shadow(${-d}px ${d}px 0 ${outlineColor})`,
    `drop-shadow(${d}px ${-d}px 0 ${outlineColor})`,
    `drop-shadow(${-d}px ${-d}px 0 ${outlineColor})`,
    `drop-shadow(0 16px 32px rgba(0,0,0,0.72))`,
  ].join(" ");

  return (
    <div
      style={{
        filter: stickerFilter,
        willChange: "transform",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/**
 * 双栏选型决策行（左场景黄字逐行炸出 + 右品牌图标与红字核心优势，供观众高收藏截图）
 */
export const DecisionCompareRow: React.FC<{
  scenarios: string[];
  brandName: string;
  logoSrc: string;
  strengthText: string;
  baseFrame: number;
  highlightBorder?: string;
}> = ({ scenarios, brandName, logoSrc, strengthText, baseFrame, highlightBorder = "rgba(255,255,255,0.85)" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const logoP = spring({ frame: Math.max(0, frame - (baseFrame + 14)), fps, config: { damping: 13, stiffness: 210 } });
  const tagP = spring({ frame: Math.max(0, frame - (baseFrame + 22)), fps, config: { damping: 15, stiffness: 200 } });

  return (
    <div
      style={{
        width: 960,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "22px 26px",
        borderRadius: 26,
        background: "rgba(10, 12, 18, 0.72)",
        border: "1.5px solid rgba(255,255,255,0.12)",
        boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
      }}
    >
      {/* Left: 3 crisp yellow scenario tags */}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, flex: 1 }}>
        {scenarios.map((line, idx) => (
          <SlantedImpactText
            key={line}
            size={44}
            color={idx === 0 ? GRID_VERSUS_PALETTE.accentYellow : "#FFFFFF"}
            strokeWidth={8}
            enterFrame={baseFrame + idx * 6}
          >
            {line}
          </SlantedImpactText>
        ))}
      </div>

      {/* Right: Brand icon + vertical name + red strength */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 10,
          width: 400,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            transform: `scale(${interpolate(logoP, [0, 1], [0.55, 1])})`,
            opacity: interpolate(logoP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          <div
            style={{
              fontFamily: FONT_STACK,
              fontSize: 40,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: "0.04em",
            }}
          >
            {brandName}
          </div>
          <div
            style={{
              width: 148,
              height: 148,
              borderRadius: 32,
              overflow: "hidden",
              border: `3.5px solid ${highlightBorder}`,
              boxShadow: "0 12px 28px rgba(0,0,0,0.68)",
              backgroundColor: "#090B10",
            }}
          >
            <Img src={staticFile(logoSrc)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
        </div>

        <div
          style={{
            fontFamily: FONT_STACK,
            fontSize: 30,
            fontWeight: 900,
            color: GRID_VERSUS_PALETTE.accentRed,
            WebkitTextStroke: "5px #040508",
            paintOrder: "stroke fill",
            textAlign: "right",
            transform: `translateY(${interpolate(tagP, [0, 1], [14, 0])}px)`,
            opacity: interpolate(tagP, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
          }}
        >
          {strengthText}
        </div>
      </div>
    </div>
  );
};

/**
 * 极简斜体白字黑描边短字幕（严格复刻原片克制无黑框字幕语法，避开底部平台 UI 遮挡）
 */
export const GridSubtitle: React.FC<{
  text: string;
  bottomPx?: number;
}> = ({ text, bottomPx = 415 }) => {
  if (!text) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        right: 56,
        bottom: bottomPx,
        display: "flex",
        justifyContent: "center",
        zIndex: 45,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: FONT_STACK,
          fontSize: 44,
          fontWeight: 900,
          fontStyle: "italic",
          color: "#FFFFFF",
          textAlign: "center",
          lineHeight: 1.32,
          letterSpacing: "0.02em",
          WebkitTextStroke: "9px #040508",
          paintOrder: "stroke fill",
          textShadow: "0 5px 14px rgba(0,0,0,0.88)",
          maxWidth: 960,
        }}
      >
        {text}
      </div>
    </div>
  );
};
