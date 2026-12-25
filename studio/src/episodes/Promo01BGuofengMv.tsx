import React from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
} from "remotion";
import envJson from "../data/promo01bEnvelope.json";
import type { CoverRatio } from "../scenes/CoverCard";

const ENVELOPE = envJson as number[];
const FPS = 30;
export const PROMO01B_TOTAL_FRAMES = 58 * FPS; // 1740 frames = 58.0s
const LETTERBOX_H = 138; // 1920x804 = 2.39:1 anamorphic widescreen

const FONT_SERIF =
  "'Songti SC', 'STSong', 'Noto Serif SC', 'Kaiti SC', Georgia, serif";
const FONT_SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, sans-serif";

interface LyricLine {
  startSec: number;
  endSec: number;
  text: string;
}

const LYRICS: LyricLine[] = [
  { startSec: 1.7, endSec: 5.9, text: "有一天我会带你去看海" },
  { startSec: 6.0, endSec: 10.5, text: "看潮水把月光送上来" },
  { startSec: 10.6, endSec: 15.1, text: "再沿着旧路走回山中" },
  { startSec: 15.2, endSec: 19.9, text: "听泉水认出我的脚步声" },
  { startSec: 20.0, endSec: 24.3, text: "山在身后  海在眼前" },
  { startSec: 24.4, endSec: 28.7, text: "两种乡愁终于有了相见" },
  { startSec: 28.8, endSec: 33.3, text: "我把归途写成一封信" },
  { startSec: 33.4, endSec: 38.5, text: "寄给山海之间的明天" },
  { startSec: 38.6, endSec: 42.5, text: "山在梦里  潮在耳边" },
  { startSec: 42.6, endSec: 46.7, text: "无论走多远都不算走散" },
  { startSec: 46.8, endSec: 50.9, text: "若你问我哪里是归处" },
  { startSec: 51.0, endSec: 55.2, text: "故乡和此刻  都在山海之间" },
];

interface ShotSpec {
  id: string;
  startSec: number;
  endSec: number;
  videoFile?: string;
  stillFile?: string;
  playbackRate?: number;
  zoomFrom?: number;
  zoomTo?: number;
  chapterNote?: string;
}

const SHOTS: ShotSpec[] = [
  { id: "s1", startSec: 0.0, endSec: 7.5, videoFile: "promo01b/c01_courtyard.mp4", playbackRate: 0.92, zoomFrom: 1.0, zoomTo: 1.04, chapterNote: "壹 · 烟雨深院" },
  { id: "s2", startSec: 7.5, endSec: 14.0, videoFile: "promo01b/c02_mountain_path.mp4", playbackRate: 0.92, zoomFrom: 1.01, zoomTo: 1.05, chapterNote: "贰 · 独行山阶" },
  { id: "s3", startSec: 14.0, endSec: 20.0, videoFile: "promo01b/c03_empty_seat.mp4", playbackRate: 0.96, zoomFrom: 1.0, zoomTo: 1.04, chapterNote: "叁 · 空座犹存" },
  { id: "s4", startSec: 20.0, endSec: 28.4, videoFile: "promo01b/c04_mountain_sea.mp4", playbackRate: 0.84, zoomFrom: 1.02, zoomTo: 1.0, chapterNote: "肆 · 山海相见" },
  { id: "s5", startSec: 28.4, endSec: 36.6, videoFile: "promo01b/c05_writing_letter.mp4", playbackRate: 0.85, zoomFrom: 1.0, zoomTo: 1.04, chapterNote: "伍 · 执笔寄信" },
  { id: "s6", startSec: 36.6, endSec: 45.2, videoFile: "promo01b/c06_bridge_memory.mp4", playbackRate: 0.82, zoomFrom: 1.01, zoomTo: 1.05, chapterNote: "陆 · 烟雨同伞" },
  { id: "s7", startSec: 45.2, endSec: 53.6, stillFile: "promo01b/s07_ink_finale.jpg", zoomFrom: 1.08, zoomTo: 1.0, chapterNote: "柒 · 落墨成画" },
];

const CrossfadeShot: React.FC<{ shot: ShotSpec }> = ({ shot }) => {
  const frame = useCurrentFrame();
  const durFrames = Math.round((shot.endSec - shot.startSec) * FPS);
  const fadeIn = shot.startSec === 0
    ? interpolate(frame, [0, 18], [0, 1], { extrapolateRight: "clamp" })
    : interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [durFrames - 16, durFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const scale = interpolate(frame, [0, durFrames], [shot.zoomFrom ?? 1, shot.zoomTo ?? 1.03], {
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });

  // Special poetic ink-wash paper reveal for shot 7
  const isInkFinale = Boolean(shot.stillFile);
  const sealOp = isInkFinale
    ? interpolate(frame, [durFrames * 0.42, durFrames * 0.62], [0, 0.9], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    : 0;

  return (
    <AbsoluteFill style={{ opacity: fadeIn * fadeOut, backgroundColor: "#000" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          overflow: "hidden",
          transform: `scale(${scale})`,
        }}
      >
        {shot.videoFile ? (
          <OffthreadVideo
            src={staticFile(shot.videoFile)}
            muted
            playbackRate={shot.playbackRate ?? 0.9}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        ) : (
          <Img
            src={staticFile(shot.stillFile!)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        )}
      </div>

      {/* Subtle cinematic misty vignette */}
      <AbsoluteFill
        style={{
          background: isInkFinale
            ? "radial-gradient(ellipse at center, rgba(14,20,22,0) 56%, rgba(10,14,16,0.38) 100%)"
            : "radial-gradient(ellipse at center, rgba(10,18,22,0) 52%, rgba(6,11,14,0.46) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Poetic calligraphy vertical inscription in right blank Xuan paper margin on Shot 7 */}
      {isInkFinale && (
        <div
          style={{
            position: "absolute",
            right: 210,
            top: LETTERBOX_H + 100,
            opacity: sealOp,
            display: "flex",
            flexDirection: "row-reverse",
            alignItems: "flex-start",
            gap: 26,
          }}
        >
          <div
            style={{
              writingMode: "vertical-rl",
              fontFamily: FONT_SERIF,
              fontSize: 42,
              letterSpacing: "0.32em",
              color: "rgba(30, 38, 40, 0.88)",
              textShadow: "0 1px 10px rgba(242,236,224,0.7)",
            }}
          >
            故乡和此刻
          </div>
          <div
            style={{
              writingMode: "vertical-rl",
              fontFamily: FONT_SERIF,
              fontSize: 42,
              letterSpacing: "0.32em",
              color: "rgba(30, 38, 40, 0.88)",
              marginTop: 56,
              textShadow: "0 1px 10px rgba(242,236,224,0.7)",
            }}
          >
            都在山海之间
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const OpeningTitleOverlay: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [18, 46, 138, 174], [0, 1, 1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(frame, [18, 52], [12, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  return (
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        opacity: op,
      }}
    >
      <div
        style={{
          transform: `translateY(${y}px)`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 84,
            fontWeight: 400,
            color: "rgba(246, 248, 246, 0.96)",
            letterSpacing: "0.42em",
            paddingLeft: "0.42em",
            textShadow: "0 8px 34px rgba(0,0,0,0.72)",
          }}
        >
          寄山海
        </div>
        <div
          style={{
            width: 110,
            height: 1,
            background: "linear-gradient(90deg, rgba(255,255,255,0), rgba(217,178,118,0.85), rgba(255,255,255,0))",
          }}
        />
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 18,
            color: "rgba(232, 224, 208, 0.86)",
            letterSpacing: "0.34em",
            paddingLeft: "0.34em",
            textShadow: "0 2px 12px rgba(0,0,0,0.8)",
          }}
        >
          ORIGINAL VOCAL BY MELO音乐
        </div>
      </div>
    </AbsoluteFill>
  );
};

const OfficialPoeticOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const op = interpolate(frame, [0, 26], [0, 1], { extrapolateRight: "clamp" });
  const subOp = interpolate(frame, [18, 44], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 28,
        opacity: op,
      }}
    >
      <Img
        src={staticFile("promo01b/melo_logo_white.png")}
        style={{ height: 74, objectFit: "contain" }}
      />
      <div
        style={{
          opacity: subOp,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 32,
            color: "rgba(244, 242, 236, 0.92)",
            letterSpacing: "0.24em",
          }}
        >
          把你的生活 · 翻译成音乐
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 18,
            color: "rgba(217, 178, 118, 0.78)",
            letterSpacing: "0.2em",
          }}
        >
          原声词曲演唱由 MELO音乐 生成 · 《山海之间》 · 51melo.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Promo01BGuofengMv: React.FC = () => {
  const frame = useCurrentFrame();
  const sec = frame / FPS;
  const amp = ENVELOPE[Math.min(ENVELOPE.length - 1, Math.max(0, frame))] ?? 0.15;

  const activeShot = SHOTS.find((s) => sec >= s.startSec && sec < s.endSec);
  const activeLyric = LYRICS.find((l) => sec >= l.startSec && sec <= l.endSec);
  const lyricOp = activeLyric
    ? interpolate(
        sec,
        [activeLyric.startSec, activeLyric.startSec + 0.4, activeLyric.endSec - 0.35, activeLyric.endSec],
        [0, 0.94, 0.94, 0],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      )
    : 0;

  const chromeOp = interpolate(sec, [52.6, 53.6], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <Audio src={staticFile("promo01b/shanhai_mv_master.m4a")} volume={0.96} />

      {/* 7 poetic shots with 12-frame overlap crossfade for silky cinema transitions */}
      {SHOTS.map((shot) => {
        const overlap = shot.startSec === 0 ? 0 : 12;
        const from = Math.max(0, Math.round(shot.startSec * FPS) - overlap);
        const durationInFrames = Math.round((shot.endSec - shot.startSec) * FPS) + overlap;
        return (
          <Sequence key={shot.id} from={from} durationInFrames={durationInFrames}>
            <CrossfadeShot shot={shot} />
          </Sequence>
        );
      })}

      {/* Opening poetic title */}
      <Sequence from={0} durationInFrames={180}>
        <OpeningTitleOverlay />
      </Sequence>

      {/* Pure black 2.39:1 Anamorphic Letterbox Bars */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: LETTERBOX_H,
          backgroundColor: "#000000",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: LETTERBOX_H,
          backgroundColor: "#000000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 72px",
          opacity: chromeOp,
          pointerEvents: "none",
        }}
      >
        {/* Left subtle chapter mark */}
        <div
          style={{
            position: "absolute",
            left: 72,
            fontFamily: FONT_SERIF,
            fontSize: 18,
            color: "rgba(217, 178, 118, 0.72)",
            letterSpacing: "0.22em",
          }}
        >
          {activeShot?.chapterNote || ""}
        </div>

        {/* Center restrained poetic cinema lyric */}
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 27,
            color: "rgba(244, 246, 244, 0.94)",
            letterSpacing: "0.18em",
            opacity: lyricOp,
          }}
        >
          {activeLyric?.text || ""}
        </div>

        {/* Right subtle celadon micro audio waveform */}
        <div
          style={{
            position: "absolute",
            right: 72,
            display: "flex",
            alignItems: "center",
            gap: 4,
            height: 22,
          }}
        >
          {Array.from({ length: 14 }).map((_, i) => {
            const dist = Math.abs(i - 6.5) / 6.5;
            const wave = Math.sin(frame * 0.22 + i * 0.75) * 0.35 + 0.65;
            const h = Math.max(3, Math.round((3.5 + amp * 16 * (1 - dist * 0.5)) * wave));
            return (
              <div
                key={i}
                style={{
                  width: 2.5,
                  height: h,
                  borderRadius: 2,
                  backgroundColor: "rgba(164, 206, 198, 0.78)",
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Pure Black Official Brand Mark Outro (53.6s -> 58.0s) */}
      <Sequence from={Math.round(53.6 * FPS)} durationInFrames={PROMO01B_TOTAL_FRAMES - Math.round(53.6 * FPS)}>
        <OfficialPoeticOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

export interface Promo01BCoverProps {
  ratio: CoverRatio;
}

export const Promo01BCover: React.FC<Promo01BCoverProps> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#0A1216" }}>
      <Img
        src={staticFile("promo01b/s06_bridge_memory.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: isVertical ? "52% 35%" : "center 32%",
        }}
      />
      <AbsoluteFill
        style={{
          background: isVertical
            ? "linear-gradient(180deg, rgba(8,14,18,0.58) 0%, rgba(8,14,18,0.14) 38%, rgba(8,14,18,0.28) 65%, rgba(6,10,12,0.82) 100%)"
            : "linear-gradient(90deg, rgba(6,11,14,0.72) 0%, rgba(6,11,14,0.22) 48%, rgba(6,11,14,0.34) 100%)",
        }}
      />
      {isVertical ? (
        <AbsoluteFill
          style={{
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "0 76px 150px",
            textAlign: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: ratio === "9:16" ? 96 : 86,
              color: "#F7F8F6",
              letterSpacing: "0.28em",
              paddingLeft: "0.28em",
              textShadow: "0 8px 34px rgba(0,0,0,0.8)",
            }}
          >
            寄山海
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 34,
              color: "#E8D2A6",
              letterSpacing: "0.14em",
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
            }}
          >
            意难平的中式烟雨美学
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 22,
              color: "rgba(236, 240, 238, 0.78)",
              letterSpacing: "0.24em",
            }}
          >
            MELO音乐 · 东方国风原声
          </div>
        </AbsoluteFill>
      ) : (
        <AbsoluteFill
          style={{
            justifyContent: "center",
            alignItems: "flex-start",
            padding: "0 110px",
            gap: 22,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: ratio === "16:9" ? 112 : 96,
              color: "#F7F8F6",
              letterSpacing: "0.26em",
              textShadow: "0 10px 38px rgba(0,0,0,0.82)",
            }}
          >
            寄山海
          </div>
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 38,
              color: "#E8D2A6",
              letterSpacing: "0.16em",
              textShadow: "0 4px 20px rgba(0,0,0,0.85)",
            }}
          >
            意难平的中式烟雨美学
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 24,
              color: "rgba(236, 240, 238, 0.8)",
              letterSpacing: "0.24em",
            }}
          >
            MELO音乐 · 东方国风原声
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
