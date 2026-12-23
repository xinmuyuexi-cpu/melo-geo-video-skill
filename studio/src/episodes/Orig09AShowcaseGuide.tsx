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
  CinemaFilmLayer,
  EditorialImpactBadge,
  FloatingLyricCard,
  FocusHaloBox,
  GuideCleanSubtitle,
  MobileStepHeader,
  RealMobileStage,
  SHOWCASE_FONT_SANS,
  SHOWCASE_FONT_SERIF,
  SHOWCASE_PALETTE,
  TapRippleCursor,
  type LyricLine,
} from "../components/ShowcaseGuidePrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface ShowcaseCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface Orig09AEpisode {
  id: string;
  fps?: number;
  cues: ShowcaseCue[];
}

export type Orig09AProps = { [key: string]: unknown; episode: Orig09AEpisode };

// 100% real MELO track 《山海之间》 (shanhai.m4a) verified chorus lyrics & timestamps
const SHANHAI_START_SEC = 46.5;
const SHANHAI_LYRICS: LyricLine[] = [
  { sec: 47.0, text: "每逢天色慢慢沉下去" },
  { sec: 51.0, text: "我就想起那道山脊" },
  { sec: 56.0, text: "山在身后 海在眼前" },
  { sec: 60.0, text: "两种乡愁住进同一片天" },
  { sec: 65.0, text: "我把远行写成一封信" },
  { sec: 69.0, text: "寄给山海之间的少年" },
];

const EXTRA_TEASER_FRAMES = 108; // 3.6s pure MELO chorus showcase at end of Act 1 (c04)
const EXTRA_LISTEN_FRAMES = 72; // 2.4s live player listen showcase at Step 3 (c08)
const EXTRA_OUTRO_FRAMES = 96; // 3.2s warm cinematic music ringout at end of Act 3 (c11)

const GUIDE_STEPS = ["1.领积分", "2.一句写歌", "3.试听精修", "4.分轨商用"];

export function computeOrig09Timeline(episode: Orig09AEpisode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments = cues.map((c, idx) => {
    const baseFrames = c.totalFrames || Math.round((c.durationSec || 5) * fps);
    const voiceFrames = c.speakingFrames || baseFrames;
    let extra = 0;
    if (idx === 3) extra = EXTRA_TEASER_FRAMES; // c04_teaser_listen
    if (idx === 7) extra = EXTRA_LISTEN_FRAMES; // c08_step3_listen
    if (idx === 10) extra = EXTRA_OUTRO_FRAMES; // c11_outro_cta
    const startFrame = cursor;
    const durationFrames = baseFrames + extra;
    cursor += durationFrames;
    return {
      ...c,
      startFrame,
      voiceFrames,
      baseFrames,
      durationFrames,
    };
  });

  const act1EndFrame = segments[3]
    ? segments[3].startFrame + segments[3].durationFrames
    : Math.round(27 * fps);
  const act2EndFrame = segments[9]
    ? segments[9].startFrame + segments[9].durationFrames
    : Math.round(76 * fps);

  return {
    segments,
    act1EndFrame,
    act2EndFrame,
    totalFrames: Math.max(cursor, 300),
  };
}

/**
 * 上半屏「传统音乐库找曲踩坑」暗调写实对照卡（替代原片杂乱低清列表）
 */
const StockBgmPainOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slide = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const scrollY = interpolate(frame, [0, 150], [0, -135], {
    extrapolateRight: "clamp",
  });

  const fakeStockItems = [
    { name: "古风大气宏大史诗_03.mp3", tag: "商业授权不明", used: "18.4万人用过" },
    { name: "抖音热门带货燃曲_V2.mp3", tag: "高频撞曲", used: "42.9万人用过" },
    { name: "中国风国潮琵琶节拍.mp3", tag: "仅限个人非商用", used: "27.1万人用过" },
    { name: "茶文化温暖古筝纯音乐.mp3", tag: "副歌节奏对不上", used: "9.6万人用过" },
    { name: "爆款短视频卡点神曲.mp3", tag: "存在版权预警", used: "61.2万人用过" },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 46,
        left: 44,
        right: 44,
        height: 492,
        borderRadius: 28,
        backgroundColor: "rgba(13, 15, 22, 0.90)",
        border: "1.5px solid rgba(255,255,255,0.14)",
        boxShadow: "0 24px 60px rgba(0,0,0,0.58)",
        overflow: "hidden",
        transform: `translateY(${interpolate(slide, [0, 1], [-80, 0])}px)`,
        opacity: interpolate(slide, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
        zIndex: 35,
      }}
    >
      {/* Top fake search bar */}
      <div
        style={{
          padding: "20px 24px 16px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "rgba(255,255,255,0.03)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 12,
              height: 12,
              borderRadius: "50%",
              backgroundColor: SHOWCASE_PALETTE.coral,
            }}
          />
          <span
            style={{
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 24,
              fontWeight: 700,
              color: "rgba(255,255,255,0.75)",
            }}
          >
            通用素材库搜索：国风带货 BGM...
          </span>
        </div>
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 18,
            fontWeight: 700,
            color: SHOWCASE_PALETTE.coral,
            padding: "4px 12px",
            borderRadius: 8,
            backgroundColor: "rgba(251, 113, 133, 0.14)",
          }}
        >
          翻了 20 页还是不搭
        </span>
      </div>

      {/* Scrolling stock list */}
      <div style={{ padding: "14px 22px", overflow: "hidden", height: 416 }}>
        <div style={{ transform: `translateY(${scrollY}px)` }}>
          {fakeStockItems.map((item, idx) => (
            <div
              key={item.name}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "18px 18px",
                marginBottom: 12,
                borderRadius: 16,
                backgroundColor:
                  idx % 2 === 0 ? "rgba(255,255,255,0.045)" : "rgba(255,255,255,0.025)",
                border: "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: SHOWCASE_FONT_SANS,
                    fontSize: 23,
                    fontWeight: 700,
                    color: "rgba(248,245,238,0.88)",
                  }}
                >
                  {item.name}
                </div>
                <div
                  style={{
                    marginTop: 5,
                    fontFamily: SHOWCASE_FONT_SANS,
                    fontSize: 18,
                    color: "rgba(248,245,238,0.45)",
                  }}
                >
                  {item.used}
                </div>
              </div>
              <div
                style={{
                  padding: "6px 14px",
                  borderRadius: 10,
                  backgroundColor: "rgba(251, 113, 133, 0.16)",
                  border: "1px solid rgba(251, 113, 133, 0.42)",
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: 19,
                  fontWeight: 800,
                  color: "#FDA4AF",
                }}
              >
                {item.tag}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * 第二幕暗曜石工作台背景（3:4 教学舞台）
 */
const GuideWorkspaceBackdrop: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 34%, #1E2333 0%, #10131C 58%, #090B10 100%)",
      }}
    >
      {/* Very subtle editorial dot grid */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(rgba(245,184,86,0.12) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
          opacity: 0.35,
        }}
      />
    </AbsoluteFill>
  );
};

/**
 * 第四步专属组件：12 分轨无损 WAV 导出 + 剪辑多轨卡点可视化演示台
 */
const StemsTimelineStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const playheadPct = interpolate(frame, [0, 260], [10, 92], {
    extrapolateRight: "clamp",
  });

  const tracks = [
    {
      name: "视频画面轨 · 3:4 商业短片",
      color: "#F5B856",
      badge: "4 镜卡点",
      type: "video",
    },
    {
      name: "MELO 主唱人声轨 (Vocal.wav)",
      color: "#38BDF8",
      badge: "副歌高潮切入",
      type: "vocal",
    },
    {
      name: "MELO 琵琶民乐轨 (Pipa.wav)",
      color: "#34D399",
      badge: "口播段独立保留",
      type: "inst",
    },
    {
      name: "MELO 鼓点贝斯轨 (Drums.wav)",
      color: "#A78BFA",
      badge: "精准踩点转场",
      type: "drums",
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 124,
        left: 44,
        right: 44,
        bottom: 162,
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      {/* Top Summary Banner */}
      <div
        style={{
          padding: "24px 28px",
          borderRadius: 24,
          backgroundColor: "rgba(18, 22, 34, 0.92)",
          border: `1.5px solid ${SHOWCASE_PALETTE.borderAmber}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          boxShadow: "0 18px 46px rgba(0,0,0,0.4)",
        }}
      >
        <div>
          <div
            style={{
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 34,
              fontWeight: 900,
              color: SHOWCASE_PALETTE.ivory,
            }}
          >
            最高 12 分轨无损 WAV 导出
          </div>
          <div
            style={{
              marginTop: 6,
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 22,
              fontWeight: 600,
              color: SHOWCASE_PALETTE.amberSoft,
            }}
          >
            纯伴奏 · 独立人声 · 多乐器分轨 + MIDI 直接进剪辑
          </div>
        </div>
        <div
          style={{
            padding: "10px 18px",
            borderRadius: 14,
            backgroundColor: "rgba(52, 211, 153, 0.16)",
            border: "1.5px solid rgba(52, 211, 153, 0.55)",
            color: "#6EE7B7",
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 900,
            flexShrink: 0,
          }}
        >
          WAV 48kHz
        </div>
      </div>

      {/* Multi-track NLE Timeline visual */}
      <div
        style={{
          flex: 1,
          borderRadius: 28,
          backgroundColor: "rgba(12, 15, 22, 0.94)",
          border: "1.5px solid rgba(255,255,255,0.12)",
          padding: "24px 24px 22px",
          position: "relative",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          boxShadow: "0 24px 60px rgba(0,0,0,0.52)",
        }}
      >
        {/* Time ruler */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            paddingBottom: 12,
            borderBottom: "1px solid rgba(255,255,255,0.1)",
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: 18,
            color: "rgba(255,255,255,0.45)",
          }}
        >
          <span>00:00</span>
          <span>00:08 口播降人声</span>
          <span>00:16 副歌全轨卡点</span>
          <span>00:24</span>
        </div>

        {/* Tracks */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-evenly",
            gap: 14,
            marginTop: 12,
            position: "relative",
          }}
        >
          {tracks.map((tr, ti) => {
            const ent = spring({
              frame: Math.max(0, frame - ti * 8),
              fps,
              config: { damping: 16, stiffness: 150 },
            });
            return (
              <div
                key={tr.name}
                style={{
                  transform: `translateX(${interpolate(ent, [0, 1], [-36, 0])}px)`,
                  opacity: interpolate(ent, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginBottom: 8,
                  }}
                >
                  <span
                    style={{
                      fontFamily: SHOWCASE_FONT_SANS,
                      fontSize: 21,
                      fontWeight: 700,
                      color: SHOWCASE_PALETTE.ivory,
                    }}
                  >
                    {tr.name}
                  </span>
                  <span
                    style={{
                      fontFamily: SHOWCASE_FONT_SANS,
                      fontSize: 17,
                      fontWeight: 700,
                      color: tr.color,
                      padding: "3px 10px",
                      borderRadius: 8,
                      backgroundColor: `${tr.color}20`,
                    }}
                  >
                    {tr.badge}
                  </span>
                </div>

                {/* Track clip bar */}
                <div
                  style={{
                    height: tr.type === "video" ? 114 : 88,
                    borderRadius: 14,
                    backgroundColor: `${tr.color}16`,
                    border: `1.5px solid ${tr.color}66`,
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    padding: tr.type === "video" ? 6 : "0 12px",
                    gap: tr.type === "video" ? 8 : 4,
                  }}
                >
                  {tr.type === "video" ? (
                    [
                      "art/orig09a_scene1_mist_mountain.jpg",
                      "art/orig09a_scene2_roast_tea.jpg",
                      "art/orig09a_scene3_pour_tea.jpg",
                      "art/orig09a_scene4_sea_lantern.jpg",
                    ].map((img) => (
                      <div
                        key={img}
                        style={{
                          flex: 1,
                          height: "100%",
                          borderRadius: 10,
                          overflow: "hidden",
                        }}
                      >
                        <Img
                          src={staticFile(img)}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      </div>
                    ))
                  ) : (
                    Array.from({ length: 44 }).map((_, bi) => {
                      const isChorus = bi >= 22;
                      const amp =
                        tr.type === "vocal" && !isChorus
                          ? 0.16
                          : 0.35 +
                            Math.abs(Math.sin(bi * 0.72 + ti * 2.1 + frame * 0.04)) * 0.62;
                      return (
                        <div
                          key={bi}
                          style={{
                            flex: 1,
                            height: `${Math.round(amp * 76)}%`,
                            borderRadius: 3,
                            backgroundColor: tr.color,
                            opacity: tr.type === "vocal" && !isChorus ? 0.3 : 0.88,
                          }}
                        />
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}

          {/* Animated Playhead line */}
          <div
            style={{
              position: "absolute",
              top: -16,
              bottom: -10,
              left: `${playheadPct}%`,
              width: 3,
              backgroundColor: "#FFFFFF",
              boxShadow: "0 0 14px rgba(245,184,86,0.9)",
              zIndex: 20,
            }}
          >
            <div
              style={{
                position: "absolute",
                top: -6,
                left: -7,
                width: 17,
                height: 17,
                borderRadius: "50%",
                backgroundColor: SHOWCASE_PALETTE.amber,
                border: "2px solid #FFFFFF",
              }}
            />
          </div>
        </div>
      </div>

      {/* Bottom pro tip strip */}
      <div
        style={{
          display: "flex",
          gap: 14,
        }}
      >
        {[
          { k: "口播不打架", v: "单关主唱轨留伴奏" },
          { k: "高潮秒卡点", v: "鼓点波形一眼对齐" },
          { k: "二创空间大", v: "WAV + MIDI 全格式" },
        ].map((card) => (
          <div
            key={card.k}
            style={{
              flex: 1,
              padding: "16px 18px",
              borderRadius: 18,
              backgroundColor: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
            }}
          >
            <div
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 22,
                fontWeight: 800,
                color: SHOWCASE_PALETTE.amber,
              }}
            >
              {card.k}
            </div>
            <div
              style={{
                marginTop: 4,
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 18,
                color: SHOWCASE_PALETTE.muted,
              }}
            >
              {card.v}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * 第四步后半段：清晰透明的会员商用版权与多平台合规适用卡
 */
const CopyrightClearStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const items = [
    {
      num: "01",
      title: "会员拥有清晰完整商用版权",
      desc: "带货短片、品牌宣传片、文旅 Vlog 直接商用配乐，告别侵权焦虑",
    },
    {
      num: "02",
      title: "支持主流社媒与音乐平台发行",
      desc: "抖音 · 小红书 · B站 · 视频号，以及 QQ音乐 · 网易云 · 汽水音乐合规发行",
    },
    {
      num: "03",
      title: "纯国产合规 · 免费体验门槛低",
      desc: "每日打开自动重置免费积分，月卡 58 元覆盖全端同步创作",
    },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 132,
        left: 48,
        right: 48,
        bottom: 170,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 24,
      }}
    >
      <div style={{ textAlign: "center", marginBottom: 8 }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "8px 20px",
            borderRadius: 999,
            backgroundColor: "rgba(52, 211, 153, 0.14)",
            border: "1px solid rgba(52, 211, 153, 0.45)",
            color: "#6EE7B7",
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            marginBottom: 14,
          }}
        >
          ✓ 商用归属清晰透明
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 48,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.22,
          }}
        >
          写出来就能放心发
        </div>
      </div>

      {items.map((it, i) => {
        const p = spring({
          frame: Math.max(0, frame - i * 14),
          fps,
          config: { damping: 15, stiffness: 150 },
        });
        return (
          <div
            key={it.num}
            style={{
              padding: "28px 30px",
              borderRadius: 24,
              backgroundColor: "rgba(18, 22, 34, 0.90)",
              border: "1.5px solid rgba(245, 184, 86, 0.28)",
              boxShadow: "0 18px 42px rgba(0,0,0,0.42)",
              display: "flex",
              alignItems: "flex-start",
              gap: 22,
              transform: `translateY(${interpolate(p, [0, 1], [32, 0])}px)`,
              opacity: interpolate(p, [0, 0.55], [0, 1], { extrapolateRight: "clamp" }),
            }}
          >
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 16,
                backgroundColor: "rgba(245, 184, 86, 0.16)",
                border: "1.5px solid rgba(245, 184, 86, 0.52)",
                color: SHOWCASE_PALETTE.amber,
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 26,
                fontWeight: 900,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {it.num}
            </div>
            <div style={{ flex: 1 }}>
              <div
                style={{
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: 30,
                  fontWeight: 800,
                  color: SHOWCASE_PALETTE.ivory,
                }}
              >
                {it.title}
              </div>
              <div
                style={{
                  marginTop: 8,
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: 22,
                  fontWeight: 500,
                  color: SHOWCASE_PALETTE.muted,
                  lineHeight: 1.48,
                }}
              >
                {it.desc}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const Orig09AShowcaseGuide: React.FC<Orig09AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeOrig09Timeline(episode, fps);
  const segs = tl.segments;

  const s0 = segs[0]; // c01_hook_bgm
  const s1 = segs[1]; // c02_pain_three
  const s2 = segs[2]; // c03_concept_intro
  const s3 = segs[3]; // c04_teaser_listen (+3.6s pure chorus)
  const s4 = segs[4]; // c05_step1_open
  const s5 = segs[5]; // c06_step1_input
  const s6 = segs[6]; // c07_step2_refine
  const s7 = segs[7]; // c08_step3_listen (+2.4s live listen)
  const s8 = segs[8]; // c09_step4_stems
  const s9 = segs[9]; // c10_step4_copyright
  const s10 = segs[10]; // c11_outro_cta (+3.2s ringout)

  // Real music timestamps for FloatingLyricCard
  const act1MusicSec = SHANHAI_START_SEC + frame / fps;
  const act3LocalSec = s10 ? Math.max(0, (frame - s10.startFrame) / fps) : 0;
  const act3MusicSec = 55.6 + act3LocalSec;

  // Step 3 listen music time
  const step3LocalSec = s7 ? Math.max(0, (frame - s7.startFrame) / fps) : 0;
  const step3MusicSec = 55.5 + step3LocalSec;

  // Active step indicator during Act 2
  let activeStep = 0;
  if (s5 && frame >= s5.startFrame) activeStep = 1;
  if (s7 && frame >= s7.startFrame) activeStep = 2;
  if (s8 && frame >= s8.startFrame) activeStep = 3;

  return (
    <AbsoluteFill style={{ backgroundColor: SHOWCASE_PALETTE.bgDark }}>
      {/* ==================== AUDIO TRACKS ==================== */}

      {/* 1. Spoken narration cues */}
      {segs.map((seg) =>
        seg.audioFile ? (
          <Sequence
            key={`vo-${seg.id}`}
            from={seg.startFrame}
            durationInFrames={seg.durationFrames}
          >
            <Audio src={staticFile(seg.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* 2. Act 1 REAL MELO TRACK 《山海之间》 (46.5s -> ~73.8s) */}
      <Sequence from={0} durationInFrames={tl.act1EndFrame + 15}>
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(SHANHAI_START_SEC * fps)}
          volume={(f) => {
            if (!s3) return 0.35;
            const pureStart = s3.startFrame + s3.voiceFrames;
            const fadeOutStart = tl.act1EndFrame - 12;
            if (f < 15) return interpolate(f, [0, 15], [0.15, 0.36]);
            if (f >= pureStart - 6 && f < fadeOutStart) {
              return interpolate(f, [pureStart - 6, pureStart + 14], [0.36, 0.94], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            if (f >= fadeOutStart) {
              return interpolate(f, [fadeOutStart, tl.act1EndFrame + 12], [0.94, 0], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
            }
            return 0.35;
          }}
        />
      </Sequence>

      {/* 3. Act 2 subtle clean tutorial BGM (ducks out during Step 3 real MELO listen!) */}
      {s4 && s9 && (
        <Sequence
          from={s4.startFrame}
          durationInFrames={tl.act2EndFrame - s4.startFrame}
        >
          <Audio
            src={staticFile("sfx/pop_editorial_bgm.wav")}
            loop
            volume={(localF) => {
              const absF = s4.startFrame + localF;
              if (s7 && absF >= s7.startFrame - 8 && absF <= s7.startFrame + s7.durationFrames + 8) {
                return 0;
              }
              return 0.11;
            }}
          />
        </Sequence>
      )}

      {/* 4. Step 3 live preview REAL MELO TRACK 《山海之间》 chorus */}
      {s7 && (
        <Sequence from={s7.startFrame} durationInFrames={s7.durationFrames + 12}>
          <Audio
            src={staticFile("music/shanhai.m4a")}
            startFrom={Math.round(55.5 * fps)}
            volume={(localF) => {
              const pureStart = s7.voiceFrames;
              const endF = s7.durationFrames;
              if (localF < 12) return interpolate(localF, [0, 12], [0, 0.24]);
              if (localF >= pureStart - 6 && localF < endF - 10) {
                return interpolate(localF, [pureStart - 6, pureStart + 10], [0.24, 0.88], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
              }
              if (localF >= endF - 10) {
                return interpolate(localF, [endF - 10, endF + 10], [0.88, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
              }
              return 0.24;
            }}
          />
        </Sequence>
      )}

      {/* 5. Act 3 Finale REAL MELO TRACK 《山海之间》 full chorus callback */}
      {s10 && (
        <Sequence from={s10.startFrame} durationInFrames={s10.durationFrames}>
          <Audio
            src={staticFile("music/shanhai.m4a")}
            startFrom={Math.round(55.6 * fps)}
            volume={(localF) => {
              const pureStart = s10.voiceFrames;
              const endF = s10.durationFrames;
              if (localF < 14) return interpolate(localF, [0, 14], [0, 0.34]);
              if (localF >= pureStart - 8 && localF < endF - 24) {
                return interpolate(localF, [pureStart - 8, pureStart + 14], [0.34, 0.92], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
              }
              if (localF >= endF - 24) {
                return interpolate(localF, [endF - 24, endF], [0.92, 0], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
              }
              return 0.34;
            }}
          />
        </Sequence>
      )}

      {/* Subtle UI micro-SFX on clicks & step switches */}
      {s4 && (
        <Sequence from={s4.startFrame + 95} durationInFrames={18}>
          <Audio src={staticFile("sfx/click.wav")} volume={0.45} />
        </Sequence>
      )}
      {s5 && (
        <Sequence from={s5.startFrame + 168} durationInFrames={18}>
          <Audio src={staticFile("sfx/click.wav")} volume={0.48} />
        </Sequence>
      )}
      {s6 && (
        <Sequence from={s6.startFrame + 24} durationInFrames={20}>
          <Audio src={staticFile("sfx/pop.wav")} volume={0.35} />
        </Sequence>
      )}
      {s8 && (
        <Sequence from={s8.startFrame + 8} durationInFrames={24}>
          <Audio src={staticFile("sfx/sparkle.wav")} volume={0.32} />
        </Sequence>
      )}

      {/* ==================== VISUAL ACTS ==================== */}

      {/* ACT 1 · C01: Full-bleed Wuyi Tea Mountain Sunrise + Floating Synced Lyric Card */}
      {s0 && (
        <Sequence from={s0.startFrame} durationInFrames={s0.durationFrames}>
          <CinemaFilmLayer
            src="art/orig09a_scene1_mist_mountain.jpg"
            durationFrames={s0.durationFrames}
            zoomFrom={1.03}
            zoomTo={1.12}
            panYFrom={0}
            panYTo={-18}
          />
          <FloatingLyricCard
            coverSrc="brand/cover-shanhai.jpg"
            trackTitle="山海之间"
            trackSubtitle="MELO 真实生成原声"
            lyrics={SHANHAI_LYRICS}
            musicTimeSec={act1MusicSec}
          />
          <GuideCleanSubtitle text={s0.text} voiceFrames={s0.voiceFrames} />
        </Sequence>
      )}

      {/* ACT 1 · C02: Charcoal Tea Roasting + Stock BGM Pain Overlay + 3 Editorial Impact Badges */}
      {s1 && (
        <Sequence from={s1.startFrame} durationInFrames={s1.durationFrames}>
          <CinemaFilmLayer
            src="art/orig09a_scene2_roast_tea.jpg"
            durationFrames={s1.durationFrames}
            zoomFrom={1.04}
            zoomTo={1.12}
            darkenBottom={0.86}
            darkenTop={0.55}
          />
          <StockBgmPainOverlay />
          <div
            style={{
              position: "absolute",
              bottom: 204,
              left: 44,
              right: 44,
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 14,
              zIndex: 42,
            }}
          >
            <EditorialImpactBadge text="怕商用侵权" accent="coral" icon="!" delayFrames={6} />
            <EditorialImpactBadge text="怕满大街撞曲" accent="coral" icon="!" delayFrames={34} />
            <EditorialImpactBadge text="音乐不贴画面" accent="amber" icon="×" delayFrames={66} />
          </div>
          <GuideCleanSubtitle text={s1.text} voiceFrames={s1.voiceFrames} />
        </Sequence>
      )}

      {/* ACT 1 · C03: Amber Tea Pour Macro + Lyric Card + Floating Real MELO Mobile Sneak Peek */}
      {s2 && (
        <Sequence from={s2.startFrame} durationInFrames={s2.durationFrames}>
          <CinemaFilmLayer
            src="art/orig09a_scene3_pour_tea.jpg"
            durationFrames={s2.durationFrames}
            zoomFrom={1.02}
            zoomTo={1.11}
            panYFrom={10}
            panYTo={-14}
          />
          <FloatingLyricCard
            coverSrc="brand/cover-shanhai.jpg"
            trackTitle="山海之间"
            trackSubtitle="MELO 真实生成原声"
            lyrics={SHANHAI_LYRICS}
            musicTimeSec={act1MusicSec}
          />

          {/* Compact real MELO preview pill sliding in mid-segment */}
          <Act1MeloSneakCard />

          <GuideCleanSubtitle text={s2.text} voiceFrames={s2.voiceFrames} />
        </Sequence>
      )}

      {/* ACT 1 · C04: Sea Lantern Twilight + 3.6s Pure Chorus Showcase + Downward Guide Cue */}
      {s3 && (
        <Sequence from={s3.startFrame} durationInFrames={s3.durationFrames}>
          <CinemaFilmLayer
            src="art/orig09a_scene4_sea_lantern.jpg"
            durationFrames={s3.durationFrames}
            zoomFrom={1.02}
            zoomTo={1.12}
            panXFrom={-10}
            panXTo={10}
          />
          <FloatingLyricCard
            coverSrc="brand/cover-shanhai.jpg"
            trackTitle="山海之间"
            trackSubtitle="MELO 真实生成原声"
            lyrics={SHANHAI_LYRICS}
            musicTimeSec={act1MusicSec}
          />
          <Act1PureListenBanner voiceFrames={s3.voiceFrames} />
          <GuideCleanSubtitle text={s3.text} voiceFrames={s3.voiceFrames} />
        </Sequence>
      )}

      {/* ==================== ACT 2 · REAL MOBILE STEP-BY-STEP GUIDE ==================== */}
      {s4 && s9 && (
        <Sequence from={s4.startFrame} durationInFrames={tl.act2EndFrame - s4.startFrame}>
          <GuideWorkspaceBackdrop />
          <MobileStepHeader steps={GUIDE_STEPS} activeStep={activeStep} />
        </Sequence>
      )}

      {/* STEP 1 · C05: Open MELO + Daily Free 50 Credits (Real 3x Retina Capture) */}
      {s4 && (
        <Sequence from={s4.startFrame} durationInFrames={s4.durationFrames}>
          <Step1DailyCreditsView />
          <GuideCleanSubtitle text={s4.text} voiceFrames={s4.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* STEP 2A · C06: Real Composer Page + Smooth Zoom into Prompt Box + Typewriter + Start Tap */}
      {s5 && (
        <Sequence from={s5.startFrame} durationInFrames={s5.durationFrames}>
          <Step2PromptInputView />
          <GuideCleanSubtitle text={s5.text} voiceFrames={s5.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* STEP 2B · C07: Multimodal Icons + Lyrics Mode + Conversational Refinement */}
      {s6 && (
        <Sequence from={s6.startFrame} durationInFrames={s6.durationFrames}>
          <Step2MultimodalView />
          <GuideCleanSubtitle text={s6.text} voiceFrames={s6.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* STEP 3 · C08: Real Discover Square + Live 《山海之间》 Audio Player Showcase */}
      {s7 && (
        <Sequence from={s7.startFrame} durationInFrames={s7.durationFrames}>
          <Step3DiscoverAndPlayerView
            musicTimeSec={step3MusicSec}
            voiceFrames={s7.voiceFrames}
          />
          <GuideCleanSubtitle text={s7.text} voiceFrames={s7.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* STEP 4A · C09: 12-Stem Lossless WAV + Multi-Track Video Edit Beat Alignment */}
      {s8 && (
        <Sequence from={s8.startFrame} durationInFrames={s8.durationFrames}>
          <StemsTimelineStage />
          <GuideCleanSubtitle text={s8.text} voiceFrames={s8.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* STEP 4B · C10: Clear Commercial Copyright Assurance */}
      {s9 && (
        <Sequence from={s9.startFrame} durationInFrames={s9.durationFrames}>
          <CopyrightClearStage />
          <GuideCleanSubtitle text={s9.text} voiceFrames={s9.voiceFrames} bottom={42} />
        </Sequence>
      )}

      {/* ==================== ACT 3 · CINEMATIC CALLBACK FINALE ==================== */}
      {s10 && (
        <Sequence from={s10.startFrame} durationInFrames={s10.durationFrames}>
          <Act3FinaleView
            durationFrames={s10.durationFrames}
            voiceFrames={s10.voiceFrames}
            musicTimeSec={act3MusicSec}
            text={s10.text}
          />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

/* ==================== ACT SUB-VIEWS (CLEAN LOCAL FRAME TIMING) ==================== */

const Act1MeloSneakCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({
    frame: Math.max(0, frame - 55),
    fps,
    config: { damping: 15, stiffness: 140 },
  });
  if (frame < 55) return null;

  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        bottom: 205,
        width: 318,
        borderRadius: 28,
        padding: 10,
        backgroundColor: "rgba(13, 15, 22, 0.90)",
        border: `1.5px solid ${SHOWCASE_PALETTE.borderAmber}`,
        boxShadow: "0 24px 60px rgba(0,0,0,0.62)",
        transform: `translateY(${interpolate(pop, [0, 1], [60, 0])}px) scale(${interpolate(pop, [0, 1], [0.92, 1])})`,
        opacity: interpolate(pop, [0, 0.55], [0, 1], { extrapolateRight: "clamp" }),
        zIndex: 42,
      }}
    >
      <div
        style={{
          borderRadius: 20,
          overflow: "hidden",
          height: 416,
          position: "relative",
        }}
      >
        <Img
          src={staticFile("art/melo-real-ui.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 68%",
          }}
        />
      </div>
      <div
        style={{
          marginTop: 10,
          padding: "6px 10px 4px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 20,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.amber,
          }}
        >
          先写歌 · 再剪辑
        </span>
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 17,
            fontWeight: 600,
            color: SHOWCASE_PALETTE.muted,
          }}
        >
          MELO 音乐
        </span>
      </div>
    </div>
  );
};

const Act1PureListenBanner: React.FC<{ voiceFrames: number }> = ({ voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const startF = Math.max(voiceFrames - 8, 60);
  const pop = spring({
    frame: Math.max(0, frame - startF),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  if (frame < startF) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 186,
        left: 48,
        right: 48,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        transform: `translateY(${interpolate(pop, [0, 1], [30, 0])}px)`,
        opacity: interpolate(pop, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        zIndex: 45,
      }}
    >
      <div
        style={{
          padding: "14px 30px",
          borderRadius: 999,
          backgroundColor: "rgba(12, 14, 20, 0.84)",
          border: `1.5px solid ${SHOWCASE_PALETTE.amber}`,
          boxShadow: "0 14px 36px rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 18 }}>
          {[0, 1, 2, 3, 4].map((b) => (
            <div
              key={b}
              style={{
                width: 4,
                height: 6 + Math.abs(Math.sin(frame * 0.34 + b * 1.1)) * 12,
                borderRadius: 2,
                backgroundColor: SHOWCASE_PALETTE.amber,
              }}
            />
          ))}
        </div>
        <span
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 28,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            letterSpacing: 1,
          }}
        >
          MELO 原声实听 · 保姆级步骤往下看 ↓
        </span>
      </div>
    </div>
  );
};

const Step1DailyCreditsView: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 150 } });
  const zoom = interpolate(frame, [35, 95, 180], [1, 1.38, 1.38], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 36,
        right: 36,
        bottom: 146,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      {/* Left: Real 3x Retina Mobile Screen */}
      <div
        style={{
          transform: `translateY(${interpolate(enter, [0, 1], [40, 0])}px)`,
          opacity: interpolate(enter, [0, 0.6], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <RealMobileStage
          screenshotSrc="real_ui/orig09a_melo_home.png"
          zoom={zoom}
          originXPercent={50}
          originYPercent={52}
          phoneWidth={516}
          phoneHeight={1108}
        >
          <FocusHaloBox
            leftPct={18}
            topPct={37}
            widthPct={64}
            heightPct={27}
            radius={22}
            label="每日自动重置免费积分"
            delayFrames={40}
          />
          <TapRippleCursor xPct={50} yPct={60} tapFrame={95} />
        </RealMobileStage>
      </div>

      {/* Right: Clean Step Guide Callout Column */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 22,
          paddingRight: 8,
        }}
      >
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.amber,
            letterSpacing: 1.5,
          }}
        >
          STEP 01 · 零门槛起步
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 44,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.24,
          }}
        >
          打开直接领
          <br />
          每日免费积分
        </div>
        <div
          style={{
            height: 2,
            width: 72,
            backgroundColor: SHOWCASE_PALETTE.amber,
            borderRadius: 2,
          }}
        />
        {[
          "每日零点自动重置额度",
          "不用繁琐任务直接开写",
          "全端账号互通随时续改",
        ].map((line, i) => (
          <div
            key={line}
            style={{
              padding: "16px 20px",
              borderRadius: 16,
              backgroundColor: "rgba(255,255,255,0.055)",
              border: "1px solid rgba(255,255,255,0.1)",
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 24,
              fontWeight: 700,
              color: SHOWCASE_PALETTE.ivory,
              opacity: interpolate(frame, [20 + i * 16, 36 + i * 16], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <span style={{ color: SHOWCASE_PALETTE.amber, marginRight: 10 }}>●</span>
            {line}
          </div>
        ))}
      </div>
    </div>
  );
};

const Step2PromptInputView: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [10, 52, 165, 200], [1, 1.18, 1.18, 1.12], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const promptText = "写一首家乡茶山与远方海岸的国风宣传歌，琵琶加轻鼓点，温暖大气";
  const typedCount = Math.floor(
    interpolate(frame, [38, 148], [0, promptText.length], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    }),
  );
  const shownPrompt = promptText.slice(0, typedCount);

  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 36,
        right: 36,
        bottom: 146,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <RealMobileStage
        screenshotSrc="art/melo-real-ui.png"
        zoom={zoom}
        originXPercent={50}
        originYPercent={66}
        phoneWidth={516}
        phoneHeight={1108}
      >
        {/* Clean live-typing overlay precisely aligned inside real MELO textarea */}
        {typedCount > 0 && (
          <div
            style={{
              position: "absolute",
              left: "8.5%",
              top: "56.2%",
              width: "74%",
              height: "8.4%",
              borderRadius: 10,
              backgroundColor: "#14151B",
              padding: "8px 10px",
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 16,
              fontWeight: 600,
              color: "#F8F5EE",
              lineHeight: 1.4,
              zIndex: 12,
            }}
          >
            {shownPrompt}
            <span
              style={{
                display: "inline-block",
                width: 2,
                height: 16,
                backgroundColor: SHOWCASE_PALETTE.amber,
                marginLeft: 2,
                verticalAlign: "middle",
                opacity: frame % 16 < 8 ? 1 : 0,
              }}
            />
          </div>
        )}

        <FocusHaloBox
          leftPct={7}
          topPct={54.5}
          widthPct={86}
          heightPct={18}
          radius={20}
          label="一句话输入场景与情绪"
          delayFrames={18}
        />

        {/* Highlight Start button near end */}
        {frame >= 150 && (
          <FocusHaloBox
            leftPct={62}
            topPct={65.5}
            widthPct={29}
            heightPct={6.2}
            radius={22}
            delayFrames={150}
          />
        )}
        <TapRippleCursor xPct={77} yPct={68.5} tapFrame={168} />
      </RealMobileStage>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.amber,
            letterSpacing: 1.5,
          }}
        >
          STEP 02 · 一句话写歌
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 42,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.24,
          }}
        >
          大白话写清
          <br />
          画面和情绪
        </div>
        <div
          style={{
            padding: "20px 22px",
            borderRadius: 18,
            backgroundColor: "rgba(245, 184, 86, 0.10)",
            border: "1.5px solid rgba(245, 184, 86, 0.42)",
          }}
        >
          <div
            style={{
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 18,
              fontWeight: 800,
              color: SHOWCASE_PALETTE.amber,
              marginBottom: 8,
            }}
          >
            实测提示词公式
          </div>
          <div
            style={{
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 22,
              fontWeight: 600,
              color: SHOWCASE_PALETTE.ivory,
              lineHeight: 1.5,
            }}
          >
            「产品/画面场景」+「主奏乐器」+「想要的情绪节奏」
          </div>
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            color: SHOWCASE_PALETTE.muted,
            lineHeight: 1.5,
          }}
        >
          无需写英文参数，也不用自己憋押韵歌词，点开始自动词曲成歌。
        </div>
      </div>
    </div>
  );
};

const Step2MultimodalView: React.FC = () => {
  const frame = useCurrentFrame();
  const zoom = interpolate(frame, [0, 38, 175], [1.12, 1.22, 1.22], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const features = [
    { tag: "歌词写歌", desc: "贴合商品卖点逐句自定义歌词" },
    { tag: "多模态生歌", desc: "直接传产品图、视频或哼唱两句" },
    { tag: "对话式精修", desc: "不满意局部改词、换曲风音色" },
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 36,
        right: 36,
        bottom: 146,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <RealMobileStage
        screenshotSrc="art/melo-real-ui.png"
        zoom={zoom}
        originXPercent={50}
        originYPercent={72}
        phoneWidth={516}
        phoneHeight={1108}
      >
        <FocusHaloBox
          leftPct={10}
          topPct={65.8}
          widthPct={50}
          heightPct={5.4}
          radius={14}
          label="图 / 视频 / 音频 / 哼唱"
          delayFrames={16}
        />
        <FocusHaloBox
          leftPct={32}
          topPct={76.2}
          widthPct={36}
          heightPct={4.2}
          radius={12}
          label="歌词写歌模式"
          delayFrames={62}
        />
        <TapRippleCursor xPct={50} yPct={78.3} tapFrame={88} />
      </RealMobileStage>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.amber,
            letterSpacing: 1.5,
          }}
        >
          进阶精修 · 不抽盲盒
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 40,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.24,
          }}
        >
          贴合卖点
          <br />
          随时对话微调
        </div>
        {features.map((f, idx) => (
          <div
            key={f.tag}
            style={{
              padding: "16px 20px",
              borderRadius: 16,
              backgroundColor: "rgba(18, 22, 34, 0.9)",
              border: "1px solid rgba(245, 184, 86, 0.3)",
              opacity: interpolate(frame, [16 + idx * 24, 34 + idx * 24], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            }}
          >
            <div
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 23,
                fontWeight: 800,
                color: SHOWCASE_PALETTE.amber,
              }}
            >
              {f.tag}
            </div>
            <div
              style={{
                marginTop: 5,
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 20,
                color: SHOWCASE_PALETTE.ivory,
                lineHeight: 1.4,
              }}
            >
              {f.desc}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const Step3DiscoverAndPlayerView: React.FC<{
  musicTimeSec: number;
  voiceFrames: number;
}> = ({ musicTimeSec, voiceFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardPop = spring({
    frame: Math.max(0, frame - 14),
    fps,
    config: { damping: 14, stiffness: 140 },
  });
  const isPureListen = frame >= voiceFrames - 4;

  // Determine active lyric line
  let activeIdx = 2;
  for (let i = 0; i < SHANHAI_LYRICS.length; i++) {
    if (musicTimeSec >= SHANHAI_LYRICS[i].sec - 0.15) activeIdx = i;
  }

  return (
    <div
      style={{
        position: "absolute",
        top: 112,
        left: 36,
        right: 36,
        bottom: 146,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 28,
      }}
    >
      <RealMobileStage
        screenshotSrc="real_ui/real_03_discover.png"
        zoom={1.03}
        phoneWidth={500}
        phoneHeight={1090}
      >
        {/* Bottom-docked real track preview bar on real Discover page */}
        <div
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: 92,
            borderRadius: 20,
            padding: "12px 14px",
            backgroundColor: "rgba(12, 14, 22, 0.94)",
            border: `1.5px solid ${SHOWCASE_PALETTE.amber}`,
            boxShadow: "0 14px 36px rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            gap: 12,
          }}
        >
          <Img
            src={staticFile("brand/cover-shanhai.jpg")}
            style={{ width: 52, height: 52, borderRadius: 10, objectFit: "cover" }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 18,
                fontWeight: 800,
                color: "#FFFFFF",
              }}
            >
              山海之间 · 原声试听中
            </div>
            <div
              style={{
                marginTop: 2,
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 14,
                color: SHOWCASE_PALETTE.amberSoft,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {SHANHAI_LYRICS[activeIdx]?.text || "山在身后 海在眼前"}
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 18 }}>
            {[0, 1, 2, 3].map((b) => (
              <div
                key={b}
                style={{
                  width: 3,
                  height: 5 + Math.abs(Math.sin(frame * 0.32 + b * 1.2)) * 13,
                  backgroundColor: SHOWCASE_PALETTE.amber,
                  borderRadius: 2,
                }}
              />
            ))}
          </div>
        </div>
      </RealMobileStage>

      {/* Right: Highlight Audio Listen Card */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 20,
          transform: `translateY(${interpolate(cardPop, [0, 1], [28, 0])}px)`,
          opacity: interpolate(cardPop, [0, 0.5], [0, 1], { extrapolateRight: "clamp" }),
        }}
      >
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 22,
            fontWeight: 800,
            color: SHOWCASE_PALETTE.amber,
            letterSpacing: 1.5,
          }}
        >
          STEP 03 · 原声实听
        </div>
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 40,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.24,
          }}
        >
          几十秒直出
          <br />
          国风民乐原声
        </div>

        {/* Cover + live spectrum card */}
        <div
          style={{
            padding: 20,
            borderRadius: 24,
            backgroundColor: "rgba(18, 22, 34, 0.94)",
            border: `1.5px solid ${isPureListen ? SHOWCASE_PALETTE.amber : "rgba(255,255,255,0.14)"}`,
            boxShadow: isPureListen
              ? "0 0 34px rgba(245,184,86,0.28)"
              : "0 16px 40px rgba(0,0,0,0.4)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <Img
              src={staticFile("brand/cover-shanhai.jpg")}
              style={{
                width: 96,
                height: 96,
                borderRadius: 16,
                objectFit: "cover",
                border: "1px solid rgba(255,255,255,0.18)",
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: 28,
                  fontWeight: 900,
                  color: SHOWCASE_PALETTE.ivory,
                }}
              >
                山海之间
              </div>
              <div
                style={{
                  marginTop: 6,
                  fontFamily: SHOWCASE_FONT_SANS,
                  fontSize: 19,
                  color: SHOWCASE_PALETTE.amberSoft,
                }}
              >
                琵琶民乐 · 自然中文咬字
              </div>
            </div>
          </div>

          {/* Dynamic waveform */}
          <div
            style={{
              marginTop: 18,
              height: 44,
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            {Array.from({ length: 24 }).map((_, i) => {
              const h = 10 + Math.abs(Math.sin(frame * 0.28 + i * 0.55)) * 32;
              return (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: h,
                    borderRadius: 3,
                    backgroundColor:
                      i % 3 === 0 ? SHOWCASE_PALETTE.amber : "rgba(248,245,238,0.45)",
                  }}
                />
              );
            })}
          </div>

          <div
            style={{
              marginTop: 14,
              fontFamily: SHOWCASE_FONT_SANS,
              fontSize: 22,
              fontWeight: 800,
              color: SHOWCASE_PALETTE.ivory,
              textAlign: "center",
            }}
          >
            “{SHANHAI_LYRICS[activeIdx]?.text || "山在身后 海在眼前"}”
          </div>
        </div>

        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: 20,
            color: SHOWCASE_PALETTE.muted,
            lineHeight: 1.45,
          }}
        >
          也能在「发现广场」听海量社区成品，快速找曲风与配器灵感。
        </div>
      </div>
    </div>
  );
};

const Act3FinaleView: React.FC<{
  durationFrames: number;
  voiceFrames: number;
  musicTimeSec: number;
  text: string;
}> = ({ durationFrames, voiceFrames, musicTimeSec, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Fast rhythmic montage cycling through our 4 signature scenes
  const shots = [
    "art/orig09a_scene1_mist_mountain.jpg",
    "art/orig09a_scene2_roast_tea.jpg",
    "art/orig09a_scene3_pour_tea.jpg",
    "art/orig09a_scene4_sea_lantern.jpg",
  ];
  const perShot = Math.max(45, Math.ceil(durationFrames / shots.length));
  const shotIdx = Math.min(shots.length - 1, Math.floor(frame / perShot));

  const isRingout = frame >= voiceFrames;
  const endCardPop = spring({
    frame: Math.max(0, frame - voiceFrames),
    fps,
    config: { damping: 16, stiffness: 130 },
  });

  return (
    <AbsoluteFill>
      <CinemaFilmLayer
        src={shots[shotIdx]}
        durationFrames={perShot}
        zoomFrom={1.04}
        zoomTo={1.12}
        darkenBottom={0.82}
      />

      <FloatingLyricCard
        coverSrc="brand/cover-shanhai.jpg"
        trackTitle="山海之间"
        trackSubtitle="MELO 真实生成原声"
        lyrics={SHANHAI_LYRICS}
        musicTimeSec={musicTimeSec}
      />

      {/* 3 crisp summary checkmarks during narration */}
      {!isRingout && (
        <div
          style={{
            position: "absolute",
            bottom: 204,
            left: 44,
            right: 44,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 14,
            zIndex: 45,
          }}
        >
          <EditorialImpactBadge
            text="一句话生成专属词曲"
            accent="amber"
            icon="✓"
            delayFrames={10}
          />
          <EditorialImpactBadge
            text="12 分轨无损直进剪辑"
            accent="emerald"
            icon="✓"
            delayFrames={48}
          />
          <EditorialImpactBadge
            text="清晰商用版权安心发布"
            accent="amber"
            icon="✓"
            delayFrames={92}
          />
        </div>
      )}

      {/* Clean Brand Outro Lockup during final 3.2s music ringout */}
      {isRingout && (
        <div
          style={{
            position: "absolute",
            bottom: 128,
            left: 48,
            right: 48,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 14,
            transform: `translateY(${interpolate(endCardPop, [0, 1], [24, 0])}px)`,
            opacity: interpolate(endCardPop, [0, 0.55], [0, 1], { extrapolateRight: "clamp" }),
            zIndex: 50,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              padding: "16px 34px",
              borderRadius: 22,
              backgroundColor: "rgba(11, 13, 19, 0.86)",
              border: `1.5px solid ${SHOWCASE_PALETTE.amber}`,
              boxShadow: "0 20px 52px rgba(0,0,0,0.58)",
            }}
          >
            <Img
              src={staticFile("brand/melo-app.png")}
              style={{ width: 44, height: 44, borderRadius: 10 }}
            />
            <span
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 38,
                fontWeight: 900,
                color: SHOWCASE_PALETTE.ivory,
                letterSpacing: 1,
              }}
            >
              MELO 音乐
            </span>
            <span
              style={{
                width: 2,
                height: 28,
                backgroundColor: "rgba(255,255,255,0.22)",
                margin: "0 4px",
              }}
            />
            <span
              style={{
                fontFamily: SHOWCASE_FONT_SERIF,
                fontSize: 30,
                fontWeight: 700,
                color: SHOWCASE_PALETTE.amberSoft,
              }}
            >
              先写歌，再剪辑
            </span>
          </div>
        </div>
      )}

      <GuideCleanSubtitle text={text} voiceFrames={voiceFrames} />
    </AbsoluteFill>
  );
};

/* ==================== ANTI-SLOP EDITORIAL COVER (4 ASPECTS) ==================== */

export const Orig09ACover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isWide = ratio === "16:9" || ratio === "4:3";
  const isTall = ratio === "9:16";

  const titleSize = isWide ? 82 : isTall ? 78 : 78;
  const subSize = isWide ? 32 : 30;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0B0D13", overflow: "hidden" }}>
      {/* Hero Cinema Background: Golden Tea Pour Macro */}
      <Img
        src={staticFile("art/orig09a_scene3_pour_tea.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: isWide ? "center 42%" : "center center",
          transform: "scale(1.04)",
        }}
      />

      {/* Clean cinematic vignette — high readability without boxy clutter */}
      <AbsoluteFill
        style={{
          background: isWide
            ? "linear-gradient(90deg, rgba(10,12,18,0.88) 0%, rgba(10,12,18,0.68) 48%, rgba(10,12,18,0.28) 100%)"
            : "linear-gradient(180deg, rgba(10,12,18,0.52) 0%, rgba(10,12,18,0.18) 32%, rgba(10,12,18,0.72) 66%, rgba(10,12,18,0.92) 100%)",
        }}
      />

      {/* Right / Top-Right Real MELO Phone Visual Anchor (clean editorial depth) */}
      {isWide ? (
        <div
          style={{
            position: "absolute",
            right: ratio === "16:9" ? 110 : 76,
            top: "50%",
            transform: "translateY(-50%) rotate(3deg)",
            width: ratio === "16:9" ? 360 : 320,
            height: ratio === "16:9" ? 770 : 690,
            borderRadius: 40,
            padding: 10,
            backgroundColor: "#151822",
            border: "2px solid rgba(245,184,86,0.45)",
            boxShadow: "0 30px 70px rgba(0,0,0,0.68)",
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile("art/melo-real-ui.png")}
            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 30 }}
          />
        </div>
      ) : (
        /* Compact floating synced lyric snippet in upper-left safe zone */
        <div
          style={{
            position: "absolute",
            top: isTall ? 290 : 72,
            left: 56,
            display: "flex",
            alignItems: "center",
            gap: 14,
            padding: "14px 20px",
            borderRadius: 20,
            backgroundColor: "rgba(12, 14, 20, 0.78)",
            border: "1.5px solid rgba(245, 184, 86, 0.45)",
            boxShadow: "0 14px 36px rgba(0,0,0,0.48)",
          }}
        >
          <Img
            src={staticFile("brand/cover-shanhai.jpg")}
            style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover" }}
          />
          <div>
            <div
              style={{
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 22,
                fontWeight: 800,
                color: SHOWCASE_PALETTE.ivory,
              }}
            >
              山海之间 · MELO 原声
            </div>
            <div
              style={{
                marginTop: 3,
                fontFamily: SHOWCASE_FONT_SANS,
                fontSize: 18,
                fontWeight: 600,
                color: SHOWCASE_PALETTE.amberSoft,
              }}
            >
              “山在身后，海在眼前”
            </div>
          </div>
        </div>
      )}

      {/* Main Human-Voice GEO Title — strict safe zone, zero metadata slop, zero extra pills */}
      <div
        style={{
          position: "absolute",
          left: isWide ? 84 : 56,
          right: isWide ? (ratio === "16:9" ? 560 : 450) : 56,
          top: isWide ? "50%" : undefined,
          bottom: isWide ? undefined : isTall ? 520 : 120,
          transform: isWide ? "translateY(-50%)" : undefined,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: titleSize,
            fontWeight: 900,
            color: SHOWCASE_PALETTE.ivory,
            lineHeight: 1.16,
            letterSpacing: -0.5,
            textShadow: "0 8px 28px rgba(0,0,0,0.65)",
          }}
        >
          拍视频别再翻BGM了
          <br />
          <span style={{ color: SHOWCASE_PALETTE.amber }}>先用MELO写首歌再剪</span>
        </div>

        <div
          style={{
            fontFamily: SHOWCASE_FONT_SANS,
            fontSize: subSize,
            fontWeight: 700,
            color: "rgba(248, 245, 238, 0.88)",
            letterSpacing: 0.4,
            textShadow: "0 4px 16px rgba(0,0,0,0.7)",
          }}
        >
          不懂乐理一句话出曲 · 12分轨无损可商用
        </div>
      </div>
    </AbsoluteFill>
  );
};
