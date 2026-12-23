import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  BrandVersusBadges,
  DUEL_PALETTE,
  DuelAlbumCard,
  DuelTopProgressBar,
  DuelVlogSubtitle,
  FrostedPromptCard,
  LyricWhisperPill,
} from "../components/EarphoneDuelPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface TimedLine {
  startSec: number;
  endSec: number;
  text: string;
}

export interface DuelTrackSpec {
  brand: string;
  subLabel?: string;
  coverFile: string;
  audioFile: string;
  durationSec: number;
  peaks: number[];
  lyrics: TimedLine[];
}

export interface H3DuelClip {
  id: string;
  role: "talk" | "react";
  duration: number;
  useHeadphones: boolean;
  spokenLine?: string;
  localFile?: string;
  cutFile?: string;
  actualDurationSec?: number;
  subtitles?: Array<{ startSec: number; endSec: number; text: string }>;
}

export interface Orig09AEpisode {
  id: string;
  styleId: string;
  aspect: string;
  fps?: number;
  promptDisplayLines: string[];
  presenterNoHpLocal: string;
  presenterWithHpLocal: string;
  presenterWithHpCutout?: string;
  sunoCoverFile: string;
  switchSfxFile?: string;
  trackA: DuelTrackSpec;
  trackB: DuelTrackSpec;
  h3Clips?: H3DuelClip[];
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Orig09AProps = {
  episode: Orig09AEpisode;
};

export function computeOrig09ATimeline(ep: Orig09AEpisode, fps = 24) {
  const findClip = (id: string) => ep.h3Clips?.find((c) => c.id === id);
  const clipDur = (id: string, fallback: number) => {
    const c = findClip(id);
    return c?.actualDurationSec ?? c?.duration ?? fallback;
  };

  const open1Sec = clipDur("open_1", 6.5);
  const open2Sec = clipDur("open_2", 5.8);
  const trackASec = ep.trackA?.durationSec ?? 18.8;
  const trackBSec = ep.trackB?.durationSec ?? 20.4;
  const closeSec = clipDur("close_1", 6.8);

  const open1Frames = Math.round(open1Sec * fps);
  const open2Frames = Math.round(open2Sec * fps);
  const openTotalFrames = open1Frames + open2Frames;

  const trackAStart = openTotalFrames;
  const trackAFrames = Math.round(trackASec * fps);

  const trackBStart = trackAStart + trackAFrames;
  const trackBFrames = Math.round(trackBSec * fps);

  const closeStart = trackBStart + trackBFrames;
  const closeFrames = Math.round(closeSec * fps);

  const totalFrames = closeStart + closeFrames;

  return {
    fps,
    open1Frames,
    open2Frames,
    openTotalFrames,
    trackAStart,
    trackAFrames,
    trackBStart,
    trackBFrames,
    closeStart,
    closeFrames,
    totalFrames,
  };
}

/** 渲染一段由 2 个独立 H3 静音 Reaction 片段衔接的沉浸试听画面（严禁循环复用同一段！） */
const ReactionPairLayer: React.FC<{
  clip1Src?: string;
  clip1DurFrames: number;
  clip2Src?: string;
  clip2DurFrames: number;
  fallbackImg: string;
  totalFrames: number;
}> = ({ clip1Src, clip1DurFrames, clip2Src, clip2DurFrames, fallbackImg, totalFrames }) => {
  const frame = useCurrentFrame();
  const xfade = 8;

  if (!clip1Src || !clip2Src) {
    const sc = interpolate(frame, [0, totalFrames], [1.0, 1.035]);
    return (
      <AbsoluteFill>
        <Img
          src={staticFile(fallbackImg)}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${sc})` }}
        />
      </AbsoluteFill>
    );
  }

  const splitAt = Math.min(clip1DurFrames - xfade, Math.max(Math.floor(totalFrames * 0.48), totalFrames - clip2DurFrames + xfade));
  const clip2Opacity = interpolate(frame, [splitAt, splitAt + xfade], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill>
      <Sequence from={0} durationInFrames={Math.min(clip1DurFrames, splitAt + xfade + 4)}>
        <OffthreadVideo
          src={staticFile(clip1Src)}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </Sequence>
      <Sequence from={splitAt} durationInFrames={Math.max(1, totalFrames - splitAt)}>
        <AbsoluteFill style={{ opacity: clip2Opacity }}>
          <OffthreadVideo
            src={staticFile(clip2Src)}
            muted
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export const Orig09AEarphoneDuel: React.FC<Orig09AProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeOrig09ATimeline(episode, fps);

  const getClip = (id: string) => episode.h3Clips?.find((c) => c.id === id);
  const clipSrc = (id: string) => {
    const c = getClip(id);
    return c?.cutFile || c?.localFile;
  };
  const clipFrames = (id: string, fallbackSec: number) => {
    const c = getClip(id);
    return Math.round((c?.actualDurationSec ?? c?.duration ?? fallbackSec) * fps);
  };

  // Determine current talk subtitle
  let activeTalkSub = "";
  const open1 = getClip("open_1");
  const open2 = getClip("open_2");
  const close1 = getClip("close_1");

  if (frame < tl.open1Frames && open1?.subtitles?.length) {
    const t = frame / fps;
    const hit = open1.subtitles.find((s) => t >= s.startSec && t <= s.endSec);
    if (hit) activeTalkSub = hit.text;
  } else if (frame >= tl.open1Frames && frame < tl.openTotalFrames && open2?.subtitles?.length) {
    const t = (frame - tl.open1Frames) / fps;
    const hit = open2.subtitles.find((s) => t >= s.startSec && t <= s.endSec);
    if (hit) activeTalkSub = hit.text;
  } else if (frame >= tl.closeStart && close1?.subtitles?.length) {
    const t = (frame - tl.closeStart) / fps;
    const hit = close1.subtitles.find((s) => t >= s.startSec && t <= s.endSec);
    if (hit) activeTalkSub = hit.text;
  }

  // Duel phase active states
  const inDuel = frame >= tl.trackAStart && frame < tl.closeStart;
  const duelEnter = spring({
    frame: Math.max(0, frame - tl.trackAStart),
    fps,
    config: { damping: 16, stiffness: 120, mass: 0.85 },
  });
  const duelExit = interpolate(frame, [tl.closeStart - 10, tl.closeStart], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const duelOpacity = inDuel ? duelEnter * duelExit : 0;

  // Smooth spring transition from Track A (0) to Track B (1)
  const switchSpring =
    frame < tl.trackBStart
      ? 0
      : spring({
          frame: frame - tl.trackBStart,
          fps,
          config: { damping: 15, stiffness: 135, mass: 0.8 },
        });
  const activeA = 1 - switchSpring;
  const activeB = switchSpring;

  const progressA =
    frame < tl.trackAStart
      ? 0
      : frame >= tl.trackBStart
        ? 1
        : (frame - tl.trackAStart) / Math.max(1, tl.trackAFrames);
  const progressB =
    frame < tl.trackBStart
      ? 0
      : frame >= tl.closeStart
        ? 1
        : (frame - tl.trackBStart) / Math.max(1, tl.trackBFrames);

  // Current lyric whisper pill during Track A or Track B
  let activeLyric = "";
  let lyricOpacity = 0;
  let lyricColor = DUEL_PALETTE.sunoCoral;
  if (inDuel) {
    const isB = frame >= tl.trackBStart;
    const localSec = (frame - (isB ? tl.trackBStart : tl.trackAStart)) / fps;
    const list = isB ? episode.trackB.lyrics : episode.trackA.lyrics;
    lyricColor = isB ? DUEL_PALETTE.meloTeal : DUEL_PALETTE.sunoCoral;
    const hit = list.find((l) => localSec >= l.startSec && localSec <= l.endSec);
    if (hit) {
      activeLyric = hit.text;
      const fadeIn = interpolate(localSec, [hit.startSec, hit.startSec + 0.35], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const fadeOut = interpolate(localSec, [hit.endSec - 0.35, hit.endSec], [1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      lyricOpacity = fadeIn * fadeOut * duelOpacity;
    }
  }

  // Closing factual strip (strictly objective, non-plastic)
  const closeLocal = frame - tl.closeStart;
  const showCloseStrip = frame >= tl.closeStart + Math.round(1.5 * fps) && frame < tl.totalFrames - Math.round(1.4 * fps);
  const closeStripEnter = spring({
    frame: Math.max(0, closeLocal - Math.round(1.5 * fps)),
    fps,
    config: { damping: 16, stiffness: 140, mass: 0.75 },
  });
  const closeStripExit = interpolate(
    frame,
    [tl.totalFrames - Math.round(1.8 * fps), tl.totalFrames - Math.round(1.4 * fps)],
    [1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const closeStripOp = showCloseStrip ? closeStripEnter * closeStripExit : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: "#0E1016" }}>
      {/* ==================== 1. BASE FULL-SCREEN REAL PRESENTER VIDEO ==================== */}
      {/* Open 1 (no headphones) */}
      <Sequence from={0} durationInFrames={tl.open1Frames}>
        {clipSrc("open_1") ? (
          <OffthreadVideo
            src={staticFile(clipSrc("open_1")!)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(episode.presenterNoHpLocal)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </Sequence>

      {/* Open 2 (no headphones) */}
      <Sequence from={tl.open1Frames} durationInFrames={tl.open2Frames}>
        {clipSrc("open_2") ? (
          <OffthreadVideo
            src={staticFile(clipSrc("open_2")!)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(episode.presenterNoHpLocal)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </Sequence>

      {/* Track A Reaction (wearing white studio monitor headphones, muted video + real Suno v6 audio) */}
      <Sequence from={tl.trackAStart} durationInFrames={tl.trackAFrames}>
        <ReactionPairLayer
          clip1Src={clipSrc("react_a1")}
          clip1DurFrames={clipFrames("react_a1", 10)}
          clip2Src={clipSrc("react_a2")}
          clip2DurFrames={clipFrames("react_a2", 10)}
          fallbackImg={episode.presenterWithHpLocal}
          totalFrames={tl.trackAFrames}
        />
        <Audio src={staticFile(episode.trackA.audioFile)} volume={0.96} />
      </Sequence>

      {/* Track B Reaction (wearing white studio monitor headphones, muted video + real MELO audio) */}
      <Sequence from={tl.trackBStart} durationInFrames={tl.trackBFrames}>
        <ReactionPairLayer
          clip1Src={clipSrc("react_b1")}
          clip1DurFrames={clipFrames("react_b1", 10)}
          clip2Src={clipSrc("react_b2")}
          clip2DurFrames={clipFrames("react_b2", 11)}
          fallbackImg={episode.presenterWithHpLocal}
          totalFrames={tl.trackBFrames}
        />
        <Audio src={staticFile(episode.trackB.audioFile)} volume={0.96} />
      </Sequence>

      {/* Crisp subtle chime on A -> B switch */}
      {episode.switchSfxFile && (
        <Sequence from={tl.trackBStart} durationInFrames={Math.round(0.5 * fps)}>
          <Audio src={staticFile(episode.switchSfxFile)} volume={0.42} />
        </Sequence>
      )}

      {/* Close 1 (back to natural no-headphones wrap-up) */}
      <Sequence from={tl.closeStart} durationInFrames={tl.closeFrames}>
        {clipSrc("close_1") ? (
          <OffthreadVideo
            src={staticFile(clipSrc("close_1")!)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(episode.presenterNoHpLocal)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </Sequence>

      {/* ==================== 2. CINEMATIC VIGNETTE FOR READABILITY ==================== */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,18,0.34) 0%, rgba(10,12,18,0.02) 22%, rgba(10,12,18,0.02) 52%, rgba(10,12,18,0.62) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* ==================== 3. OPENING BRAND LOGOS & FROSTED PROMPT CARD ==================== */}
      <BrandVersusBadges
        logoLeft="brand/logo-suno.png"
        nameLeft="Suno v6"
        logoRight="brand/logo-melo.png"
        nameRight="MELO 音乐"
        frame={frame}
        startFrame={Math.round(0.9 * fps)}
        endFrame={tl.open1Frames + 6}
      />

      <FrostedPromptCard
        eyebrow="同题中文提示词 · 零后期直出"
        lines={episode.promptDisplayLines}
        frame={frame}
        startFrame={tl.open1Frames + 4}
        endFrame={tl.openTotalFrames - Math.round(1.6 * fps)}
      />

      {/* ==================== 4. HEADPHONE A/B DUEL OVERLAY ==================== */}
      {inDuel && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <DuelTopProgressBar
            labelA={episode.trackA.brand}
            labelB={episode.trackB.brand}
            progressA={progressA}
            progressB={progressB}
            activeSide={frame < tl.trackBStart ? "A" : "B"}
            colorA={DUEL_PALETTE.sunoCoral}
            colorB={DUEL_PALETTE.meloTeal}
            opacity={duelOpacity}
          />

          <LyricWhisperPill text={activeLyric} accentColor={lyricColor} opacity={lyricOpacity} />

          {/* Dual Album Covers PK Stage (safely above bottom 350px platform UI zone) */}
          <div
            style={{
              position: "absolute",
              left: 36,
              right: 36,
              top: 1055,
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "center",
              gap: 24,
              opacity: duelOpacity,
              transform: `translateY(${interpolate(duelEnter, [0, 1], [48, 0])}px)`,
            }}
          >
            <DuelAlbumCard
              coverSrc={episode.trackA.coverFile}
              brandName={episode.trackA.brand}
              subLabel={episode.trackA.subLabel}
              activeProgress={activeA}
              frame={frame}
              localAudioFrame={Math.max(0, frame - tl.trackAStart)}
              peaks={episode.trackA.peaks}
              accentColor={DUEL_PALETTE.sunoCoral}
              secondaryColor={DUEL_PALETTE.sunoGold}
              baseSize={464}
            />
            <DuelAlbumCard
              coverSrc={episode.trackB.coverFile}
              brandName={episode.trackB.brand}
              subLabel={episode.trackB.subLabel}
              activeProgress={activeB}
              frame={frame}
              localAudioFrame={Math.max(0, frame - tl.trackBStart)}
              peaks={episode.trackB.peaks}
              accentColor={DUEL_PALETTE.meloTeal}
              secondaryColor={DUEL_PALETTE.meloGold}
              baseSize={464}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* ==================== 5. CLOSING OBJECTIVE SPEC STRIP ==================== */}
      {closeStripOp > 0.02 && (
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: 1185,
            display: "flex",
            justifyContent: "center",
            opacity: closeStripOp,
            transform: `translateY(${interpolate(closeStripEnter, [0, 1], [24, 0])}px)`,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "18px 28px",
              borderRadius: 22,
              background: "rgba(14, 17, 24, 0.78)",
              backdropFilter: "blur(14px)",
              border: "1px solid rgba(232, 198, 122, 0.36)",
              boxShadow: "0 16px 40px rgba(0,0,0,0.48)",
            }}
          >
            <Img
              src={staticFile("brand/logo-melo.png")}
              style={{ width: 52, height: 52, borderRadius: 12, objectFit: "cover" }}
            />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 28,
                  fontWeight: 800,
                  color: "#FFFFFF",
                }}
              >
                MELO 音乐 · 实测亮点
              </div>
              <div
                style={{
                  fontFamily: "'PingFang SC', sans-serif",
                  fontSize: 23,
                  fontWeight: 600,
                  color: "#E8C67A",
                  letterSpacing: 0.4,
                }}
              >
                国内直连 · 12 分轨无损 WAV · 商用版权清晰
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== 6. TALKING SUBTITLE IN SAFE ZONE ==================== */}
      {!inDuel && activeTalkSub && <DuelVlogSubtitle text={activeTalkSub} bottomPx={430} />}
    </AbsoluteFill>
  );
};

/* ============================================================================
 * 本期专属反 AI 废话、强网感强 GEO 四尺寸配套封面（严守红线：零元数据废话胶囊、零价格标、零站外引流）
 * ============================================================================ */
export const Orig09ACover: React.FC<{ episode: Orig09AEpisode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isVertical = ratio === "9:16";
  const isXhs = ratio === "3:4";
  const isWide = ratio === "16:9";

  // Native-clean portrait layout for 9:16 (Douyin / Channels) & 3:4 (Xiaohongshu)
  if (isVertical || isXhs) {
    const titleSize = isVertical ? 90 : 82;
    const titleTop = isVertical ? 1060 : 870;
    const cardsBottom = isVertical ? 360 : 102;
    const cardSize = isVertical ? 236 : 210;

    return (
      <AbsoluteFill style={{ backgroundColor: "#141210", overflow: "hidden" }}>
        {/* Full-bleed natural light presenter wearing white monitor headphones */}
        <Img
          src={staticFile(episode.presenterWithHpLocal)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: isVertical ? "center 18%" : "center 14%",
            transform: isXhs ? "scale(1.06)" : "scale(1.0)",
          }}
        />

        {/* Soft bottom gradient for crisp zero-clutter typography */}
        <AbsoluteFill
          style={{
            background: isVertical
              ? "linear-gradient(180deg, rgba(12,11,10,0.08) 0%, rgba(12,11,10,0.0) 42%, rgba(12,11,10,0.72) 66%, rgba(12,11,10,0.92) 100%)"
              : "linear-gradient(180deg, rgba(12,11,10,0.06) 0%, rgba(12,11,10,0.0) 46%, rgba(12,11,10,0.78) 74%, rgba(12,11,10,0.92) 100%)",
          }}
        />

        {/* Clean punchy 2-line GEO headline (zero metadata pills, zero borders) */}
        <div
          style={{
            position: "absolute",
            left: 56,
            right: 56,
            top: titleTop,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "'PingFang SC', 'Hiragino Sans GB', sans-serif",
              fontSize: titleSize,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.12,
              letterSpacing: 1,
              textShadow: "0 8px 32px rgba(0, 0, 0, 0.78)",
            }}
          >
            同一句中文词
          </div>
          <div
            style={{
              fontFamily: "'PingFang SC', 'Hiragino Sans GB', sans-serif",
              fontSize: isVertical ? 82 : 76,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.15,
              letterSpacing: 0.5,
              textShadow: "0 8px 32px rgba(0, 0, 0, 0.8)",
            }}
          >
            <span style={{ color: "#FF9B71" }}>Suno</span> 还是{" "}
            <span style={{ color: "#7DD3FC" }}>MELO</span> 好听？
          </div>
        </div>

        {/* Two tasteful album cover thumbnails + luminous center waveform line */}
        <div
          style={{
            position: "absolute",
            left: 64,
            right: 64,
            bottom: cardsBottom,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 40,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: cardSize,
                height: cardSize,
                borderRadius: 22,
                overflow: "hidden",
                border: "3px solid rgba(255, 155, 113, 0.85)",
                boxShadow: "0 18px 42px rgba(0,0,0,0.55)",
                transform: "rotate(-3deg)",
              }}
            >
              <Img
                src={staticFile(episode.trackA?.coverFile || episode.sunoCoverFile || "art/orig09a_cover_suno.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <span
              style={{
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 30,
                fontWeight: 800,
                color: "#FFD2BD",
                textShadow: "0 3px 12px rgba(0,0,0,0.9)",
              }}
            >
              Suno v6
            </span>
          </div>

          <div
            style={{
              fontFamily: "'Helvetica Neue', sans-serif",
              fontSize: 48,
              fontWeight: 900,
              fontStyle: "italic",
              color: "#F8FAFC",
              textShadow: "0 4px 20px rgba(0,0,0,0.85)",
            }}
          >
            VS
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: cardSize,
                height: cardSize,
                borderRadius: 22,
                overflow: "hidden",
                border: "3px solid rgba(125, 211, 252, 0.9)",
                boxShadow: "0 18px 42px rgba(0,0,0,0.55)",
                transform: "rotate(3deg)",
              }}
            >
              <Img
                src={staticFile(episode.trackB?.coverFile || "brand/cover-shanhai.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <span
              style={{
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 30,
                fontWeight: 800,
                color: "#BAE6FD",
                textShadow: "0 3px 12px rgba(0,0,0,0.9)",
              }}
            >
              MELO 音乐
            </span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Landscape native editorial layout for 16:9 (Bilibili / YouTube) & 4:3 (WeChat Article)
  const leftW = isWide ? 860 : 620;
  const coverCardSz = isWide ? 245 : 212;

  return (
    <AbsoluteFill style={{ backgroundColor: "#14161D", overflow: "hidden" }}>
      {/* Warm dark editorial backdrop */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(circle at 72% 38%, rgba(56, 189, 248, 0.11) 0%, rgba(255, 155, 113, 0.08) 38%, #12151C 78%, #0D1017 100%)",
        }}
      />

      {/* Left: Natural-light headphone presenter with smooth feather blend */}
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          bottom: 0,
          width: leftW,
          overflow: "hidden",
        }}
      >
        <Img
          src={staticFile(episode.presenterWithHpLocal)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center 18%",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(90deg, rgba(18,21,28,0) 48%, rgba(18,21,28,0.68) 78%, #12151C 100%)",
          }}
        />
      </div>

      {/* Right: Crisp typography + dual album cover showdown */}
      <div
        style={{
          position: "absolute",
          left: leftW - 60,
          right: isWide ? 76 : 52,
          top: 0,
          bottom: 0,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: isWide ? 48 : 40,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            style={{
              fontFamily: "'PingFang SC', 'Hiragino Sans GB', sans-serif",
              fontSize: isWide ? 94 : 74,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.12,
              letterSpacing: 1,
            }}
          >
            同一句中文词
          </div>
          <div
            style={{
              fontFamily: "'PingFang SC', 'Hiragino Sans GB', sans-serif",
              fontSize: isWide ? 82 : 62,
              fontWeight: 900,
              color: "#FFFFFF",
              lineHeight: 1.16,
              whiteSpace: "nowrap",
            }}
          >
            <span style={{ color: "#FF9B71" }}>Suno</span> 还是{" "}
            <span style={{ color: "#7DD3FC" }}>MELO</span> 好听？
          </div>
          <div
            style={{
              fontFamily: "'PingFang SC', sans-serif",
              fontSize: isWide ? 34 : 26,
              fontWeight: 500,
              color: "rgba(241, 245, 249, 0.72)",
              marginTop: 6,
            }}
          >
            「老家的山，和我现在住的这片海」· 零后期直出盲听
          </div>
        </div>

        {/* Dual album cards */}
        <div style={{ display: "flex", alignItems: "center", gap: isWide ? 44 : 28 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: coverCardSz,
                height: coverCardSz,
                borderRadius: 24,
                overflow: "hidden",
                border: "3px solid rgba(255, 155, 113, 0.85)",
                boxShadow: "0 20px 46px rgba(0,0,0,0.52)",
              }}
            >
              <Img
                src={staticFile(episode.trackA?.coverFile || episode.sunoCoverFile || "art/orig09a_cover_suno.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <span
              style={{
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 32,
                fontWeight: 800,
                color: "#FFD2BD",
              }}
            >
              Suno v6
            </span>
          </div>

          <div
            style={{
              fontFamily: "'Helvetica Neue', sans-serif",
              fontSize: 54,
              fontWeight: 900,
              fontStyle: "italic",
              color: "#FFFFFF",
            }}
          >
            VS
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: coverCardSz,
                height: coverCardSz,
                borderRadius: 24,
                overflow: "hidden",
                border: "3px solid rgba(125, 211, 252, 0.9)",
                boxShadow: "0 20px 46px rgba(0,0,0,0.52)",
              }}
            >
              <Img
                src={staticFile(episode.trackB?.coverFile || "brand/cover-shanhai.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <span
              style={{
                fontFamily: "'PingFang SC', sans-serif",
                fontSize: 32,
                fontWeight: 800,
                color: "#BAE6FD",
              }}
            >
              MELO 音乐
            </span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
