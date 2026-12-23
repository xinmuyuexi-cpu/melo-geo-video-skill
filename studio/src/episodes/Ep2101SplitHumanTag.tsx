import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2101Clip {
  id: string;
  duration: number;
  actualDurationSec?: number;
  spokenLine: string;
  localFile?: string;
  subtitles?: Array<{ startRatio: number; endRatio: number; text: string }>;
}

export interface Ep2101Episode {
  id: string;
  presenterLocalFile?: string;
  presenterCutoutFile?: string;
  bridgeSec?: number;
  clips: Ep2101Clip[];
}

export type Ep2101Props = {
  episode: Ep2101Episode;
};

const FONT = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

export function computeEp2101Timeline(ep: Ep2101Episode, fps = 24) {
  const bridgeSec = typeof ep.bridgeSec === "number" ? ep.bridgeSec : 5.2;
  const bridgeFrames = Math.round(bridgeSec * fps);
  let cursor = 0;
  const segments: Array<{ type: "clip" | "bridge"; clipIndex?: number; startFrame: number; durationFrames: number }> = [];
  ep.clips.forEach((c, idx) => {
    if (idx === 3) {
      segments.push({ type: "bridge", startFrame: cursor, durationFrames: bridgeFrames });
      cursor += bridgeFrames;
    }
    const dur = Math.round((c.actualDurationSec ?? c.duration ?? 6) * fps);
    segments.push({ type: "clip", clipIndex: idx, startFrame: cursor, durationFrames: dur });
    cursor += dur;
  });
  return { segments, totalFrames: Math.max(24, cursor), bridgeFrames };
}

export const Ep2101SplitHumanTag: React.FC<Ep2101Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { segments } = computeEp2101Timeline(episode, fps);

  const activeSeg = segments.find((s) => frame >= s.startFrame && frame < s.startFrame + s.durationFrames) ?? segments[segments.length - 1];
  const isBridge = activeSeg?.type === "bridge";
  const activeClipIdx = activeSeg?.type === "clip" ? (activeSeg.clipIndex ?? 0) : -1;
  const localFrame = activeSeg ? frame - activeSeg.startFrame : 0;

  // Subtitle on split boundary
  let activeSub = "";
  if (activeSeg?.type === "clip" && activeClipIdx >= 0) {
    const clip = episode.clips[activeClipIdx];
    const ratio = localFrame / Math.max(1, activeSeg.durationFrames);
    const hit = clip.subtitles?.find((s) => ratio >= s.startRatio && ratio < s.endRatio) ?? clip.subtitles?.[clip.subtitles.length - 1];
    activeSub = hit?.text ?? "";
  }

  const bridgeSeg = segments.find((s) => s.type === "bridge");

  return (
    <AbsoluteFill style={{ backgroundColor: "#FBF8F1", fontFamily: FONT, overflow: "hidden" }}>
      {/* Editorial light pop rhythm BGM (ducked under presenter, muted on bridge) */}
      <Audio
        src={staticFile("sfx/pop_editorial_bgm.wav")}
        loop
        volume={(fr) => {
          if (bridgeSeg && fr >= bridgeSeg.startFrame - 3 && fr < bridgeSeg.startFrame + bridgeSeg.durationFrames + 3) return 0;
          return 0.14;
        }}
      />

      {/* Authentic MELO real track during fullscreen vinyl bridge */}
      {bridgeSeg && (
        <Sequence from={bridgeSeg.startFrame} durationInFrames={bridgeSeg.durationFrames}>
          <Audio src={staticFile("music/shanhai.m4a")} startFrom={Math.round(53.5 * fps)} volume={0.95} />
        </Sequence>
      )}

      {/* TOP 42% (806px): Live H3 Presenter */}
      {!isBridge && (
        <div style={{ position: "absolute", top: 0, left: 0, width: 1080, height: 806, overflow: "hidden", background: "#141216" }}>
          {segments
            .filter((s) => s.type === "clip")
            .map((seg) => {
              const clip = episode.clips[seg.clipIndex!];
              return (
                <Sequence key={clip.id} from={seg.startFrame} durationInFrames={seg.durationFrames}>
                  {clip.localFile ? (
                    <Video
                      src={staticFile(clip.localFile)}
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 24%" }}
                    />
                  ) : episode.presenterLocalFile ? (
                    <Img src={staticFile(episode.presenterLocalFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : null}
                </Sequence>
              );
            })}
        </div>
      )}

      {/* BOTTOM 58% (1114px): Original Print-Magazine Visual Infographics per Clip */}
      {!isBridge && (
        <div
          style={{
            position: "absolute",
            top: 806,
            left: 0,
            width: 1080,
            height: 1114,
            backgroundColor: "#FAF6EE",
            backgroundImage: "radial-gradient(rgba(15,23,42,0.08) 1.5px, transparent 1.5px)",
            backgroundSize: "28px 28px",
            borderTop: "6px solid #111827",
            padding: "86px 56px 140px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          {/* PANEL 0 (h01): Suno Human-In-The-Loop Tag Warning Gauge */}
          {activeClipIdx === 0 && (() => {
            const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 160 } });
            const barPure = interpolate(localFrame, [8, 42], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const barCo = interpolate(localFrame, [18, 56], [0, 86], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            return (
              <div style={{ transform: `scale(${interpolate(p, [0, 1], [0.94, 1])})`, opacity: p }}>
                <div style={{ fontSize: 30, fontWeight: 900, color: "#DC2626", letterSpacing: "0.08em", marginBottom: 14 }}>
                  流媒体分水岭 · 创作溯源新规
                </div>
                <div style={{ fontSize: 56, fontWeight: 900, color: "#111827", lineHeight: 1.2, marginBottom: 40 }}>
                  「纯 AI 一键出歌」将被限制分成
                </div>
                {/* Two bold print-magazine comparison gauges */}
                <div style={{ background: "#FFFFFF", border: "4px solid #111827", borderRadius: 24, padding: "34px 38px", boxShadow: "10px 10px 0 #111827", display: "flex", flexDirection: "column", gap: 32 }}>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 900, color: "#B91C1C", marginBottom: 12 }}>
                      <span>⚠ 纯 AI 盲抽</span>
                      <span>含人量极低 · 易砍分成</span>
                    </div>
                    <div style={{ height: 34, background: "#FEE2E2", borderRadius: 12, border: "3px solid #111827", overflow: "hidden" }}>
                      <div style={{ width: `${barPure}%`, height: "100%", background: "#EF4444" }} />
                    </div>
                  </div>
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32, fontWeight: 900, color: "#047857", marginBottom: 12 }}>
                      <span>✓ 深度人机共创</span>
                      <span>保留修改轨迹 · 稳进发行池</span>
                    </div>
                    <div style={{ height: 34, background: "#DCFCE7", borderRadius: 12, border: "3px solid #111827", overflow: "hidden" }}>
                      <div style={{ width: `${barCo}%`, height: "100%", background: "#10B981" }} />
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* PANEL 1 (h02): MELO Dialog Precision Edit + 12 Stems DAW Tracks */}
          {activeClipIdx === 1 && (() => {
            const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 165 } });
            const tracks = [
              { name: "01 主人声 Vocal", col: "#EF4444" },
              { name: "02 和声 Harmony", col: "#F97316" },
              { name: "03 二胡 / 琵琶 Folk", col: "#EAB308" },
              { name: "04 鼓组 Drums", col: "#10B981" },
              { name: "05 贝斯 Bass", col: "#06B6D4" },
              { name: "06 弦乐与钢琴 Keys", col: "#6366F1" },
            ];
            return (
              <div style={{ transform: `translateY(${interpolate(p, [0, 1], [30, 0])}px)`, opacity: p }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 26 }}>
                  <div style={{ fontSize: 52, fontWeight: 900, color: "#111827", lineHeight: 1.15 }}>
                    MELO 音乐<br />
                    <span style={{ color: "#2563EB" }}>最高 12 分轨 + MIDI</span>
                  </div>
                  <div style={{ background: "#FDE047", border: "3px solid #111827", padding: "10px 22px", borderRadius: 14, fontSize: 28, fontWeight: 900, color: "#111827", boxShadow: "5px 5px 0 #111827" }}>
                    多轮局部精修
                  </div>
                </div>
                <div style={{ background: "#FFFFFF", border: "4px solid #111827", borderRadius: 24, padding: "26px 30px", boxShadow: "10px 10px 0 #111827", display: "flex", flexDirection: "column", gap: 16 }}>
                  {tracks.map((tr, i) => {
                    const reveal = interpolate(localFrame, [i * 5, i * 5 + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
                    return (
                      <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: reveal }}>
                        <div style={{ width: 250, fontSize: 26, fontWeight: 800, color: "#1F2937" }}>{tr.name}</div>
                        <div style={{ flex: 1, height: 34, background: "#F3F4F6", borderRadius: 8, overflow: "hidden", display: "flex", alignItems: "center", padding: "0 10px", gap: 5 }}>
                          {Array.from({ length: 24 }).map((_, k) => {
                            const h = 8 + Math.abs(Math.sin(localFrame * 0.2 + i * 1.4 + k * 0.6)) * 22;
                            return <div key={k} style={{ width: 8, height: h, borderRadius: 3, background: tr.col }} />;
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {/* PANEL 2 (h03): Real MELO Live UI + Multimodal Input Pills */}
          {activeClipIdx === 2 && (() => {
            const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
            return (
              <div style={{ display: "flex", alignItems: "center", gap: 38, opacity: p, transform: `scale(${interpolate(p, [0, 1], [0.95, 1])})` }}>
                <RealLivePhone src="real_ui/real_02_composer.png" width={360} height={690} rotate={-2} borderColor="#111827" />
                <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}>
                  <div style={{ fontSize: 48, fontWeight: 900, color: "#111827", lineHeight: 1.2 }}>
                    哼两句 / 填词<br />都能直接编曲
                  </div>
                  {["哼唱清唱转完整歌", "二胡 · 琵琶 · 古筝精调", "多轮对话改段落情绪", "保留每版历史记录"].map((txt, i) => (
                    <div
                      key={i}
                      style={{
                        background: i === 1 ? "#FEF3C7" : "#FFFFFF",
                        border: "3.5px solid #111827",
                        borderRadius: 16,
                        padding: "16px 24px",
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#111827",
                        boxShadow: "6px 6px 0 #111827",
                      }}
                    >
                      {txt}
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* PANEL 3 (h04): Commercial Rights + Official Siamese Cat Finale */}
          {activeClipIdx === 3 && (() => {
            const p = spring({ frame: localFrame, fps, config: { damping: 14, stiffness: 150 } });
            return (
              <div style={{ opacity: p, transform: `translateY(${interpolate(p, [0, 1], [28, 0])}px)`, position: "relative" }}>
                <div style={{ background: "#FFFFFF", border: "4.5px solid #111827", borderRadius: 28, padding: "42px 44px", boxShadow: "12px 12px 0 #111827" }}>
                  <div style={{ fontSize: 54, fontWeight: 900, color: "#111827", lineHeight: 1.2 }}>
                    直接搜「<span style={{ color: "#2563EB" }}>MELO 音乐</span>」
                  </div>
                  <div style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 20, fontSize: 34, fontWeight: 800, color: "#1F2937" }}>
                    <div>✓ 每日零点自动送免费积分</div>
                    <div>✓ 月卡 58 元 · 完整商用版权发行</div>
                    <div>✓ 手机 / 电脑全端互通无阉割</div>
                  </div>
                </div>
                <Img
                  src={staticFile("brand/cat-front-cutout.png")}
                  style={{
                    position: "absolute",
                    right: 12,
                    bottom: -68,
                    width: 240,
                    height: 240,
                    objectFit: "contain",
                    filter: "drop-shadow(0 12px 18px rgba(0,0,0,0.22))",
                  }}
                />
              </div>
            );
          })()}
        </div>
      )}

      {/* SPLIT-LINE SUBTITLE STRIP (crisp single line right at split boundary) */}
      {!isBridge && activeSub && (
        <div
          style={{
            position: "absolute",
            top: 766,
            left: 44,
            right: 44,
            display: "flex",
            justifyContent: "center",
            zIndex: 40,
            pointerEvents: "none",
          }}
        >
          <div
            style={{
              background: "#111827",
              color: "#FEF08A",
              border: "4px solid #FFFFFF",
              borderRadius: 16,
              padding: "12px 30px",
              fontSize: 38,
              fontWeight: 900,
              textAlign: "center",
              boxShadow: "0 10px 26px rgba(0,0,0,0.35)",
              letterSpacing: "0.02em",
            }}
          >
            {activeSub}
          </div>
        </div>
      )}

      {/* FULLSCREEN MIDNIGHT VINYL BRIDGE (Authentic MELO song《山海之间》) */}
      {isBridge && bridgeSeg && (
        <Sequence from={bridgeSeg.startFrame} durationInFrames={bridgeSeg.durationFrames}>
          <MidnightVinylStage
            coverSrc="brand/cover-shanhai.jpg"
            songTitle="《山海之间》"
            lyricLine="人机共创国风原声 · 支持 12 分轨无损 WAV 导出"
            caption="▶ MELO 真实生成原声"
            vertical={true}
            accentGlow="rgba(251, 146, 60, 0.28)"
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/** 01 配套原创 4 尺寸杂志风真人封面（零元数据废话、零价格标签、主标题稳落安全区） */
export const Ep2101Cover: React.FC<{ episode: Ep2101Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  const imgSrc = episode.presenterCutoutFile || episode.presenterLocalFile || "h3/h3-split-suno61/presenter_cutout.png";
  const isCutout = imgSrc.endsWith(".png");

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#FAF5EB",
        backgroundImage: "radial-gradient(rgba(15,23,42,0.09) 1.5px, transparent 1.5px)",
        backgroundSize: "30px 30px",
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      {/* Warm color block backdrop behind presenter */}
      <div
        style={{
          position: "absolute",
          right: isVert ? -80 : -60,
          bottom: isVert ? 120 : -60,
          width: isVert ? 760 : 880,
          height: isVert ? 760 : 880,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(251,191,36,0.36) 0%, rgba(251,191,36,0) 70%)",
        }}
      />

      {/* Presenter Cutout */}
      <Img
        src={staticFile(imgSrc)}
        style={{
          position: "absolute",
          left: isVert ? "50%" : undefined,
          right: isVert ? undefined : -40,
          bottom: 0,
          width: isVert ? 1040 : 1060,
          height: isVert ? 860 : 860,
          transform: isVert ? "translateX(-50%)" : undefined,
          objectFit: isCutout ? "contain" : "cover",
          objectPosition: "bottom center",
          filter: isCutout ? "drop-shadow(0 16px 32px rgba(15,23,42,0.22))" : undefined,
        }}
      />

      {/* Clean high-impact hook headline strictly inside safe zone */}
      <div
        style={{
          position: "absolute",
          left: isVert ? 68 : 100,
          right: isVert ? 68 : 760,
          top: isVert ? 250 : "50%",
          transform: isVert ? "none" : "translateY(-50%)",
          zIndex: 5,
        }}
      >
        <div
          style={{
            fontSize: isVert ? 86 : 92,
            fontWeight: 900,
            color: "#111827",
            lineHeight: 1.16,
            letterSpacing: "-0.01em",
            textShadow: "0 4px 0 rgba(255,255,255,0.9)",
          }}
        >
          Suno 给歌打
          <br />
          <span style={{ color: "#DC2626" }}>「纯AI」标？</span>
        </div>
        <div
          style={{
            marginTop: 28,
            display: "inline-block",
            background: "#111827",
            color: "#FDE047",
            padding: isVert ? "16px 32px" : "18px 36px",
            borderRadius: 18,
            fontSize: isVert ? 54 : 56,
            fontWeight: 900,
            boxShadow: "10px 10px 0 #2563EB",
          }}
        >
          这样改才算你写的
        </div>
      </div>
    </AbsoluteFill>
  );
};
