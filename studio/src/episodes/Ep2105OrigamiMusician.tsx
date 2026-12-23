import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import {
  ArchivalPaperGrade,
  CinemaBottomSubtitle,
  EditorialSerifTitle,
  ORIGAMI_PALETTE,
  ORIGAMI_SANS,
  ORIGAMI_SERIF,
  ParticleSphereField,
  RetroScanlineOrb,
  SceneLayer,
  type CinemaCue,
} from "../components/OrigamiCinemaPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2105Episode {
  id: string;
  fps: number;
  totalFrames?: number;
  cues: CinemaCue[];
}

export type Ep2105Props = {
  episode: Ep2105Episode;
};

/** 本期专属全新原创朱砂折纸主角：多面体折纸音叉蝶（绝不复用上期折纸飞雀！） */
const OrigamiTuningMoth: React.FC<{
  x: number;
  y: number;
  scale?: number;
  rotateDeg?: number;
  flapPhase: number;
}> = ({ x, y, scale = 1, rotateDeg = 0, flapPhase }) => {
  const wing = 0.72 + 0.28 * Math.sin(flapPhase);
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotateDeg}) scale(${scale})`}>
      {/* Left faceted crimson wing */}
      <g transform={`scale(${wing}, 1)`}>
        <polygon points="0,-10 -86,-64 -112,4 -16,20" fill={ORIGAMI_PALETTE.cinnabar} />
        <polygon points="0,-10 -112,4 -74,56 -8,28" fill={ORIGAMI_PALETTE.cinnabarDark} />
        <polygon points="-18,-22 -86,-64 -58,-12" fill={ORIGAMI_PALETTE.cinnabarLight} opacity={0.85} />
        <polyline points="0,-10 -86,-64 -112,4 -74,56 0,26" fill="none" stroke={ORIGAMI_PALETTE.goldBright} strokeWidth={1.3} opacity={0.75} />
      </g>
      {/* Right faceted crimson wing */}
      <g transform={`scale(${wing}, 1)`}>
        <polygon points="0,-10 86,-64 112,4 16,20" fill={ORIGAMI_PALETTE.cinnabarLight} />
        <polygon points="0,-10 112,4 74,56 8,28" fill={ORIGAMI_PALETTE.cinnabar} />
        <polygon points="18,-22 86,-64 58,-12" fill="#FF856B" opacity={0.65} />
        <polyline points="0,-10 86,-64 112,4 74,56 0,26" fill="none" stroke={ORIGAMI_PALETTE.goldBright} strokeWidth={1.3} opacity={0.75} />
      </g>
      {/* Center antique-gold tuning fork spine */}
      <path d="M -8 -44 L -8 -16 Q -8 -2 0 4 Q 8 -2 8 -16 L 8 -44 M 0 4 L 0 48" fill="none" stroke={ORIGAMI_PALETTE.goldBright} strokeWidth={4.2} strokeLinecap="round" />
      <circle cx={0} cy={48} r={5} fill={ORIGAMI_PALETTE.gold} />
    </g>
  );
};

export const Ep2105OrigamiMusician: React.FC<Ep2105Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = episode.cues;
  const f = (idx: number, fallback: number) => cues[idx]?.startFrame ?? fallback;
  const sp = (idx: number, fallback = 85) => cues[idx]?.speakingFrames ?? fallback;

  const t0 = f(0, 0);
  const t2 = f(2, 260);
  const t4 = f(4, 520);
  const t5 = f(5, 680);
  const t7 = f(7, 940);
  const t8 = f(8, 1080);
  const t9 = f(9, 1340);
  const totalF = episode.totalFrames ?? 1500;

  const dropStart = t8 + sp(8, 86);
  const dropEnd = t9 - 8;
  const isPureDrop = frame >= dropStart && frame < dropEnd;
  const isParchment = frame >= t2 && frame < t4;

  const mothFloat = Math.sin(frame * 0.08) * 14;
  const gearRot = frame * 0.65;

  return (
    <AbsoluteFill style={{ backgroundColor: ORIGAMI_PALETTE.midnight, overflow: "hidden" }}>
      {/* Track 1: Warm contemplative felt-pad underscore */}
      <Audio
        src={staticFile("sfx/warm_bed.wav")}
        loop
        volume={(fr) => {
          if (fr >= dropStart - 8 && fr < dropEnd + 10) return 0;
          return 0.24;
        }}
      />

      {/* Track 2: Authentic MELO climax (《山海之间》53.5s chorus drop -> soft finish) */}
      <Sequence from={dropStart} durationInFrames={Math.max(24, totalF - dropStart)}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(53.5 * fps)}
          volume={(localFr) => {
            const pureLen = Math.max(12, dropEnd - dropStart);
            if (localFr < 12) return interpolate(localFr, [0, 12], [0.15, 0.94]);
            if (localFr < pureLen) return 0.94;
            if (localFr < pureLen + 18) return interpolate(localFr, [pureLen, pureLen + 18], [0.94, 0.24]);
            return 0.24;
          }}
        />
      </Sequence>

      {/* Subtle velvet Foley transitions */}
      <Sequence from={t2} durationInFrames={22}>
        <Audio src={staticFile("sfx/paper.wav")} volume={0.24} />
      </Sequence>
      <Sequence from={t4} durationInFrames={22}>
        <Audio src={staticFile("sfx/paper.wav")} volume={0.24} />
      </Sequence>
      <Sequence from={t7} durationInFrames={28}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.26} />
      </Sequence>

      {/* Voiceover cues */}
      {cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame ?? 0} durationInFrames={(c.totalFrames ?? 90) + 10}>
            <Audio src={staticFile(c.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* SCENE 1 (c01-c02): Midnight Indigo + Sunset Orb + Cold Algorithmic Conveyor Gears */}
      <SceneLayer start={t0} end={t2} fadeIn={1} fadeOut={14}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 44%, ${ORIGAMI_PALETTE.deepSlate} 0%, ${ORIGAMI_PALETTE.midnight} 75%)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <RetroScanlineOrb cx={960} cy={410} r={220} variant="sunset" idSuffix="ep2105_s1" />
            {/* Cold interlocking geometric gears (algorithmic assembly line metaphor) */}
            {[
              { cx: 520, cy: 760, r: 150, dir: 1 },
              { cx: 790, cy: 820, r: 120, dir: -1.25 },
              { cx: 1130, cy: 820, r: 120, dir: 1.25 },
              { cx: 1400, cy: 760, r: 150, dir: -1 },
            ].map((g, gi) => (
              <g key={gi} transform={`translate(${g.cx}, ${g.cy}) rotate(${gearRot * g.dir})`}>
                <circle r={g.r} fill="none" stroke={ORIGAMI_PALETTE.mutedTeal} strokeWidth={5} strokeDasharray="24 14" />
                <circle r={g.r * 0.62} fill="none" stroke={ORIGAMI_PALETTE.goldMuted} strokeWidth={2} opacity={0.65} />
                <line x1={-g.r * 0.62} y1={0} x2={g.r * 0.62} y2={0} stroke={ORIGAMI_PALETTE.mutedTeal} strokeWidth={2.5} />
                <line x1={0} y1={-g.r * 0.62} x2={0} y2={g.r * 0.62} stroke={ORIGAMI_PALETTE.mutedTeal} strokeWidth={2.5} />
              </g>
            ))}
            <OrigamiTuningMoth x={960} y={400 + mothFloat} scale={1.15} flapPhase={frame * 0.16} />
          </svg>
          <div style={{ position: "absolute", top: 72, left: 0, right: 0, textAlign: "center", fontFamily: ORIGAMI_SERIF, fontSize: 38, letterSpacing: "0.24em", color: ORIGAMI_PALETTE.goldBright }}>
            2026 · 给 AI 打工，还是拿回这支笔？
          </div>
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 2 (c03-c04): Warm Parchment Breath — Tall Stave Bars & Ordinary People's Unwritten Notes */}
      <SceneLayer start={t2} end={t4} fadeIn={14} fadeOut={14}>
        <AbsoluteFill style={{ background: `linear-gradient(180deg, ${ORIGAMI_PALETTE.parchment} 0%, ${ORIGAMI_PALETTE.parchmentDeep} 100%)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Tall five-line musical staff gate that gradually parts open */}
            {Array.from({ length: 5 }).map((_, i) => {
              const gap = interpolate(frame, [t2, t2 + 70], [0, 260], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const y = 290 + i * 82;
              return (
                <g key={i}>
                  <line x1={120} y1={y} x2={960 - gap} y2={y} stroke={ORIGAMI_PALETTE.ink} strokeWidth={3} opacity={0.45} />
                  <line x1={960 + gap} y1={y} x2={1800} y2={y} stroke={ORIGAMI_PALETTE.ink} strokeWidth={3} opacity={0.45} />
                </g>
              );
            })}
            {/* Crimson geometric notes floating free through the opened gate */}
            {[
              { x: 680, y: 420, s: 1 },
              { x: 1220, y: 360, s: 0.9 },
              { x: 1360, y: 540, s: 0.85 },
            ].map((n, ni) => (
              <g key={ni} transform={`translate(${n.x}, ${n.y + Math.sin(frame * 0.09 + ni * 2) * 16}) scale(${n.s})`}>
                <polygon points="0,-24 22,0 0,24 -22,0" fill={ORIGAMI_PALETTE.cinnabar} />
                <line x1={18} y1={0} x2={18} y2={-78} stroke={ORIGAMI_PALETTE.ink} strokeWidth={4} />
                <polygon points="18,-78 52,-60 18,-44" fill={ORIGAMI_PALETTE.mutedTeal} />
              </g>
            ))}
            <OrigamiTuningMoth x={960} y={460 + mothFloat} scale={1.25} flapPhase={frame * 0.18} />
          </svg>
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 3 (c05): Shattering the "One-Click Blind Box" Rigid Cube */}
      <SceneLayer start={t4} end={t5} fadeIn={12} fadeOut={12}>
        <AbsoluteFill style={{ background: ORIGAMI_PALETTE.midnight }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {(() => {
              const split = interpolate(frame, [t4 + 14, t4 + 64], [0, 140], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              return (
                <g transform="translate(960, 480)">
                  {/* Left & right fractured isometric cube shards */}
                  <polygon points={`${-split}, -160 ${-160 - split}, -70 ${-160 - split}, 110 ${-split}, 200`} fill={ORIGAMI_PALETTE.slateTeal} stroke={ORIGAMI_PALETTE.gold} strokeWidth={2.5} />
                  <polygon points={`${split}, -160 ${160 + split}, -70 ${160 + split}, 110 ${split}, 200`} fill={ORIGAMI_PALETTE.mutedTeal} stroke={ORIGAMI_PALETTE.gold} strokeWidth={2.5} />
                  <polygon points={`0, ${-180 - split * 0.6} 150, ${-95 - split * 0.6} 0, ${-10 - split * 0.6} -150, ${-95 - split * 0.6}`} fill={ORIGAMI_PALETTE.cinnabarDark} stroke={ORIGAMI_PALETTE.goldBright} strokeWidth={2.5} />
                  <OrigamiTuningMoth x={0} y={mothFloat * 0.8} scale={1.1} flapPhase={frame * 0.22} />
                </g>
              );
            })()}
          </svg>
          <div style={{ position: "absolute", top: 105, left: 0, right: 0, textAlign: "center", fontFamily: ORIGAMI_SERIF, fontSize: 48, color: ORIGAMI_PALETTE.ivory, letterSpacing: "0.14em" }}>
            告别「一键抽盲盒」的无力感
          </div>
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 4 (c06-c07): Human & Co-Arranger Harmonic Resonance Waves */}
      <SceneLayer start={t5} end={t7} fadeIn={14} fadeOut={14}>
        <AbsoluteFill style={{ background: `linear-gradient(135deg, ${ORIGAMI_PALETTE.midnight} 0%, ${ORIGAMI_PALETTE.slateTeal} 100%)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {/* Dual interlocking resonance rings (Human Hum + MELO Arrangement) */}
            {Array.from({ length: 6 }).map((_, i) => {
              const r = 90 + i * 52 + Math.sin(frame * 0.08 + i) * 10;
              return (
                <g key={i}>
                  <circle cx={680} cy={490} r={r} fill="none" stroke={ORIGAMI_PALETTE.gold} strokeWidth={2} opacity={0.55 - i * 0.07} />
                  <circle cx={1240} cy={490} r={r} fill="none" stroke={ORIGAMI_PALETTE.cinnabarLight} strokeWidth={2} opacity={0.55 - i * 0.07} />
                </g>
              );
            })}
            <OrigamiTuningMoth x={960} y={490 + mothFloat * 0.6} scale={1.3} flapPhase={frame * 0.16} />
          </svg>
          <div style={{ position: "absolute", top: 112, left: 0, right: 0, display: "flex", justifyContent: "space-between", padding: "0 360px", fontFamily: ORIGAMI_SERIF, fontSize: 38, color: ORIGAMI_PALETTE.goldBright }}>
            <span>一段哼唱 · 几句笔记</span>
            <span>多轮对话 · 细腻调色</span>
          </div>
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 5 (c08): 12 Luminous Golden Stem Ribbons Unfolding */}
      <SceneLayer start={t7} end={t8} fadeIn={12} fadeOut={12}>
        <AbsoluteFill style={{ background: ORIGAMI_PALETTE.midnight }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            {Array.from({ length: 12 }).map((_, i) => {
              const baseY = 180 + i * 62;
              const spread = interpolate(frame, [t7, t7 + 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
              const y = 520 + (baseY - 520) * spread;
              const amp = 14 + (i % 3) * 10;
              const pts = Array.from({ length: 28 })
                .map((__, k) => {
                  const px = 120 + k * 62;
                  const py = y + Math.sin(k * 0.45 + frame * 0.12 + i * 0.7) * amp;
                  return `${px},${py}`;
                })
                .join(" ");
              return (
                <polyline
                  key={i}
                  points={pts}
                  fill="none"
                  stroke={i % 4 === 0 ? ORIGAMI_PALETTE.cinnabarLight : i % 2 === 0 ? ORIGAMI_PALETTE.goldBright : ORIGAMI_PALETTE.paleTeal}
                  strokeWidth={i % 4 === 0 ? 3.5 : 2}
                  opacity={0.85}
                />
              );
            })}
          </svg>
          <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            <div style={{ fontFamily: ORIGAMI_SERIF, fontSize: 78, fontWeight: 700, color: ORIGAMI_PALETTE.ivory, textShadow: "0 8px 34px rgba(0,0,0,0.9)" }}>
              12 独立分轨 · MIDI
            </div>
            <div style={{ fontFamily: ORIGAMI_SANS, fontSize: 30, color: ORIGAMI_PALETTE.goldBright, marginTop: 16, letterSpacing: "0.14em" }}>
              把创作主控权，完整交回人类手里
            </div>
          </div>
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 6 (c09): 3D Fibonacci Particle Sphere -> Exploding into Golden Soundwave Galaxy during Authentic MELO Chorus */}
      <SceneLayer start={t8} end={t9} fadeIn={14} fadeOut={14}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, ${ORIGAMI_PALETTE.deepSlate} 0%, #07121B 80%)` }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080">
            <RetroScanlineOrb cx={960} cy={490} r={240} variant="moon" glowIntensity={0.55} idSuffix="ep2105_moon" />
            <ParticleSphereField
              cx={960}
              cy={490}
              radius={210}
              frame={frame}
              explodeProgress={interpolate(frame, [dropStart - 6, dropStart + 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
              count={260}
            />
            <OrigamiTuningMoth x={960} y={490 + mothFloat} scale={1.35} flapPhase={frame * 0.2} />
          </svg>
          {isPureDrop && (
            <div style={{ position: "absolute", bottom: 110, left: 0, right: 0, textAlign: "center", fontFamily: ORIGAMI_SERIF }}>
              <div style={{ fontSize: 22, letterSpacing: "0.28em", color: ORIGAMI_PALETTE.gold, fontFamily: ORIGAMI_SANS }}>
                ▶ MELO 真实生成原声 · 《山海之间》
              </div>
              <div style={{ fontSize: 42, color: ORIGAMI_PALETTE.ivory, marginTop: 14, letterSpacing: "0.12em" }}>
                技术退到幕后，剩下的依然是人的心绪
              </div>
            </div>
          )}
        </AbsoluteFill>
      </SceneLayer>

      {/* SCENE 7 (c10): Editorial Serif Closing — Take Back Your Pen */}
      <SceneLayer start={t9} end={totalF} fadeIn={14} fadeOut={1}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, ${ORIGAMI_PALETTE.deepSlate} 0%, ${ORIGAMI_PALETTE.midnight} 75%)`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
            <RetroScanlineOrb cx={960} cy={270} r={115} variant="dawn" idSuffix="ep2105_end" />
            <OrigamiTuningMoth x={960} y={270 + mothFloat * 0.5} scale={0.9} flapPhase={frame * 0.14} />
          </svg>
          <div style={{ marginTop: 160 }}>
            <EditorialSerifTitle
              eyebrow="MELO 音乐 · 把生活翻译成歌"
              line1="AI 不是替代者"
              line2="它是帮你接住灵感的这支笔"
              enterFrame={t9 + 4}
            />
          </div>
        </AbsoluteFill>
      </SceneLayer>

      <ArchivalPaperGrade grainOpacity={0.17} vignetteOpacity={0.42} />

      <CinemaBottomSubtitle cues={cues} frame={frame} hide={isPureDrop} darkText={isParchment} />
    </AbsoluteFill>
  );
};

/** 05 配套原创 4 尺寸复古几何纸艺电影封面 */
export const Ep2105Cover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  const is3x4 = ratio === "3:4";
  const orbCy = is3x4 ? 430 : isVert ? 600 : 540;
  const svgH = is3x4 ? 1440 : isVert ? 1920 : 1080;
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(circle at 50% 38%, ${ORIGAMI_PALETTE.deepSlate} 0%, ${ORIGAMI_PALETTE.midnight} 76%)`,
        overflow: "hidden",
      }}
    >
      <svg width={isVert ? 1080 : 1920} height={svgH} viewBox={`0 0 ${isVert ? 1080 : 1920} ${svgH}`} style={{ position: "absolute", inset: 0 }}>
        <RetroScanlineOrb cx={isVert ? 540 : 1360} cy={orbCy} r={is3x4 ? 210 : isVert ? 240 : 280} variant="sunset" idSuffix={`cov2105_${ratio}`} />
        <OrigamiTuningMoth x={isVert ? 540 : 1360} y={orbCy} scale={is3x4 ? 1.35 : isVert ? 1.55 : 1.75} flapPhase={0.8} />
      </svg>

      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: isVert ? "center" : "flex-start",
          justifyContent: isVert ? "flex-end" : "center",
          padding: is3x4 ? "120px 80px 180px" : isVert ? "180px 80px 340px" : "80px 130px",
          textAlign: isVert ? "center" : "left",
        }}
      >
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: isVert ? 82 : 88,
            fontWeight: 700,
            color: ORIGAMI_PALETTE.ivory,
            lineHeight: 1.24,
            letterSpacing: "0.06em",
            textShadow: "0 10px 34px rgba(0,0,0,0.75)",
          }}
        >
          音乐人开始
          <br />
          给 AI 打工？
        </div>
        <div style={{ width: 220, height: 2.5, background: ORIGAMI_PALETTE.gold, margin: "30px 0" }} />
        <div
          style={{
            fontFamily: ORIGAMI_SERIF,
            fontSize: isVert ? 54 : 60,
            fontWeight: 700,
            color: ORIGAMI_PALETTE.goldBright,
            letterSpacing: "0.08em",
            textShadow: "0 6px 24px rgba(0,0,0,0.8)",
          }}
        >
          或许你该拿回这支笔
        </div>
      </AbsoluteFill>
      <ArchivalPaperGrade grainOpacity={0.18} vignetteOpacity={0.44} dustCount={18} />
    </AbsoluteFill>
  );
};
