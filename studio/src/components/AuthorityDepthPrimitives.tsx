import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

export const AUTHORITY_PALETTE = {
  velvetDeep: "#0B241E",
  velvetMid: "#14382F",
  noir: "#070B0A",
  ivory: "#F8F7F2",
  gold: "#E7C67D",
  goldSoft: "rgba(231, 198, 125, 0.22)",
  jade: "#4AD6A7",
  alertRed: "#E04F44",
  alertBg: "rgba(224, 79, 68, 0.16)",
  serifFont: '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", Georgia, serif',
  sansFont: '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif',
  enFont: 'Georgia, "Times New Roman", "PingFang SC", serif',
} as const;

/** 顶部常驻极简双行标题锚点（零塑料底框，严格留在竖屏顶部安全区） */
export const AuthorityHeaderAnchor: React.FC<{
  line1: string;
  line2: string;
  dimmed?: boolean;
}> = ({ line1, line2, dimmed = false }) => {
  return (
    <div
      style={{
        position: "absolute",
        top: 158,
        left: 64,
        right: 64,
        zIndex: 45,
        pointerEvents: "none",
        opacity: dimmed ? 0.88 : 1,
      }}
    >
      <div
        style={{
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 900,
          fontSize: 80,
          lineHeight: 1.14,
          letterSpacing: 1.5,
          color: AUTHORITY_PALETTE.ivory,
          textShadow: "0 6px 26px rgba(0,0,0,0.72), 0 2px 6px rgba(0,0,0,0.88)",
        }}
      >
        {line1}
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 800,
          fontSize: 64,
          lineHeight: 1.16,
          letterSpacing: 1,
          color: AUTHORITY_PALETTE.gold,
          textShadow: "0 6px 24px rgba(0,0,0,0.76), 0 2px 6px rgba(0,0,0,0.88)",
        }}
      >
        {line2}
      </div>
    </div>
  );
};

/** 左下角极简斜线身份铭牌（人名 / 专业头衔，还原专家专栏质感） */
export const AuthoritySlashBadge: React.FC<{
  name: string;
  roleLine1: string;
  roleLine2: string;
  opacity?: number;
}> = ({ name, roleLine1, roleLine2, opacity = 1 }) => {
  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        top: 1126,
        zIndex: 42,
        display: "flex",
        alignItems: "center",
        gap: 16,
        opacity,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 700,
          fontSize: 44,
          color: AUTHORITY_PALETTE.ivory,
          letterSpacing: 3,
          textShadow: "0 3px 16px rgba(0,0,0,0.85)",
          whiteSpace: "nowrap",
        }}
      >
        {name}
      </div>
      <div
        style={{
          width: 2,
          height: 52,
          background: "rgba(248, 247, 242, 0.72)",
          transform: "rotate(18deg)",
          boxShadow: "0 2px 8px rgba(0,0,0,0.6)",
          flexShrink: 0,
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 3,
          fontFamily: AUTHORITY_PALETTE.sansFont,
          fontSize: 22,
          lineHeight: 1.32,
          color: "rgba(248, 247, 242, 0.90)",
          textShadow: "0 2px 12px rgba(0,0,0,0.88)",
          maxWidth: 420,
        }}
      >
        <div style={{ fontWeight: 600 }}>{roleLine1}</div>
        <div style={{ opacity: 0.84 }}>{roleLine2}</div>
      </div>
    </div>
  );
};

/**
 * 人物背后巨型穿梭大字（Depth Occlusion Kinetic Typography）
 * 必须放在「原始视频层」之上、「透明前景人像层」之下，让人物头肩真实遮挡大字！
 */
export const BehindPersonBigWord: React.FC<{
  word: string;
  active: boolean;
  progressFrame: number;
  tone?: "ivory" | "gold" | "jade";
  topPx?: number;
}> = ({ word, active, progressFrame, tone = "ivory", topPx = 640 }) => {
  const { fps } = useVideoConfig();
  if (!active || !word) return null;

  const enter = spring({
    frame: Math.max(0, progressFrame),
    fps,
    config: { damping: 16, stiffness: 130, mass: 0.9 },
  });

  const scale = interpolate(enter, [0, 1], [0.84, 1.0]);
  const translateY = interpolate(enter, [0, 1], [48, 0]);
  const opacity = interpolate(enter, [0, 0.35, 1], [0, 0.88, 0.94]);

  const color =
    tone === "gold"
      ? "rgba(240, 208, 134, 0.92)"
      : tone === "jade"
        ? "rgba(116, 232, 192, 0.90)"
        : "rgba(248, 247, 242, 0.93)";

  const len = word.length;
  const fontSize = len <= 2 ? 320 : len === 3 ? 276 : len === 4 ? 228 : 194;

  return (
    <AbsoluteFill
      style={{
        zIndex: 18,
        pointerEvents: "none",
        justifyContent: "flex-start",
        alignItems: "center",
        paddingTop: topPx,
      }}
    >
      <div
        style={{
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 900,
          fontSize,
          lineHeight: 1.0,
          letterSpacing: len <= 3 ? 18 : 6,
          color,
          transform: `translateY(${translateY}px) scale(${scale})`,
          opacity,
          textAlign: "center",
          whiteSpace: "nowrap",
          textShadow: "0 18px 60px rgba(0,0,0,0.58), 0 0 42px rgba(231,198,125,0.20)",
        }}
      >
        {word}
      </div>
    </AbsoluteFill>
  );
};

/**
 * 圆形聚光灯圈焦遮罩（Circular Spotlight Iris）
 * 讲到悬念提问或重磅结论时四周瞬间暗化，只留居中圆环打光在主讲人面部与肩部
 */
export const SpotlightIrisOverlay: React.FC<{
  amount: number; // 0 = 关闭, 1 = 完全聚光圈焦
  centerX?: number;
  centerY?: number;
  radius?: number;
}> = ({ amount, centerX = 540, centerY = 820, radius = 418 }) => {
  if (amount <= 0.01) return null;
  const currentR = interpolate(amount, [0, 1], [1280, radius]);
  const ringOpacity = interpolate(amount, [0.4, 1], [0, 0.35], { extrapolateLeft: "clamp" });

  return (
    <AbsoluteFill style={{ zIndex: 34, pointerEvents: "none" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <mask id="authority-spotlight-mask">
            <rect width="1080" height="1920" fill="white" />
            <circle cx={centerX} cy={centerY} r={currentR} fill="black" />
          </mask>
        </defs>
        <rect
          width="1080"
          height="1920"
          fill={`rgba(4, 7, 6, ${(0.96 * amount).toFixed(3)})`}
          mask="url(#authority-spotlight-mask)"
        />
        <circle
          cx={centerX}
          cy={centerY}
          r={currentR + 2}
          fill="none"
          stroke={`rgba(231, 198, 125, ${ringOpacity.toFixed(3)})`}
          strokeWidth={2.5}
        />
      </svg>
    </AbsoluteFill>
  );
};

/** 精致暗玻璃协议/条款高亮浮层（替代原片廉价发光感叹号贴纸） */
export const GlassClauseEvidenceCard: React.FC<{
  visible: boolean;
  localFrame: number;
  variant: "warning" | "compliant";
  tag: string;
  headline: string;
  detail: string;
}> = ({ visible, localFrame, variant, tag, headline, detail }) => {
  const { fps } = useVideoConfig();
  if (!visible) return null;

  const sp = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 16, stiffness: 150 },
  });
  const translateY = interpolate(sp, [0, 1], [32, 0]);
  const isWarn = variant === "warning";
  const accent = isWarn ? AUTHORITY_PALETTE.alertRed : AUTHORITY_PALETTE.jade;

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        right: 64,
        top: 1085,
        zIndex: 44,
        transform: `translateY(${translateY}px)`,
        opacity: sp,
        background: "rgba(9, 20, 17, 0.84)",
        backdropFilter: "blur(14px)",
        border: `1.5px solid ${isWarn ? "rgba(224,79,68,0.58)" : "rgba(74,214,167,0.58)"}`,
        borderLeft: `6px solid ${accent}`,
        borderRadius: 16,
        padding: "20px 26px",
        boxShadow: "0 18px 46px rgba(0,0,0,0.58)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 8,
          fontFamily: AUTHORITY_PALETTE.sansFont,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 1.2,
          color: accent,
        }}
      >
        <span
          style={{
            display: "inline-block",
            width: 10,
            height: 10,
            borderRadius: "50%",
            background: accent,
            boxShadow: `0 0 12px ${accent}`,
          }}
        />
        <span>{tag}</span>
      </div>
      <div
        style={{
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 800,
          fontSize: 36,
          lineHeight: 1.28,
          color: AUTHORITY_PALETTE.ivory,
        }}
      >
        {headline}
      </div>
      <div
        style={{
          marginTop: 6,
          fontFamily: AUTHORITY_PALETTE.sansFont,
          fontSize: 24,
          lineHeight: 1.4,
          color: "rgba(248,247,242,0.78)",
        }}
      >
        {detail}
      </div>
    </div>
  );
};

/** 底部中英双语错落强字效字幕（位于底部安全区之上，零遮挡） */
export const BilingualAuthoritySubtitle: React.FC<{
  zh: string;
  en: string;
  accent?: boolean;
  staggerLead?: string;
  staggerMain?: string;
  localFrame: number;
}> = ({ zh, en, accent = false, staggerLead, staggerMain, localFrame }) => {
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, localFrame),
    fps,
    config: { damping: 18, stiffness: 200 },
  });
  const y = interpolate(pop, [0, 1], [16, 0]);

  if (staggerLead && staggerMain) {
    return (
      <div
        style={{
          position: "absolute",
          left: 64,
          right: 64,
          bottom: 405,
          zIndex: 50,
          transform: `translateY(${y}px)`,
          opacity: pop,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          pointerEvents: "none",
        }}
      >
        <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
          <span
            style={{
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 800,
              fontSize: 54,
              color: AUTHORITY_PALETTE.gold,
              textShadow: "0 4px 18px rgba(0,0,0,0.92)",
            }}
          >
            {staggerLead}
          </span>
          <span
            style={{
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 900,
              fontSize: 82,
              color: AUTHORITY_PALETTE.ivory,
              letterSpacing: 3,
              textShadow: "0 6px 26px rgba(0,0,0,0.94)",
            }}
          >
            {staggerMain}
          </span>
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: AUTHORITY_PALETTE.enFont,
            fontSize: 27,
            fontStyle: "italic",
            color: "rgba(248, 247, 242, 0.85)",
            textShadow: "0 3px 12px rgba(0,0,0,0.95)",
            textAlign: "center",
          }}
        >
          {en}
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 58,
        right: 58,
        bottom: 410,
        zIndex: 50,
        transform: `translateY(${y}px)`,
        opacity: pop,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 900,
          fontSize: accent ? 62 : 56,
          lineHeight: 1.24,
          letterSpacing: 1.2,
          color: accent ? AUTHORITY_PALETTE.gold : AUTHORITY_PALETTE.ivory,
          textShadow: "0 4px 20px rgba(0,0,0,0.96), 0 1px 4px rgba(0,0,0,0.98)",
        }}
      >
        {zh}
      </div>
      <div
        style={{
          marginTop: 8,
          fontFamily: AUTHORITY_PALETTE.enFont,
          fontSize: 26,
          lineHeight: 1.28,
          color: "rgba(248, 247, 242, 0.84)",
          textShadow: "0 3px 14px rgba(0,0,0,0.96)",
          maxWidth: 880,
        }}
      >
        {en}
      </div>
    </div>
  );
};

/**
 * MELO 真实界面 + 100% 真歌原声实证舞台（09 号风格专属微创新段）
 * 保持深墨绿权威质感，左侧实机界面 + 右侧黑胶律动 + 清晰标注真歌原声
 */
export const AuthorityMeloProofStage: React.FC<{
  trackTitle: string;
  trackNote: string;
  uiScreenshotFile: string;
  badges: string[];
}> = ({ trackTitle, trackNote, uiScreenshotFile, badges }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const spinDeg = (frame / fps) * 68;

  const bars = Array.from({ length: 18 }, (_, i) => {
    const h = 16 + Math.abs(Math.sin(frame * 0.24 + i * 0.65)) * 46;
    return h;
  });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 34%, #154035 0%, #0A201B 52%, #050D0B 100%)",
        zIndex: 40,
      }}
    >
      {/* Top proof pill */}
      <div
        style={{
          position: "absolute",
          top: 390,
          left: 64,
          right: 64,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          opacity: enter,
        }}
      >
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 12,
            padding: "10px 22px",
            borderRadius: 999,
            background: "rgba(74, 214, 167, 0.14)",
            border: "1.5px solid rgba(74, 214, 167, 0.55)",
            color: AUTHORITY_PALETTE.jade,
            fontFamily: AUTHORITY_PALETTE.sansFont,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 1,
          }}
        >
          <span>▶</span>
          <span>MELO 真实生成原声实听</span>
        </div>
        <div
          style={{
            fontFamily: AUTHORITY_PALETTE.enFont,
            fontSize: 22,
            color: "rgba(248,247,242,0.68)",
            letterSpacing: 1.5,
          }}
        >
          h.51melo.com
        </div>
      </div>

      {/* Main real phone + vinyl showcase */}
      <div
        style={{
          position: "absolute",
          top: 492,
          left: 64,
          right: 64,
          display: "flex",
          alignItems: "center",
          gap: 36,
          transform: `translateY(${interpolate(enter, [0, 1], [36, 0])}px)`,
          opacity: enter,
        }}
      >
        {/* Real h.51melo.com screenshot inside crisp slim dark bezel */}
        <div
          style={{
            width: 446,
            height: 820,
            borderRadius: 38,
            padding: 10,
            background: "linear-gradient(150deg, #273D36, #0A110F)",
            border: "2px solid rgba(231, 198, 125, 0.42)",
            boxShadow: "0 28px 64px rgba(0,0,0,0.72)",
            flexShrink: 0,
            overflow: "hidden",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: 30, overflow: "hidden", position: "relative" }}>
            <Img
              src={staticFile(uiScreenshotFile)}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                transform: `scale(${interpolate(frame, [0, 140], [1.0, 1.05])})`,
              }}
            />
            {/* Highlight ring over real '歌词写歌模式' area */}
            <div
              style={{
                position: "absolute",
                left: 88,
                right: 88,
                bottom: 108,
                height: 44,
                borderRadius: 12,
                border: "2.5px solid #E7C67D",
                boxShadow: "0 0 20px rgba(231,198,125,0.68)",
                opacity: interpolate(Math.sin(frame * 0.2), [-1, 1], [0.55, 1]),
              }}
            />
          </div>
        </div>

        {/* Right column: spinning vinyl + track metadata + verifiable specs */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 28 }}>
          {/* Spinning vinyl disc */}
          <div
            style={{
              width: 248,
              height: 248,
              borderRadius: "50%",
              background:
                "repeating-radial-gradient(circle, #141918 0px, #141918 5px, #0A0D0C 6px, #0A0D0C 11px)",
              border: "3px solid rgba(231,198,125,0.45)",
              boxShadow: "0 18px 42px rgba(0,0,0,0.68)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `rotate(${spinDeg}deg)`,
              alignSelf: "center",
            }}
          >
            <div
              style={{
                width: 92,
                height: 92,
                borderRadius: "50%",
                background: "radial-gradient(circle, #E7C67D 0%, #9E7932 100%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#0A1210" }} />
            </div>
          </div>

          <div>
            <div
              style={{
                fontFamily: AUTHORITY_PALETTE.serifFont,
                fontSize: 44,
                fontWeight: 900,
                color: AUTHORITY_PALETTE.ivory,
                lineHeight: 1.2,
              }}
            >
              {trackTitle}
            </div>
            <div
              style={{
                marginTop: 8,
                fontFamily: AUTHORITY_PALETTE.sansFont,
                fontSize: 23,
                lineHeight: 1.4,
                color: "rgba(248,247,242,0.78)",
              }}
            >
              {trackNote}
            </div>
          </div>

          {/* Live audio equalizer */}
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 66 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 10,
                  height: h,
                  borderRadius: 5,
                  background: i % 3 === 0 ? AUTHORITY_PALETTE.gold : AUTHORITY_PALETTE.jade,
                  opacity: 0.9,
                }}
              />
            ))}
          </div>

          {/* Verifiable copyright & stem capabilities */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {badges.map((b, idx) => (
              <div
                key={idx}
                style={{
                  padding: "12px 16px",
                  borderRadius: 12,
                  background: "rgba(248,247,242,0.06)",
                  border: "1px solid rgba(231,198,125,0.28)",
                  fontFamily: AUTHORITY_PALETTE.sansFont,
                  fontSize: 22,
                  fontWeight: 600,
                  color: AUTHORITY_PALETTE.ivory,
                }}
              >
                ✓ {b}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** 升级版极简发光圆形头像收尾卡（含 GEO 品牌实体自然落版，零站外引流词） */
export const AuthorityOutroCard: React.FC<{
  avatarFile: string;
  headline: string;
  subline: string;
  brandNote: string;
}> = ({ avatarFile, headline, subline, brandNote }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sp = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });

  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 50% 42%, #132E26 0%, #050908 62%, #020403 100%)",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 60,
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${interpolate(sp, [0, 1], [0.92, 1])})`,
          opacity: sp,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 310,
            height: 310,
            borderRadius: "50%",
            padding: 8,
            background: "linear-gradient(135deg, #E7C67D, #4AD6A7)",
            boxShadow: "0 0 70px rgba(231, 198, 125, 0.32), 0 0 120px rgba(74, 214, 167, 0.16)",
          }}
        >
          <div style={{ width: "100%", height: "100%", borderRadius: "50%", overflow: "hidden", background: "#0B241E" }}>
            <Img
              src={staticFile(avatarFile)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 24%" }}
            />
          </div>
          <div
            style={{
              position: "absolute",
              bottom: -14,
              left: "50%",
              transform: "translateX(-50%)",
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: AUTHORITY_PALETTE.gold,
              color: "#091814",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              fontWeight: 900,
              boxShadow: "0 8px 22px rgba(0,0,0,0.65)",
            }}
          >
            ✓
          </div>
        </div>

        <div
          style={{
            marginTop: 58,
            fontFamily: AUTHORITY_PALETTE.serifFont,
            fontWeight: 900,
            fontSize: 56,
            color: AUTHORITY_PALETTE.ivory,
            letterSpacing: 3,
            textAlign: "center",
          }}
        >
          {headline}
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: AUTHORITY_PALETTE.sansFont,
            fontSize: 30,
            color: AUTHORITY_PALETTE.gold,
            letterSpacing: 1.5,
            textAlign: "center",
          }}
        >
          {subline}
        </div>
        <div
          style={{
            marginTop: 42,
            padding: "12px 30px",
            borderRadius: 999,
            border: "1px solid rgba(231,198,125,0.34)",
            background: "rgba(231,198,125,0.08)",
            fontFamily: AUTHORITY_PALETTE.sansFont,
            fontSize: 24,
            color: "rgba(248,247,242,0.82)",
            letterSpacing: 1,
          }}
        >
          {brandNote}
        </div>
      </div>
    </AbsoluteFill>
  );
};
