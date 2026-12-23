import React from "react";
import { interpolate, spring } from "remotion";

export const DAW_PALETTE = {
  bgDeep: "#181E24",
  bgTrackEven: "#222A31",
  bgTrackOdd: "#1C2329",
  sidebarBg: "#151A20",
  rulerBg: "#12171C",
  footerBg: "#11151A",
  gridBar: "rgba(255, 255, 255, 0.13)",
  gridBeat: "rgba(255, 255, 255, 0.045)",
  borderSubtle: "rgba(255, 255, 255, 0.08)",
  hookYellow: "#FFD62E",
  hookYellowText: "#0E1217",
  hookAlert: "#FF3B30",
  textPrimary: "#F4F7FA",
  textMuted: "#8B99A8",
  playhead: "#FFFFFF",
} as const;

export const DAW_FONT_SANS =
  '"PingFang SC", "Noto Sans SC", "Hiragino Sans GB", "Microsoft YaHei", -apple-system, sans-serif';
export const DAW_FONT_MONO =
  '"JetBrains Mono", "SF Mono", "Menlo", "Monaco", monospace';

export interface DawArrangementClip {
  startSec: number;
  endSec: number;
  label: string;
}

export interface DawTrackConfig {
  id: string;
  code: string;
  nameZh: string;
  instrument: "mic" | "pluck" | "wind" | "keys" | "drums" | "bass";
  color: string;
  accentColor: string;
  kind: "waveform" | "midi" | "slice";
  clips: DawArrangementClip[];
}

export interface DawAnalysisData {
  audioPublicPath: string;
  durationSec: number;
  fps: number;
  sampleRateHz: number;
  bpm: number;
  breakSec: number;
  dropSec: number;
  beatEnergy: number[];
  masterSpectrum: number[][];
  tracks: Array<{
    id: string;
    peaks: number[];
    vu: number[];
  }>;
}

export const DawInstrumentIcon: React.FC<{
  type: DawTrackConfig["instrument"];
  color: string;
  size?: number;
}> = ({ type, color, size = 22 }) => {
  const stroke = { stroke: color, strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, fill: "none" };
  switch (type) {
    case "mic":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="9" y="3" width="6" height="11" rx="3" {...stroke} />
          <path d="M5 11a7 7 0 0 0 14 0" {...stroke} />
          <line x1="12" y1="18" x2="12" y2="21" {...stroke} />
          <line x1="8" y1="21" x2="16" y2="21" {...stroke} />
        </svg>
      );
    case "pluck":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <path d="M18 3l3 3-8 8c-1.5 1.5-1.5 4-3 5.5s-4 1.5-5.5 0-1.5-4 0-5.5 4-1.5 5.5-3L18 3z" {...stroke} />
          <line x1="8" y1="16" x2="11" y2="13" {...stroke} />
        </svg>
      );
    case "wind":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <path d="M3 12h12a3 3 0 1 0-3-3" {...stroke} />
          <path d="M3 16h15a2.5 2.5 0 1 1-2.5 2.5" {...stroke} />
          <path d="M5 8h6a2 2 0 1 0-2-2" {...stroke} />
        </svg>
      );
    case "keys":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <rect x="3" y="5" width="18" height="14" rx="2" {...stroke} />
          <line x1="9" y1="5" x2="9" y2="19" {...stroke} />
          <line x1="15" y1="5" x2="15" y2="19" {...stroke} />
          <rect x="7" y="5" width="3.5" height="8" fill={color} />
          <rect x="13.5" y="5" width="3.5" height="8" fill={color} />
        </svg>
      );
    case "drums":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <ellipse cx="12" cy="8" rx="8" ry="3.5" {...stroke} />
          <path d="M4 8v8c0 2 3.6 3.5 8 3.5s8-1.5 8-3.5V8" {...stroke} />
          <line x1="8" y1="11.2" x2="8" y2="18.7" {...stroke} />
          <line x1="16" y1="11.2" x2="16" y2="18.7" {...stroke} />
        </svg>
      );
    case "bass":
      return (
        <svg width={size} height={size} viewBox="0 0 24 24">
          <path d="M2 12c2-6 4-6 6 0s4 6 6 0 4-6 6 0 2 0 2 0" {...stroke} strokeWidth={2.4} />
        </svg>
      );
  }
};

export const DawTopRuler: React.FC<{
  currentSec: number;
  bpm: number;
  pxPerSec: number;
  playheadX: number;
  sidebarWidth: number;
  width: number;
  height: number;
  markers?: Array<{ sec: number; label: string; color: string }>;
}> = ({ currentSec, bpm, pxPerSec, playheadX, sidebarWidth, width, height, markers = [] }) => {
  const secPerBeat = 60 / bpm;
  const secPerBar = secPerBeat * 4;
  const timelineWidth = width - sidebarWidth;
  const startSec = Math.max(0, currentSec - playheadX / pxPerSec - secPerBar);
  const endSec = currentSec + (timelineWidth - playheadX) / pxPerSec + secPerBar;

  const firstBar = Math.max(0, Math.floor(startSec / secPerBar));
  const lastBar = Math.ceil(endSec / secPerBar);

  const bars: number[] = [];
  for (let b = firstBar; b <= lastBar; b++) bars.push(b);

  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width,
        height,
        backgroundColor: DAW_PALETTE.rulerBg,
        borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
        display: "flex",
        overflow: "hidden",
        zIndex: 20,
      }}
    >
      {/* Left corner badge */}
      <div
        style={{
          width: sidebarWidth,
          height,
          borderRight: `1px solid ${DAW_PALETTE.borderSubtle}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
          backgroundColor: "#0F1318",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              backgroundColor: "#47F05E",
              boxShadow: "0 0 10px #47F05E",
            }}
          />
          <span
            style={{
              fontFamily: DAW_FONT_MONO,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: "0.08em",
              color: "#E8EFF5",
            }}
          >
            STEMS · 6/12
          </span>
        </div>
        <span
          style={{
            fontFamily: DAW_FONT_MONO,
            fontSize: 13,
            color: DAW_PALETTE.textMuted,
          }}
        >
          48kHz
        </span>
      </div>

      {/* Scrolling bar ruler */}
      <div style={{ position: "relative", flex: 1, height, overflow: "hidden" }}>
        {bars.map((barIdx) => {
          const barSec = barIdx * secPerBar;
          const x = playheadX + (barSec - currentSec) * pxPerSec;
          return (
            <React.Fragment key={barIdx}>
              <div
                style={{
                  position: "absolute",
                  left: x,
                  top: 0,
                  height,
                  borderLeft: `1px solid ${DAW_PALETTE.gridBar}`,
                }}
              />
              {/* Round bar badge inspired by FL Mobile reference */}
              <div
                style={{
                  position: "absolute",
                  left: x + 8,
                  top: 10,
                  width: 26,
                  height: 26,
                  borderRadius: "50%",
                  backgroundColor: "rgba(255,255,255,0.12)",
                  color: "#CFD8E3",
                  fontFamily: DAW_FONT_MONO,
                  fontSize: 13,
                  fontWeight: 700,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {barIdx + 1}
              </div>
              {/* Quarter-beat ticks */}
              {[1, 2, 3].map((beat) => {
                const bx = x + beat * secPerBeat * pxPerSec;
                return (
                  <div
                    key={beat}
                    style={{
                      position: "absolute",
                      left: bx,
                      bottom: 0,
                      height: 12,
                      borderLeft: "1px solid rgba(255,255,255,0.12)",
                    }}
                  />
                );
              })}
            </React.Fragment>
          );
        })}

        {/* Arrangement section markers */}
        {markers.map((m) => {
          const x = playheadX + (m.sec - currentSec) * pxPerSec;
          if (x < -160 || x > timelineWidth + 160) return null;
          return (
            <div
              key={m.label}
              style={{
                position: "absolute",
                left: x,
                bottom: 5,
                backgroundColor: m.color,
                color: "#0D1116",
                fontFamily: DAW_FONT_SANS,
                fontSize: 12,
                fontWeight: 800,
                padding: "2px 9px",
                borderRadius: "4px 4px 4px 0",
                letterSpacing: "0.04em",
                boxShadow: `0 0 12px ${m.color}66`,
                whiteSpace: "nowrap",
              }}
            >
              {m.label}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const DawTrackSidebarRow: React.FC<{
  track: DawTrackConfig;
  vuLevel: number;
  isActive: boolean;
  height: number;
  width: number;
  isEven: boolean;
}> = ({ track, vuLevel, isActive, height, width, isEven }) => {
  const segCount = 12;
  const activeSegs = Math.round(Math.min(1, vuLevel * 1.15) * segCount);

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: isEven ? "#181E24" : "#14191E",
        borderBottom: `1px solid ${DAW_PALETTE.borderSubtle}`,
        borderRight: `1px solid ${DAW_PALETTE.borderSubtle}`,
        display: "flex",
        alignItems: "center",
        padding: "0 14px 0 0",
        position: "relative",
        boxSizing: "border-box",
      }}
    >
      {/* Left bright track color strip */}
      <div
        style={{
          width: 7,
          height: "100%",
          backgroundColor: track.color,
          opacity: isActive ? 1 : 0.35,
          boxShadow: isActive ? `0 0 14px ${track.color}` : "none",
          marginRight: 14,
        }}
      />

      {/* Instrument badge */}
      <div
        style={{
          width: 42,
          height: 42,
          borderRadius: 10,
          backgroundColor: isActive ? `${track.color}26` : "rgba(255,255,255,0.04)",
          border: `1.5px solid ${isActive ? track.color : "rgba(255,255,255,0.08)"}`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          marginRight: 12,
        }}
      >
        <DawInstrumentIcon type={track.instrument} color={isActive ? track.color : "#6C7A89"} size={22} />
      </div>

      {/* Track name + status */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <span
            style={{
              fontFamily: DAW_FONT_MONO,
              fontSize: 13,
              fontWeight: 800,
              color: isActive ? track.color : "#7B8A98",
              letterSpacing: "0.06em",
            }}
          >
            {track.code}
          </span>
          <span
            style={{
              fontFamily: DAW_FONT_MONO,
              fontSize: 10,
              fontWeight: 700,
              padding: "1px 5px",
              borderRadius: 3,
              backgroundColor: isActive ? `${track.color}2A` : "rgba(255,255,255,0.05)",
              color: isActive ? track.accentColor : "#5A6774",
            }}
          >
            {isActive ? "ON" : "IDLE"}
          </span>
        </div>
        <div
          style={{
            fontFamily: DAW_FONT_SANS,
            fontSize: 16,
            fontWeight: 700,
            color: isActive ? "#F2F6FA" : "#6F7E8D",
            marginTop: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {track.nameZh}
        </div>
      </div>

      {/* Real-time vertical LED VU Meter */}
      <div
        style={{
          display: "flex",
          flexDirection: "column-reverse",
          gap: 3,
          height: Math.min(height - 34, 88),
          width: 11,
          padding: "2px 0",
          marginLeft: 8,
        }}
      >
        {Array.from({ length: segCount }).map((_, idx) => {
          const lit = idx < activeSegs && isActive;
          const segColor =
            idx >= segCount - 2 ? "#FF4242" : idx >= segCount - 4 ? "#FFD62E" : track.color;
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                borderRadius: 1.5,
                backgroundColor: lit ? segColor : "rgba(255,255,255,0.07)",
                boxShadow: lit && idx >= segCount - 3 ? `0 0 6px ${segColor}` : "none",
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

export const DawClipBlock: React.FC<{
  clip: DawArrangementClip;
  track: DawTrackConfig;
  peaks: number[];
  sampleRateHz: number;
  currentSec: number;
  pxPerSec: number;
  playheadX: number;
  timelineWidth: number;
  rowHeight: number;
}> = ({ clip, track, peaks, sampleRateHz, currentSec, pxPerSec, playheadX, timelineWidth, rowHeight }) => {
  const left = playheadX + (clip.startSec - currentSec) * pxPerSec;
  const clipWidth = Math.max(18, (clip.endSec - clip.startSec) * pxPerSec);

  // Skip rendering off-screen clips
  if (left + clipWidth < -40 || left > timelineWidth + 40) return null;

  const isPlaying = currentSec >= clip.startSec && currentSec <= clip.endSec;
  const clipHeight = rowHeight - 16;
  const headerHeight = 23;
  const bodyHeight = clipHeight - headerHeight;
  const midY = bodyHeight / 2;

  // Build crisp waveform samples directly from real physical peaks
  const barStep = track.kind === "slice" ? 5 : 4;
  const numBars = Math.max(4, Math.floor(clipWidth / barStep));

  const renderBody = () => {
    if (track.kind === "midi") {
      // Piano-roll style horizontal MIDI note blocks driven by real harmonic energy
      const noteRows = 5;
      const cellSec = 0.28;
      const numCells = Math.max(2, Math.floor((clip.endSec - clip.startSec) / cellSec));
      const cellW = clipWidth / numCells;
      const chordPatterns = [
        [0, 2, 4],
        [1, 3, 4],
        [0, 2, 3],
        [1, 2, 4],
      ];

      return (
        <svg width={clipWidth} height={bodyHeight} style={{ display: "block" }}>
          {/* Subtle piano-roll horizontal guide lines */}
          {[1, 2, 3, 4].map((r) => (
            <line
              key={r}
              x1={0}
              y1={(bodyHeight / noteRows) * r}
              x2={clipWidth}
              y2={(bodyHeight / noteRows) * r}
              stroke="rgba(14,18,24,0.18)"
              strokeWidth={1}
            />
          ))}
          {Array.from({ length: numCells }).map((_, ci) => {
            const tSec = clip.startSec + (ci + 0.5) * cellSec;
            const pIdx = Math.min(peaks.length - 1, Math.max(0, Math.floor(tSec * sampleRateHz)));
            const amp = peaks[pIdx] ?? 0.3;
            const pattern = chordPatterns[ci % chordPatterns.length];
            const passed = tSec <= currentSec;
            return pattern.map((rowIdx) => {
              const y = (rowIdx / noteRows) * (bodyHeight - 12) + 6;
              const h = Math.max(7, (bodyHeight / noteRows) * 0.52);
              return (
                <rect
                  key={`${ci}-${rowIdx}`}
                  x={ci * cellW + 2}
                  y={y}
                  width={Math.max(4, cellW - 5)}
                  height={h}
                  rx={3}
                  fill={passed ? "#0F141A" : "rgba(15,20,26,0.72)"}
                  opacity={0.45 + amp * 0.55}
                />
              );
            });
          })}
        </svg>
      );
    }

    // Real physical waveform polygon/bars (like FL Studio Mobile dark crisp waveform inside bright colored clip!)
    const bars: React.ReactNode[] = [];
    for (let i = 0; i < numBars; i++) {
      const ratio = i / numBars;
      const tSec = clip.startSec + ratio * (clip.endSec - clip.startSec);
      const pIdx = Math.min(peaks.length - 1, Math.max(0, Math.floor(tSec * sampleRateHz)));
      const p = peaks[pIdx] ?? 0.08;
      // Edge taper so clip boundaries look cleanly cross-faded
      const edgeFade = Math.min(1, Math.min(ratio * 16, (1 - ratio) * 16));
      const amp = Math.max(0.06, p * edgeFade);
      const halfH = Math.max(2, amp * (bodyHeight * 0.45));
      const x = i * barStep;
      const passed = tSec <= currentSec;
      bars.push(
        <rect
          key={i}
          x={x}
          y={midY - halfH}
          width={Math.max(2, barStep - 1.2)}
          height={halfH * 2}
          rx={1}
          fill={passed ? "#0D1218" : "rgba(13,18,24,0.76)"}
        />,
      );
    }

    return (
      <svg width={clipWidth} height={bodyHeight} style={{ display: "block" }}>
        <line x1={0} y1={midY} x2={clipWidth} y2={midY} stroke="rgba(13,18,24,0.22)" strokeWidth={1} />
        {bars}
      </svg>
    );
  };

  return (
    <div
      style={{
        position: "absolute",
        left,
        top: 8,
        width: clipWidth,
        height: clipHeight,
        borderRadius: 7,
        backgroundColor: track.color,
        boxShadow: isPlaying
          ? `0 0 0 2px #FFFFFF, 0 0 24px ${track.color}88`
          : `0 2px 8px rgba(0,0,0,0.32)`,
        overflow: "hidden",
        opacity: isPlaying ? 1 : 0.9,
      }}
    >
      {/* Top clip label bar */}
      <div
        style={{
          height: headerHeight,
          backgroundColor: "rgba(11, 15, 20, 0.24)",
          padding: "0 9px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid rgba(11,15,20,0.16)",
        }}
      >
        <span
          style={{
            fontFamily: DAW_FONT_MONO,
            fontSize: 11.5,
            fontWeight: 700,
            color: "#0C1015",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {clip.label}
        </span>
      </div>

      {/* Real waveform body */}
      <div style={{ position: "relative", height: bodyHeight }}>{renderBody()}</div>
    </div>
  );
};

export const DawPlayhead: React.FC<{
  x: number;
  top: number;
  height: number;
  beatEnergy: number;
}> = ({ x, top, height, beatEnergy }) => {
  const glow = 10 + beatEnergy * 22;
  return (
    <div
      style={{
        position: "absolute",
        left: x - 1.5,
        top,
        height,
        width: 3,
        pointerEvents: "none",
        zIndex: 35,
      }}
    >
      {/* Top classic inverted triangle handle */}
      <div
        style={{
          position: "absolute",
          top: -12,
          left: -8,
          width: 0,
          height: 0,
          borderLeft: "9.5px solid transparent",
          borderRight: "9.5px solid transparent",
          borderTop: "13px solid #FFFFFF",
          filter: `drop-shadow(0 0 ${glow * 0.5}px rgba(255,255,255,0.9))`,
        }}
      />
      {/* Main razor-sharp white vertical line */}
      <div
        style={{
          width: 3,
          height: "100%",
          backgroundColor: "#FFFFFF",
          boxShadow: `0 0 ${glow}px rgba(255,255,255,0.9), 0 0 ${glow * 1.8}px rgba(255, 214, 46, ${0.25 + beatEnergy * 0.45})`,
        }}
      />
    </div>
  );
};

export const DawHookBanner: React.FC<{
  text: string;
  subTag?: string;
  variant?: "yellow" | "alert";
  frameInSegment: number;
  fps: number;
}> = ({ text, subTag, variant = "yellow", frameInSegment, fps }) => {
  const pop = spring({
    frame: frameInSegment,
    fps,
    config: { damping: 15, stiffness: 220, mass: 0.7 },
  });
  const scale = interpolate(pop, [0, 1], [0.92, 1]);
  const opacity = interpolate(frameInSegment, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  const isAlert = variant === "alert";

  return (
    <div
      style={{
        position: "absolute",
        top: 84,
        left: "50%",
        transform: `translateX(-50%) scale(${scale})`,
        opacity,
        zIndex: 45,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          backgroundColor: isAlert ? DAW_PALETTE.hookAlert : DAW_PALETTE.hookYellow,
          color: isAlert ? "#FFFFFF" : DAW_PALETTE.hookYellowText,
          padding: "16px 38px",
          borderRadius: 16,
          fontFamily: DAW_FONT_SANS,
          fontSize: 44,
          fontWeight: 900,
          letterSpacing: "0.02em",
          lineHeight: 1.15,
          boxShadow: isAlert
            ? "0 14px 36px rgba(255, 59, 48, 0.45), 0 0 0 2px rgba(255,255,255,0.28)"
            : "0 16px 40px rgba(0, 0, 0, 0.55), 0 0 0 2px rgba(0,0,0,0.12)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </div>
      {subTag ? (
        <div
          style={{
            marginTop: 10,
            backgroundColor: "rgba(15, 20, 26, 0.84)",
            border: "1px solid rgba(255,255,255,0.16)",
            color: "#E8EFF6",
            padding: "5px 18px",
            borderRadius: 999,
            fontFamily: DAW_FONT_SANS,
            fontSize: 20,
            fontWeight: 600,
            letterSpacing: "0.04em",
            backdropFilter: "blur(8px)",
          }}
        >
          {subTag}
        </div>
      ) : null}
    </div>
  );
};

export const DawTransportFooter: React.FC<{
  currentSec: number;
  bpm: number;
  spectrum: number[];
  trackTitle: string;
  lyricLine?: string;
  height: number;
  width: number;
}> = ({ currentSec, bpm, spectrum, trackTitle, lyricLine, height, width }) => {
  const mins = Math.floor(currentSec / 60);
  const secs = Math.floor(currentSec % 60);
  const centis = Math.floor((currentSec % 1) * 100);
  const timecode = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(centis).padStart(2, "0")}`;

  const beatFloat = (currentSec * bpm) / 60;
  const bar = Math.floor(beatFloat / 4) + 1;
  const beat = (Math.floor(beatFloat) % 4) + 1;
  const beatPulse = 1 - (beatFloat % 1);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 0,
        left: 0,
        width,
        height,
        backgroundColor: DAW_PALETTE.footerBg,
        borderTop: `1px solid ${DAW_PALETTE.borderSubtle}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 28px",
        zIndex: 40,
        boxSizing: "border-box",
      }}
    >
      {/* Left: Transport & Timecode */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            backgroundColor: "#FFFFFF",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ display: "flex", gap: 4 }}>
            <div style={{ width: 4, height: 14, borderRadius: 1, backgroundColor: "#11151A" }} />
            <div style={{ width: 4, height: 14, borderRadius: 1, backgroundColor: "#11151A" }} />
          </div>
        </div>
        <div
          style={{
            backgroundColor: "#1A2129",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: 8,
            padding: "6px 14px",
            fontFamily: DAW_FONT_MONO,
            fontSize: 21,
            fontWeight: 700,
            color: "#F3F7FB",
            minWidth: 128,
            textAlign: "center",
          }}
        >
          {timecode}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              backgroundColor: DAW_PALETTE.hookYellow,
              opacity: 0.35 + beatPulse * 0.65,
              boxShadow: `0 0 ${beatPulse * 12}px ${DAW_PALETTE.hookYellow}`,
            }}
          />
          <span style={{ fontFamily: DAW_FONT_MONO, fontSize: 15, color: "#9BA9B8", fontWeight: 600 }}>
            BAR {String(bar).padStart(2, "0")} · {beat}/4 · {bpm} BPM
          </span>
        </div>
      </div>

      {/* Center: Live synced lyric line */}
      <div
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          padding: "0 24px",
          overflow: "hidden",
        }}
      >
        {lyricLine ? (
          <div
            style={{
              fontFamily: DAW_FONT_SANS,
              fontSize: 24,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              textShadow: "0 2px 10px rgba(0,0,0,0.5)",
              whiteSpace: "nowrap",
            }}
          >
            ♪ {lyricLine}
          </div>
        ) : null}
      </div>

      {/* Right: Real 12-band spectrum + MELO track credit */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 34 }}>
          {spectrum.map((val, idx) => {
            const h = Math.max(4, Math.round(val * 34));
            const colors = [
              "#47F05E",
              "#47F05E",
              "#FFE135",
              "#FFE135",
              "#FF8A2B",
              "#FF8A2B",
              "#FF4F9A",
              "#FF4F9A",
              "#A875FF",
              "#A875FF",
              "#2EF2C4",
              "#2EF2C4",
            ];
            return (
              <div
                key={idx}
                style={{
                  width: 5,
                  height: h,
                  borderRadius: 2,
                  backgroundColor: colors[idx % colors.length],
                }}
              />
            );
          })}
        </div>
        <div
          style={{
            fontFamily: DAW_FONT_SANS,
            fontSize: 15,
            fontWeight: 700,
            color: "#D3DEE9",
            padding: "5px 12px",
            borderRadius: 6,
            backgroundColor: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            whiteSpace: "nowrap",
          }}
        >
          {trackTitle}
        </div>
      </div>
    </div>
  );
};
