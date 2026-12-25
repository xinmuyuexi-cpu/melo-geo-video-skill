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
import envelopesJson from "../data/promo06Envelopes.json";
import type { CoverRatio } from "../scenes/CoverCard";

const ENVELOPES = envelopesJson as Record<string, number[]>;

const FPS = 30;
const INTRO_FRAMES = 96; // 3.2s
const ACT_FULL_FRAMES = 156; // 5.2s full-screen pure cinema + real MELO vocal/score
const ACT_SPLIT_FRAMES = 204; // 6.8s dark editorial split breakdown
const ACT_TOTAL_FRAMES = ACT_FULL_FRAMES + ACT_SPLIT_FRAMES; // 360 = 12.0s
const OUTRO_FRAMES = 99; // 3.3s
export const PROMO06_TOTAL_FRAMES = INTRO_FRAMES + ACT_TOTAL_FRAMES * 3 + OUTRO_FRAMES; // 1275 = 42.5s

const FONT_SERIF =
  "'Songti SC', 'STSong', 'Noto Serif SC', 'PingFang SC', Georgia, serif";
const FONT_SANS =
  "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', -apple-system, sans-serif";

interface ShowcaseAct {
  id: string;
  chapterTitle: string;
  startImg: string;
  endImg: string;
  videoFile: string;
  audioFile: string;
  envelopeKey: string;
  promptTag: string;
  promptSegments: Array<{ text: string; highlight?: boolean }>;
  trackCredit: string;
}

const ACTS: ShowcaseAct[] = [
  {
    id: "act1",
    chapterTitle: "东方国风 · 民乐大编制",
    startImg: "promo06/s1_guofeng_start.jpg",
    endImg: "promo06/s1_guofeng_end.jpg",
    videoFile: "promo06/clip_s1_guofeng.mp4",
    audioFile: "promo06/audio_s1_guofeng.m4a",
    envelopeKey: "a1_guofeng",
    promptTag: "MELO 一句话指令",
    promptSegments: [
      { text: "写一首" },
      { text: "东方国风民乐流行", highlight: true },
      { text: "，主歌清透克制，副歌加入" },
      { text: "琵琶与辽阔弦乐", highlight: true },
      { text: "，清澈女声自然中文咬字——唱老家的山，和我现在住的这片海。" },
    ],
    trackCredit: "原声实录 · MELO《山海之间》 · 国风民乐精调",
  },
  {
    id: "act2",
    chapterTitle: "多语种律动 · 都市 City Pop",
    startImg: "promo06/s2_citypop_start.jpg",
    endImg: "promo06/s2_citypop_end.jpg",
    videoFile: "promo06/clip_s2_citypop.mp4",
    audioFile: "promo06/audio_s2_citypop.m4a",
    envelopeKey: "a2_citypop",
    promptTag: "MELO 一句话指令",
    promptSegments: [
      { text: "凌晨两点走回家的东京街头，霓虹映在湿漉漉的路上。写一首 " },
      { text: "80 年代复古日语 City Pop", highlight: true },
      { text: "，温暖电贝斯配" },
      { text: "柔和日系女声", highlight: true },
      { text: "，轻盈浪漫。" },
    ],
    trackCredit: "原声实录 · MELO《真夜中のコンビニ》 · 21 语种自然演唱",
  },
  {
    id: "act3",
    chapterTitle: "史诗影视配乐 · 12 分轨专业交付",
    startImg: "promo06/s3_epic_start.jpg",
    endImg: "promo06/s3_epic_end.jpg",
    videoFile: "promo06/clip_s3_epic.mp4",
    audioFile: "promo06/audio_s3_epic.m4a",
    envelopeKey: "a3_epic",
    promptTag: "MELO 一句话指令",
    promptSegments: [
      { text: "纯器乐" },
      { text: "院线电影配乐", highlight: true },
      { text: "，从冰川晨雾的空灵弦乐铺垫，逐步推升至宏大铜管与史诗定音鼓高潮；支持" },
      { text: "无损 WAV、12 分轨与 MIDI 导出", highlight: true },
      { text: "，商用版权清晰。" },
    ],
    trackCredit: "原声实录 · MELO 影视管弦示范 · 最高 12 分轨无损 WAV",
  },
];

const MinimalAudioWave: React.FC<{
  envelopeKey: string;
  localFrame: number;
  opacity: number;
  width?: number;
}> = ({ envelopeKey, localFrame, opacity, width = 220 }) => {
  const env = ENVELOPES[envelopeKey] || [];
  const amp = env[Math.min(env.length - 1, Math.max(0, localFrame))] ?? 0.2;
  const bars = 18;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        width,
        height: 22,
        opacity,
      }}
    >
      {Array.from({ length: bars }).map((_, i) => {
        const dist = Math.abs(i - (bars - 1) / 2) / ((bars - 1) / 2);
        const phase = Math.sin(localFrame * 0.24 + i * 0.72) * 0.35 + 0.65;
        const h = Math.max(3, Math.round((4 + amp * 17 * (1 - dist * 0.55)) * phase));
        return (
          <div
            key={i}
            style={{
              width: 2.5,
              height: h,
              borderRadius: 2,
              backgroundColor: "rgba(232, 201, 138, 0.85)",
            }}
          />
        );
      })}
    </div>
  );
};

const TriptychIntro: React.FC = () => {
  const frame = useCurrentFrame();
  const fadeOut = interpolate(frame, [INTRO_FRAMES - 14, INTRO_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const dimOverlay = interpolate(frame, [10, 34], [0.16, 0.46], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleOp = interpolate(frame, [16, 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const titleY = interpolate(frame, [16, 38], [16, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const panels = [
    { file: "promo06/s2_citypop_start.jpg", scale0: 1.08, scale1: 1.02, pos: "48% 34%" },
    { file: "promo06/s1_guofeng_start.jpg", scale0: 1.03, scale1: 1.09, pos: "68% 30%" },
    { file: "promo06/s3_epic_start.jpg", scale0: 1.07, scale1: 1.01, pos: "72% 28%" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", opacity: fadeOut }}>
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {panels.map((p, idx) => {
          const sc = interpolate(frame, [0, INTRO_FRAMES], [p.scale0, p.scale1], {
            extrapolateRight: "clamp",
          });
          return (
            <div
              key={idx}
              style={{
                flex: 1,
                height: "100%",
                overflow: "hidden",
                position: "relative",
                borderRight: idx < 2 ? "1px solid rgba(255,255,255,0.12)" : "none",
              }}
            >
              <Img
                src={staticFile(p.file)}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: p.pos,
                  transform: `scale(${sc})`,
                }}
              />
            </div>
          );
        })}
      </div>

      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse at center, rgba(0,0,0,${dimOverlay + 0.14}) 0%, rgba(0,0,0,${dimOverlay}) 70%, rgba(0,0,0,0.68) 100%)`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            opacity: titleOp,
            transform: `translateY(${titleY}px)`,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 82,
              fontWeight: 600,
              color: "#FFFFFF",
              letterSpacing: "0.08em",
              textShadow: "0 8px 36px rgba(0,0,0,0.65)",
            }}
          >
            「一句话，谱写电影感」
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
              fontFamily: FONT_SANS,
              fontSize: 28,
              fontWeight: 400,
              color: "rgba(244, 236, 220, 0.92)",
              letterSpacing: "0.24em",
              textShadow: "0 4px 18px rgba(0,0,0,0.65)",
            }}
          >
            <span>MELO音乐</span>
            <span style={{ opacity: 0.45 }}>·</span>
            <span>曲风与情绪掌控</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const ShowcaseActScene: React.FC<{ act: ShowcaseAct; isLast: boolean }> = ({ act, isLast }) => {
  const frame = useCurrentFrame();

  // Smooth transition from full-screen pure cinema (0..156) into dark left-right split (156..360)
  const splitProgress = interpolate(frame, [ACT_FULL_FRAMES - 6, ACT_FULL_FRAMES + 24], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });

  const fadeIn = interpolate(frame, [0, 12], [0, 1], { extrapolateRight: "clamp" });
  const fadeOut = interpolate(frame, [ACT_TOTAL_FRAMES - 14, ACT_TOTAL_FRAMES], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Right stage geometry: full 1920x1080 -> seamlessly settles into right half (x=820..1920)
  const stageLeft = interpolate(splitProgress, [0, 1], [0, 740]);
  const stageTop = interpolate(splitProgress, [0, 1], [0, 152]);
  const stageWidth = interpolate(splitProgress, [0, 1], [1920, 1180]);
  const stageHeight = interpolate(splitProgress, [0, 1], [1080, 780]);

  const headerOp = interpolate(frame, [ACT_FULL_FRAMES + 4, ACT_FULL_FRAMES + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const thumbsOp = interpolate(frame, [ACT_FULL_FRAMES + 12, ACT_FULL_FRAMES + 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const thumbsY = interpolate(frame, [ACT_FULL_FRAMES + 12, ACT_FULL_FRAMES + 34], [18, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
  const textOp = interpolate(frame, [ACT_FULL_FRAMES + 22, ACT_FULL_FRAMES + 44], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const creditOp = interpolate(frame, [ACT_FULL_FRAMES + 34, ACT_FULL_FRAMES + 54], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Subtle typewriter reveal for the one-line MELO prompt so eyes glide cleanly
  const fullPromptText = act.promptSegments.map((s) => s.text).join("");
  const visibleChars = Math.floor(
    interpolate(
      frame,
      [ACT_FULL_FRAMES + 24, ACT_FULL_FRAMES + 112],
      [0, fullPromptText.length],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    ),
  );

  // Render segments clipped to visibleChars
  let remaining = visibleChars;
  const renderedSpans = act.promptSegments.map((seg, i) => {
    if (remaining <= 0) return null;
    const slice = seg.text.slice(0, remaining);
    remaining -= slice.length;
    return (
      <span
        key={i}
        style={{
          color: seg.highlight ? "#E8C98A" : "rgba(246, 246, 248, 0.94)",
          fontWeight: seg.highlight ? 600 : 400,
        }}
      >
        {slice}
      </span>
    );
  });

  // Audio playback: full-volume punch in full-screen act, gently settles to 0.72 during breakdown
  const audioVol = interpolate(
    frame,
    [0, 10, ACT_FULL_FRAMES, ACT_FULL_FRAMES + 24, ACT_TOTAL_FRAMES - 16, ACT_TOTAL_FRAMES],
    [0.0, 0.96, 0.96, 0.74, 0.72, isLast ? 0.45 : 0.0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  // Subtle slow zoom during second half on the end keyframe after video reaches ~5.5s,
  // OR play the 6s H3 clip in Act Full (0..156 frames = 5.2s) and replay smoothly in Split (156..360) without jarring cut
  const inFull = frame < ACT_FULL_FRAMES + 14;
  const fullWaveOp = interpolate(frame, [8, 22, ACT_FULL_FRAMES - 14, ACT_FULL_FRAMES], [0, 0.85, 0.85, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ backgroundColor: "#040406", opacity: fadeIn * fadeOut }}>
      {!isLast && <Audio src={staticFile(act.audioFile)} volume={audioVol} />}

      {/* Moving cinematic stage (Full screen -> Right cinema preview seamlessly blended into dark canvas) */}
      <div
        style={{
          position: "absolute",
          left: stageLeft,
          top: stageTop,
          width: stageWidth,
          height: stageHeight,
          overflow: "hidden",
        }}
      >
        {inFull ? (
          <OffthreadVideo
            src={staticFile(act.videoFile)}
            muted
            playbackRate={0.94}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        ) : (
          <Sequence from={ACT_FULL_FRAMES + 14} layout="none">
            <OffthreadVideo
              src={staticFile(act.videoFile)}
              muted
              playbackRate={0.85}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                filter: "brightness(0.92)",
              }}
            />
          </Sequence>
        )}

        {/* Left edge feathered dark mist gradient when in split mode so video melts into pure black */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: splitProgress,
            background:
              "linear-gradient(90deg, #040406 0%, rgba(4,4,6,0.82) 12%, rgba(4,4,6,0.22) 28%, rgba(4,4,6,0) 46%, rgba(4,4,6,0) 88%, rgba(4,4,6,0.45) 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: splitProgress,
            background:
              "linear-gradient(180deg, #040406 0%, rgba(4,4,6,0) 14%, rgba(4,4,6,0) 86%, #040406 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Delicate subtle vignette during full-screen cinema blow */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            opacity: 1 - splitProgress,
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.42) 100%)",
            pointerEvents: "none",
          }}
        />
      </div>

      {/* Subtle audio micro-wave at bottom edge during pure full-screen showcase */}
      <div
        style={{
          position: "absolute",
          bottom: 34,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <MinimalAudioWave envelopeKey={act.envelopeKey} localFrame={frame} opacity={fullWaveOp} />
      </div>

      {/* Top Editorial Chapter Header (Vidu Q3 signature hairline + dot divider) */}
      <div
        style={{
          position: "absolute",
          top: 52,
          left: 0,
          right: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 22,
          opacity: headerOp,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 240,
            height: 1.5,
            background: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(232,201,138,0.85) 100%)",
          }}
        />
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: 99,
            backgroundColor: "#E8C98A",
          }}
        />
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 40,
            fontWeight: 600,
            color: "#FFFFFF",
            letterSpacing: "0.08em",
          }}
        >
          {act.chapterTitle}
        </div>
        <div
          style={{
            width: 7,
            height: 7,
            borderRadius: 99,
            backgroundColor: "#E8C98A",
          }}
        />
        <div
          style={{
            width: 240,
            height: 1.5,
            background: "linear-gradient(270deg, rgba(255,255,255,0) 0%, rgba(232,201,138,0.85) 100%)",
          }}
        />
      </div>

      {/* Left Dark Editorial Breakdown Column */}
      <div
        style={{
          position: "absolute",
          left: 96,
          top: 196,
          width: 720,
          display: "flex",
          flexDirection: "column",
          gap: 36,
          pointerEvents: "none",
        }}
      >
        {/* Start & End Reference Stills */}
        <div
          style={{
            display: "flex",
            gap: 20,
            opacity: thumbsOp,
            transform: `translateY(${thumbsY}px)`,
          }}
        >
          {[
            { img: act.startImg, label: "意境起势" },
            { img: act.endImg, label: "情绪推升" },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                width: 348,
                height: 196,
                borderRadius: 6,
                overflow: "hidden",
                position: "relative",
                border: "1px solid rgba(255,255,255,0.16)",
                boxShadow: "0 16px 40px rgba(0,0,0,0.65)",
              }}
            >
              <Img
                src={staticFile(item.img)}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 12,
                  fontFamily: FONT_SANS,
                  fontSize: 16,
                  color: "rgba(255,255,255,0.86)",
                  letterSpacing: "0.08em",
                  textShadow: "0 2px 8px rgba(0,0,0,0.85)",
                }}
              >
                {item.label}
              </div>
            </div>
          ))}
        </div>

        {/* One-line MELO Prompt Breakdown */}
        <div style={{ opacity: textOp, display: "flex", flexDirection: "column", gap: 18 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              fontFamily: FONT_SANS,
              fontSize: 20,
              fontWeight: 500,
              color: "#E8C98A",
              letterSpacing: "0.18em",
            }}
          >
            <div style={{ width: 22, height: 1.5, backgroundColor: "#E8C98A" }} />
            <span>{act.promptTag}</span>
          </div>
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 31,
              lineHeight: 1.66,
              letterSpacing: "0.02em",
              minHeight: 200,
            }}
          >
            {renderedSpans}
          </div>
        </div>

        {/* Authentic MELO Track Credit + Subtle Live Wave */}
        <div
          style={{
            opacity: creditOp,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingTop: 18,
            borderTop: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div
            style={{
              fontFamily: FONT_SANS,
              fontSize: 20,
              color: "rgba(255,255,255,0.62)",
              letterSpacing: "0.05em",
            }}
          >
            {act.trackCredit}
          </div>
          <MinimalAudioWave
            envelopeKey={act.envelopeKey}
            localFrame={frame}
            opacity={0.78}
            width={110}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};

const OfficialOutro: React.FC = () => {
  const frame = useCurrentFrame();
  const logoOp = interpolate(frame, [6, 26, OUTRO_FRAMES - 14, OUTRO_FRAMES], [0, 1, 1, 0.92], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const subOp = interpolate(frame, [20, 40], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const logoScale = interpolate(frame, [6, 40], [0.96, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#000000",
        alignItems: "center",
        justifyContent: "center",
        flexDirection: "column",
        gap: 30,
      }}
    >
      <div
        style={{
          opacity: logoOp,
          transform: `scale(${logoScale})`,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Img
          src={staticFile("promo06/melo_logo_white.png")}
          style={{ height: 78, objectFit: "contain" }}
        />
      </div>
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
            fontSize: 34,
            color: "rgba(255,255,255,0.9)",
            letterSpacing: "0.22em",
          }}
        >
          把你的生活 · 翻译成音乐
        </div>
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 22,
            color: "rgba(232, 201, 138, 0.78)",
            letterSpacing: "0.26em",
          }}
        >
          51melo.com
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Promo06CinemaShowcase: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      {/* Opening 3.2s Triptych + gentle orchestral intro */}
      <Sequence from={0} durationInFrames={INTRO_FRAMES}>
        <Audio src={staticFile("promo06/audio_intro.m4a")} volume={0.68} />
        <TriptychIntro />
      </Sequence>

      {/* Act 1: 东方国风 · 民乐大编制 */}
      <Sequence from={INTRO_FRAMES} durationInFrames={ACT_TOTAL_FRAMES}>
        <ShowcaseActScene act={ACTS[0]} isLast={false} />
      </Sequence>

      {/* Act 2: 多语种律动 · 都市 City Pop */}
      <Sequence from={INTRO_FRAMES + ACT_TOTAL_FRAMES} durationInFrames={ACT_TOTAL_FRAMES}>
        <ShowcaseActScene act={ACTS[1]} isLast={false} />
      </Sequence>

      {/* Act 3 + Outro continuous epic orchestral tail */}
      <Sequence from={INTRO_FRAMES + ACT_TOTAL_FRAMES * 2} durationInFrames={ACT_TOTAL_FRAMES + OUTRO_FRAMES}>
        <Audio
          src={staticFile(ACTS[2].audioFile)}
          volume={(f) =>
            interpolate(
              f,
              [0, 10, ACT_FULL_FRAMES, ACT_FULL_FRAMES + 24, ACT_TOTAL_FRAMES, ACT_TOTAL_FRAMES + OUTRO_FRAMES - 10],
              [0.0, 0.96, 0.96, 0.72, 0.62, 0.0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      </Sequence>
      <Sequence from={INTRO_FRAMES + ACT_TOTAL_FRAMES * 2} durationInFrames={ACT_TOTAL_FRAMES}>
        <ShowcaseActScene act={ACTS[2]} isLast={true} />
      </Sequence>

      {/* Outro: Pure Black Official Brand Mark (3.3s) */}
      <Sequence from={INTRO_FRAMES + ACT_TOTAL_FRAMES * 3} durationInFrames={OUTRO_FRAMES}>
        <OfficialOutro />
      </Sequence>
    </AbsoluteFill>
  );
};

export interface Promo06CoverProps {
  ratio: CoverRatio;
}

export const Promo06Cover: React.FC<Promo06CoverProps> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const panels = [
    { file: "promo06/s2_citypop_start.jpg", pos: "48% 34%" },
    { file: "promo06/s1_guofeng_end.jpg", pos: "55% 24%" },
    { file: "promo06/s3_epic_end.jpg", pos: "56% 52%" },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: "#050507" }}>
      <div
        style={{
          display: "flex",
          flexDirection: isVertical ? "column" : "row",
          width: "100%",
          height: "100%",
        }}
      >
        {panels.map((p, idx) => (
          <div
            key={idx}
            style={{
              flex: 1,
              overflow: "hidden",
              borderRight: !isVertical && idx < 2 ? "2px solid rgba(255,255,255,0.16)" : "none",
              borderBottom: isVertical && idx < 2 ? "2px solid rgba(255,255,255,0.16)" : "none",
            }}
          >
            <Img
              src={staticFile(p.file)}
              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: p.pos }}
            />
          </div>
        ))}
      </div>

      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.38) 65%, rgba(0,0,0,0.65) 100%)",
          alignItems: "center",
          justifyContent: "center",
          padding: isVertical ? "0 72px" : "0 120px",
        }}
      >
        <div
          style={{
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: isVertical ? 26 : 22,
          }}
        >
          <div
            style={{
              fontFamily: FONT_SERIF,
              fontSize: ratio === "16:9" ? 96 : ratio === "4:3" ? 86 : 82,
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "0.06em",
              lineHeight: 1.18,
              textShadow: "0 10px 40px rgba(0,0,0,0.8)",
            }}
          >
            {isVertical ? (
              <>
                一句话
                <br />
                谱写电影感
              </>
            ) : (
              "「一句话，谱写电影感」"
            )}
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontFamily: FONT_SANS,
              fontSize: isVertical ? 32 : 30,
              color: "#E8C98A",
              letterSpacing: "0.18em",
              textShadow: "0 4px 18px rgba(0,0,0,0.85)",
            }}
          >
            <span>MELO音乐</span>
            <span style={{ opacity: 0.55 }}>·</span>
            <span>三大曲风实听</span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
