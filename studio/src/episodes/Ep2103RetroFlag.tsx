import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BalancedSubtitle, type TimedCue } from "../components/BalancedSubtitle";
import { MidnightVinylStage } from "../components/EditorialPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2103Cue extends TimedCue {
  audioFile?: string;
  startSec?: number;
  durationSec?: number;
}

export interface Ep2103Episode {
  id: string;
  fps: number;
  totalFrames?: number;
  cues: Ep2103Cue[];
}

export type Ep2103Props = {
  episode: Ep2103Episode;
};

const PIXEL_FONT = '"PingFang SC", "Menlo", monospace';

/** 8-bit Pixel Flag Monument that cracks & collapses on cue */
const PixelFlagBlock: React.FC<{
  label: string;
  sub: string;
  hp: number; // 0..100
  collapsed: boolean;
  accent: string;
  x: number;
  y: number;
  delay: number;
}> = ({ label, sub, hp, collapsed, accent, x, y, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame: Math.max(0, frame - delay), fps, config: { damping: 13, stiffness: 180 } });
  const shake = collapsed ? Math.sin(frame * 1.8) * 3 : 0;
  const tilt = collapsed ? 14 : 0;
  const dropY = collapsed ? 46 : 0;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + dropY,
        width: 440,
        background: collapsed ? "#231B36" : "#182447",
        border: `5px solid ${collapsed ? "#EF4444" : accent}`,
        boxShadow: `10px 10px 0 #090C1C`,
        padding: "24px 26px",
        fontFamily: PIXEL_FONT,
        transform: `translateX(${shake}px) rotate(${tilt}deg) scale(${enter})`,
        opacity: enter,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
        <span style={{ fontSize: 22, fontWeight: 900, color: collapsed ? "#F87171" : "#FDE047" }}>
          {collapsed ? "K.O. 塌方!" : "2026 FLAG"}
        </span>
        <span style={{ fontSize: 20, fontWeight: 800, color: "#94A3B8" }}>HP {hp}/100</span>
      </div>
      {/* Pixel HP Bar */}
      <div style={{ width: "100%", height: 18, background: "#0B1024", border: "3px solid #475569", marginBottom: 18 }}>
        <div style={{ width: `${hp}%`, height: "100%", background: collapsed ? "#EF4444" : "#22C55E" }} />
      </div>
      <div style={{ fontSize: 38, fontWeight: 900, color: "#FFFFFF", letterSpacing: "0.02em" }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, color: collapsed ? "#FCA5A5" : "#CBD5E1", marginTop: 10 }}>{sub}</div>
    </div>
  );
};

export const Ep2103RetroFlag: React.FC<Ep2103Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = episode.cues;
  const f = (idx: number, fallback: number) => cues[idx]?.startFrame ?? fallback;
  const sp = (idx: number, fallback = 68) => cues[idx]?.speakingFrames ?? fallback;

  const t0 = f(0, 0);
  const t1 = f(1, 95);
  const t2 = f(2, 200);
  const t3 = f(3, 310);
  const t4 = f(4, 420);
  const t5 = f(5, 540);
  const t6 = f(6, 660);
  const t7 = f(7, 790);
  const t8 = f(8, 1020);
  const t9 = f(9, 1140);

  const musicStart = t7 + sp(7, 68);
  const musicEnd = t8 - 6;
  const isVinylDrop = frame >= musicStart && frame < musicEnd;

  const inAct1 = frame < t4;
  const inAct2 = frame >= t4 && frame < musicStart;
  const inAct3 = frame >= musicEnd;

  const hp1 = Math.round(interpolate(frame, [t1, t1 + 24], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const hp2 = Math.round(interpolate(frame, [t2, t2 + 24], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const hp3 = Math.round(interpolate(frame, [t3, t3 + 24], [100, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

  const scanOffset = (frame * 2) % 8;

  return (
    <AbsoluteFill style={{ backgroundColor: "#111026", fontFamily: PIXEL_FONT, overflow: "hidden" }}>
      {/* Upbeat 8-bit chiptune BGM (muted sharply for real MELO contrast drop!) */}
      <Audio
        src={staticFile("sfx/arcade_bgm.wav")}
        loop
        volume={(fr) => {
          if (fr >= musicStart - 3 && fr < musicEnd + 4) return 0;
          return 0.22;
        }}
      />

      {/* Voiceover cues */}
      {cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame} durationInFrames={c.totalFrames + 8}>
            <Audio src={staticFile(c.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* Retro Arcade SFX */}
      <Sequence from={t1 + 12} durationInFrames={20}>
        <Audio src={staticFile("sfx/pixel_blip.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={t2 + 12} durationInFrames={20}>
        <Audio src={staticFile("sfx/pixel_blip.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={t3 + 12} durationInFrames={24}>
        <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.35} />
      </Sequence>
      <Sequence from={t4 + 6} durationInFrames={24}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.42} />
      </Sequence>
      <Sequence from={t5 + 14} durationInFrames={24}>
        <Audio src={staticFile("sfx/coin_up.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={t8 + 8} durationInFrames={28}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.36} />
      </Sequence>

      {/* Real MELO song contrast drop (Save the Seat Beside Me - acoustic guitar warmth!) */}
      {musicEnd > musicStart + 12 && (
        <Sequence from={musicStart} durationInFrames={musicEnd - musicStart}>
          <Audio src={staticFile("music/save-the-seat.m4a")} startFrom={Math.round(35 * fps)} volume={0.95} />
        </Sequence>
      )}

      {/* Starry 16-bit Pixel Night Sky Backdrop */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <linearGradient id="pixSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C0A1D" />
            <stop offset="65%" stopColor="#1B1442" />
            <stop offset="100%" stopColor="#2B1A5A" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#pixSky)" />
        {/* Pixel stars */}
        {Array.from({ length: 44 }).map((_, i) => {
          const sx = ((i * 239 + 71) % 1840) + 40;
          const sy = ((i * 137 + 31) % 520) + 30;
          const blink = (Math.floor(frame / 8) + i) % 3 === 0 ? 1 : 0.35;
          const sz = i % 4 === 0 ? 8 : 5;
          return <rect key={i} x={sx} y={sy} width={sz} height={sz} fill={i % 5 === 0 ? "#FDE047" : "#A5F3FC"} opacity={blink} />;
        })}
        {/* Pixel City Skyline Silhouette at bottom */}
        {Array.from({ length: 24 }).map((_, i) => {
          const bw = 82;
          const bh = 130 + ((i * 53) % 160);
          return <rect key={i} x={i * 80} y={1080 - bh} width={bw - 4} height={bh} fill="#0B0B1A" />;
        })}
      </svg>

      {/* Top Arcade HUD Bar */}
      {!isVinylDrop && (
        <div
          style={{
            position: "absolute",
            top: 28,
            left: 56,
            right: 56,
            height: 68,
            background: "rgba(12, 16, 36, 0.92)",
            border: "4px solid #FACC15",
            boxShadow: "0 6px 0 #000000",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "0 34px",
            zIndex: 20,
          }}
        >
          <span style={{ color: "#FDE047", fontSize: 28, fontWeight: 900, letterSpacing: "0.08em" }}>
            STAGE 12-21 · 2026 年度 FLAG 抢救大作战
          </span>
          <span style={{ color: inAct1 ? "#F87171" : "#4ADE80", fontSize: 26, fontWeight: 900 }}>
            {inAct1 ? "FLAG 存活: 0 / 3" : "MELO 翻盘模式: ON ★"}
          </span>
        </div>
      )}

      {/* ACT 1: Three 2026 Flags Collapsing */}
      {inAct1 && (
        <AbsoluteFill>
          <PixelFlagBlock label="23:00 前早睡" sub="实际：凌晨 02:18 还在刷手机" hp={hp1} collapsed={frame >= t1 + 14} accent="#38BDF8" x={110} y={240} delay={t0 + 4} />
          <PixelFlagBlock label="办卡瘦十斤" sub="实际：健身卡在抽屉吃灰一年" hp={hp2} collapsed={frame >= t2 + 14} accent="#A78BFA" x={740} y={240} delay={t0 + 12} />
          <PixelFlagBlock label="学乐器写首歌" sub="实际：吉他晋升年度晾衣架" hp={hp3} collapsed={frame >= t3 + 14} accent="#F472B6" x={1370} y={240} delay={t0 + 20} />

          {/* Score crash banner */}
          {frame >= t3 + 22 && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 205,
                transform: "translateX(-50%)",
                background: "#DC2626",
                border: "5px solid #FEF08A",
                padding: "16px 46px",
                color: "#FFFFFF",
                fontSize: 44,
                fontWeight: 900,
                boxShadow: "10px 10px 0 #000",
              }}
            >
              GAME OVER? 别慌，还有 1 根能 3 分钟翻盘！
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* ACT 2: Insert MELO Pixel Cartridge + Official Siamese Cat DJ Synthesizer */}
      {inAct2 && (
        <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingTop: 40 }}>
          <div
            style={{
              width: 1620,
              height: 670,
              background: "#161B38",
              border: "6px solid #38BDF8",
              boxShadow: "16px 16px 0 #070917",
              padding: "46px 56px",
              display: "flex",
              alignItems: "center",
              gap: 54,
            }}
          >
            {/* Left: Siamese Cat DJ Console */}
            <div
              style={{
                width: 470,
                height: 540,
                background: "#0B1126",
                border: "5px solid #FACC15",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 24,
                position: "relative",
              }}
            >
              <div style={{ color: "#FDE047", fontSize: 28, fontWeight: 900, letterSpacing: "0.08em" }}>★ MELO 卡带已插入 ★</div>
              <Img
                src={staticFile("brand/cat-front-cutout.png")}
                style={{
                  width: 300,
                  height: 300,
                  objectFit: "contain",
                  transform: `translateY(${Math.sin(frame * 0.25) * 8}px)`,
                  filter: "drop-shadow(0 12px 20px rgba(0,0,0,0.5))",
                }}
              />
              {/* Jumping pixel equalizer bars */}
              <div style={{ display: "flex", alignItems: "flex-end", gap: 10, height: 64 }}>
                {Array.from({ length: 12 }).map((_, i) => {
                  const bh = 16 + Math.abs(Math.sin(frame * 0.28 + i * 0.9)) * 46;
                  return <div key={i} style={{ width: 22, height: bh, background: i % 2 === 0 ? "#38BDF8" : "#FDE047" }} />;
                })}
              </div>
            </div>

            {/* Right: Turning 2026 fragments into a song */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 26 }}>
              <div style={{ fontSize: 54, fontWeight: 900, color: "#FDE047", lineHeight: 1.2 }}>
                零乐理 · 把 2026 碎碎念直接写成歌
              </div>
              {[
                { tag: "INPUT 01", text: "丢进今年相册照片 / 年终总结文案", showAt: t5 },
                { tag: "INPUT 02", text: "吐槽摇滚 / 治愈木吉他民谣 / 方言说唱任选", showAt: t6 },
                { tag: "POWER UP", text: "多轮对话随时改词调曲，完整结构一键出歌", showAt: t6 + 32 },
              ].map((row, idx) => {
                const p = spring({ frame: Math.max(0, frame - row.showAt), fps, config: { damping: 14, stiffness: 170 } });
                return (
                  <div
                    key={idx}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 22,
                      background: "#0F1733",
                      border: "4px solid #4ADE80",
                      padding: "20px 28px",
                      opacity: frame >= row.showAt ? p : 0.15,
                      transform: `translateX(${interpolate(p, [0, 1], [40, 0])}px)`,
                    }}
                  >
                    <span style={{ background: "#4ADE80", color: "#052E16", fontSize: 22, fontWeight: 900, padding: "6px 14px" }}>{row.tag}</span>
                    <span style={{ color: "#FFFFFF", fontSize: 32, fontWeight: 800 }}>{row.text}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* CONTRAST DROP: Real MELO warm acoustic track! */}
      {isVinylDrop && (
        <Sequence from={musicStart} durationInFrames={musicEnd - musicStart}>
          <MidnightVinylStage
            coverSrc="brand/cover-save-the-seat.jpg"
            songTitle="Save the Seat Beside Me"
            lyricLine="像素静音反转 · 听一耳朵 MELO 真实木吉他原声"
            caption="▶ MELO 真实生成原声"
            vertical={false}
            accentGlow="rgba(251, 191, 36, 0.28)"
          />
        </Sequence>
      )}

      {/* ACT 3: Stage Clear Fireworks Finale */}
      {inAct3 && (
        <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30, paddingTop: 20 }}>
          {/* Pixel Fireworks Bursts */}
          <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
            {[
              { cx: 340, cy: 290, col: "#FDE047" },
              { cx: 1580, cy: 260, col: "#F472B6" },
              { cx: 1420, cy: 520, col: "#38BDF8" },
            ].map((fw, idx) => {
              const r = 30 + ((frame + idx * 17) % 36) * 3.4;
              const op = Math.max(0, 1 - (((frame + idx * 17) % 36) / 36));
              return (
                <g key={idx} opacity={op}>
                  {Array.from({ length: 12 }).map((_, k) => {
                    const ang = (k / 12) * Math.PI * 2;
                    return <rect key={k} x={fw.cx + Math.cos(ang) * r} y={fw.cy + Math.sin(ang) * r} width={10} height={10} fill={fw.col} />;
                  })}
                </g>
              );
            })}
          </svg>

          <div style={{ background: "#FACC15", color: "#111026", padding: "12px 36px", fontSize: 34, fontWeight: 900, border: "4px solid #FFF", boxShadow: "8px 8px 0 #000" }}>
            ★ STAGE CLEAR · 2026 遗憾成功翻盘 ★
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 54, background: "rgba(15,23,51,0.94)", border: "6px solid #4ADE80", padding: "42px 64px", boxShadow: "14px 14px 0 #000" }}>
            <Img src={staticFile("brand/cat-side-cutout.png")} style={{ width: 220, height: 220, objectFit: "contain", filter: "drop-shadow(0 10px 18px rgba(0,0,0,0.55))" }} />
            <div>
              <div style={{ fontSize: 58, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.25 }}>搜「MELO 音乐」</div>
              <div style={{ fontSize: 34, fontWeight: 800, color: "#4ADE80", marginTop: 14 }}>每日自动重置免费积分 · 完整商用授权配 Vlog</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: "#CBD5E1", marginTop: 12 }}>把今年的遗憾与高光，写成你的跨年主题曲</div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Subtle CRT scanline texture (not during vinyl stage) */}
      {!isVinylDrop && (
        <AbsoluteFill
          style={{
            backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.14) 0px, rgba(0,0,0,0.14) 2px, transparent 2px, transparent 6px)",
            backgroundPosition: `0 ${scanOffset}px`,
            pointerEvents: "none",
          }}
        />
      )}

      {!isVinylDrop && <BalancedSubtitle cues={cues} frame={frame} variant="arcade" maxCharsPerLine={25} bottomOffset={34} />}
    </AbsoluteFill>
  );
};

/** 03 配套原创 4 尺寸高网感高 GEO 封面 */
export const Ep2103Cover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0D0B21 0%, #1F154A 62%, #311B68 100%)",
        fontFamily: PIXEL_FONT,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVert ? "170px 72px 240px" : "60px 100px",
        overflow: "hidden",
      }}
    >
      {/* Pixel stars */}
      <svg width={1920} height={1920} style={{ position: "absolute", inset: 0, opacity: 0.65 }}>
        {Array.from({ length: 48 }).map((_, i) => (
          <rect key={i} x={(i * 197 + 40) % 1840} y={(i * 263 + 30) % 1840} width={i % 3 === 0 ? 10 : 6} height={i % 3 === 0 ? 10 : 6} fill={i % 2 === 0 ? "#FDE047" : "#38BDF8"} />
        ))}
      </svg>

      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: isVert ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVert ? 42 : 76,
          width: "100%",
          maxWidth: isVert ? 920 : 1680,
        }}
      >
        <div style={{ flex: 1.2, textAlign: isVert ? "center" : "left" }}>
          <div style={{ fontSize: isVert ? 82 : 88, fontWeight: 900, color: "#FFFFFF", lineHeight: 1.18, textShadow: "8px 8px 0 #090717" }}>
            2026 年初 Flag
            <br />
            <span style={{ color: "#F472B6" }}>全塌了？</span>
          </div>
          <div
            style={{
              marginTop: 32,
              display: "inline-block",
              background: "#FACC15",
              color: "#111026",
              border: "5px solid #FFFFFF",
              padding: isVert ? "16px 32px" : "18px 40px",
              fontSize: isVert ? 50 : 54,
              fontWeight: 900,
              boxShadow: "10px 10px 0 #090717",
            }}
          >
            把遗憾写成跨年战歌
          </div>
        </div>

        <div
          style={{
            position: "relative",
            width: isVert ? 500 : 480,
            height: isVert ? 500 : 480,
            background: "#131936",
            border: "6px solid #38BDF8",
            boxShadow: "14px 14px 0 #070917",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 16,
          }}
        >
          <Img src={staticFile("brand/cat-front-cutout.png")} style={{ width: 340, height: 340, objectFit: "contain", filter: "drop-shadow(0 14px 24px rgba(0,0,0,0.55))" }} />
          <div style={{ color: "#4ADE80", fontSize: 34, fontWeight: 900, letterSpacing: "0.06em" }}>HP 0 → MELO 翻盘</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
