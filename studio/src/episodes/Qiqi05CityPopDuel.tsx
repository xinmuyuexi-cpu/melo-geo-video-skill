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
  DuelAlbumCard,
  DuelTopProgressBar,
  DuelVlogSubtitle,
  FrostedPromptCard,
  LyricWhisperPill,
} from "../components/EarphoneDuelPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Qiqi05Track {
  brand: string;
  subLabel: string;
  coverFile: string;
  audioFile: string;
  durationSec: number;
  peaks: number[];
  lyrics: Array<{ startSec: number; endSec: number; text: string }>;
}

export interface Qiqi05Episode {
  id: string;
  fps?: number;
  hostNoHpImg: string;
  hostWithHpImg: string;
  openFile?: string;
  openDurSec: number;
  reactAFile?: string;
  reactBFile?: string;
  closeFile?: string;
  closeDurSec: number;
  switchSfxFile: string;
  promptLines: string[];
  trackA: Qiqi05Track;
  trackB: Qiqi05Track;
  srtEntries?: Array<{ startSec: number; endSec: number; text: string }>;
}

export type Qiqi05Props = { episode: Qiqi05Episode };

export function computeQiqi05Timeline(ep: Qiqi05Episode, fps = 24) {
  const openF = Math.round((ep.openDurSec ?? 8.0) * fps);
  const trackAF = Math.round((ep.trackA?.durationSec ?? 13.8) * fps);
  const trackBF = Math.round((ep.trackB?.durationSec ?? 14.0) * fps);
  const closeF = Math.round((ep.closeDurSec ?? 7.0) * fps);
  return {
    openStart: 0,
    openF,
    trackAStart: openF,
    trackAF,
    trackBStart: openF + trackAF,
    trackBF,
    closeStart: openF + trackAF + trackBF,
    closeF,
    totalFrames: openF + trackAF + trackBF + closeF,
  };
}

/** 15 号风格第二弹 · 深夜日语 City Pop 盲听对决（全新雾霾蓝穿搭 + 复古银灰监听耳机 + 紫青霓虹配色） */
export const Qiqi05CityPopDuel: React.FC<Qiqi05Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeQiqi05Timeline(episode, fps);

  const inOpen = frame < tl.trackAStart;
  const inDuel = frame >= tl.trackAStart && frame < tl.closeStart;
  const inClose = frame >= tl.closeStart;

  // Subtitle during talking
  let talkSub = "";
  if (inOpen) {
    const t = frame / fps;
    if (t < 2.4) talkSub = "深夜治愈系盲听第二弹！";
    else if (t < 5.3) talkSub = "同一句凌晨两点街头便利店灵感";
    else talkSub = "Suno v6 和 MELO 谁更让你单曲循环？";
  } else if (inClose) {
    const t = (frame - tl.closeStart) / fps;
    if (t < 2.5) talkSub = "两版日语复古流行各有深夜味";
    else if (t < 4.9) talkSub = "MELO 还能直出无损和 12 分轨";
    else talkSub = "这局你站哪一版，评论区投个票！";
  }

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

  const switchSpring =
    frame < tl.trackBStart
      ? 0
      : spring({ frame: frame - tl.trackBStart, fps, config: { damping: 15, stiffness: 135 } });
  const activeA = 1 - switchSpring;
  const activeB = switchSpring;

  const progressA =
    frame < tl.trackAStart ? 0 : frame >= tl.trackBStart ? 1 : (frame - tl.trackAStart) / Math.max(1, tl.trackAF);
  const progressB =
    frame < tl.trackBStart ? 0 : frame >= tl.closeStart ? 1 : (frame - tl.trackBStart) / Math.max(1, tl.trackBF);

  // Synced Japanese + Chinese lyric whisper
  let activeLyric = "";
  let lyricOp = 0;
  let lyricColor = "#E879F9";
  if (inDuel) {
    const isB = frame >= tl.trackBStart;
    const localSec = (frame - (isB ? tl.trackBStart : tl.trackAStart)) / fps;
    const list = isB ? episode.trackB.lyrics : episode.trackA.lyrics;
    lyricColor = isB ? "#38BDF8" : "#F472B6";
    const hit = list.find((l) => localSec >= l.startSec && localSec <= l.endSec);
    if (hit) {
      activeLyric = hit.text;
      const fi = interpolate(localSec, [hit.startSec, hit.startSec + 0.3], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      const fo = interpolate(localSec, [hit.endSec - 0.3, hit.endSec], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
      lyricOp = fi * fo * duelOpacity;
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#0C0F17" }}>
      {/* Open (no headphones, dusty-blue cardigan) */}
      <Sequence from={0} durationInFrames={tl.openF}>
        {episode.openFile ? (
          <OffthreadVideo src={staticFile(episode.openFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(episode.hostNoHpImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </Sequence>

      {/* Track A Reaction (wearing matte silver-grey studio headphones, Suno v6 City Pop) */}
      <Sequence from={tl.trackAStart} durationInFrames={tl.trackAF}>
        {episode.reactAFile ? (
          <OffthreadVideo src={staticFile(episode.reactAFile)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(episode.hostWithHpImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        <Audio src={staticFile(episode.trackA.audioFile)} volume={0.96} />
      </Sequence>

      {/* Track B Reaction (wearing matte silver-grey studio headphones, MELO Mayonaka) */}
      <Sequence from={tl.trackBStart} durationInFrames={tl.trackBF}>
        {episode.reactBFile ? (
          <OffthreadVideo src={staticFile(episode.reactBFile)} muted style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(episode.hostWithHpImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
        <Audio src={staticFile(episode.trackB.audioFile)} volume={0.96} />
      </Sequence>

      {/* Crisp switch chime */}
      <Sequence from={tl.trackBStart} durationInFrames={12}>
        <Audio src={staticFile(episode.switchSfxFile)} volume={0.42} />
      </Sequence>

      {/* Close (back to no headphones) */}
      <Sequence from={tl.closeStart} durationInFrames={tl.closeF}>
        {episode.closeFile ? (
          <OffthreadVideo src={staticFile(episode.closeFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={staticFile(episode.hostNoHpImg)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </Sequence>

      {/* Vignette */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,20,0.34) 0%, rgba(10,12,20,0) 24%, rgba(10,12,20,0) 54%, rgba(10,12,20,0.65) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Opening badges & frosted prompt card */}
      <BrandVersusBadges
        logoLeft="brand/logo-suno.png"
        nameLeft="Suno v6"
        logoRight="brand/logo-melo.png"
        nameRight="MELO 音乐"
        frame={frame}
        startFrame={16}
        endFrame={Math.round(3.6 * fps)}
      />
      <FrostedPromptCard
        eyebrow="同题深夜灵感 · 日语 City Pop 零修音"
        lines={episode.promptLines}
        frame={frame}
        startFrame={Math.round(3.8 * fps)}
        endFrame={tl.openF - 14}
      />

      {/* Headphone AB Duel Overlay (City Pop Neon Magenta vs Midnight Cyan Palette!) */}
      {inDuel && (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <DuelTopProgressBar
            labelA={episode.trackA.brand}
            labelB={episode.trackB.brand}
            progressA={progressA}
            progressB={progressB}
            activeSide={frame < tl.trackBStart ? "A" : "B"}
            colorA="#F472B6"
            colorB="#38BDF8"
            opacity={duelOpacity}
          />
          <LyricWhisperPill text={activeLyric} accentColor={lyricColor} opacity={lyricOp} />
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
              transform: `translateY(${interpolate(duelEnter, [0, 1], [44, 0])}px)`,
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
              accentColor="#F472B6"
              secondaryColor="#C084FC"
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
              accentColor="#38BDF8"
              secondaryColor="#67E8F9"
              baseSize={464}
            />
          </div>
        </AbsoluteFill>
      )}

      {/* Subtitle */}
      {!inDuel && talkSub && <DuelVlogSubtitle text={talkSub} bottomPx={430} />}
    </AbsoluteFill>
  );
};

/* ==================== Q5 专属小红书防限流封面（3:4 & 9:16） ==================== */
export const Qiqi05Cover: React.FC<{ episode: Qiqi05Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const isXhs = ratio === "3:4";
  const cardSize = isXhs ? 206 : 232;
  return (
    <AbsoluteFill style={{ backgroundColor: "#0E111A", overflow: "hidden" }}>
      <Img
        src={staticFile(episode.hostWithHpImg)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center 16%",
          transform: isXhs ? "scale(1.06)" : "scale(1.0)",
        }}
      />
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,20,0.08) 0%, rgba(10,12,20,0) 45%, rgba(10,12,20,0.78) 72%, rgba(10,12,20,0.94) 100%)",
        }}
      />

      <div
        style={{
          position: "absolute",
          left: 52,
          right: 52,
          top: isXhs ? 865 : 1060,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
          textAlign: "center",
        }}
      >
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 80 : 88,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.14,
            textShadow: "0 8px 30px rgba(0,0,0,0.85)",
          }}
        >
          深夜 City Pop 盲听
        </div>
        <div
          style={{
            fontFamily: "'PingFang SC', sans-serif",
            fontSize: isXhs ? 74 : 82,
            fontWeight: 900,
            color: "#FFFFFF",
            lineHeight: 1.15,
            textShadow: "0 8px 30px rgba(0,0,0,0.85)",
          }}
        >
          <span style={{ color: "#F472B6" }}>Suno</span> 还是{" "}
          <span style={{ color: "#38BDF8" }}>MELO</span> 上头？
        </div>
      </div>

      <div
        style={{
          position: "absolute",
          left: 60,
          right: 60,
          bottom: isXhs ? 96 : 355,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 38,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: cardSize,
              height: cardSize,
              borderRadius: 22,
              overflow: "hidden",
              border: "3px solid rgba(244, 114, 182, 0.9)",
              boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
              transform: "rotate(-3deg)",
            }}
          >
            <Img src={staticFile(episode.trackA.coverFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, color: "#FBCFE8" }}>Suno v6</span>
        </div>

        <div style={{ fontSize: 44, fontWeight: 900, fontStyle: "italic", color: "#FFFFFF" }}>VS</div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: cardSize,
              height: cardSize,
              borderRadius: 22,
              overflow: "hidden",
              border: "3px solid rgba(56, 189, 248, 0.92)",
              boxShadow: "0 18px 40px rgba(0,0,0,0.55)",
              transform: "rotate(3deg)",
            }}
          >
            <Img src={staticFile(episode.trackB.coverFile)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          </div>
          <span style={{ fontSize: 28, fontWeight: 800, color: "#BAE6FD" }}>MELO 音乐</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
