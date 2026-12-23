import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, Video, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import {
  BriefingSubtitle,
  POP_FONT,
  POP_PALETTE,
  PopBigQuestionStage,
  PopCard,
  PopChapterDivider,
  PopCircularHostPiP,
  PopHighlighter,
  PopMagnifierSweep,
  PopStamp,
  PopSticker,
  PopWatercolorBackdrop,
  getActiveCueClause,
} from "../components/PopBriefingPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2106Cue {
  id: string;
  text: string;
  audioFile?: string;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
  durationSec?: number;
}

export interface Ep2106Clip {
  id: string;
  duration: number;
  actualDurationSec?: number;
  spokenLine: string;
  localFile?: string;
  subtitles?: Array<{ startRatio: number; endRatio: number; text: string }>;
}

export interface Ep2106Episode {
  id: string;
  fps: number;
  presenterLocalFile?: string;
  presenterCutoutFile?: string;
  cues: Ep2106Cue[];
  clips: Ep2106Clip[];
}

export type Ep2106Props = {
  episode: Ep2106Episode;
};

/** Deterministic mixed timeline interleaving offscreen Seed-TTS cues + live H3 host studio segments + chapter divider + vinyl climax */
export function computeEp2106Timeline(ep: Ep2106Episode, fps = 24) {
  const cueDur = (idx: number, fb = 140) => ep.cues[idx]?.totalFrames ?? fb;
  const clipDur = (idx: number, fb = 144) => Math.round((ep.clips[idx]?.actualDurationSec ?? ep.clips[idx]?.duration ?? fb / fps) * fps);

  let cur = 0;
  const slots: Record<string, { start: number; dur: number }> = {};
  const push = (key: string, dur: number) => {
    slots[key] = { start: cur, dur };
    cur += dur;
  };

  // Cold open magnifier sweep (c01-c03)
  push("c01", cueDur(0, 198));
  push("c02", cueDur(1, 168));
  push("c03", cueDur(2, 188));
  // Fullscreen dark warm studio host intro (h01)
  push("h01", clipDur(0, 144));
  // Big question kinetic stage (c04-c05)
  push("c04", cueDur(3, 102));
  push("c05", cueDur(4, 152));
  // Chapter 01 divider
  push("ch01", Math.round(1.35 * fps));
  // 4-platform pop comparison card (c06-c07)
  push("c06", cueDur(5, 126));
  push("c07", cueDur(6, 212));
  // Comment highlight card + circular host PiP (h02)
  push("h02", clipDur(1, 144));
  // Pro ceiling & commercial rights card (c08-c09)
  push("c08", cueDur(7, 174));
  push("c09", cueDur(8, 240));
  // Real MELO vinyl showcase (c10 speaking + chorus drop)
  push("c10", cueDur(9, 264));
  // Warm piano outro with studio host slow push-in (h03)
  push("h03", clipDur(2, 144));

  return { slots, totalFrames: Math.max(24, cur) };
}

export const Ep2106PopDomestic: React.FC<Ep2106Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { slots } = computeEp2106Timeline(episode, fps);

  const inSlot = (key: string) => frame >= slots[key].start && frame < slots[key].start + slots[key].dur;
  const localOf = (key: string) => frame - slots[key].start;

  const c10Speak = episode.cues[9]?.speakingFrames ?? 136;
  const dropStart = slots.c10.start + c10Speak;
  const dropEnd = slots.c10.start + slots.c10.dur;
  const isVinylDrop = frame >= dropStart && frame < dropEnd;
  const isOutro = frame >= slots.h03.start;

  // Compute active subtitle text
  let activeSub = "";
  const cueKeys = ["c01", "c02", "c03", "c04", "c05", "c06", "c07", "c08", "c09", "c10"];
  for (let i = 0; i < cueKeys.length; i++) {
    const k = cueKeys[i];
    if (inSlot(k)) {
      const cue = episode.cues[i];
      const sp = cue?.speakingFrames ?? slots[k].dur;
      if (localOf(k) < sp + 4) {
        activeSub = getActiveCueClause(cue.text, localOf(k), sp, fps);
      }
    }
  }
  const clipKeys = ["h01", "h02", "h03"];
  for (let i = 0; i < clipKeys.length; i++) {
    const k = clipKeys[i];
    if (inSlot(k)) {
      const clip = episode.clips[i];
      const ratio = localOf(k) / Math.max(1, slots[k].dur);
      const hit = clip.subtitles?.find((s) => ratio >= s.startRatio && ratio < s.endRatio) ?? clip.subtitles?.[clip.subtitles.length - 1];
      activeSub = hit?.text ?? "";
    }
  }

  // Cold open lens path sweeping across 3 rival summary cards
  const coldStart = slots.c01.start;
  const coldEnd = slots.c03.start + slots.c03.dur;
  const inColdOpen = frame >= coldStart && frame < coldEnd;

  return (
    <AbsoluteFill style={{ backgroundColor: "#111520", fontFamily: POP_FONT, overflow: "hidden" }}>
      {/* Dual-mood BGM: Funky urban editorial in acts 1-2 -> muted on vinyl -> warm felt bed on outro */}
      <Audio
        src={staticFile("sfx/pop_editorial_bgm.wav")}
        loop
        volume={(fr) => {
          if (fr >= dropStart - 4) return 0;
          if (fr >= slots.ch01.start && fr < slots.ch01.start + slots.ch01.dur) return 0.28;
          return 0.14;
        }}
      />
      <Sequence from={slots.h03.start} durationInFrames={slots.h03.dur}>
        <Audio src={staticFile("sfx/warm_bed.wav")} loop volume={0.22} />
      </Sequence>

      {/* Authentic MELO Guofeng chorus drop during c10 */}
      <Sequence from={dropStart} durationInFrames={Math.max(12, dropEnd - dropStart)}>
        <Audio src={staticFile("music/shanhai.m4a")} startFrom={Math.round(53.5 * fps)} volume={0.95} />
      </Sequence>

      {/* Clean pop Foley cues */}
      <Sequence from={slots.ch01.start} durationInFrames={20}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={slots.h02.start + 12} durationInFrames={24}>
        <Audio src={staticFile("sfx/marker.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={slots.c09.start + 18} durationInFrames={24}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.36} />
      </Sequence>

      {/* Offscreen Seed-TTS narration cues */}
      {cueKeys.map((k, i) => {
        const cue = episode.cues[i];
        return cue?.audioFile ? (
          <Sequence key={k} from={slots[k].start} durationInFrames={slots[k].dur + 6}>
            <Audio src={staticFile(cue.audioFile)} volume={1.0} />
          </Sequence>
        ) : null;
      })}

      {/* ACT 0 (c01-c03): Optical Magnifier Sweeping Across 3 Platform Limitation Cards */}
      {inColdOpen && (() => {
        const lensX = interpolate(
          frame,
          [slots.c01.start, slots.c01.start + 45, slots.c02.start + 25, slots.c03.start + 25, coldEnd],
          [380, 410, 960, 1510, 1480],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        const lensY = interpolate(
          frame,
          [slots.c01.start, slots.c02.start, slots.c03.start, coldEnd],
          [540, 510, 550, 520],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
        );
        return (
          <PopMagnifierSweep
            lensX={lensX}
            lensY={lensY}
            radius={210}
            zoom={1.38}
            renderScene={() => (
              <AbsoluteFill>
                <PopWatercolorBackdrop bgSrc="art/ep2106_watercolor_bg.jpg" veilOpacity={0.18} />
                <div style={{ position: "absolute", top: 76, left: 0, right: 0, textAlign: "center", fontSize: 54, fontWeight: 900, color: POP_PALETTE.navy }}>
                  2026 年底主流 AI 写歌平台痛点速览
                </div>
                <div style={{ position: "absolute", top: 230, left: 100, right: 100, display: "flex", gap: 44, justifyContent: "center" }}>
                  {[
                    { name: "Suno（海外）", badge: "按美元扣费", pts: ["新增强制「含人量」标签", "严卡每月下载次数", "国内网络直连门槛高"], col: "#EF4444" },
                    { name: "海绵音乐", badge: "轻量好玩", pts: ["适合随手做短视频 BGM", "复杂编曲控制偏浅", "缺少多轨专业精修"], col: "#F59E0B" },
                    { name: "网易天音", badge: "云音乐闭环", pts: ["偏向专业半开放系统", "小白上手参数偏多", "跨平台发行需另核规则"], col: "#3B82F6" },
                  ].map((card, ci) => (
                    <div
                      key={ci}
                      style={{
                        width: 520,
                        height: 580,
                        background: "#FFFFFF",
                        border: `4px solid ${POP_PALETTE.navy}`,
                        borderRadius: 28,
                        boxShadow: `12px 12px 0 ${POP_PALETTE.navy}`,
                        padding: "38px 36px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 24,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: 40, fontWeight: 900, color: POP_PALETTE.navy }}>{card.name}</span>
                        <span style={{ background: card.col, color: "#FFF", padding: "6px 16px", borderRadius: 999, fontSize: 22, fontWeight: 800 }}>{card.badge}</span>
                      </div>
                      <div style={{ height: 3, background: "#E2E8F0" }} />
                      {card.pts.map((pt, pi) => (
                        <div key={pi} style={{ fontSize: 30, fontWeight: 700, color: "#334155", lineHeight: 1.45 }}>• {pt}</div>
                      ))}
                    </div>
                  ))}
                </div>
              </AbsoluteFill>
            )}
          />
        );
      })()}

      {/* ACT 1 (h01): Fullscreen Warm Moody Studio Host Intro */}
      {inSlot("h01") && (
        <Sequence from={slots.h01.start} durationInFrames={slots.h01.dur}>
          {episode.clips[0]?.localFile ? (
            <Video src={staticFile(episode.clips[0].localFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : episode.presenterLocalFile ? (
            <Img src={staticFile(episode.presenterLocalFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          ) : null}
        </Sequence>
      )}

      {/* ACT 2 (c04-c05): Big Kinetic Question Stage */}
      {(inSlot("c04") || inSlot("c05")) && (
        <PopBigQuestionStage
          bgSrc="art/ep2106_desk_broll.jpg"
          ghostWord="CHOICE"
          line1="零门槛上手 + 专业分轨 + 清晰商用"
          line2="2026 年底到底该选哪一款？"
        />
      )}

      {/* CHAPTER 01 DIVIDER */}
      {inSlot("ch01") && (
        <Sequence from={slots.ch01.start} durationInFrames={slots.ch01.dur}>
          <PopChapterDivider indexText="01" title="四强硬核拉表" subtitle="上手门槛 · 精修上限 · 商用版权" bgSrc="art/ep2106_watercolor_bg.jpg" />
        </Sequence>
      )}

      {/* ACT 3 (c06-c07): Pop Comparison Matrix Card */}
      {(inSlot("c06") || inSlot("c07")) && (
        <AbsoluteFill>
          <PopWatercolorBackdrop bgSrc="art/ep2106_watercolor_bg.jpg" veilOpacity={0.16} />
          <AbsoluteFill style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 60 }}>
            <PopCard title="2026 主流 AI 写歌平台硬维度横评" titleBg={POP_PALETTE.cobalt} width={1620}>
              <div style={{ padding: "54px 48px 42px" }}>
                <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1.2fr 1.2fr 1.2fr 1.45fr", gap: 16, fontSize: 28, fontWeight: 900, color: POP_PALETTE.navy, paddingBottom: 18, borderBottom: `3.5px solid ${POP_PALETTE.navy}` }}>
                  <div>评测维度</div>
                  <div>Suno（海外）</div>
                  <div>海绵音乐</div>
                  <div>网易天音</div>
                  <div style={{ color: POP_PALETTE.cobalt }}>MELO 音乐 ★</div>
                </div>
                {[
                  ["上手门槛", "英文参数偏多", "极简轻量", "偏专业进阶", "对话式直出 · 哼唱/传图"],
                  ["局部精修", "抽卡感较强", "偏轻量模板", "支持基础改词", "多轮对话精准局部精修"],
                  ["分轨与时长", "付费限下载", "单轨为主", "支持基础分轨", "最高 12 分轨 WAV / MIDI / 8分钟"],
                  ["商用与价格", "按美元订阅", "免费轻体验", "绑定云生态", "¥58/月完整商用 + 每日免费积分"],
                ].map((r, ri) => (
                  <div
                    key={ri}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1.1fr 1.2fr 1.2fr 1.2fr 1.45fr",
                      gap: 16,
                      padding: "22px 0",
                      borderBottom: ri < 3 ? "2px dashed #CBD5E1" : "none",
                      fontSize: 26,
                      fontWeight: 700,
                      color: "#334155",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ fontWeight: 900, color: POP_PALETTE.navy }}>{r[0]}</div>
                    <div>{r[1]}</div>
                    <div>{r[2]}</div>
                    <div>{r[3]}</div>
                    <div style={{ fontWeight: 900, color: "#047857", background: "#ECFDF5", padding: "8px 14px", borderRadius: 10, border: "2px solid #6EE7B7" }}>{r[4]}</div>
                  </div>
                ))}
              </div>
            </PopCard>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* ACT 4 (h02): Highlighted Comment Pain Card + Circular Live Host PiP Bubble */}
      {inSlot("h02") && (
        <Sequence from={slots.h02.start} durationInFrames={slots.h02.dur}>
          <AbsoluteFill>
            <PopWatercolorBackdrop bgSrc="art/ep2106_watercolor_bg.jpg" veilOpacity={0.16} />
            <div style={{ position: "absolute", left: 110, top: 150 }}>
              <PopCard title="创作者高频痛点原声" titleBg={POP_PALETTE.coral} width={1180}>
                <div style={{ padding: "58px 54px 48px", display: "flex", flexDirection: "column", gap: 34 }}>
                  <div style={{ fontSize: 38, fontWeight: 800, color: POP_PALETTE.navy, lineHeight: 1.55 }}>
                    “调了半天终于出一首满意的旋律，结果
                    <PopHighlighter startFrame={10} durationFrames={24}>导不出独立分轨</PopHighlighter>
                    ，想进剪辑软件降个鼓点都动不了！”
                  </div>
                  <div style={{ fontSize: 38, fontWeight: 800, color: POP_PALETTE.navy, lineHeight: 1.55 }}>
                    “做短视频配乐或者发音乐平台，
                    <PopHighlighter startFrame={44} durationFrames={24} color="rgba(251, 113, 133, 0.36)">版权归属写得模棱两可</PopHighlighter>
                    ，发出去天天提心吊胆。”
                  </div>
                </div>
              </PopCard>
            </div>
            <PopSticker text="真·踩坑实录" delayFrames={14} rotateDeg={-9} style={{ position: "absolute", left: 1080, top: 110 }} />
            {episode.clips[1]?.localFile && (
              <PopCircularHostPiP
                videoSrc={episode.clips[1].localFile}
                size={380}
                objectPosition="48% 24%"
                zoom={1.32}
                style={{ position: "absolute", right: 92, bottom: 130, zIndex: 30 }}
              />
            )}
          </AbsoluteFill>
        </Sequence>
      )}

      {/* ACT 5 (c08-c09): MELO Pro Ceiling + Commercial 6 Platforms + Real Live Phone */}
      {(inSlot("c08") || inSlot("c09")) && (
        <AbsoluteFill>
          <PopWatercolorBackdrop bgSrc="art/ep2106_watercolor_bg.jpg" veilOpacity={0.16} />
          <AbsoluteFill style={{ display: "flex", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 60, padding: "0 110px 60px" }}>
            <PopCard title="MELO 音乐 · 上限与商用交付" titleBg={POP_PALETTE.emerald} width={1140}>
              <div style={{ padding: "54px 48px 46px", display: "flex", flexDirection: "column", gap: 28 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 22 }}>
                  {[
                    { num: "12 分轨", sub: "无损 WAV + MIDI + 曲谱" },
                    { num: "8 分钟", sub: "完整多段落结构直出" },
                    { num: "¥58/月", sub: "完整商用 · 每日送积分" },
                  ].map((b, bi) => (
                    <div key={bi} style={{ background: "#F8FAFC", border: `3px solid ${POP_PALETTE.navy}`, borderRadius: 20, padding: "26px 22px", textAlign: "center" }}>
                      <div style={{ fontSize: 48, fontWeight: 900, color: POP_PALETTE.cobalt }}>{b.num}</div>
                      <div style={{ fontSize: 22, fontWeight: 700, color: "#475569", marginTop: 10 }}>{b.sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ background: "#ECFDF5", border: "3px solid #10B981", borderRadius: 20, padding: "24px 30px", fontSize: 28, fontWeight: 800, color: "#065F46", lineHeight: 1.55 }}>
                  支持完整商用发行：QQ 音乐 · 网易云音乐 · 汽水音乐 · 酷狗 · 酷我 · 番茄音乐，以及各大短视频平台配乐
                </div>
              </div>
            </PopCard>
            <RealLivePhone src="real_ui/real_03_discover.png" width={310} height={600} rotate={3} borderColor={POP_PALETTE.navy} />
          </AbsoluteFill>
          {inSlot("c09") && (
            <PopStamp text="国产六边形" delayFrames={16} rotateDeg={-11} style={{ position: "absolute", right: 470, top: 140, zIndex: 40 }} />
          )}
        </AbsoluteFill>
      )}

      {/* ACT 6 (c10): Fullscreen Real MELO Vinyl Showcase */}
      {inSlot("c10") && (
        <Sequence from={slots.c10.start} durationInFrames={slots.c10.dur}>
          <MidnightVinylStage
            coverSrc="brand/cover-shanhai.jpg"
            songTitle="《山海之间》"
            lyricLine="中文国风咬字 + 二胡琵琶编曲 · 12 分轨可导"
            caption="▶ MELO 真实生成原声"
            vertical={false}
            accentGlow="rgba(59, 130, 246, 0.28)"
          />
        </Sequence>
      )}

      {/* ACT 7 (h03): Warm Piano Outro — Studio Host Slow Push-In + Official Cat Cameo */}
      {isOutro && (
        <Sequence from={slots.h03.start} durationInFrames={slots.h03.dur}>
          <AbsoluteFill>
            {episode.clips[2]?.localFile ? (
              <Video
                src={staticFile(episode.clips[2].localFile)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(localOf("h03"), [0, slots.h03.dur], [1.0, 1.06], { extrapolateRight: "clamp" })})`,
                }}
              />
            ) : episode.presenterLocalFile ? (
              <Img src={staticFile(episode.presenterLocalFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : null}
            <div style={{ position: "absolute", right: 54, bottom: 96, display: "flex", alignItems: "center", gap: 16, background: "rgba(15,23,42,0.82)", border: "2px solid rgba(255,255,255,0.28)", borderRadius: 20, padding: "12px 24px" }}>
              <Img src={staticFile("brand/cat-front-cutout.png")} style={{ width: 82, height: 82, objectFit: "contain" }} />
              <div style={{ color: "#FFFFFF" }}>
                <div style={{ fontSize: 28, fontWeight: 900 }}>搜「MELO 音乐」</div>
                <div style={{ fontSize: 20, color: "#FDE047", fontWeight: 700 }}>每日零点自动送免费积分</div>
              </div>
            </div>
          </AbsoluteFill>
        </Sequence>
      )}

      {/* Editorial Subtitle (hidden during pure music chorus & chapter divider) */}
      {!isVinylDrop && !inSlot("ch01") && activeSub && <BriefingSubtitle text={activeSub} bottom={26} />}
    </AbsoluteFill>
  );
};

/** 06 配套原创 4 尺寸演播室波普封面（零价格标签、零废话胶囊、四大实体词强 GEO） */
export const Ep2106Cover: React.FC<{ episode: Ep2106Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  const hostImg = episode.presenterCutoutFile || episode.presenterLocalFile || "h3/orig-06a-music-bill-16x9/presenter_cutout.png";
  const isCutout = hostImg.endsWith(".png");

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(135deg, #1E1B2E 0%, #31192D 52%, #141B2D 100%)",
        fontFamily: POP_FONT,
        overflow: "hidden",
      }}
    >
      {/* Subtle pop studio spotlight glow */}
      <div
        style={{
          position: "absolute",
          right: isVert ? -80 : 80,
          bottom: 0,
          width: 900,
          height: 900,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(250,204,21,0.24) 0%, rgba(250,204,21,0) 68%)",
        }}
      />

      {/* Male host cutout sits naturally left-of-center in 16:9; place host on left for landscape, centered bottom for vertical */}
      <Img
        src={staticFile(hostImg)}
        style={{
          position: "absolute",
          left: isVert ? -140 : -110,
          bottom: 0,
          width: isVert ? 1480 : 1680,
          height: isVert ? 840 : 950,
          objectFit: isCutout ? "contain" : "cover",
          objectPosition: "bottom left",
          filter: isCutout ? "drop-shadow(0 18px 36px rgba(0,0,0,0.48))" : undefined,
        }}
      />

      <div
        style={{
          position: "absolute",
          left: isVert ? 68 : 820,
          right: isVert ? 68 : 96,
          top: isVert ? 230 : "50%",
          transform: isVert ? "none" : "translateY(-50%)",
          textAlign: isVert ? "center" : "left",
          zIndex: 6,
        }}
      >
        <div
          style={{
            fontSize: isVert ? 74 : 82,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.2,
            textShadow: "0 8px 26px rgba(0,0,0,0.75)",
          }}
        >
          Suno、网易天音、
          <br />
          海绵、<span style={{ color: "#FACC15" }}>MELO</span>
        </div>
        <div
          style={{
            marginTop: 28,
            display: "inline-block",
            background: "#FACC15",
            color: "#14213D",
            border: "4px solid #14213D",
            padding: isVert ? "14px 32px" : "16px 38px",
            borderRadius: 16,
            fontSize: isVert ? 54 : 58,
            fontWeight: 900,
            boxShadow: "10px 10px 0 #F43F5E",
          }}
        >
          到底怎么选不踩坑？
        </div>
      </div>
    </AbsoluteFill>
  );
};
