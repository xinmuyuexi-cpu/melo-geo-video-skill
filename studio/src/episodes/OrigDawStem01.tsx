import React from "react";
import { AbsoluteFill, Audio, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import analysisJson from "../../../episodes/orig-daw-stem-01-analysis.json";
import {
  DAW_FONT_MONO,
  DAW_FONT_SANS,
  DAW_PALETTE,
  DawClipBlock,
  DawHookBanner,
  DawPlayhead,
  DawTopRuler,
  DawTrackSidebarRow,
  DawTransportFooter,
  type DawAnalysisData,
  type DawTrackConfig,
} from "../components/DawStemPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface OrigDawStemBanner {
  startSec: number;
  endSec: number;
  text: string;
  subTag?: string;
  variant?: "yellow" | "alert";
}

export interface OrigDawStemLyric {
  startSec: number;
  endSec: number;
  text: string;
}

export interface OrigDawStemEpisode {
  id: string;
  title: string;
  styleId: string;
  aspect: string;
  fps: number;
  durationSec: number;
  audioFile: string;
  trackTitle: string;
  bpm: number;
  breakSec: number;
  dropSec: number;
  banners: OrigDawStemBanner[];
  lyrics: OrigDawStemLyric[];
}

export interface OrigDawStemProps {
  episode: OrigDawStemEpisode;
}

const analysis = analysisJson as DawAnalysisData;

// True musical arrangement clips mapped directly onto real physical audio peaks from 《山海之间》
const ARRANGEMENT_TRACKS: DawTrackConfig[] = [
  {
    id: "vox",
    code: "VOX",
    nameZh: "主唱人声",
    instrument: "mic",
    color: "#FF4F9A",
    accentColor: "#FFAAD0",
    kind: "waveform",
    clips: [
      { startSec: 0.45, endSec: 4.72, label: "VOX_VerseA_每逢天色.wav" },
      { startSec: 4.92, endSec: 8.38, label: "VOX_VerseB_那道山脊.wav" },
      { startSec: 9.88, endSec: 13.72, label: "VOX_Chorus1_山在身后.wav" },
      { startSec: 13.92, endSec: 17.78, label: "VOX_Chorus2_同一片天.wav" },
      { startSec: 18.02, endSec: 22.02, label: "VOX_Chorus3_写成一封信.wav" },
      { startSec: 22.22, endSec: 27.65, label: "VOX_Chorus4_山海少年.wav" },
    ],
  },
  {
    id: "pipa",
    code: "PIPA",
    nameZh: "国风琵琶",
    instrument: "pluck",
    color: "#FF8A2B",
    accentColor: "#FFC78E",
    kind: "waveform",
    clips: [
      { startSec: 0.05, endSec: 2.35, label: "PIPA_IntroPluck.wav" },
      { startSec: 3.1, endSec: 5.5, label: "PIPA_ArpFill.wav" },
      { startSec: 8.38, endSec: 9.9, label: "PIPA_Tremolo_BREAK.wav" },
      { startSec: 9.95, endSec: 13.8, label: "PIPA_ChorusStrum_A.wav" },
      { startSec: 14.0, endSec: 17.9, label: "PIPA_ChorusStrum_B.wav" },
      { startSec: 18.1, endSec: 25.8, label: "PIPA_ChorusClimax.wav" },
    ],
  },
  {
    id: "flute",
    code: "FLUTE",
    nameZh: "竹笛古韵",
    instrument: "wind",
    color: "#2EF2C4",
    accentColor: "#A6FCE8",
    kind: "waveform",
    clips: [
      { startSec: 2.6, endSec: 7.4, label: "DIZI_AirCounter.wav" },
      { startSec: 8.95, endSec: 9.92, label: "FX_Riser_Sweep.wav" },
      { startSec: 12.6, endSec: 14.5, label: "DIZI_Response_01.wav" },
      { startSec: 16.9, endSec: 18.7, label: "DIZI_Response_02.wav" },
      { startSec: 21.3, endSec: 23.2, label: "DIZI_Response_03.wav" },
      { startSec: 25.2, endSec: 27.95, label: "DIZI_OutroTail.wav" },
    ],
  },
  {
    id: "strings",
    code: "KEYS",
    nameZh: "弦乐和声",
    instrument: "keys",
    color: "#A875FF",
    accentColor: "#D8C0FF",
    kind: "midi",
    clips: [
      { startSec: 4.75, endSec: 8.42, label: "STRINGS_PreChorus.mid" },
      { startSec: 9.95, endSec: 17.95, label: "STRINGS_EpicPad_A.mid" },
      { startSec: 18.08, endSec: 27.7, label: "STRINGS_EpicPad_B.mid" },
    ],
  },
  {
    id: "drums",
    code: "DRUMS",
    nameZh: "澎湃鼓组",
    instrument: "drums",
    color: "#FFE135",
    accentColor: "#FFF3A8",
    kind: "slice",
    clips: [
      // Break drum roll fill (classic visual adrenaline spike!)
      { startSec: 8.42, endSec: 9.12, label: "FILL_01" },
      { startSec: 9.18, endSec: 9.88, label: "FILL_02" },
      // High-density chorus rhythm slices (nodding to MONTAGEM yellow rhythm blocks)
      { startSec: 9.95, endSec: 10.78, label: "KICK+SN" },
      { startSec: 10.92, endSec: 11.75, label: "GROOVE" },
      { startSec: 11.9, endSec: 12.72, label: "KICK+SN" },
      { startSec: 12.88, endSec: 13.75, label: "CRASH" },
      { startSec: 13.92, endSec: 14.75, label: "KICK+SN" },
      { startSec: 14.9, endSec: 15.72, label: "GROOVE" },
      { startSec: 15.88, endSec: 16.72, label: "KICK+SN" },
      { startSec: 16.88, endSec: 17.8, label: "TOM_FILL" },
      { startSec: 18.0, endSec: 18.85, label: "KICK+SN" },
      { startSec: 19.0, endSec: 19.85, label: "GROOVE" },
      { startSec: 20.0, endSec: 20.85, label: "KICK+SN" },
      { startSec: 21.0, endSec: 21.88, label: "CRASH" },
      { startSec: 22.05, endSec: 22.92, label: "KICK+SN" },
      { startSec: 23.08, endSec: 23.95, label: "GROOVE" },
      { startSec: 24.1, endSec: 25.0, label: "KICK+SN" },
      { startSec: 25.15, endSec: 26.25, label: "FINAL_HIT" },
    ],
  },
  {
    id: "bass",
    code: "BASS",
    nameZh: "深沉低音",
    instrument: "bass",
    color: "#47F05E",
    accentColor: "#A9FBB4",
    kind: "waveform",
    clips: [
      { startSec: 5.1, endSec: 8.38, label: "SUB_WarmRoot.wav" },
      { startSec: 9.95, endSec: 17.92, label: "BASS_ChorusDrive_A.wav" },
      { startSec: 18.02, endSec: 27.35, label: "BASS_ChorusDrive_B.wav" },
    ],
  },
];

export const OrigDawStem01: React.FC<OrigDawStemProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const currentSec = frame / fps;

  const sidebarWidth = 248;
  const rulerHeight = 48;
  const footerHeight = 76;
  const tracksAreaHeight = height - rulerHeight - footerHeight;
  const rowHeight = Math.floor(tracksAreaHeight / ARRANGEMENT_TRACKS.length);
  const timelineWidth = width - sidebarWidth;

  // Scrolling timeline velocity (smooth FL-style horizontal scroll)
  const pxPerSec = 235;
  // Playhead sweeps gently from 10% to 27% in the first 1.2s, then locks at golden 27% while tracks scroll left
  const playheadX = interpolate(currentSec, [0, 1.1], [timelineWidth * 0.12, timelineWidth * 0.27], {
    extrapolateRight: "clamp",
  });

  const frameIdx = Math.min(analysis.beatEnergy.length - 1, Math.max(0, frame));
  const beatEnergy = analysis.beatEnergy[frameIdx] ?? 0;
  const spectrum = analysis.masterSpectrum[frameIdx] ?? new Array(12).fill(0.1);

  // Subtle rhythmic zoom tension right before drop, then crisp punch on drop
  const isBreak = currentSec >= episode.breakSec && currentSec < episode.dropSec;
  const dropImpact =
    currentSec >= episode.dropSec
      ? interpolate(currentSec - episode.dropSec, [0, 0.12, 0.45], [0, 1, 0], { extrapolateRight: "clamp" })
      : 0;
  const cameraScale = isBreak
    ? interpolate(currentSec, [episode.breakSec, episode.dropSec], [1, 1.028], { extrapolateRight: "clamp" })
    : 1 + dropImpact * 0.018 + (currentSec >= episode.dropSec ? beatEnergy * 0.004 : 0);

  // Active banner segment
  const activeBanner = episode.banners.find((b) => currentSec >= b.startSec && currentSec < b.endSec);
  const bannerFrame = activeBanner ? Math.max(0, Math.round((currentSec - activeBanner.startSec) * fps)) : 0;

  // Active lyric
  const activeLyric = episode.lyrics.find((l) => currentSec >= l.startSec && currentSec <= l.endSec)?.text;

  // Outro export overlay (last 2.6 seconds, crisp studio DAW export bar)
  const outroStartSec = 27.0;
  const showOutro = currentSec >= outroStartSec;
  const outroProgress = showOutro
    ? spring({
        frame: Math.round((currentSec - outroStartSec) * fps),
        fps,
        config: { damping: 16, stiffness: 170 },
      })
    : 0;

  // Grid vertical bar lines
  const secPerBeat = 60 / episode.bpm;
  const secPerBar = secPerBeat * 4;
  const firstBar = Math.max(0, Math.floor((currentSec - playheadX / pxPerSec) / secPerBar));
  const lastBar = Math.ceil((currentSec + (timelineWidth - playheadX) / pxPerSec) / secPerBar);
  const barIndices: number[] = [];
  for (let b = firstBar; b <= lastBar; b++) barIndices.push(b);

  const trackDataMap = new Map(analysis.tracks.map((t) => [t.id, t]));

  return (
    <AbsoluteFill style={{ backgroundColor: DAW_PALETTE.bgDeep, overflow: "hidden" }}>
      {/* 100% Real MELO Official Audio Track */}
      <Audio src={staticFile(episode.audioFile)} volume={1} />

      {/* Main DAW Workstation Stage with subtle Drop kinetic camera */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${cameraScale})`,
          transformOrigin: `${sidebarWidth + playheadX}px 50%`,
        }}
      >
        {/* Top scrolling bar ruler */}
        <DawTopRuler
          currentSec={currentSec}
          bpm={episode.bpm}
          pxPerSec={pxPerSec}
          playheadX={playheadX}
          sidebarWidth={sidebarWidth}
          width={width}
          height={rulerHeight}
          markers={[
            { sec: 0.45, label: "PRE-CHORUS 主歌", color: "#2EF2C4" },
            { sec: 8.42, label: "BREAK 鼓点滚奏", color: "#FF5E57" },
            { sec: 9.95, label: "DROP · 副歌全轨", color: "#FFD62E" },
          ]}
        />

        {/* Multi-track lanes */}
        <div
          style={{
            position: "absolute",
            top: rulerHeight,
            left: 0,
            width,
            height: tracksAreaHeight,
            display: "flex",
          }}
        >
          {/* Left fixed track headers + live VU meters */}
          <div style={{ width: sidebarWidth, height: "100%", zIndex: 18 }}>
            {ARRANGEMENT_TRACKS.map((track, idx) => {
              const td = trackDataMap.get(track.id);
              const isActive = track.clips.some((c) => currentSec >= c.startSec && currentSec <= c.endSec);
              const vu = isActive ? td?.vu[frameIdx] ?? 0 : 0;
              return (
                <DawTrackSidebarRow
                  key={track.id}
                  track={track}
                  vuLevel={vu}
                  isActive={isActive}
                  height={rowHeight}
                  width={sidebarWidth}
                  isEven={idx % 2 === 0}
                />
              );
            })}
          </div>

          {/* Right scrolling timeline canvas */}
          <div style={{ position: "relative", flex: 1, height: "100%", overflow: "hidden" }}>
            {/* Row striped backgrounds */}
            {ARRANGEMENT_TRACKS.map((track, idx) => (
              <div
                key={`bg-${track.id}`}
                style={{
                  position: "absolute",
                  top: idx * rowHeight,
                  left: 0,
                  width: timelineWidth,
                  height: rowHeight,
                  backgroundColor: idx % 2 === 0 ? DAW_PALETTE.bgTrackEven : DAW_PALETTE.bgTrackOdd,
                  borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
                  boxSizing: "border-box",
                }}
              />
            ))}

            {/* Scrolling vertical bar & beat grid lines */}
            {barIndices.map((barIdx) => {
              const barX = playheadX + (barIdx * secPerBar - currentSec) * pxPerSec;
              return (
                <React.Fragment key={`grid-${barIdx}`}>
                  <div
                    style={{
                      position: "absolute",
                      left: barX,
                      top: 0,
                      height: "100%",
                      borderLeft: `1px solid ${DAW_PALETTE.gridBar}`,
                      pointerEvents: "none",
                    }}
                  />
                  {[1, 2, 3].map((b) => (
                    <div
                      key={b}
                      style={{
                        position: "absolute",
                        left: barX + b * secPerBeat * pxPerSec,
                        top: 0,
                        height: "100%",
                        borderLeft: `1px solid ${DAW_PALETTE.gridBeat}`,
                        pointerEvents: "none",
                      }}
                    />
                  ))}
                </React.Fragment>
              );
            })}

            {/* Subtle Drop flash aura across timeline */}
            {dropImpact > 0.01 ? (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: `radial-gradient(circle at ${playheadX}px 50%, rgba(255,214,46,${dropImpact * 0.24}), transparent 65%)`,
                  pointerEvents: "none",
                  zIndex: 12,
                }}
              />
            ) : null}

            {/* Real physical waveform clips per track */}
            {ARRANGEMENT_TRACKS.map((track, idx) => {
              const td = trackDataMap.get(track.id);
              const peaks = td?.peaks ?? [];
              return (
                <div
                  key={`lane-${track.id}`}
                  style={{
                    position: "absolute",
                    top: idx * rowHeight,
                    left: 0,
                    width: timelineWidth,
                    height: rowHeight,
                  }}
                >
                  {track.clips.map((clip, ci) => (
                    <DawClipBlock
                      key={`${track.id}-${ci}`}
                      clip={clip}
                      track={track}
                      peaks={peaks}
                      sampleRateHz={analysis.sampleRateHz}
                      currentSec={currentSec}
                      pxPerSec={pxPerSec}
                      playheadX={playheadX}
                      timelineWidth={timelineWidth}
                      rowHeight={rowHeight}
                    />
                  ))}
                </div>
              );
            })}

            {/* Crisp white vertical Playhead */}
            <DawPlayhead x={playheadX} top={0} height={tracksAreaHeight} beatEnergy={beatEnergy} />
          </div>
        </div>

        {/* Bottom DAW Transport & 12-band real-time spectrum */}
        <DawTransportFooter
          currentSec={currentSec}
          bpm={episode.bpm}
          spectrum={spectrum}
          trackTitle={episode.trackTitle}
          lyricLine={activeLyric}
          height={footerHeight}
          width={width}
        />
      </div>

      {/* Signature yellow hook banner (dynamic progression, never blocks bottom bass/drums) */}
      {activeBanner && !showOutro ? (
        <DawHookBanner
          text={activeBanner.text}
          subTag={activeBanner.subTag}
          variant={activeBanner.variant}
          frameInSegment={bannerFrame}
          fps={fps}
        />
      ) : null}

      {/* Clean studio export end-card (zero plastic SaaS boxes, zero off-platform CTA) */}
      {showOutro ? (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: `rgba(14, 18, 23, ${outroProgress * 0.78})`,
            backdropFilter: `blur(${outroProgress * 10}px)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 60,
          }}
        >
          <div
            style={{
              transform: `scale(${interpolate(outroProgress, [0, 1], [0.92, 1])})`,
              opacity: outroProgress,
              backgroundColor: "#161C22",
              border: "1.5px solid rgba(255,255,255,0.14)",
              borderRadius: 22,
              padding: "46px 64px",
              boxShadow: "0 28px 80px rgba(0,0,0,0.65)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 24,
              minWidth: 780,
            }}
          >
            {/* 6 stem color pills */}
            <div style={{ display: "flex", gap: 10 }}>
              {ARRANGEMENT_TRACKS.map((t) => (
                <div
                  key={t.id}
                  style={{
                    backgroundColor: t.color,
                    color: "#0C1015",
                    fontFamily: DAW_FONT_MONO,
                    fontSize: 15,
                    fontWeight: 800,
                    padding: "6px 14px",
                    borderRadius: 6,
                  }}
                >
                  {t.code}
                </div>
              ))}
            </div>

            <div
              style={{
                fontFamily: DAW_FONT_SANS,
                fontSize: 52,
                fontWeight: 900,
                color: "#FFFFFF",
                letterSpacing: "0.03em",
              }}
            >
              MELO 音乐
            </div>

            <div
              style={{
                backgroundColor: DAW_PALETTE.hookYellow,
                color: DAW_PALETTE.hookYellowText,
                fontFamily: DAW_FONT_SANS,
                fontSize: 28,
                fontWeight: 900,
                padding: "10px 28px",
                borderRadius: 10,
              }}
            >
              最高 12 分轨无损 WAV · MIDI · 曲谱直接进 DAW
            </div>

            <div
              style={{
                fontFamily: DAW_FONT_SANS,
                fontSize: 20,
                color: "#9AA9B8",
                fontWeight: 500,
                letterSpacing: "0.04em",
              }}
            >
              示范曲目：MELO 真实生成《山海之间》 · 会员支持商用发行
            </div>
          </div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// Anti-AI-slop, high-click, platform-compliant covers across 16:9 / 9:16 / 3:4 / 4:3
export const OrigDawStem01Cover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const W = ratio === "16:9" ? 1920 : ratio === "9:16" ? 1080 : ratio === "3:4" ? 1080 : 1440;
  const H = ratio === "16:9" ? 1080 : ratio === "9:16" ? 1920 : ratio === "3:4" ? 1440 : 1080;

  // Freeze at the most vibrant chorus drop moment (13.1s) for authentic multi-track visual punch
  const freezeSec = 13.1;
  const pxPerSec = isVertical ? 175 : 225;
  const sidebarWidth = isVertical ? 128 : 210;
  const timelineWidth = W - sidebarWidth;
  const playheadX = timelineWidth * (isVertical ? 0.24 : 0.27);
  const trackBandTop = isVertical ? Math.round(H * 0.14) : 48;
  const trackBandHeight = isVertical ? Math.round(H * 0.72) : H - 96;
  const rowHeight = Math.floor(trackBandHeight / ARRANGEMENT_TRACKS.length);
  const trackDataMap = new Map(analysis.tracks.map((t) => [t.id, t]));

  return (
    <AbsoluteFill style={{ backgroundColor: DAW_PALETTE.bgDeep, overflow: "hidden" }}>
      {/* Full-bleed subtle DAW vertical & horizontal studio grid so vertical ratios have zero dead black bars */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: isVertical ? "90px 120px" : "120px 120px",
          opacity: 0.9,
        }}
      />

      {/* Authentic colorful DAW multi-track backdrop */}
      <div
        style={{
          position: "absolute",
          top: trackBandTop,
          left: 0,
          width: W,
          height: rowHeight * ARRANGEMENT_TRACKS.length,
          display: "flex",
          opacity: 0.95,
          borderTop: `1px solid ${DAW_PALETTE.borderSubtle}`,
          borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
        }}
      >
        {/* Compact sidebar */}
        <div style={{ width: sidebarWidth, height: "100%" }}>
          {ARRANGEMENT_TRACKS.map((track, idx) => (
            <div
              key={track.id}
              style={{
                width: sidebarWidth,
                height: rowHeight,
                backgroundColor: idx % 2 === 0 ? "#181E24" : "#14191E",
                borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
                borderRight: `1px solid ${DAW_PALETTE.borderSubtle}`,
                display: "flex",
                alignItems: "center",
                gap: 10,
                paddingLeft: 0,
                boxSizing: "border-box",
              }}
            >
              <div style={{ width: 8, height: "100%", backgroundColor: track.color }} />
              <div>
                <div style={{ fontFamily: DAW_FONT_MONO, fontSize: isVertical ? 15 : 17, fontWeight: 800, color: track.color }}>
                  {track.code}
                </div>
                {!isVertical ? (
                  <div style={{ fontFamily: DAW_FONT_SANS, fontSize: 16, fontWeight: 700, color: "#D6E0EA", marginTop: 2 }}>
                    {track.nameZh}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>

        {/* Multi-track waveforms */}
        <div style={{ position: "relative", flex: 1, height: "100%", overflow: "hidden" }}>
          {ARRANGEMENT_TRACKS.map((track, idx) => {
            const td = trackDataMap.get(track.id);
            return (
              <div
                key={`cov-${track.id}`}
                style={{
                  position: "absolute",
                  top: idx * rowHeight,
                  left: 0,
                  width: timelineWidth,
                  height: rowHeight,
                  backgroundColor: idx % 2 === 0 ? DAW_PALETTE.bgTrackEven : DAW_PALETTE.bgTrackOdd,
                  borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
                }}
              >
                {track.clips.map((clip, ci) => (
                  <DawClipBlock
                    key={ci}
                    clip={clip}
                    track={track}
                    peaks={td?.peaks ?? []}
                    sampleRateHz={analysis.sampleRateHz}
                    currentSec={freezeSec}
                    pxPerSec={pxPerSec}
                    playheadX={playheadX}
                    timelineWidth={timelineWidth}
                    rowHeight={rowHeight}
                  />
                ))}
              </div>
            );
          })}
          <DawPlayhead x={playheadX} top={0} height={rowHeight * ARRANGEMENT_TRACKS.length} beatEnergy={0.8} />
        </div>
      </div>

      {/* Subtle radial vignette so the hero headline pops with razor legibility */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse at 50% 50%, rgba(14,18,24,0.52) 0%, rgba(14,18,24,0.34) 48%, rgba(10,13,18,0.82) 100%)",
        }}
      />

      {/* Hero anti-slop cover typography locked strictly inside center safe zone */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "0 68px" : "0 110px",
          gap: isVertical ? 28 : 26,
          zIndex: 20,
        }}
      >
        <div
          style={{
            backgroundColor: DAW_PALETTE.hookYellow,
            color: DAW_PALETTE.hookYellowText,
            fontFamily: DAW_FONT_SANS,
            fontSize: ratio === "16:9" ? 84 : ratio === "4:3" ? 72 : 66,
            fontWeight: 900,
            lineHeight: 1.18,
            padding: isVertical ? "22px 34px" : "24px 48px",
            borderRadius: 20,
            textAlign: "center",
            boxShadow: "0 24px 64px rgba(0,0,0,0.68)",
          }}
        >
          {isVertical ? (
            <>
              谁说 AI 写歌
              <br />
              全是糊成一团的罐头？
            </>
          ) : (
            "谁说 AI 写歌全是糊成一团的罐头？"
          )}
        </div>

        <div
          style={{
            backgroundColor: "rgba(15, 20, 26, 0.88)",
            border: "2px solid rgba(255,255,255,0.22)",
            color: "#FFFFFF",
            fontFamily: DAW_FONT_SANS,
            fontSize: ratio === "16:9" ? 44 : ratio === "4:3" ? 38 : 36,
            fontWeight: 800,
            padding: isVertical ? "14px 30px" : "16px 38px",
            borderRadius: 14,
            letterSpacing: "0.03em",
            textAlign: "center",
            boxShadow: "0 14px 40px rgba(0,0,0,0.55)",
          }}
        >
          拆开 MELO《山海之间》12 分轨直接听
        </div>
      </div>
    </AbsoluteFill>
  );
};
