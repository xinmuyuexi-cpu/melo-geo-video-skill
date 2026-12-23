import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { splitBalancedLines } from "./BalancedSubtitle";

export const SCORE_LAB_SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, sans-serif";
export const SCORE_LAB_MONO = "'SF Mono', 'JetBrains Mono', 'Menlo', monospace";

export const SCORE_LAB_PALETTE = {
  bg: "#07090F",
  panel: "#111622",
  panelBorder: "rgba(255,255,255,0.11)",
  gold: "#FACC15",
  amber: "#F59E0B",
  danger: "#EF4444",
  success: "#10B981",
  cyan: "#38BDF8",
  text: "#F8FAFC",
  muted: "#94A3B8",
} as const;

/**
 * 暗场电影放映室底板（微光噪点 + 胶片暗角 + 顶部监视器信息栏）
 */
export const CinemaLabBackdrop: React.FC<{
  badgeText?: string;
  badgeTone?: "gold" | "danger" | "success" | "neutral";
  timecodeOffsetSec?: number;
  showRec?: boolean;
}> = ({ badgeText = "AUDIO-VISUAL LAB", badgeTone = "neutral", timecodeOffsetSec = 0, showRec = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const totalSec = timecodeOffsetSec + frame / fps;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const fRem = Math.floor((totalSec - Math.floor(totalSec)) * fps);
  const tc = `TC 00:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}:${String(fRem).padStart(2, "0")}`;

  const toneColor =
    badgeTone === "danger"
      ? SCORE_LAB_PALETTE.danger
      : badgeTone === "success"
        ? SCORE_LAB_PALETTE.success
        : badgeTone === "gold"
          ? SCORE_LAB_PALETTE.gold
          : "#CBD5E1";

  const recPulse = 0.55 + 0.45 * Math.sin(frame * 0.25);

  return (
    <AbsoluteFill style={{ backgroundColor: SCORE_LAB_PALETTE.bg, overflow: "hidden" }}>
      {/* Subtle cinema ambient radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 50% at 50% 34%, rgba(250, 204, 21, 0.08) 0%, rgba(15, 23, 42, 0.35) 55%, rgba(5, 7, 12, 0.96) 100%)",
        }}
      />
      {/* Subtle technical film grid lines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
          opacity: 0.55,
        }}
      />
      {/* Top cinema monitor HUD bar */}
      <div
        style={{
          position: "absolute",
          top: 68,
          left: 48,
          right: 48,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          zIndex: 30,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {showRec && (
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: "50%",
                backgroundColor: badgeTone === "success" ? SCORE_LAB_PALETTE.success : SCORE_LAB_PALETTE.danger,
                opacity: recPulse,
                boxShadow: `0 0 12px ${badgeTone === "success" ? SCORE_LAB_PALETTE.success : SCORE_LAB_PALETTE.danger}`,
              }}
            />
          )}
          <div
            style={{
              fontFamily: SCORE_LAB_SANS,
              fontSize: 25,
              fontWeight: 800,
              letterSpacing: 1.5,
              color: toneColor,
              padding: "6px 16px",
              borderRadius: 8,
              border: `1.5px solid ${toneColor}66`,
              backgroundColor: "rgba(10,14,24,0.75)",
            }}
          >
            {badgeText}
          </div>
        </div>
        <div
          style={{
            fontFamily: SCORE_LAB_MONO,
            fontSize: 23,
            fontWeight: 600,
            color: "rgba(226, 232, 240, 0.72)",
            letterSpacing: 1.2,
          }}
        >
          {tc}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/**
 * 复刻并升级参考片标志性的「白底黑框倾斜贴纸大字逐块弹入」切场卡
 */
export const StickerRevealCard: React.FC<{
  bgImage: string;
  leadWord: string;
  line1: string;
  line2: string;
  accentTheme?: "classic" | "gold" | "danger";
}> = ({ bgImage, leadWord, line1, line2, accentTheme = "classic" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const p0 = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const p1 = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 15, stiffness: 210 } });
  const p2 = spring({ frame: Math.max(0, frame - 18), fps, config: { damping: 15, stiffness: 210 } });

  const leadBg =
    accentTheme === "gold"
      ? SCORE_LAB_PALETTE.gold
      : accentTheme === "danger"
        ? SCORE_LAB_PALETTE.danger
        : "#FFFFFF";
  const leadFg = accentTheme === "danger" ? "#FFFFFF" : "#0A0D14";

  return (
    <AbsoluteFill style={{ backgroundColor: "#06080D", overflow: "hidden" }}>
      {/* Blurred atmospheric movie still behind */}
      <Img
        src={staticFile(bgImage)}
        style={{
          position: "absolute",
          top: "24%",
          left: -40,
          width: "110%",
          height: "52%",
          objectFit: "cover",
          filter: "blur(26px) brightness(0.45) saturate(1.15)",
          transform: `scale(${1.05 + frame * 0.0015})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(7,9,15,0.18) 0%, rgba(5,7,12,0.88) 80%)",
        }}
      />

      {/* Tilted pop-in stickers matching reference viral energy */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 64px",
          gap: 34,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div
            style={{
              backgroundColor: leadBg,
              color: leadFg,
              border: "5px solid #090C12",
              boxShadow: "10px 10px 0px rgba(0,0,0,0.75)",
              padding: "14px 30px",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 108,
              fontWeight: 900,
              lineHeight: 1.05,
              transform: `rotate(-11deg) scale(${interpolate(p0, [0, 1], [0.45, 1])})`,
              opacity: interpolate(p0, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            {leadWord}
          </div>
          <div
            style={{
              backgroundColor: "#F8FAFC",
              color: "#090C12",
              border: "5px solid #090C12",
              boxShadow: "10px 10px 0px rgba(0,0,0,0.75)",
              padding: "18px 34px",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 74,
              fontWeight: 900,
              lineHeight: 1.12,
              transform: `rotate(1.5deg) scale(${interpolate(p1, [0, 1], [0.6, 1])})`,
              opacity: frame >= 8 ? interpolate(p1, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) : 0,
            }}
          >
            {line1}
          </div>
        </div>

        <div
          style={{
            backgroundColor: accentTheme === "gold" ? SCORE_LAB_PALETTE.gold : "#F8FAFC",
            color: "#090C12",
            border: "5px solid #090C12",
            boxShadow: "12px 12px 0px rgba(0,0,0,0.78)",
            padding: "20px 44px",
            fontFamily: SCORE_LAB_SANS,
            fontSize: 80,
            fontWeight: 900,
            lineHeight: 1.12,
            letterSpacing: 2,
            transform: `rotate(-1.8deg) scale(${interpolate(p2, [0, 1], [0.6, 1])})`,
            opacity: frame >= 18 ? interpolate(p2, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }) : 0,
          }}
        >
          {line2}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export interface CinemaShotSpec {
  image: string;
  durationFrames: number;
  zoomFrom: number;
  zoomTo: number;
  panXFrom?: number;
  panXTo?: number;
  panYFrom?: number;
  panYTo?: number;
}

/**
 * 中央宽银幕电影视窗（支持多镜头 2.5D 平滑运镜、光尘星火、定格吐槽、右上角真实原声角标）
 */
export const CinemaMonitorStage: React.FC<{
  shots: CinemaShotSpec[];
  localFrame: number;
  freezeAtFrame?: number;
  topPx?: number;
  heightPx?: number;
  statusRibbon?: { text: string; color: string; bg?: string };
  showFreezeMeme?: boolean;
  memeText?: string;
}> = ({
  shots,
  localFrame,
  freezeAtFrame,
  topPx = 180,
  heightPx = 680,
  statusRibbon,
  showFreezeMeme = false,
  memeText = "我音乐呢？！",
}) => {
  const { fps } = useVideoConfig();
  const effectiveFrame = freezeAtFrame !== undefined ? Math.min(localFrame, freezeAtFrame) : localFrame;

  let acc = 0;
  let activeShot = shots[shots.length - 1];
  let shotFrame = 0;
  for (const s of shots) {
    if (effectiveFrame < acc + s.durationFrames) {
      activeShot = s;
      shotFrame = effectiveFrame - acc;
      break;
    }
    acc += s.durationFrames;
  }

  const prog = Math.min(1, Math.max(0, shotFrame / Math.max(1, activeShot.durationFrames - 1)));
  const scale = interpolate(prog, [0, 1], [activeShot.zoomFrom, activeShot.zoomTo]);
  const tx = interpolate(prog, [0, 1], [activeShot.panXFrom ?? 0, activeShot.panXTo ?? 0]);
  const ty = interpolate(prog, [0, 1], [activeShot.panYFrom ?? 0, activeShot.panYTo ?? 0]);

  // Brief white-amber flash on cut
  const cutFlash = shotFrame < 3 && effectiveFrame > 4 ? interpolate(shotFrame, [0, 3], [0.22, 0]) : 0;

  const memeFrame = freezeAtFrame !== undefined ? Math.max(0, localFrame - freezeAtFrame) : 0;
  const memePop = spring({ frame: memeFrame, fps, config: { damping: 11, stiffness: 260 } });

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 36,
        right: 36,
        height: heightPx,
        borderRadius: 20,
        overflow: "hidden",
        border: "2px solid rgba(255,255,255,0.16)",
        boxShadow: "0 24px 70px rgba(0,0,0,0.72), 0 0 0 1px rgba(250,204,21,0.12)",
        backgroundColor: "#04060A",
      }}
    >
      {/* Active 2.5D film still */}
      <Img
        src={staticFile(activeShot.image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${scale}) translate3d(${tx}px, ${ty}px, 0)`,
          filter: showFreezeMeme ? "contrast(1.12) saturate(0.75) brightness(0.84)" : "contrast(1.06) saturate(1.08)",
        }}
      />

      {/* Cinematic letterbox shadow + subtle warm embers */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(0,0,0,0.42) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 76%, rgba(0,0,0,0.58) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Animated drifting embers when playing */}
      {!showFreezeMeme && (
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 1000 680"
          style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
        >
          {Array.from({ length: 16 }).map((_, i) => {
            const x = ((i * 83 + effectiveFrame * (1.2 + (i % 4) * 0.5)) % 1040) - 20;
            const y = 680 - (((i * 97 + effectiveFrame * (1.8 + (i % 3) * 0.7)) % 720) - 20);
            const r = 1.6 + (i % 3) * 1.1;
            const op = 0.25 + 0.45 * Math.abs(Math.sin(effectiveFrame * 0.09 + i));
            return <circle key={i} cx={x} cy={y} r={r} fill="#FCD34D" opacity={op} />;
          })}
        </svg>
      )}

      {/* Subtle cut flash */}
      {cutFlash > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(255, 240, 200, ${cutFlash})`,
          }}
        />
      )}

      {/* Corner camera viewfinder brackets */}
      <div style={{ position: "absolute", top: 18, left: 18, width: 26, height: 26, borderTop: "3px solid rgba(255,255,255,0.45)", borderLeft: "3px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", top: 18, right: 18, width: 26, height: 26, borderTop: "3px solid rgba(255,255,255,0.45)", borderRight: "3px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", bottom: 18, left: 18, width: 26, height: 26, borderBottom: "3px solid rgba(255,255,255,0.45)", borderLeft: "3px solid rgba(255,255,255,0.45)" }} />
      <div style={{ position: "absolute", bottom: 18, right: 18, width: 26, height: 26, borderBottom: "3px solid rgba(255,255,255,0.45)", borderRight: "3px solid rgba(255,255,255,0.45)" }} />

      {/* Optional top-left authentic audio / status ribbon */}
      {statusRibbon && (
        <div
          style={{
            position: "absolute",
            top: 26,
            left: 28,
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "9px 18px",
            borderRadius: 10,
            backgroundColor: statusRibbon.bg || "rgba(7,10,18,0.82)",
            border: `1.5px solid ${statusRibbon.color}99`,
            fontFamily: SCORE_LAB_SANS,
            fontSize: 25,
            fontWeight: 800,
            color: statusRibbon.color,
            backdropFilter: "blur(8px)",
          }}
        >
          {statusRibbon.text}
        </div>
      )}

      {/* Viral Freeze-frame Meme Overlay ("??? 我音乐呢？!") */}
      {showFreezeMeme && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "flex-start",
            paddingTop: 52,
          }}
        >
          <div
            style={{
              display: "flex",
              gap: 14,
              transform: `scale(${interpolate(memePop, [0, 1], [0.25, 1])})`,
            }}
          >
            {["？", "？", "？"].map((q, idx) => (
              <span
                key={idx}
                style={{
                  fontFamily: SCORE_LAB_SANS,
                  fontSize: idx === 1 ? 132 : 108,
                  fontWeight: 900,
                  color: "#FFFFFF",
                  WebkitTextStroke: "5px #090C12",
                  textShadow: "0 10px 26px rgba(239,68,68,0.85)",
                  transform: `rotate(${(idx - 1) * 14}deg) translateY(${idx === 1 ? -14 : 6}px)`,
                  display: "inline-block",
                }}
              >
                {q}
              </span>
            ))}
          </div>
          <div
            style={{
              marginTop: 150,
              backgroundColor: "rgba(9, 12, 18, 0.86)",
              border: "3px solid #EF4444",
              borderRadius: 14,
              padding: "14px 36px",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 64,
              fontWeight: 900,
              color: "#FFFFFF",
              letterSpacing: 3,
              boxShadow: "0 16px 40px rgba(0,0,0,0.75)",
              transform: `rotate(-3deg) scale(${interpolate(memePop, [0, 1], [0.5, 1])})`,
            }}
          >
            {memeText}
          </div>
        </div>
      )}
    </div>
  );
};

/**
 * 下半区实时电影声波实验室（播放进度条 + 多频段波形 + 可选报错高亮区间）
 */
export const LabWaveformDeck: React.FC<{
  title: string;
  subtitle: string;
  progress: number; // 0..1
  currentSec: number;
  totalSec: number;
  tone: "gold" | "danger" | "warning" | "success";
  isDeadSilence?: boolean;
  deadCutRatio?: number; // e.g. 0.62 shows red missing-audio gap after 62%
  alertTag?: string;
  topPx?: number;
}> = ({
  title,
  subtitle,
  progress,
  currentSec,
  totalSec,
  tone,
  isDeadSilence = false,
  deadCutRatio,
  alertTag,
  topPx = 900,
}) => {
  const frame = useCurrentFrame();
  const accent =
    tone === "danger"
      ? SCORE_LAB_PALETTE.danger
      : tone === "warning"
        ? SCORE_LAB_PALETTE.amber
        : tone === "success"
          ? SCORE_LAB_PALETTE.success
          : SCORE_LAB_PALETTE.gold;

  const fmt = (s: number) => `00:${String(Math.floor(Math.max(0, s))).padStart(2, "0")}.${Math.floor((Math.max(0, s) % 1) * 10)}`;
  const barCount = 44;

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 36,
        right: 36,
        backgroundColor: "rgba(15, 20, 32, 0.92)",
        border: `2px solid ${isDeadSilence ? "#EF4444" : `${accent}55`}`,
        borderRadius: 22,
        padding: "28px 32px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.55)",
      }}
    >
      {/* Header row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
        <div>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
            {title}
          </div>
          <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 23, fontWeight: 600, color: SCORE_LAB_PALETTE.muted, marginTop: 4 }}>
            {subtitle}
          </div>
        </div>
        {alertTag && (
          <div
            style={{
              padding: "8px 18px",
              borderRadius: 10,
              backgroundColor: `${accent}22`,
              border: `2px solid ${accent}`,
              fontFamily: SCORE_LAB_SANS,
              fontSize: 24,
              fontWeight: 900,
              color: accent,
            }}
          >
            {alertTag}
          </div>
        )}
      </div>

      {/* Live Multi-band Waveform Visualization */}
      <div
        style={{
          position: "relative",
          height: 124,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 6,
          padding: "0 8px",
          backgroundColor: "rgba(5, 8, 15, 0.72)",
          borderRadius: 14,
          overflow: "hidden",
        }}
      >
        {Array.from({ length: barCount }).map((_, i) => {
          const ratio = i / (barCount - 1);
          const isPast = ratio <= progress;
          const isMissing = deadCutRatio !== undefined && ratio > deadCutRatio;
          const waveAmp = isMissing
            ? 4
            : isDeadSilence
              ? 6
              : 18 +
                Math.abs(Math.sin(i * 0.55 + frame * 0.24)) * 52 +
                Math.abs(Math.cos(i * 1.13 - frame * 0.17)) * 34;

          return (
            <div
              key={i}
              style={{
                flex: 1,
                height: Math.min(104, waveAmp),
                borderRadius: 4,
                backgroundColor: isMissing
                  ? "rgba(239,68,68,0.28)"
                  : isPast
                    ? accent
                    : "rgba(148,163,184,0.28)",
                transition: "background-color 80ms linear",
              }}
            />
          );
        })}

        {/* Red missing-audio callout box when deadCutRatio is set */}
        {deadCutRatio !== undefined && (
          <div
            style={{
              position: "absolute",
              top: 6,
              bottom: 6,
              left: `${deadCutRatio * 100}%`,
              right: 6,
              border: "2.5px dashed #EF4444",
              backgroundColor: "rgba(239, 68, 68, 0.14)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SCORE_LAB_SANS,
              fontSize: 22,
              fontWeight: 900,
              color: "#FCA5A5",
            }}
          >
            提前断音 · 无声缺口
          </div>
        )}

        {/* Playhead needle */}
        <div
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: `${Math.min(99, Math.max(0, progress * 100))}%`,
            width: 3,
            backgroundColor: "#FFFFFF",
            boxShadow: "0 0 12px #FFFFFF",
          }}
        />
      </div>

      {/* Progress & timestamp row */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 14,
          fontFamily: SCORE_LAB_MONO,
          fontSize: 22,
          color: "#CBD5E1",
        }}
      >
        <span>{isDeadSilence ? "■ AUDIO LOST" : "▶ PLAYING"}</span>
        <span>
          {fmt(currentSec)} / {fmt(totalSec)}
        </span>
      </div>
    </div>
  );
};

/**
 * 底部高对比双色重点字幕（白字 + 暖电影金高亮重点词，复刻并美学升级参考片字幕语言）
 */
export const HighlightSubtitleBar: React.FC<{
  text: string;
  voiceFrames: number;
  highlights?: string[];
  bottomPx?: number;
}> = ({ text, voiceFrames, highlights = [], bottomPx = 158 }) => {
  const frame = useCurrentFrame();
  if (frame > voiceFrames + 4) return null;

  const lines = splitBalancedLines(text, 14, 4);
  const segCount = Math.max(1, lines.length);
  const perSeg = Math.max(1, voiceFrames / segCount);
  const activeIdx = Math.min(segCount - 1, Math.floor(frame / perSeg));
  const activeText = lines[activeIdx] || text;

  const renderHighlighted = (line: string) => {
    if (!highlights.length) return line;
    const escaped = highlights
      .filter(Boolean)
      .sort((a, b) => b.length - a.length)
      .map((h) => h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    if (!escaped.length) return line;
    const regex = new RegExp(`(${escaped.join("|")})`, "g");
    const parts = line.split(regex);
    return parts.map((part, idx) => {
      const isHit = highlights.includes(part);
      return (
        <span
          key={idx}
          style={{
            color: isHit ? SCORE_LAB_PALETTE.gold : "#FFFFFF",
            fontWeight: isHit ? 900 : 800,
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
        bottom: bottomPx,
        left: 44,
        right: 44,
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(6, 9, 16, 0.82)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          borderRadius: 16,
          padding: "16px 32px",
          maxWidth: "96%",
          textAlign: "center",
          fontFamily: SCORE_LAB_SANS,
          fontSize: 44,
          fontWeight: 800,
          lineHeight: 1.32,
          letterSpacing: 1,
          color: "#FFFFFF",
          textShadow: "0 4px 16px rgba(0,0,0,0.85)",
          boxShadow: "0 14px 36px rgba(0,0,0,0.55)",
        }}
      >
        {renderHighlighted(activeText)}
      </div>
    </div>
  );
};

/**
 * 升级版「影节金标围圈吐槽」过场（保留原片魔性喜剧感，彻底告别廉价荧光字）
 */
export const AwardDirectorMemeStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const festivals = [
    { name: "奥斯卡", x: -245, y: -155, rot: -11, delay: 14 },
    { name: "戛纳", x: 0, y: -215, rot: -2, delay: 20 },
    { name: "柏林", x: 245, y: -150, rot: 10, delay: 26 },
    { name: "金鸡", x: -265, y: 120, rot: -8, delay: 32 },
    { name: "金马", x: 0, y: 200, rot: 3, delay: 38 },
    { name: "威尼斯", x: 255, y: 125, rot: 9, delay: 44 },
  ];

  const pA = spring({ frame, fps, config: { damping: 14, stiffness: 220 } });
  const pB = spring({ frame: Math.max(0, frame - 8), fps, config: { damping: 14, stiffness: 220 } });
  const pC = spring({ frame: Math.max(0, frame - 48), fps, config: { damping: 12, stiffness: 230 } });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07090F", justifyContent: "center", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "radial-gradient(circle at 50% 48%, rgba(250,204,21,0.14) 0%, rgba(7,9,15,0.96) 68%)",
        }}
      />

      {/* Top stickers: 于是  各位 */}
      <div
        style={{
          position: "absolute",
          top: 390,
          display: "flex",
          gap: 72,
          alignItems: "center",
        }}
      >
        <div
          style={{
            backgroundColor: "#F8FAFC",
            color: "#090C12",
            borderRadius: 16,
            padding: "16px 36px",
            fontFamily: SCORE_LAB_SANS,
            fontSize: 78,
            fontWeight: 900,
            transform: `rotate(-4deg) scale(${interpolate(pA, [0, 1], [0.4, 1])})`,
            boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
          }}
        >
          于是
        </div>
        <div
          style={{
            backgroundColor: "#F8FAFC",
            color: "#090C12",
            borderRadius: 16,
            padding: "16px 36px",
            fontFamily: SCORE_LAB_SANS,
            fontSize: 78,
            fontWeight: 900,
            transform: `rotate(3deg) scale(${interpolate(pB, [0, 1], [0.4, 1])})`,
            opacity: frame >= 8 ? 1 : 0,
            boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
          }}
        >
          各位
        </div>
      </div>

      {/* Center ring of golden festival laurel seals + center "导演" */}
      <div style={{ position: "relative", width: 900, height: 620, marginTop: 140, display: "flex", justifyContent: "center", alignItems: "center" }}>
        {festivals.map((f) => {
          const sp = spring({ frame: Math.max(0, frame - f.delay), fps, config: { damping: 12, stiffness: 260 } });
          const visible = frame >= f.delay;
          return (
            <div
              key={f.name}
              style={{
                position: "absolute",
                transform: `translate(${f.x}px, ${f.y}px) rotate(${f.rot}deg) scale(${interpolate(sp, [0, 1], [0.2, 1])})`,
                opacity: visible ? 1 : 0,
                backgroundColor: "rgba(250, 204, 21, 0.14)",
                border: "2.5px solid #FACC15",
                borderRadius: 999,
                padding: "14px 30px",
                fontFamily: SCORE_LAB_SANS,
                fontSize: 44,
                fontWeight: 900,
                color: "#FDE047",
                boxShadow: "0 0 28px rgba(250,204,21,0.28)",
              }}
            >
              ★ {f.name}
            </div>
          );
        })}

        <div
          style={{
            backgroundColor: SCORE_LAB_PALETTE.gold,
            color: "#090C12",
            border: "5px solid #090C12",
            borderRadius: 18,
            padding: "20px 54px",
            fontFamily: SCORE_LAB_SANS,
            fontSize: 92,
            fontWeight: 900,
            transform: `scale(${interpolate(pC, [0, 1], [0.3, 1])})`,
            opacity: frame >= 48 ? 1 : 0,
            boxShadow: "0 20px 50px rgba(250,204,21,0.35)",
          }}
        >
          导演
        </div>
      </div>
    </AbsoluteFill>
  );
};

const STEM_TRACKS = [
  { name: "01 铜管圆号群", color: "#FACC15", offset: 0 },
  { name: "02 高音弦乐群", color: "#38BDF8", offset: 24 },
  { name: "03 大提琴低音", color: "#60A5FA", offset: 12 },
  { name: "04 史诗定音鼓", color: "#F97316", offset: 46 },
  { name: "05 钢琴晶莹铺底", color: "#34D399", offset: 0 },
  { name: "06 氛围合成脉冲", color: "#A78BFA", offset: 18 },
];

/**
 * 12 分轨无损 WAV / MIDI 对点演示面板（直击剪辑师“改画面重对点”刚需）
 */
export const StemAlignmentDeck: React.FC<{
  showRetiming?: boolean;
  topPx?: number;
}> = ({ showRetiming = false, topPx = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const shiftPx = showRetiming
    ? interpolate(spring({ frame: Math.max(0, frame - 24), fps, config: { damping: 16, stiffness: 120 } }), [0, 1], [0, 88])
    : 0;
  const playheadPct = ((frame * 0.9) % 100);

  return (
    <div
      style={{
        position: "absolute",
        top: topPx,
        left: 36,
        right: 36,
        backgroundColor: "#0E131F",
        border: "2px solid rgba(250,204,21,0.32)",
        borderRadius: 24,
        padding: "30px 30px 28px",
        boxShadow: "0 26px 70px rgba(0,0,0,0.68)",
      }}
    >
      {/* Top format specs */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div style={{ fontFamily: SCORE_LAB_SANS, fontSize: 34, fontWeight: 900, color: "#FFFFFF" }}>
          MELO 专业分轨工程 · STEMS
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          {["无损 WAV", "MIDI", "最高 12 分轨"].map((tag) => (
            <div
              key={tag}
              style={{
                padding: "7px 14px",
                borderRadius: 8,
                backgroundColor: "rgba(250,204,21,0.14)",
                border: "1.5px solid rgba(250,204,21,0.65)",
                fontFamily: SCORE_LAB_SANS,
                fontSize: 21,
                fontWeight: 800,
                color: "#FDE047",
              }}
            >
              {tag}
            </div>
          ))}
        </div>
      </div>

      {/* Cut marker header */}
      <div
        style={{
          position: "relative",
          height: 36,
          borderBottom: "1px solid rgba(255,255,255,0.12)",
          marginBottom: 14,
          display: "flex",
          justifyContent: "space-between",
          fontFamily: SCORE_LAB_MONO,
          fontSize: 19,
          color: SCORE_LAB_PALETTE.muted,
        }}
      >
        <span>00:00</span>
        <span>00:03 镜头切点</span>
        <span style={{ color: SCORE_LAB_PALETTE.gold, fontWeight: 700 }}>▼ 00:06 高潮爆发点</span>
        <span>00:10</span>
      </div>

      {/* Track rows */}
      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
        {STEM_TRACKS.map((tr, idx) => {
          const isDraggable = showRetiming && (idx === 0 || idx === 3);
          const curOffset = tr.offset + (isDraggable ? shiftPx : 0);
          return (
            <div
              key={tr.name}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                height: 76,
                backgroundColor: "rgba(255,255,255,0.03)",
                borderRadius: 12,
                padding: "0 14px",
                border: isDraggable ? `1.5px solid ${tr.color}` : "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div style={{ width: 205, fontFamily: SCORE_LAB_SANS, fontSize: 22, fontWeight: 800, color: "#E2E8F0" }}>
                {tr.name}
              </div>
              <div style={{ position: "relative", flex: 1, height: 52, overflow: "hidden", borderRadius: 8, backgroundColor: "rgba(0,0,0,0.35)" }}>
                <div
                  style={{
                    position: "absolute",
                    left: curOffset,
                    right: 12,
                    top: 4,
                    bottom: 4,
                    borderRadius: 8,
                    backgroundColor: `${tr.color}28`,
                    border: `1.5px solid ${tr.color}AA`,
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "0 10px",
                    overflow: "hidden",
                  }}
                >
                  {Array.from({ length: 28 }).map((_, bi) => {
                    const h = 8 + Math.abs(Math.sin(bi * 0.7 + idx * 1.3 + frame * 0.14)) * 28;
                    return (
                      <div
                        key={bi}
                        style={{
                          flex: 1,
                          height: h,
                          borderRadius: 2,
                          backgroundColor: tr.color,
                          opacity: 0.88,
                        }}
                      />
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Vertical gold cut-point alignment line */}
        <div
          style={{
            position: "absolute",
            top: -10,
            bottom: -10,
            left: "72%",
            width: 2.5,
            backgroundColor: SCORE_LAB_PALETTE.gold,
            boxShadow: "0 0 14px rgba(250,204,21,0.7)",
            pointerEvents: "none",
          }}
        />
        {/* Moving white playhead */}
        <div
          style={{
            position: "absolute",
            top: -10,
            bottom: -10,
            left: `${24 + playheadPct * 0.74}%`,
            width: 2,
            backgroundColor: "rgba(255,255,255,0.75)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Bottom status footer */}
      <div
        style={{
          marginTop: 22,
          padding: "16px 22px",
          borderRadius: 14,
          backgroundColor: showRetiming ? "rgba(16,185,129,0.14)" : "rgba(255,255,255,0.05)",
          border: `1.5px solid ${showRetiming ? "#10B981" : "rgba(255,255,255,0.1)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          fontFamily: SCORE_LAB_SANS,
          fontSize: 25,
          fontWeight: 800,
          color: showRetiming ? "#6EE7B7" : "#E2E8F0",
        }}
      >
        <span>{showRetiming ? "✓ 独立拖动铜管 & 定音鼓分轨 · 精准卡齐剪辑切点" : "直接导入剪映 / Premiere / Logic Pro 二次精修"}</span>
        <span style={{ color: SCORE_LAB_PALETTE.gold }}>48kHz / 24bit</span>
      </div>
    </div>
  );
};
