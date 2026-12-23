import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AppWindowFrame,
  CreatorSpecNote,
  DEVLOG_MONO,
  DEVLOG_PALETTE,
  DEVLOG_SANS,
  DEVLOG_SERIF,
  DesktopEnvironment,
  DevlogSubtitle,
  GameRuntimeStage,
  LiveAudioBars,
  PrecisionCallout,
  SpotlightZoomStage,
} from "../components/DevlogWorkbenchPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface DevlogCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface Orig09Episode {
  id: string;
  fps?: number;
  cues: DevlogCue[];
}

export type Orig09Props = { [key: string]: unknown; episode: Orig09Episode };

// 在 c07_showcase 后额外保留 8.0 秒纯游戏实机 + 100% 真 MELO《青石巷谣》无旁白沉浸试听
const EXTRA_SHOWCASE_FRAMES = 240;

export function computeOrig09Timeline(episode: Orig09Episode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments = cues.map((c, idx) => {
    const baseFrames = c.totalFrames || Math.round((c.durationSec || 6) * fps);
    const extra = idx === 6 ? EXTRA_SHOWCASE_FRAMES : 0; // c07_showcase
    const start = cursor;
    const duration = baseFrames + extra;
    cursor += duration;
    return {
      ...c,
      startFrame: start,
      voiceFrames: baseFrames,
      speakingFrames: c.speakingFrames || Math.round((c.durationSec || 5.5) * fps),
      durationFrames: duration,
    };
  });
  return {
    segments,
    totalFrames: Math.max(cursor, 300),
  };
}

/**
 * 仅用于第 2 幕痛点对照：简洁直观还原“本地开源模型部署”复杂节点与漫长等待（非 MELO 界面）
 */
const LocalDeployPainCard: React.FC<{ localFrame: number }> = ({ localFrame }) => {
  const pct = interpolate(localFrame, [0, 260], [18, 29], { extrapolateRight: "clamp" });
  const dots = ".".repeat((Math.floor(localFrame / 15) % 3) + 1);
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#11151E",
        backgroundImage:
          "radial-gradient(rgba(148,163,184,0.16) 1px, transparent 1px)",
        backgroundSize: "24px 24px",
        padding: 36,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        fontFamily: DEVLOG_MONO,
        color: "#E2E8F0",
      }}
    >
      {/* 顶部模拟复杂节点连线图 */}
      <div style={{ display: "flex", gap: 22, alignItems: "stretch", flex: 1 }}>
        {/* 左侧模型加载节点 */}
        <div
          style={{
            flex: 1,
            backgroundColor: "#1B2230",
            borderRadius: 12,
            border: "1px solid rgba(148,163,184,0.22)",
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ fontSize: 15, color: "#94A3B8", fontWeight: 700 }}>● Load Checkpoints (Local)</div>
          <div style={{ padding: "10px 12px", borderRadius: 8, backgroundColor: "#0F141D", fontSize: 14, color: "#FDE68A" }}>
            music_model_xl_sft.safetensors (14.2 GB)
          </div>
          <div style={{ padding: "10px 12px", borderRadius: 8, backgroundColor: "#0F141D", fontSize: 14, color: "#93C5FD" }}>
            text_encoder_dual_clip.bin (4.8 GB)
          </div>
          <div style={{ padding: "10px 12px", borderRadius: 8, backgroundColor: "#0F141D", fontSize: 14, color: "#C4B5FD" }}>
            audio_vae_v1.5.safetensors (1.4 GB)
          </div>
          <div style={{ marginTop: "auto", fontSize: 14, color: "#FDA4AF" }}>
            ⚠ CUDA VRAM Usage: 7.8 / 8.0 GB
          </div>
        </div>

        {/* 中间繁琐英文参数节点 */}
        <div
          style={{
            flex: 1.35,
            backgroundColor: "#1B2230",
            borderRadius: 12,
            border: "1px solid rgba(244,63,94,0.4)",
            padding: 18,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ fontSize: 15, color: "#FDA4AF", fontWeight: 700 }}>● TextEncodeAudioPrompt (EN Only)</div>
          <div
            style={{
              padding: 12,
              borderRadius: 8,
              backgroundColor: "#0F141D",
              fontSize: 14,
              lineHeight: 1.5,
              color: "#CBD5E1",
            }}
          >
            &quot;xianxia peaceful guzheng pentatonic, tempo 76 BPM, 4/4, A major, no vocals, ambient reverb...&quot;
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 4 }}>
            {[
              ["BPM", "76"],
              ["Time Signature", "4/4"],
              ["Key Scale", "A major"],
              ["CFG Scale", "2.20"],
              ["Steps", "50"],
              ["Duration", "120.0s"],
            ].map(([k, v]) => (
              <div
                key={k}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  padding: "7px 10px",
                  borderRadius: 6,
                  backgroundColor: "#0F141D",
                  fontSize: 13,
                }}
              >
                <span style={{ color: "#94A3B8" }}>{k}</span>
                <span style={{ color: "#F8FAFC", fontWeight: 700 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 底部漫长推理进度条 */}
      <div
        style={{
          marginTop: 22,
          padding: "16px 20px",
          borderRadius: 12,
          backgroundColor: "#0D1119",
          border: "1px solid rgba(244,63,94,0.35)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 16, marginBottom: 10 }}>
          <span style={{ color: "#FDA4AF", fontWeight: 700 }}>Sampling Audio Latent{dots}</span>
          <span style={{ color: "#FDE68A" }}>预计剩余：11 分 42 秒 ({pct.toFixed(0)}%)</span>
        </div>
        <div style={{ height: 10, borderRadius: 6, backgroundColor: "#1E293B", overflow: "hidden" }}>
          <div
            style={{
              width: `${pct}%`,
              height: "100%",
              background: "linear-gradient(90deg, #F43F5E, #FB7185)",
              borderRadius: 6,
            }}
          />
        </div>
      </div>
    </div>
  );
};

export const Orig09ADevlogBgm: React.FC<Orig09Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { segments, totalFrames } = computeOrig09Timeline(episode, fps);

  const s0 = segments[0]; // c01_hook
  const s1 = segments[1]; // c02_pain
  const s2 = segments[2]; // c03_pivot
  const s3 = segments[3]; // c04_mindset
  const s4 = segments[4]; // c05_plans
  const s5 = segments[5]; // c06_generate
  const s6 = segments[6]; // c07_showcase (+8.0s pure MELO audio!)
  const s7 = segments[7]; // c08_export
  const s8 = segments[8]; // c09_outro

  // 当前有效字幕（只在配音说话期间显示，纯音乐实听 8 秒完全撤掉字幕让画面纯净！）
  const activeCue = segments.find(
    (seg) => frame >= seg.startFrame && frame < seg.startFrame + seg.speakingFrames + 4,
  );

  // MELO 真曲《青石巷谣》音量包络：从 s6 开始响起，s6 后半段全音量 0.94 绽放，s7 导出讲干货压低到 0.22，s8 收尾略微抬升
  const meloStart = s6 ? s6.startFrame : 1460;
  const showcasePureStart = s6 ? s6.startFrame + s6.speakingFrames : 1630;
  const exportStart = s7 ? s7.startFrame : 1870;
  const outroVoiceEnd = s8 ? s8.startFrame + s8.speakingFrames : totalFrames - 24;

  const meloVolume = (localFrame: number) => {
    const absF = meloStart + localFrame;
    if (absF < meloStart + 18) {
      return interpolate(absF, [meloStart, meloStart + 18], [0.05, 0.36], { extrapolateRight: "clamp" });
    }
    if (absF < showcasePureStart - 8) {
      return 0.36;
    }
    if (absF < showcasePureStart + 14) {
      return interpolate(absF, [showcasePureStart - 8, showcasePureStart + 14], [0.36, 0.94], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (absF < exportStart - 16) {
      return 0.94;
    }
    if (absF < exportStart + 10) {
      return interpolate(absF, [exportStart - 16, exportStart + 10], [0.94, 0.22], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (absF < outroVoiceEnd) {
      return 0.24;
    }
    return interpolate(absF, [outroVoiceEnd, totalFrames - 18, totalFrames], [0.24, 0.62, 0.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  return (
    <AbsoluteFill style={{ backgroundColor: DEVLOG_PALETTE.bgDeep }}>
      {/* ==================== 音轨 1：前半段极客桌面极轻铺底 BGM（到 s6 彻底静音让给 MELO 真曲） ==================== */}
      {s6 ? (
        <Sequence from={0} durationInFrames={s6.startFrame}>
          <Audio
            src={staticFile("sfx/tactical_bgm.wav")}
            loop
            volume={(f) => {
              const fadeOutStart = Math.max(0, s6.startFrame - 24);
              if (f >= fadeOutStart) {
                return interpolate(f, [fadeOutStart, s6.startFrame], [0.13, 0], { extrapolateRight: "clamp" });
              }
              return interpolate(f, [0, 20], [0.04, 0.13], { extrapolateRight: "clamp" });
            }}
          />
        </Sequence>
      ) : null}

      {/* ==================== 音轨 2：100% 现场真生成 MELO 纯器乐《青石巷谣》 ==================== */}
      {s6 ? (
        <Sequence from={s6.startFrame} durationInFrames={totalFrames - s6.startFrame}>
          <Audio
            src={staticFile("music/melo-custom/qingshi_xiangyao.m4a")}
            startFrom={Math.round(21.5 * fps)}
            volume={meloVolume}
          />
        </Sequence>
      ) : null}

      {/* ==================== 音轨 3：逐句 Seed-TTS 3.0 独立开发者男声旁白 ==================== */}
      {segments.map((seg) =>
        seg.audioFile ? (
          <Sequence key={seg.id} from={seg.startFrame} durationInFrames={seg.voiceFrames}>
            <Audio src={staticFile(seg.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* ==================== 音轨 4：克制极客桌面操作微拟音 ==================== */}
      {s1 ? (
        <Sequence from={s1.startFrame + 8} durationInFrames={25}>
          <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.28} />
        </Sequence>
      ) : null}
      {s2 ? (
        <Sequence from={s2.startFrame + 6} durationInFrames={25}>
          <Audio src={staticFile("sfx/pan.wav")} volume={0.32} />
        </Sequence>
      ) : null}
      {s3 ? (
        <>
          <Sequence from={s3.startFrame + 40} durationInFrames={20}>
            <Audio src={staticFile("sfx/marker.wav")} volume={0.34} />
          </Sequence>
          <Sequence from={s3.startFrame + 160} durationInFrames={18}>
            <Audio src={staticFile("sfx/click.wav")} volume={0.42} />
          </Sequence>
        </>
      ) : null}
      {s4 ? (
        <>
          <Sequence from={s4.startFrame + 28} durationInFrames={20}>
            <Audio src={staticFile("sfx/marker.wav")} volume={0.32} />
          </Sequence>
          <Sequence from={s4.startFrame + 100} durationInFrames={20}>
            <Audio src={staticFile("sfx/marker.wav")} volume={0.32} />
          </Sequence>
          <Sequence from={s4.startFrame + 178} durationInFrames={18}>
            <Audio src={staticFile("sfx/click.wav")} volume={0.42} />
          </Sequence>
        </>
      ) : null}
      {s5 ? (
        <Sequence from={s5.startFrame + 108} durationInFrames={25}>
          <Audio src={staticFile("sfx/sparkle.wav")} volume={0.28} />
        </Sequence>
      ) : null}
      {s7 ? (
        <Sequence from={s7.startFrame + 24} durationInFrames={20}>
          <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.3} />
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 1（c01_hook）：全屏独立游戏冷开场 → 收缩回暗色开发者桌面痛点
         ======================================================================== */}
      {s0 ? (
        <Sequence from={s0.startFrame} durationInFrames={s0.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s0.startFrame);
            const shrink = spring({ frame: Math.max(0, lf - 66), fps, config: { damping: 18, stiffness: 110 } });
            const isDesk = lf >= 66;
            const winScale = interpolate(shrink, [0, 1], [1.0, 0.72]);
            const winX = interpolate(shrink, [0, 1], [0, -210]);
            const winY = interpolate(shrink, [0, 1], [0, -14]);
            const noteOp = interpolate(lf, [84, 102], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="CloudpeakTavern · Devlog"
                rightBadge="Audio Pipeline"
              >
                {/* 游戏预览窗口从全屏丝滑缩回桌面左侧 */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transform: isDesk ? `translate(${winX}px, ${winY}px) scale(${winScale})` : "scale(1)",
                  }}
                >
                  <div
                    style={{
                      width: 1920,
                      height: 1046,
                      borderRadius: isDesk ? 20 : 0,
                      overflow: "hidden",
                      border: isDesk ? "2px solid rgba(251,191,36,0.45)" : "none",
                      boxShadow: isDesk ? "0 36px 90px rgba(0,0,0,0.72)" : "none",
                      position: "relative",
                    }}
                  >
                    <GameRuntimeStage
                      mode="title"
                      bgImage="art/orig09a_game_title.jpg"
                      showWaveform={false}
                    />
                  </div>
                </div>

                {/* 右侧浮现独立开发者配乐痛点卡 */}
                {lf >= 82 ? (
                  <div
                    style={{
                      position: "absolute",
                      right: 54,
                      top: 168,
                      width: 470,
                      opacity: noteOp,
                      transform: `translateX(${interpolate(noteOp, [0, 1], [32, 0])}px)`,
                    }}
                  >
                    <CreatorSpecNote
                      title="个人独游配乐 · 两大现实难题"
                      accent={DEVLOG_PALETTE.calloutRed}
                      items={[
                        { label: "商业外包定制", value: "¥3,000–8,000 / 首", strike: true },
                        { label: "网盘免费曲库", value: "极易撞车 / 商用维权", strike: true },
                        { label: "自己动手写", value: "零乐理不会编曲" },
                      ]}
                    />
                  </div>
                ) : null}
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 2（c02_pain）：本地开源部署高门槛对照 + 左上角硬核同行配置批注
         ======================================================================== */}
      {s1 ? (
        <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s1.startFrame);
            const pop = spring({ frame: lf, fps, config: { damping: 18, stiffness: 130 } });
            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="Local Audio Node Workflow"
                rightBadge="VRAM 97% · Local GPU"
              >
                {/* 右侧本地节点复杂工作流窗口 */}
                <div
                  style={{
                    position: "absolute",
                    right: 56,
                    top: 64,
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <AppWindowFrame
                    title="本地开源文生音乐工作流"
                    address="localhost:8188 / audio_sft_workflow"
                    accentColor={DEVLOG_PALETTE.calloutRed}
                    width={1220}
                    height={800}
                  >
                    <LocalDeployPainCard localFrame={lf} />
                  </AppWindowFrame>
                </div>

                {/* 致敬原片 0:48 左上角「我的电脑配置」大字硬核批注卡 */}
                <div style={{ position: "absolute", left: 56, top: 108, width: 540 }}>
                  <CreatorSpecNote
                    title="本地跑开源模型 · 实测门槛"
                    accent={DEVLOG_PALETTE.calloutRed}
                    items={[
                      { label: "硬件显卡", value: "RTX 5070 8G 起", strike: lf > 55 },
                      { label: "模型体积", value: "首次下载 ~20 GB", strike: lf > 85 },
                      { label: "提示词门槛", value: "英文 + BPM / 调式", strike: lf > 125 },
                      { label: "单曲耗时", value: "8–13 分钟 / 首", strike: lf > 165 },
                    ]}
                  />
                </div>
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 3（c03_pivot）：切入真实 h.51melo.com 网页端 + 每日免费 50 积分
         ======================================================================== */}
      {s2 ? (
        <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s2.startFrame);
            const enter = spring({ frame: lf, fps, config: { damping: 18, stiffness: 120 } });
            const zoom = interpolate(lf, [10, 180], [1.08, 1.24], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
            const freeCardPop = spring({ frame: Math.max(0, lf - 72), fps, config: { damping: 16, stiffness: 140 } });

            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="MELO 音乐 · 网页创作台"
                rightBadge="Browser Native · 0 GPU"
              >
                {/* 居中偏左：100% 真实 h.51melo.com 桌面浏览器窗口 */}
                <div
                  style={{
                    position: "absolute",
                    left: 56,
                    top: 52,
                    transform: `translateY(${interpolate(enter, [0, 1], [30, 0])}px)`,
                    opacity: enter,
                  }}
                >
                  <AppWindowFrame
                    title="MELO 音乐 — 一句话 AI 写歌"
                    address="https://h.51melo.com/"
                    accentColor={DEVLOG_PALETTE.jade}
                    width={1260}
                    height={820}
                  >
                    <SpotlightZoomStage
                      imageSrc="real_ui/orig09a_melo_filled.png"
                      scale={zoom}
                      originX={50}
                      originY={36}
                    />
                  </AppWindowFrame>
                </div>

                {/* 右上角：零门槛对比参数卡 */}
                <div style={{ position: "absolute", right: 54, top: 64, width: 510 }}>
                  <CreatorSpecNote
                    title="换用 MELO 网页端 · 实测"
                    accent={DEVLOG_PALETTE.jade}
                    items={[
                      { label: "显卡 / 模型", value: "0 GB · 打开即用", highlight: true },
                      { label: "语言输入", value: "纯中文大白话", highlight: true },
                      { label: "每日免费体验", value: "零点重置 50 积分", highlight: true },
                    ]}
                  />
                </div>

                {/* 右下角：100% 真实每日 50 积分弹窗卡片展示 */}
                {lf >= 70 ? (
                  <div
                    style={{
                      position: "absolute",
                      right: 118,
                      top: 392,
                      width: 380,
                      height: 465,
                      borderRadius: 18,
                      overflow: "hidden",
                      border: "2px solid rgba(45, 212, 191, 0.55)",
                      boxShadow: "0 24px 60px rgba(0,0,0,0.65)",
                      transform: `translateY(${interpolate(freeCardPop, [0, 1], [36, 0])}px) scale(${interpolate(freeCardPop, [0, 1], [0.92, 1])})`,
                      opacity: freeCardPop,
                    }}
                  >
                    <Img
                      src={staticFile("real_ui/real_01_daily_free.png")}
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 56%" }}
                    />
                  </div>
                ) : null}
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 4（c04_mindset）：致敬原片核心名场面 —— 左右双窗口实时联动！
         ======================================================================== */}
      {s3 ? (
        <Sequence from={s3.startFrame} durationInFrames={s3.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s3.startFrame);
            const splitPop = spring({ frame: lf, fps, config: { damping: 18, stiffness: 120 } });
            const zoom = interpolate(lf, [22, 95], [1.18, 1.56], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="Dual-Window Workflow · 需求直出"
                rightBadge="Split View"
              >
                {/* 左窗：独立开发者项目场景 + 大白话需求便签 */}
                <div
                  style={{
                    position: "absolute",
                    left: 44,
                    top: 52,
                    transform: `translateX(${interpolate(splitPop, [0, 1], [-40, 0])}px)`,
                    opacity: splitPop,
                  }}
                >
                  <AppWindowFrame
                    title="项目需求便签 · 《仙山杂货铺》"
                    address="notes / bgm_brief.md"
                    accentColor={DEVLOG_PALETTE.amber}
                    width={720}
                    height={820}
                  >
                    <div
                      style={{
                        padding: 24,
                        display: "flex",
                        flexDirection: "column",
                        gap: 18,
                        height: "100%",
                        backgroundColor: "#111726",
                        fontFamily: DEVLOG_SANS,
                      }}
                    >
                      {/* 顶部游戏实景参考缩略图 */}
                      <div
                        style={{
                          height: 295,
                          borderRadius: 12,
                          overflow: "hidden",
                          border: "1px solid rgba(251,191,36,0.35)",
                          position: "relative",
                        }}
                      >
                        <Img
                          src={staticFile("art/orig09a_game_town.jpg")}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                        <div
                          style={{
                            position: "absolute",
                            left: 14,
                            bottom: 12,
                            padding: "5px 12px",
                            borderRadius: 8,
                            backgroundColor: "rgba(9,15,24,0.82)",
                            color: "#FEF3C7",
                            fontSize: 16,
                            fontWeight: 700,
                          }}
                        >
                          目标场景：仙山主界面 &amp; 青石坊市城镇
                        </div>
                      </div>

                      {/* 3 条大白话心法 */}
                      <div
                        style={{
                          padding: "18px 20px",
                          borderRadius: 12,
                          backgroundColor: "rgba(255,255,255,0.04)",
                          border: "1px solid rgba(255,255,255,0.1)",
                          display: "flex",
                          flexDirection: "column",
                          gap: 12,
                        }}
                      >
                        <div style={{ fontSize: 18, fontWeight: 800, color: DEVLOG_PALETTE.amber }}>
                          💡 零乐理写提示词 · 只要说清 3 件事
                        </div>
                        <div style={{ fontSize: 20, color: "#E2E8F0", lineHeight: 1.55 }}>
                          1. <strong style={{ color: "#2DD4BF" }}>用在哪里</strong>：休闲国风修真独立游戏城镇循环
                        </div>
                        <div style={{ fontSize: 20, color: "#E2E8F0", lineHeight: 1.55 }}>
                          2. <strong style={{ color: "#2DD4BF" }}>什么氛围</strong>：古筝、竹笛、山水清泉、悠闲仙气
                        </div>
                        <div style={{ fontSize: 20, color: "#E2E8F0", lineHeight: 1.55 }}>
                          3. <strong style={{ color: "#2DD4BF" }}>底线要求</strong>：纯器乐演奏，不要人声和歌词
                        </div>
                      </div>

                      <div
                        style={{
                          marginTop: "auto",
                          padding: "14px 18px",
                          borderRadius: 10,
                          backgroundColor: "rgba(45, 212, 191, 0.12)",
                          borderLeft: `4px solid ${DEVLOG_PALETTE.jade}`,
                          fontSize: 19,
                          fontWeight: 700,
                          color: "#CCFBF1",
                        }}
                      >
                        不用写英文、不用查 BPM 调式，直接把大白话发给 MELO →
                      </div>
                    </div>
                  </AppWindowFrame>
                </div>

                {/* 右窗：100% 真实 MELO 输入界面 + 统一坐标红框锁定输入框与开始按钮 */}
                <div
                  style={{
                    position: "absolute",
                    right: 44,
                    top: 52,
                    transform: `translateX(${interpolate(splitPop, [0, 1], [40, 0])}px)`,
                    opacity: splitPop,
                  }}
                >
                  <AppWindowFrame
                    title="MELO 音乐 — 中文自然语言输入"
                    address="https://h.51melo.com/"
                    accentColor={DEVLOG_PALETTE.jade}
                    width={1084}
                    height={820}
                  >
                    <SpotlightZoomStage
                      imageSrc="real_ui/orig09a_melo_filled.png"
                      scale={zoom}
                      originX={50}
                      originY={65}
                    >
                      <PrecisionCallout
                        x={34.2}
                        y={58.6}
                        w={31.6}
                        h={16.5}
                        label="中文大白话直接描述场景与纯器乐要求"
                        labelPos="top"
                        delayFrames={36}
                      />
                      <PrecisionCallout
                        x={58.3}
                        y={68.5}
                        w={6.4}
                        h={5.2}
                        color={DEVLOG_PALETTE.jade}
                        label="点击开始"
                        labelPos="bottom"
                        delayFrames={152}
                      />
                    </SpotlightZoomStage>
                  </AppWindowFrame>
                </div>
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 5（c05_plans）：统一坐标光学推镜 + 精准红框/红下划线拆解 MELO 制作人方案
         ======================================================================== */}
      {s4 ? (
        <Sequence from={s4.startFrame} durationInFrames={s4.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s4.startFrame);
            const zoom = interpolate(lf, [0, 42, 230], [1.14, 1.62, 1.68], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="MELO AI 制作人 · 自动方案拆解"
                rightBadge="Auto Arrangement"
              >
                <div style={{ position: "absolute", left: 80, top: 44 }}>
                  <AppWindowFrame
                    title="MELO 对话策划 — 自动生成 3 套配乐方案（方案 C · 青石巷谣）"
                    address="https://h.51melo.com/pages/chat/chatdetail"
                    accentColor={DEVLOG_PALETTE.jade}
                    width={1760}
                    height={840}
                  >
                    <SpotlightZoomStage
                      imageSrc="real_ui/orig09a_melo_plans.png"
                      scale={zoom}
                      originX={50}
                      originY={31}
                    >
                      {/* 红框 1：配器角色分工 */}
                      <PrecisionCallout
                        x={33.8}
                        y={17.5}
                        w={32.2}
                        h={10.2}
                        label="① 自动拆解古筝 / 竹笛 / 古琴 / 木鱼分工"
                        labelPos="top"
                        delayFrames={24}
                      />
                      {/* 红下划线 2：约 88 BPM */}
                      <PrecisionCallout
                        mode="underline"
                        x={34.2}
                        y={33.6}
                        w={26.5}
                        label="② 自动定 88 BPM 律动"
                        delayFrames={96}
                      />
                      {/* 红下划线 3：四小节无缝循环 */}
                      <PrecisionCallout
                        mode="underline"
                        x={34.2}
                        y={44.6}
                        w={24.8}
                        label="③ 四小节无缝循环设计"
                        delayFrames={136}
                      />
                      {/* 绿框 4：就选这个 */}
                      <PrecisionCallout
                        x={59.5}
                        y={51.2}
                        w={6.6}
                        h={4.2}
                        color={DEVLOG_PALETTE.jade}
                        label="一键拍板"
                        labelPos="top"
                        delayFrames={176}
                      />
                    </SpotlightZoomStage>
                  </AppWindowFrame>
                </div>
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 6（c06_generate）：真实蓝图确认 → 64 秒直出 2 版成品《青石巷谣》
         ======================================================================== */}
      {s5 ? (
        <Sequence from={s5.startFrame} durationInFrames={s5.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s5.startFrame);
            const showDone = lf >= 102;
            const zoom = showDone
              ? interpolate(lf, [102, 145], [1.14, 1.38], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
              : interpolate(lf, [0, 85], [1.16, 1.44], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="MELO 音乐 · 极速出曲与对话精修"
                rightBadge={showDone ? "2 Versions Ready · 64s" : "Blueprint Confirmed"}
              >
                <div style={{ position: "absolute", left: 56, top: 48 }}>
                  <AppWindowFrame
                    title={
                      showDone
                        ? "MELO 成品已生成 — 《青石巷谣》纯器乐双版本"
                        : "MELO 制作蓝图 — 自动生成专业英文配器参数"
                    }
                    address="https://h.51melo.com/pages/chat/chatdetail"
                    accentColor={DEVLOG_PALETTE.jade}
                    width={1320}
                    height={830}
                  >
                    {!showDone ? (
                      <SpotlightZoomStage
                        imageSrc="real_ui/orig09a_melo_blueprint.png"
                        scale={zoom}
                        originX={50}
                        originY={36}
                      >
                        <PrecisionCallout
                          x={34.0}
                          y={18.5}
                          w={32.0}
                          h={12.5}
                          label="MELO 自动写好专业英文配器与循环指令"
                          labelPos="top"
                          delayFrames={12}
                        />
                        <PrecisionCallout
                          x={34.2}
                          y={51.8}
                          w={31.6}
                          h={6.0}
                          color={DEVLOG_PALETTE.jade}
                          label="确认生成"
                          labelPos="bottom"
                          delayFrames={48}
                        />
                      </SpotlightZoomStage>
                    ) : (
                      <SpotlightZoomStage
                        imageSrc="real_ui/orig09a_melo_done.png"
                        scale={zoom}
                        originX={50}
                        originY={65}
                      >
                        <PrecisionCallout
                          x={32.8}
                          y={42.2}
                          w={34.4}
                          h={29.4}
                          color={DEVLOG_PALETTE.jade}
                          label="64 秒一次直出 2 版 3 分钟完整纯器乐"
                          labelPos="top"
                          delayFrames={112}
                        />
                        <PrecisionCallout
                          x={31.2}
                          y={83.2}
                          w={37.6}
                          h={11.0}
                          color={DEVLOG_PALETTE.amber}
                          label="不满意随时对话局部精修"
                          labelPos="top"
                          delayFrames={165}
                        />
                      </SpotlightZoomStage>
                    )}
                  </AppWindowFrame>
                </div>

                {/* 右侧实测效率对照卡 */}
                <div style={{ position: "absolute", right: 52, top: 150, width: 455 }}>
                  <CreatorSpecNote
                    title="真实实测耗时对比"
                    accent={showDone ? DEVLOG_PALETTE.jade : DEVLOG_PALETTE.amber}
                    items={[
                      { label: "本地 5070 跑 1 首", value: "8–13 分钟", strike: true },
                      { label: "MELO 本次实测", value: "64 秒 / 出 2 版", highlight: true },
                      { label: "单曲完整时长", value: "3 分 23 秒", highlight: true },
                      { label: "不满意怎么改", value: "多轮对话局部调", highlight: true },
                    ]}
                  />
                </div>
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 7（c07_showcase）：全片最高潮 —— 装进《仙山杂货铺》实机画面沉浸试听真 MELO 原声！
         ======================================================================== */}
      {s6 ? (
        <Sequence from={s6.startFrame} durationInFrames={s6.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s6.startFrame);
            const switchFrame = 175; // 前 5.8s 展示标题屏，后 8.1s 丝滑切入竹林坊市实机！
            const blend = interpolate(lf, [switchFrame - 18, switchFrame + 10], [0, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });

            return (
              <AbsoluteFill>
                {/* 标题屏实装 */}
                <div style={{ position: "absolute", inset: 0, opacity: 1 - blend }}>
                  <GameRuntimeStage
                    mode="title"
                    bgImage="art/orig09a_game_title.jpg"
                    trackLabel="▶ MELO 真实生成原声 · 《青石巷谣》纯器乐"
                    showWaveform={true}
                  />
                </div>
                {/* 坊市竹林实机实装 */}
                {blend > 0 ? (
                  <div style={{ position: "absolute", inset: 0, opacity: blend }}>
                    <GameRuntimeStage
                      mode="gameplay"
                      bgImage="art/orig09a_game_town.jpg"
                      trackLabel="▶ MELO 真实生成原声 · 《青石巷谣》纯器乐"
                      showWaveform={true}
                    />
                  </div>
                ) : null}
              </AbsoluteFill>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 8（c08_export）：100% 真实 MELO 导出面板（无损 WAV / 全分轨 / MIDI + 商用版权）
         ======================================================================== */}
      {s7 ? (
        <Sequence from={s7.startFrame} durationInFrames={s7.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s7.startFrame);
            const zoom = interpolate(lf, [0, 48], [1.14, 1.56], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

            return (
              <DesktopEnvironment
                wallpaperFile="art/orig09a_desk_wallpaper.jpg"
                workspaceTitle="MELO 专业导出 · 进游戏引擎 / DAW"
                rightBadge="WAV · 12 Stems · MIDI"
              >
                <div style={{ position: "absolute", left: 56, top: 48 }}>
                  <AppWindowFrame
                    title="MELO 下载与导出 — 《青石巷谣》"
                    address="https://h.51melo.com/pages/export"
                    accentColor={DEVLOG_PALETTE.jade}
                    width={1260}
                    height={830}
                  >
                    <SpotlightZoomStage
                      imageSrc="real_ui/orig09a_melo_export.png"
                      scale={zoom}
                      originX={50}
                      originY={45}
                    >
                      <PrecisionCallout
                        x={38.2}
                        y={29.6}
                        w={23.6}
                        h={7.6}
                        label="无损 WAV（直接进引擎）"
                        labelPos="top"
                        delayFrames={20}
                      />
                      <PrecisionCallout
                        x={38.2}
                        y={41.6}
                        w={23.6}
                        h={7.8}
                        color={DEVLOG_PALETTE.jade}
                        label="最高 12 分轨拆独立乐器"
                        labelPos="top"
                        delayFrames={78}
                      />
                      <PrecisionCallout
                        x={38.2}
                        y={54.0}
                        w={23.6}
                        h={8.0}
                        color={DEVLOG_PALETTE.amber}
                        label="多乐器 MIDI 工程改旋律"
                        labelPos="top"
                        delayFrames={130}
                      />
                    </SpotlightZoomStage>
                  </AppWindowFrame>
                </div>

                {/* 右侧商用版权与性价比说明卡 */}
                <div style={{ position: "absolute", right: 52, top: 156, width: 515 }}>
                  <CreatorSpecNote
                    title="创作者最关心的交付与版权"
                    accent={DEVLOG_PALETTE.jade}
                    items={[
                      { label: "无损音频", value: "WAV / MP3 一键下载", highlight: true },
                      { label: "二次精修", value: "最高 12 分轨 + MIDI", highlight: true },
                      { label: "商用归属", value: "会员享完整商用版权", highlight: true },
                      { label: "适用范围", value: "游戏 / 视频 / 音乐发行" },
                    ]}
                  />
                </div>
              </DesktopEnvironment>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ========================================================================
          幕 9（c09_outro）：回到暖灯仙山游戏画卷 · 真诚开发者收尾
         ======================================================================== */}
      {s8 ? (
        <Sequence from={s8.startFrame} durationInFrames={s8.durationFrames}>
          {(() => {
            const lf = Math.max(0, frame - s8.startFrame);
            const pop = spring({ frame: lf, fps, config: { damping: 18, stiffness: 110 } });
            const scale = interpolate(lf, [0, s8.durationFrames], [1.02, 1.08], { extrapolateRight: "clamp" });

            return (
              <AbsoluteFill style={{ overflow: "hidden", backgroundColor: "#071018" }}>
                <Img
                  src={staticFile("art/orig09a_game_town.jpg")}
                  style={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    transform: `scale(${scale})`,
                    filter: "brightness(0.55) blur(2px)",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "radial-gradient(circle at center, rgba(7,16,24,0.35) 0%, rgba(5,10,18,0.82) 100%)",
                  }}
                />

                {/* 居中干净收尾总结卡 */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    paddingBottom: 90,
                    transform: `translateY(${interpolate(pop, [0, 1], [24, 0])}px)`,
                    opacity: pop,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "12px 26px",
                      borderRadius: 14,
                      backgroundColor: "rgba(9, 15, 26, 0.78)",
                      border: "1px solid rgba(45, 212, 191, 0.45)",
                      marginBottom: 28,
                    }}
                  >
                    <Img
                      src={staticFile("brand/melo-app.png")}
                      style={{ width: 42, height: 42, borderRadius: 10, objectFit: "contain" }}
                    />
                    <span
                      style={{
                        fontFamily: DEVLOG_SANS,
                        fontSize: 30,
                        fontWeight: 900,
                        color: "#F8FAFC",
                        letterSpacing: 1.2,
                      }}
                    >
                      MELO 音乐
                    </span>
                    <span style={{ color: "rgba(148,163,184,0.5)", fontSize: 24 }}>|</span>
                    <span style={{ fontFamily: DEVLOG_SANS, fontSize: 24, color: DEVLOG_PALETTE.jade, fontWeight: 700 }}>
                      把想法翻译成音乐
                    </span>
                  </div>

                  <div
                    style={{
                      fontFamily: DEVLOG_SERIF,
                      fontSize: 64,
                      fontWeight: 900,
                      color: "#FFFBEB",
                      letterSpacing: 4,
                      textAlign: "center",
                      textShadow: "0 10px 30px rgba(0,0,0,0.75)",
                    }}
                  >
                    不配显卡 · 不懂乐理 · 1 分钟出商用配乐
                  </div>

                  <div
                    style={{
                      marginTop: 28,
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                      padding: "12px 24px",
                      borderRadius: 999,
                      backgroundColor: "rgba(9, 15, 26, 0.72)",
                      border: "1px solid rgba(251, 191, 36, 0.4)",
                    }}
                  >
                    <LiveAudioBars barCount={12} color={DEVLOG_PALETTE.amber} height={22} />
                    <span style={{ fontFamily: DEVLOG_SANS, fontSize: 21, color: "#FEF3C7", fontWeight: 700 }}>
                      正在播放：MELO 真实生成原声《青石巷谣》
                    </span>
                  </div>
                </div>
              </AbsoluteFill>
            );
          })()}
        </Sequence>
      ) : null}

      {/* ==================== 全局通透底部字幕（纯音乐 8 秒实听自动退场） ==================== */}
      <DevlogSubtitle text={activeCue?.text} maxCharsPerLine={29} bottomOffset={30} />
    </AbsoluteFill>
  );
};

/**
 * 配套防限流原创封面（反 AI 废话、零元数据、零站外词、零促销价格、原生四画幅适配）
 */
export const Orig09ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is4x3 = ratio === "4:3";

  const mainSize = is9x16 ? 76 : ratio === "3:4" ? 74 : is4x3 ? 74 : 88;
  const subSize = is9x16 ? 34 : ratio === "3:4" ? 32 : is4x3 ? 29 : 34;

  return (
    <AbsoluteFill style={{ backgroundColor: "#08111B", overflow: "hidden" }}>
      {/* 主视觉底图：《仙山杂货铺》夕阳仙山国风画卷 */}
      <Img
        src={staticFile("art/orig09a_game_title.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center center",
          transform: "scale(1.04)",
        }}
      />

      {/* 高级暗调渐变护文字（不脏不糊，保留金霞与仙山通透感） */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(6,13,22,0.52) 0%, rgba(6,13,22,0.72) 48%, rgba(6,13,22,0.58) 100%)"
            : "linear-gradient(90deg, rgba(6,13,22,0.86) 0%, rgba(6,13,22,0.58) 54%, rgba(6,13,22,0.22) 100%)",
        }}
      />

      {/* 横版右侧 / 竖版中下：嵌入一张克制的真实 MELO 导出小窗切片，强化「游戏配乐实战」视觉锚点 */}
      {!isVertical ? (
        <div
          style={{
            position: "absolute",
            right: is4x3 ? 38 : 54,
            bottom: is4x3 ? 58 : 72,
            width: is4x3 ? 450 : 590,
            height: is4x3 ? 325 : 410,
            borderRadius: 18,
            overflow: "hidden",
            border: "2px solid rgba(45, 212, 191, 0.58)",
            boxShadow: "0 28px 65px rgba(0, 0, 0, 0.72)",
            transform: "rotate(-1.8deg)",
            backgroundColor: "#0D121D",
          }}
        >
          <Img
            src={staticFile("real_ui/orig09a_melo_done.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 56%",
              transform: "scale(1.48)",
              transformOrigin: "50% 56%",
            }}
          />
        </div>
      ) : null}

      {/* 主标题安全区：竖版严格居中在 6:7 / 1:1 安全区，横版稳居左侧黄金区 */}
      <div
        style={{
          position: "absolute",
          left: isVertical ? 64 : 84,
          right: isVertical ? 64 : is4x3 ? 520 : 680,
          top: isVertical ? (is9x16 ? 430 : 280) : 0,
          bottom: isVertical ? (is9x16 ? 520 : 280) : 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: isVertical ? "center" : "flex-start",
          textAlign: isVertical ? "center" : "left",
        }}
      >
        <div
          style={{
            fontFamily: DEVLOG_SANS,
            fontSize: mainSize,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.18,
            letterSpacing: 1.5,
            textShadow: "0 8px 32px rgba(0, 0, 0, 0.85)",
          }}
        >
          不配显卡 不懂乐理
        </div>
        <div
          style={{
            marginTop: 14,
            fontFamily: DEVLOG_SANS,
            fontSize: mainSize + 4,
            fontWeight: 900,
            color: "#FDE047",
            lineHeight: 1.16,
            letterSpacing: 1.5,
            textShadow: "0 10px 36px rgba(0, 0, 0, 0.92)",
          }}
        >
          独立游戏商用BGM
        </div>
        <div
          style={{
            marginTop: 10,
            fontFamily: DEVLOG_SANS,
            fontSize: mainSize,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.18,
            letterSpacing: 1.5,
            textShadow: "0 8px 32px rgba(0, 0, 0, 0.85)",
          }}
        >
          我用 MELO 1 分钟搞定
        </div>

        <div
          style={{
            marginTop: 28,
            fontFamily: DEVLOG_SANS,
            fontSize: subSize,
            fontWeight: 700,
            color: "#CCFBF1",
            letterSpacing: 1.2,
            textShadow: "0 4px 18px rgba(0, 0, 0, 0.9)",
          }}
        >
          免下 20G 模型 · 中文直出无损 WAV 与 12 分轨
        </div>

        {/* 竖版在安全区下方温和嵌入真实 MELO 成品预览条 */}
        {isVertical ? (
          <div
            style={{
              marginTop: 42,
              width: "92%",
              height: is9x16 ? 250 : 220,
              borderRadius: 16,
              overflow: "hidden",
              border: "2px solid rgba(45, 212, 191, 0.55)",
              boxShadow: "0 20px 50px rgba(0, 0, 0, 0.68)",
              backgroundColor: "#0D121D",
            }}
          >
            <Img
              src={staticFile("real_ui/orig09a_melo_done.png")}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center 56%",
                transform: "scale(1.52)",
                transformOrigin: "50% 56%",
              }}
            />
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
