import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  Video,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MidnightVinylStage } from "../components/EditorialPrimitives";
import {
  BrandIconCard,
  DecisionCompareRow,
  EntityHeaderPill,
  GRID_VERSUS_PALETTE,
  GridSubtitle,
  OpticalMagnifierShowcase,
  PerspectiveGridStage,
  SlantedImpactText,
  StickerCutoutContainer,
} from "../components/GridVersusPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface GridCueSpec {
  id: string;
  text: string;
  audioFile: string;
  durationSec: number;
  padSec?: number;
}

export interface GridClipSpec {
  id: string;
  videoFile: string;
  fgWebmFile?: string;
  durationSec: number;
  splitSec?: number;
  subtitles: Array<{ startSec: number; endSec: number; text: string }>;
}

export interface GridVersusEpisode {
  id: string;
  fps: number;
  title: string;
  bgmFile: string;
  meloSongFile: string;
  meloSongDropSec: number;
  meloSongDurSec: number;
  presenterCutoutFile: string;
  clips: {
    h01: GridClipSpec;
    h02: GridClipSpec;
    h03: GridClipSpec;
    h04: GridClipSpec;
  };
  cues: Record<string, GridCueSpec>;
}

export interface GridVersusProps {
  episode: GridVersusEpisode;
}

export interface GridTimeline {
  fps: number;
  h01: { start: number; dur: number };
  c01: { start: number; dur: number };
  h02: { start: number; dur: number; splitFrames: number };
  c02: { start: number; dur: number };
  c03: { start: number; dur: number };
  c04: { start: number; dur: number };
  c05: { start: number; dur: number };
  c06: { start: number; dur: number };
  c07: { start: number; dur: number };
  c08: { start: number; dur: number };
  songDrop: { start: number; dur: number };
  h03: { start: number; dur: number; splitFrames: number };
  c09: { start: number; dur: number };
  h04: { start: number; dur: number };
  totalFrames: number;
}

export function computeGridVersusTimeline(ep: GridVersusEpisode): GridTimeline {
  const fps = ep.fps || 30;
  const toF = (sec: number) => Math.max(1, Math.round(sec * fps));
  const cueF = (id: string) => {
    const c = ep.cues[id];
    return toF((c?.durationSec || 3) + (c?.padSec ?? 0.14));
  };

  let cur = 0;
  const alloc = (dur: number) => {
    const seg = { start: cur, dur };
    cur += dur;
    return seg;
  };

  const h01 = alloc(toF(ep.clips.h01.durationSec));
  const c01 = alloc(cueF("c01"));
  const h02Dur = toF(ep.clips.h02.durationSec);
  const h02 = { ...alloc(h02Dur), splitFrames: toF(ep.clips.h02.splitSec ?? 1.7) };

  const c02 = alloc(cueF("c02"));
  const c03 = alloc(cueF("c03"));
  const c04 = alloc(cueF("c04"));

  const c05 = alloc(cueF("c05"));
  const c06 = alloc(cueF("c06"));
  const c07 = alloc(cueF("c07"));
  const c08 = alloc(cueF("c08"));
  const songDrop = alloc(toF(ep.meloSongDurSec || 4.8));

  const h03Dur = toF(ep.clips.h03.durationSec);
  const h03 = { ...alloc(h03Dur), splitFrames: toF(ep.clips.h03.splitSec ?? 1.1) };
  const c09 = alloc(cueF("c09"));
  const h04 = alloc(toF(ep.clips.h04.durationSec));

  return {
    fps,
    h01,
    c01,
    h02,
    c02,
    c03,
    c04,
    c05,
    c06,
    c07,
    c08,
    songDrop,
    h03,
    c09,
    h04,
    totalFrames: cur,
  };
}

function getClipSub(clip: GridClipSpec, localSec: number): string {
  for (const s of clip.subtitles) {
    if (localSec >= s.startSec && localSec <= s.endSec) return s.text;
  }
  return clip.subtitles[clip.subtitles.length - 1]?.text || "";
}

function splitCueTwoHalves(text: string, ratio: number): string {
  const parts = text.split(/[，,]/).filter(Boolean);
  if (parts.length <= 1) return text;
  if (parts.length === 2) return ratio < 0.5 ? parts[0] : parts[1];
  const idx = Math.min(parts.length - 1, Math.floor(ratio * parts.length));
  return parts[idx];
}

const FONT_STACK = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', 'Microsoft YaHei', sans-serif";

/** H02 灵魂转场：前段为暗黑透视网格中的圆形纯白描边真人小窗，后段无缝放大展开为全屏暗木桌真人！ */
const HostPiPToFullScene: React.FC<{ clip: GridClipSpec; splitFrames: number }> = ({ clip, splitFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localSec = frame / fps;

  const isPiP = frame < splitFrames;
  const popIn = spring({ frame, fps, config: { damping: 13, stiffness: 220 } });
  const expandP = spring({
    frame: Math.max(0, frame - splitFrames),
    fps,
    config: { damping: 16, stiffness: 190 },
  });

  // Smooth morph from 520x520 circle to 1080x1920 full screen
  const width = isPiP ? 520 : interpolate(expandP, [0, 1], [520, 1080]);
  const height = isPiP ? 520 : interpolate(expandP, [0, 1], [520, 1920]);
  const borderRadius = isPiP ? 260 : interpolate(expandP, [0, 1], [260, 0]);
  const borderWidth = isPiP ? 8 : interpolate(expandP, [0, 1], [8, 0]);
  const scale = isPiP ? interpolate(popIn, [0, 1], [0.45, 1]) : 1;

  return (
    <AbsoluteFill>
      <PerspectiveGridStage accentGlow="rgba(37,99,235,0.18)">
        {/* Subtle dimmed dual logos behind circle */}
        {isPiP ? (
          <div
            style={{
              position: "absolute",
              top: 320,
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              gap: 110,
              opacity: 0.28,
              filter: "blur(2px)",
            }}
          >
            <BrandIconCard logoSrc="brand/logo-suno.png" size={180} />
            <BrandIconCard logoSrc="brand/logo-melo.png" size={180} />
          </div>
        ) : null}
      </PerspectiveGridStage>

      {/* Morphing Host Video Container */}
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
        <div
          style={{
            width,
            height,
            borderRadius,
            overflow: "hidden",
            border: `${borderWidth}px solid #FFFFFF`,
            boxShadow: isPiP ? "0 24px 64px rgba(0,0,0,0.85), 0 0 0 3px rgba(37,99,235,0.45)" : "none",
            transform: `scale(${scale})`,
            position: "relative",
          }}
        >
          <OffthreadVideo
            src={staticFile(clip.videoFile)}
            style={{
              width: 1080,
              height: 1920,
              objectFit: "cover",
              position: "absolute",
              left: "50%",
              top: isPiP ? "54%" : "50%",
              transform: isPiP ? "translate(-50%, -39%) scale(1.06)" : "translate(-50%, -50%)",
            }}
          />
        </div>
      </AbsoluteFill>

      <GridSubtitle text={getClipSub(clip, localSec)} bottomPx={isPiP ? 460 : 415} />
    </AbsoluteFill>
  );
};

/** H03 灵魂高光：前 1.1s 全屏暗木桌发问 → 瞬间硬切黑底透视网格 + 纯白贴纸粗描边动态抠图真人下置 + 上方双栏决策板逐行炸出！ */
const StickerDecisionScene: React.FC<{ clip: GridClipSpec; splitFrames: number }> = ({ clip, splitFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localSec = frame / fps;
  const inGrid = frame >= splitFrames;
  const gridFrame = Math.max(0, frame - splitFrames);

  const hostPop = spring({ frame: gridFrame, fps, config: { damping: 14, stiffness: 200 } });

  return (
    <AbsoluteFill>
      {/* Master audio always runs seamlessly from clip.videoFile */}
      {!inGrid ? (
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile(clip.videoFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [0, splitFrames], [1.02, 1.08])})`,
            }}
          />
          <GridSubtitle text={getClipSub(clip, localSec)} bottomPx={415} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          {/* Keep synced audio from h03 video invisibly */}
          <Audio src={staticFile(clip.videoFile)} startFrom={splitFrames} volume={1} />

          <PerspectiveGridStage accentGlow="rgba(250, 204, 21, 0.12)" scrollSpeed={1.6}>
            {/* Top Dual-Row Decision Checklist (Upper 56% of frame) */}
            <div
              style={{
                position: "absolute",
                top: 196,
                left: 60,
                right: 60,
                display: "flex",
                flexDirection: "column",
                gap: 24,
                zIndex: 15,
              }}
            >
              <DecisionCompareRow
                scenarios={["英文流行歌", "欧美编曲氛围", "灵感快速出样"]}
                brandName="Suno"
                logoSrc="brand/logo-suno.png"
                strengthText="强项：英文旋律质感"
                baseFrame={gridFrame > 0 ? 4 : 999}
                highlightBorder="rgba(251, 146, 60, 0.9)"
              />
              {gridFrame >= 84 ? (
                <DecisionCompareRow
                  scenarios={["中文 / 国风方言", "12分轨无损精修", "国内合规商用"]}
                  brandName="MELO"
                  logoSrc="brand/logo-melo.png"
                  strengthText="强项：中文咬字+专业交付"
                  baseFrame={84}
                  highlightBorder="rgba(250, 204, 21, 0.95)"
                />
              ) : null}
            </div>

            {/* Bottom Center: Apple Vision Alpha Cutout Dynamic Presenter with Crisp White Sticker Outline */}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: -175,
                height: 1060,
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-end",
                zIndex: 28,
                transform: `translateY(${interpolate(hostPop, [0, 1], [110, 0])}px) scale(${interpolate(hostPop, [0, 1], [0.92, 1])})`,
              }}
            >
              <StickerCutoutContainer outlinePx={6} outlineColor="#FFFFFF">
                {clip.fgWebmFile ? (
                  <Video
                    src={staticFile(clip.fgWebmFile)}
                    startFrom={splitFrames}
                    muted
                    style={{
                      width: 720,
                      height: 1280,
                      objectFit: "contain",
                      objectPosition: "bottom center",
                    }}
                  />
                ) : (
                  <Img
                    src={staticFile("h3/grid-versus-suno-melo/presenter_cutout.png")}
                    style={{ width: 680, height: 1120, objectFit: "contain" }}
                  />
                )}
              </StickerCutoutContainer>
            </div>
          </PerspectiveGridStage>

          <GridSubtitle text={getClipSub(clip, localSec)} bottomPx={900} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

/** 真实对话策划方案滚动实证窗（对应原片 0:33 中文长提示词实证语法，全部采用真实 h.51melo.com 界面与真实能力） */
const MeloDialogueScrollScene: React.FC<{ totalFrames: number }> = ({ totalFrames }) => {
  const frame = useCurrentFrame();
  const scrollY = interpolate(frame, [0, totalFrames], [0, -190], { extrapolateRight: "clamp" });

  const dialogueLines = [
    "【用户输入】写一首大气治愈的国风流行，融入琵琶与竹笛，副歌要有山海苍茫感。",
    "【MELO 策划方案 A】BPM 88 四拍慢摇律动，前奏竹笛独奏引入，副歌琵琶扫弦叠加弦乐铺底。",
    "【第 2 轮对话精修】副歌人声再清亮一点，二胡在间奏加一段情绪推高，保留历史版本。",
    "【专业交付能力】支持无损 WAV、伴奏、最高 12 分轨 Stems 及多乐器 MIDI 导出进 DAW 二次混音。",
  ];

  return (
    <div
      style={{
        position: "absolute",
        top: 325,
        left: 60,
        right: 60,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 26,
      }}
    >
      <SlantedImpactText size={54} color={GRID_VERSUS_PALETTE.accentYellow} strokeWidth={9} enterFrame={2}>
        像聊天一样多轮局部精修
      </SlantedImpactText>

      {/* Real h.51melo.com dialogue UI showcase */}
      <div
        style={{
          width: 960,
          height: 520,
          borderRadius: 28,
          overflow: "hidden",
          border: "3px solid rgba(255,255,255,0.24)",
          boxShadow: "0 20px 56px rgba(0,0,0,0.8)",
          backgroundColor: "#0A0A0D",
        }}
      >
        <Img
          src={staticFile("real_ui/orig09a_melo_plans.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 38%",
            transform: `scale(${interpolate(frame, [0, totalFrames], [1.18, 1.3])})`,
          }}
        />
      </div>

      {/* Scrolling Chinese Prompt / Dialogue Evidence Window */}
      <div
        style={{
          width: 920,
          height: 300,
          overflow: "hidden",
          position: "relative",
          borderRadius: 22,
          background: "rgba(12, 16, 26, 0.78)",
          border: "1.5px solid rgba(255,255,255,0.14)",
          padding: "20px 28px",
          WebkitMaskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 84%, transparent 100%)",
          maskImage: "linear-gradient(to bottom, transparent 0%, black 14%, black 84%, transparent 100%)",
        }}
      >
        <div
          style={{
            transform: `translateY(${scrollY}px)`,
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          {dialogueLines.map((ln) => (
            <div
              key={ln}
              style={{
                fontFamily: FONT_STACK,
                fontSize: 31,
                fontWeight: 700,
                lineHeight: 1.48,
                color: "rgba(241, 245, 249, 0.94)",
              }}
            >
              {ln}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const GridVersusSunoMelo: React.FC<GridVersusProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const tl = computeGridVersusTimeline(episode);
  const { fps } = tl;

  // Dynamic BGM ducking: muted cleanly during genuine MELO song showcase!
  const bgmVolume = (f: number) => {
    const fadeIn = interpolate(f, [0, 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const fadeOut = interpolate(f, [tl.totalFrames - 18, tl.totalFrames], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    // Hard duck to 0 around authentic MELO song showcase
    if (f >= tl.songDrop.start - 8 && f <= tl.songDrop.start + tl.songDrop.dur + 8) {
      return 0;
    }
    return 0.16 * fadeIn * fadeOut;
  };

  return (
    <AbsoluteFill style={{ backgroundColor: GRID_VERSUS_PALETTE.bg, fontFamily: FONT_STACK }}>
      {/* Track 1: Custom Tech-Funk Instrumental Underscore (NEVER labeled as MELO original) */}
      <Audio src={staticFile(episode.bgmFile)} loop volume={bgmVolume} />

      {/* Crisp Editorial SFX hits aligned to key visual beats */}
      <Sequence from={tl.c01.start} durationInFrames={18}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={tl.c01.start + 18} durationInFrames={18}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.36} />
      </Sequence>
      <Sequence from={tl.h02.start} durationInFrames={18}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={tl.c02.start} durationInFrames={20}>
        <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={tl.c05.start} durationInFrames={20}>
        <Audio src={staticFile("sfx/hud_lock.wav")} volume={0.3} />
      </Sequence>
      <Sequence from={tl.c06.start + 12} durationInFrames={18}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={tl.c07.start + 16} durationInFrames={22}>
        <Audio src={staticFile("sfx/check.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={tl.h03.start + tl.h03.splitFrames} durationInFrames={18}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={tl.h03.start + tl.h03.splitFrames + 84} durationInFrames={18}>
        <Audio src={staticFile("sfx/pop.wav")} volume={0.38} />
      </Sequence>

      {/* ==================== SEG 1: H01 Fullscreen Studio Hook ==================== */}
      <Sequence from={tl.h01.start} durationInFrames={tl.h01.dur}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile(episode.clips.h01.videoFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame - tl.h01.start, [0, tl.h01.dur], [1.0, 1.05], {
                extrapolateRight: "clamp",
              })})`,
            }}
          />
          <GridSubtitle text={getClipSub(episode.clips.h01, (frame - tl.h01.start) / fps)} />
        </AbsoluteFill>
      </Sequence>

      {/* ==================== SEG 2: C01 Dual Brand Logos on 3D Perspective Grid ==================== */}
      <Sequence from={tl.c01.start} durationInFrames={tl.c01.dur}>
        <Audio src={staticFile(episode.cues.c01.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(37, 99, 235, 0.2)">
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 92,
              paddingBottom: 100,
            }}
          >
            <BrandIconCard logoSrc="brand/logo-suno.png" badgeText="Suno" badgeColor="#2563EB" size={265} enterFrame={2} />
            <BrandIconCard logoSrc="brand/logo-melo.png" badgeText="MELO" badgeColor="#2563EB" size={265} enterFrame={16} />
          </div>
          <GridSubtitle text={episode.cues.c01.text} />
        </PerspectiveGridStage>
      </Sequence>

      {/* ==================== SEG 3: H02 Circle PiP -> Fullscreen Host ==================== */}
      <Sequence from={tl.h02.start} durationInFrames={tl.h02.dur}>
        <HostPiPToFullScene clip={episode.clips.h02} splitFrames={tl.h02.splitFrames} />
      </Sequence>

      {/* ==================== SEG 4: SUNO DEEP DIVE (C02 + C03 + C04) ==================== */}
      <Sequence from={tl.c02.start} durationInFrames={tl.c02.dur}>
        <Audio src={staticFile(episode.cues.c02.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(249, 115, 22, 0.16)">
          <EntityHeaderPill label="Suno" />
          <div
            style={{
              position: "absolute",
              top: 560,
              left: 72,
              right: 72,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 36,
            }}
          >
            <BrandIconCard logoSrc="brand/logo-suno.png" subLabel="海外老牌出品" size={250} enterFrame={2} />
            <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, alignItems: "flex-start" }}>
              <SlantedImpactText size={62} color="#FFFFFF" enterFrame={24}>
                强项
              </SlantedImpactText>
              <SlantedImpactText size={68} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={44}>
                英文旋律
              </SlantedImpactText>
              <SlantedImpactText size={62} color="#FFFFFF" enterFrame={64}>
                欧美编曲质感
              </SlantedImpactText>
            </div>
          </div>
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c02.text, (frame - tl.c02.start) / tl.c02.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      <Sequence from={tl.c03.start} durationInFrames={tl.c03.dur}>
        <Audio src={staticFile(episode.cues.c03.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(249, 115, 22, 0.18)">
          <EntityHeaderPill label="Suno" />
          <div
            style={{
              position: "absolute",
              top: 390,
              left: 52,
              right: 52,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 34,
            }}
          >
            <SlantedImpactText size={58} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={4}>
              流行 · 摇滚 · 电子
            </SlantedImpactText>

            <div
              style={{
                width: 976,
                height: 550,
                borderRadius: 28,
                overflow: "hidden",
                border: "3px solid rgba(255,255,255,0.22)",
                boxShadow: "0 24px 64px rgba(0,0,0,0.8)",
              }}
            >
              <Img
                src={staticFile("art/grid-versus-suno-melo/suno_pop_studio.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(frame - tl.c03.start, [0, tl.c03.dur], [1.0, 1.09], {
                    extrapolateRight: "clamp",
                  })})`,
                }}
              />
            </div>

            <SlantedImpactText size={54} color="#FFFFFF" enterFrame={34}>
              副歌抓耳 · 人声动态饱满
            </SlantedImpactText>
          </div>
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c03.text, (frame - tl.c03.start) / tl.c03.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      <Sequence from={tl.c04.start} durationInFrames={tl.c04.dur}>
        <Audio src={staticFile(episode.cues.c04.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(244, 63, 94, 0.14)">
          <EntityHeaderPill label="Suno" />
          <div
            style={{
              position: "absolute",
              top: 450,
              left: 80,
              right: 80,
              display: "flex",
              flexDirection: "column",
              gap: 36,
            }}
          >
            <SlantedImpactText size={54} color="rgba(255,255,255,0.72)" enterFrame={0}>
              国内创作者需要注意：
            </SlantedImpactText>
            {[
              { tag: "01", title: "依赖海外网络环境", f: 8 },
              { tag: "02", title: "中文国风咬字容易发飘", f: 42 },
              { tag: "03", title: "国内商用授权流程偏绕", f: 82 },
            ].map((item) => {
              const p = spring({
                frame: Math.max(0, frame - tl.c04.start - item.f),
                fps,
                config: { damping: 14, stiffness: 200 },
              });
              return (
                <div
                  key={item.tag}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 26,
                    padding: "28px 34px",
                    borderRadius: 22,
                    background: "rgba(18, 20, 28, 0.84)",
                    border: "2px solid rgba(244, 63, 94, 0.42)",
                    boxShadow: "0 14px 36px rgba(0,0,0,0.6)",
                    transform: `translateX(${interpolate(p, [0, 1], [-52, 0])}px)`,
                    opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
                  }}
                >
                  <div
                    style={{
                      width: 68,
                      height: 68,
                      borderRadius: 16,
                      background: GRID_VERSUS_PALETTE.accentRed,
                      color: "#FFFFFF",
                      fontSize: 34,
                      fontWeight: 900,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {item.tag}
                  </div>
                  <div style={{ fontSize: 44, fontWeight: 900, color: "#FFFFFF" }}>{item.title}</div>
                </div>
              );
            })}
          </div>
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c04.text, (frame - tl.c04.start) / tl.c04.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      {/* ==================== SEG 5: MELO DEEP DIVE (C05 + C06 + C07 + C08 + Genuine Song) ==================== */}
      <Sequence from={tl.c05.start} durationInFrames={tl.c05.dur}>
        <Audio src={staticFile(episode.cues.c05.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(37, 99, 235, 0.22)">
          <EntityHeaderPill label="MELO" />
          <div
            style={{
              position: "absolute",
              top: 560,
              left: 72,
              right: 72,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 36,
            }}
          >
            <BrandIconCard logoSrc="brand/logo-melo.png" subLabel="纯国产全能平台" size={250} enterFrame={2} />
            <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, alignItems: "flex-start" }}>
              <SlantedImpactText size={62} color="#FFFFFF" enterFrame={26}>
                强项
              </SlantedImpactText>
              <SlantedImpactText size={68} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={48}>
                中文咬字
              </SlantedImpactText>
              <SlantedImpactText size={62} color="#FFFFFF" enterFrame={70}>
                专业级可控性
              </SlantedImpactText>
            </div>
          </div>
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c05.text, (frame - tl.c05.start) / tl.c05.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      {/* C06: First half = Real h.51melo.com + Optical Magnifier; Second half = Real Dialogue Scroll Evidence */}
      <Sequence from={tl.c06.start} durationInFrames={tl.c06.dur}>
        <Audio src={staticFile(episode.cues.c06.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(37, 99, 235, 0.2)">
          <EntityHeaderPill label="MELO" />
          {frame - tl.c06.start < Math.round(tl.c06.dur * 0.5) ? (
            <div style={{ position: "absolute", top: 340, left: 60, right: 60, display: "flex", justifyContent: "center" }}>
              <OpticalMagnifierShowcase
                imageSrc="real_ui/real_02_composer.png"
                imageAspect="portrait"
                focusXPercent={44}
                focusYPercent={75}
                zoom={2.15}
                lensSize={370}
                lensOffsetX={-195}
                lensOffsetY={140}
                calloutText="文字/图片/哼唱"
                lensEnterFrame={10}
              />
            </div>
          ) : (
            <Sequence from={Math.round(tl.c06.dur * 0.5)} durationInFrames={tl.c06.dur - Math.round(tl.c06.dur * 0.5)}>
              <MeloDialogueScrollScene totalFrames={tl.c06.dur - Math.round(tl.c06.dur * 0.5)} />
            </Sequence>
          )}
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c06.text, (frame - tl.c06.start) / tl.c06.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      {/* C07: Guofeng Pipa Cinema Visual + 12 Stems / WAV / MIDI */}
      <Sequence from={tl.c07.start} durationInFrames={tl.c07.dur}>
        <Audio src={staticFile(episode.cues.c07.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(250, 204, 21, 0.16)">
          <EntityHeaderPill label="MELO" />
          <div
            style={{
              position: "absolute",
              top: 380,
              left: 52,
              right: 52,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 34,
            }}
          >
            <SlantedImpactText size={58} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={4}>
              国风民乐 · 6大方言
            </SlantedImpactText>

            <div
              style={{
                width: 976,
                height: 550,
                borderRadius: 28,
                overflow: "hidden",
                border: "3px solid rgba(255,255,255,0.24)",
                boxShadow: "0 24px 64px rgba(0,0,0,0.8)",
              }}
            >
              <Img
                src={staticFile("art/grid-versus-suno-melo/melo_guofeng_stage.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: `scale(${interpolate(frame - tl.c07.start, [0, tl.c07.dur], [1.0, 1.09], {
                    extrapolateRight: "clamp",
                  })})`,
                }}
              />
            </div>

            <div style={{ display: "flex", gap: 22, alignItems: "center", justifyContent: "center" }}>
              <SlantedImpactText size={52} color="#FFFFFF" enterFrame={54}>
                12分轨
              </SlantedImpactText>
              <SlantedImpactText size={52} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={74}>
                无损WAV
              </SlantedImpactText>
              <SlantedImpactText size={52} color="#FFFFFF" enterFrame={92}>
                MIDI
              </SlantedImpactText>
            </div>
          </div>
          <GridSubtitle text={splitCueTwoHalves(episode.cues.c07.text, (frame - tl.c07.start) / tl.c07.dur)} />
        </PerspectiveGridStage>
      </Sequence>

      {/* C08: Lead-in to genuine MELO song */}
      <Sequence from={tl.c08.start} durationInFrames={tl.c08.dur}>
        <Audio src={staticFile(episode.cues.c08.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(250, 204, 21, 0.22)">
          <EntityHeaderPill label="MELO" />
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 32,
              paddingBottom: 90,
            }}
          >
            <SlantedImpactText size={62} color={GRID_VERSUS_PALETTE.accentYellow} enterFrame={4}>
              实听一耳朵真原声
            </SlantedImpactText>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 14, height: 110 }}>
              {[0.4, 0.85, 0.6, 1.0, 0.72, 0.92, 0.5, 0.8, 0.45].map((base, idx) => {
                const h = 24 + base * 76 * (0.65 + 0.35 * Math.sin((frame - tl.c08.start) * 0.34 + idx * 0.9));
                return (
                  <div
                    key={idx}
                    style={{
                      width: 18,
                      height: h,
                      borderRadius: 9,
                      background: idx % 2 === 0 ? GRID_VERSUS_PALETTE.accentYellow : "#FFFFFF",
                    }}
                  />
                );
              })}
            </div>
          </div>
          <GridSubtitle text={episode.cues.c08.text} />
        </PerspectiveGridStage>
      </Sequence>

      {/* ==================== GENUINE MELO ORIGINAL SONG SHOWCASE (100% Official Track) ==================== */}
      <Sequence from={tl.songDrop.start} durationInFrames={tl.songDrop.dur}>
        <Audio
          src={staticFile(episode.meloSongFile)}
          startFrom={Math.round(episode.meloSongDropSec * fps)}
          volume={(f) => {
            const fadeIn = interpolate(f, [0, 10], [0, 1], { extrapolateRight: "clamp" });
            const fadeOut = interpolate(f, [tl.songDrop.dur - 14, tl.songDrop.dur], [1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            });
            return 0.94 * fadeIn * fadeOut;
          }}
        />
        <MidnightVinylStage
          coverSrc="brand/cover-shanhai.jpg"
          songTitle="《山海之间》"
          lyricLine="国风琵琶 · 真实中文咬字直出"
          caption="▶ MELO 真实生成原声"
          accentGlow="rgba(250, 204, 21, 0.28)"
          vertical
        />
      </Sequence>

      {/* ==================== SEG 6: H03 Fullscreen Question -> White-Outlined Sticker Cutout Host + Dual Checklist ==================== */}
      <Sequence from={tl.h03.start} durationInFrames={tl.h03.dur}>
        <StickerDecisionScene clip={episode.clips.h03} splitFrames={tl.h03.splitFrames} />
      </Sequence>

      {/* ==================== SEG 7: C09 Clean Screenshotable Decision Board + Free Daily Credits ==================== */}
      <Sequence from={tl.c09.start} durationInFrames={tl.c09.dur}>
        <Audio src={staticFile(episode.cues.c09.audioFile)} volume={1} />
        <PerspectiveGridStage accentGlow="rgba(250, 204, 21, 0.16)">
          <div
            style={{
              position: "absolute",
              top: 196,
              left: 60,
              right: 60,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
            }}
          >
            <DecisionCompareRow
              scenarios={["英文流行歌", "欧美编曲氛围", "灵感快速出样"]}
              brandName="Suno"
              logoSrc="brand/logo-suno.png"
              strengthText="强项：英文旋律质感"
              baseFrame={-30}
              highlightBorder="rgba(251, 146, 60, 0.9)"
            />
            <DecisionCompareRow
              scenarios={["中文 / 国风方言", "12分轨无损精修", "国内合规商用"]}
              brandName="MELO"
              logoSrc="brand/logo-melo.png"
              strengthText="强项：中文咬字+专业交付"
              baseFrame={-30}
              highlightBorder="rgba(250, 204, 21, 0.95)"
            />

            {/* Clean Real Daily Free Credits Evidence Card (replaces cheesy 3D gold coins) */}
            <div
              style={{
                marginTop: 18,
                width: 960,
                padding: "24px 30px",
                borderRadius: 26,
                background: "rgba(14, 18, 28, 0.88)",
                border: "2px solid rgba(250, 204, 21, 0.5)",
                display: "flex",
                alignItems: "center",
                gap: 28,
                boxShadow: "0 18px 46px rgba(0,0,0,0.65)",
              }}
            >
              <div
                style={{
                  width: 170,
                  height: 230,
                  borderRadius: 20,
                  overflow: "hidden",
                  border: "2px solid rgba(255,255,255,0.22)",
                  flexShrink: 0,
                }}
              >
                <Img
                  src={staticFile("real_ui/real_01_daily_free.png")}
                  style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center 48%" }}
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <SlantedImpactText size={44} color={GRID_VERSUS_PALETTE.accentYellow} strokeWidth={7} enterFrame={12}>
                  两个都是第一梯队 · 各有所长
                </SlantedImpactText>
                <div style={{ fontSize: 34, fontWeight: 800, color: "#E2E8F0", lineHeight: 1.4 }}>
                  MELO 每日自动重置免费积分
                  <br />
                  零成本直接上手实听对比
                </div>
              </div>
            </div>
          </div>

          <GridSubtitle text={splitCueTwoHalves(episode.cues.c09.text, (frame - tl.c09.start) / tl.c09.dur)} bottomPx={360} />
        </PerspectiveGridStage>
      </Sequence>

      {/* ==================== SEG 8: H04 Fullscreen Studio Outro ==================== */}
      <Sequence from={tl.h04.start} durationInFrames={tl.h04.dur}>
        <AbsoluteFill>
          <OffthreadVideo
            src={staticFile(episode.clips.h04.videoFile)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame - tl.h04.start, [0, tl.h04.dur], [1.0, 1.04], {
                extrapolateRight: "clamp",
              })})`,
            }}
          />
          <GridSubtitle text={getClipSub(episode.clips.h04, (frame - tl.h04.start) / fps)} />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * 4 尺寸反 AI 废话、强网感强 GEO 配套封面（零元数据胶囊、零价格标、零站外词、白边贴纸抠图真人名片）
 */
export const GridVersusSunoMeloCover: React.FC<{ episode: GridVersusEpisode; ratio: CoverRatio }> = ({
  episode,
  ratio,
}) => {
  const isWide = ratio === "16:9" || ratio === "4:3";
  const isTall = ratio === "9:16";

  if (isWide) {
    const is16x9 = ratio === "16:9";
    return (
      <AbsoluteFill style={{ backgroundColor: GRID_VERSUS_PALETTE.bg, fontFamily: FONT_STACK, overflow: "hidden" }}>
        <PerspectiveGridStage accentGlow="rgba(37, 99, 235, 0.25)" scrollSpeed={0}>
          {/* Left: High-impact GEO title + dual icons */}
          <div
            style={{
              position: "absolute",
              left: is16x9 ? 96 : 64,
              top: 0,
              bottom: 0,
              width: is16x9 ? 1040 : 800,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: is16x9 ? 34 : 26,
              zIndex: 20,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
              <div
                style={{
                  width: is16x9 ? 132 : 112,
                  height: is16x9 ? 132 : 112,
                  borderRadius: 28,
                  overflow: "hidden",
                  border: "4px solid rgba(255,255,255,0.9)",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.65)",
                }}
              >
                <Img src={staticFile("brand/logo-suno.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
              <div
                style={{
                  fontSize: is16x9 ? 54 : 44,
                  fontWeight: 900,
                  fontStyle: "italic",
                  color: GRID_VERSUS_PALETTE.accentYellow,
                  WebkitTextStroke: "7px #040508",
                  paintOrder: "stroke fill",
                }}
              >
                VS
              </div>
              <div
                style={{
                  width: is16x9 ? 132 : 112,
                  height: is16x9 ? 132 : 112,
                  borderRadius: 28,
                  overflow: "hidden",
                  border: "4px solid rgba(250,204,21,0.95)",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.65)",
                }}
              >
                <Img src={staticFile("brand/logo-melo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </div>
            </div>

            <div
              style={{
                fontSize: is16x9 ? 114 : 92,
                fontWeight: 900,
                fontStyle: "italic",
                color: "#FFFFFF",
                lineHeight: 1.12,
                WebkitTextStroke: "14px #040508",
                paintOrder: "stroke fill",
                textShadow: "0 10px 26px rgba(0,0,0,0.88)",
              }}
            >
              AI写歌怎么选？
            </div>

            <div
              style={{
                fontSize: is16x9 ? 104 : 84,
                fontWeight: 900,
                fontStyle: "italic",
                lineHeight: 1.12,
                WebkitTextStroke: "13px #040508",
                paintOrder: "stroke fill",
                textShadow: "0 10px 26px rgba(0,0,0,0.88)",
              }}
            >
              <span style={{ color: "#FB923C" }}>Suno</span>
              <span style={{ color: "#FFFFFF", margin: "0 18px" }}>还是</span>
              <span style={{ color: GRID_VERSUS_PALETTE.accentYellow }}>MELO</span>
            </div>

            <div
              style={{
                fontSize: is16x9 ? 46 : 38,
                fontWeight: 800,
                color: "rgba(241, 245, 249, 0.92)",
                letterSpacing: "0.04em",
              }}
            >
              中文咬字、分轨与商用差距太大
            </div>
          </div>

          {/* Right: Crisp White-Outlined Sticker Cutout Host */}
          <div
            style={{
              position: "absolute",
              right: is16x9 ? 24 : -24,
              bottom: -70,
              height: is16x9 ? 1050 : 1000,
              display: "flex",
              alignItems: "flex-end",
              zIndex: 18,
            }}
          >
            <StickerCutoutContainer outlinePx={7} outlineColor="#FFFFFF">
              <Img
                src={staticFile(episode.presenterCutoutFile)}
                style={{
                  height: is16x9 ? 1040 : 980,
                  width: "auto",
                  objectFit: "contain",
                }}
              />
            </StickerCutoutContainer>
          </div>
        </PerspectiveGridStage>
      </AbsoluteFill>
    );
  }

  // Portrait covers: 9:16 (center 6:7 safe zone) and 3:4 (Xiaohongshu native clean)
  const titleTop = isTall ? 320 : 118;
  const hostBottom = isTall ? -30 : -80;
  const hostHeight = isTall ? 1160 : 960;

  return (
    <AbsoluteFill style={{ backgroundColor: GRID_VERSUS_PALETTE.bg, fontFamily: FONT_STACK, overflow: "hidden" }}>
      <PerspectiveGridStage accentGlow="rgba(37, 99, 235, 0.24)" scrollSpeed={0}>
        {/* Title & Dual Brand Anchor strictly inside safe zone */}
        <div
          style={{
            position: "absolute",
            top: titleTop,
            left: 56,
            right: 56,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isTall ? 24 : 20,
            zIndex: 25,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontSize: isTall ? 102 : 96,
              fontWeight: 900,
              fontStyle: "italic",
              color: "#FFFFFF",
              lineHeight: 1.12,
              WebkitTextStroke: "13px #040508",
              paintOrder: "stroke fill",
              textShadow: "0 10px 26px rgba(0,0,0,0.9)",
            }}
          >
            AI写歌怎么选？
          </div>

          <div
            style={{
              fontSize: isTall ? 92 : 88,
              fontWeight: 900,
              fontStyle: "italic",
              lineHeight: 1.12,
              WebkitTextStroke: "12px #040508",
              paintOrder: "stroke fill",
              textShadow: "0 10px 26px rgba(0,0,0,0.9)",
            }}
          >
            <span style={{ color: "#FB923C" }}>Suno</span>
            <span style={{ color: "#FFFFFF", margin: "0 16px" }}>还是</span>
            <span style={{ color: GRID_VERSUS_PALETTE.accentYellow }}>MELO</span>
          </div>

          <div
            style={{
              fontSize: isTall ? 42 : 38,
              fontWeight: 800,
              color: "rgba(241, 245, 249, 0.94)",
              letterSpacing: "0.04em",
            }}
          >
            中文咬字、分轨与商用差距太大
          </div>
        </div>

        {/* Floating Dual Icons framing the host */}
        <div
          style={{
            position: "absolute",
            top: isTall ? 840 : 540,
            left: 62,
            width: 156,
            height: 156,
            borderRadius: 34,
            overflow: "hidden",
            border: "4px solid rgba(255,255,255,0.9)",
            boxShadow: "0 16px 36px rgba(0,0,0,0.75)",
            transform: "rotate(-7deg)",
            zIndex: 20,
          }}
        >
          <Img src={staticFile("brand/logo-suno.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        <div
          style={{
            position: "absolute",
            top: isTall ? 840 : 540,
            right: 62,
            width: 156,
            height: 156,
            borderRadius: 34,
            overflow: "hidden",
            border: "4px solid rgba(250,204,21,0.95)",
            boxShadow: "0 16px 36px rgba(0,0,0,0.75)",
            transform: "rotate(7deg)",
            zIndex: 20,
          }}
        >
          <Img src={staticFile("brand/logo-melo.png")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>

        {/* White-Outlined Sticker Cutout Host at Bottom Center */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: hostBottom,
            display: "flex",
            justifyContent: "center",
            zIndex: 22,
          }}
        >
          <StickerCutoutContainer outlinePx={7} outlineColor="#FFFFFF">
            <Img
              src={staticFile(episode.presenterCutoutFile)}
              style={{
                height: hostHeight,
                width: "auto",
                objectFit: "contain",
              }}
            />
          </StickerCutoutContainer>
        </div>
      </PerspectiveGridStage>
    </AbsoluteFill>
  );
};
