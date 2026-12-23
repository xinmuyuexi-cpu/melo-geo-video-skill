import React, { useMemo } from "react";
import {
  AbsoluteFill,
  Audio,
  Easing,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import waveformJson from "../../../episodes/wb-game-bgm-waveform.json";
import type { CoverRatio } from "../scenes/CoverCard";
import {
  CleanBrowserWindow,
  DualColorScreencastSubtitle,
  MacPointerCursor,
  MicroWaveformPlayerCard,
  ScreenStudioCamera,
  WB_MONO,
  WB_PALETTE,
  WB_SANS,
  WorkbenchBackdrop,
  type CameraKeyframe,
  type CursorWaypoint,
  type HighlightCue,
} from "../components/WorkbenchScreencastPrimitives";

export interface WbCue {
  id: string;
  text: string;
  highlights?: string[];
  audioFile?: string;
  durationSec?: number;
  startSec?: number;
  startFrame?: number;
  speakingFrames?: number;
  totalFrames?: number;
}

export interface WbGameBgmEpisode {
  id: string;
  fps?: number;
  cues: WbCue[];
}

export type WbGameBgmProps = { [key: string]: unknown; episode: WbGameBgmEpisode };

const PURE_LISTEN_FRAMES = 255; // 8.5s pure MELO Windbell Town showcase (3.7s macro waveform + 4.8s live game sync)
const OUTRO_SIGN_FRAMES = 36;   // 1.2s minimal creator dark sign-off

export function computeWbGameBgmTimeline(episode: WbGameBgmEpisode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments = cues.map((c, idx) => {
    const baseFrames = c.totalFrames || Math.round((c.durationSec || 6) * fps);
    const speakFrames = c.speakingFrames || Math.round((c.durationSec || 6) * fps);
    const extraAfter = idx === 4 ? PURE_LISTEN_FRAMES : 0; // after c05_listen_intro
    const start = cursor;
    const duration = baseFrames + extraAfter;
    cursor += duration;
    return {
      ...c,
      startFrame: start,
      speakingFrames: speakFrames,
      voiceFrames: baseFrames,
      durationFrames: duration,
    };
  });
  const totalFrames = Math.max(cursor + OUTRO_SIGN_FRAMES, 600);
  return { segments, totalFrames };
}

const RealScreenImage: React.FC<{
  src: string;
  opacity?: number;
  objectPosition?: string;
}> = ({ src, opacity = 1, objectPosition = "center center" }) => (
  <Img
    src={staticFile(src)}
    style={{
      position: "absolute",
      inset: 0,
      width: "100%",
      height: "100%",
      objectFit: "cover",
      objectPosition,
      opacity,
    }}
  />
);

export const WbGameBgmScreencast: React.FC<WbGameBgmProps> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { segments, totalFrames } = useMemo(() => computeWbGameBgmTimeline(episode, fps), [episode, fps]);

  // Helper to safely access segment starts
  const seg = (i: number) =>
    segments[i] ?? { startFrame: i * 240, voiceFrames: 220, speakingFrames: 210, durationFrames: 240 };

  const s0 = seg(0); // c01_hook
  const s1 = seg(1); // c02_upload
  const s2 = seg(2); // c03_plan
  const s3 = seg(3); // c04_wait
  const s4 = seg(4); // c05_listen_intro + 8.5s pure listen
  const s5 = seg(5); // c06_review
  const s6 = seg(6); // c07_export
  const s7 = seg(7); // c08_outro

  const pureListenStart = s4.startFrame + s4.voiceFrames;
  const microStageEnd = pureListenStart + 111; // 3.7s macro waveform
  const gameSyncEnd = s5.startFrame;           // +4.8s live pixel game + audio合奏
  const signOffStart = totalFrames - OUTRO_SIGN_FRAMES;

  // Subtitle cues aligned with shifted post-showcase timeline
  const highlightCues: HighlightCue[] = useMemo(
    () =>
      segments.map((sg) => ({
        id: sg.id,
        text: sg.text,
        highlights: sg.highlights,
        startFrame: sg.startFrame,
        speakingFrames: sg.speakingFrames,
      })),
    [segments],
  );

  // Screen Studio smooth focus camera keyframes (world 1920x1080)
  // Layout inside world:
  // Left column (x: 56..630): Pixel Village card (y: 96..456) + Crystal Ruins card (y: 492..852)
  // Right column (x: 668..1864, w: 1196, h: 786, y: 96..882): MELO real browser window
  const cameraKeyframes: CameraKeyframe[] = useMemo(
    () => [
      // Scene 01: Full workbench overview with subtle breathing push
      { frame: s0.startFrame, focusX: 960, focusY: 500, zoom: 1.0 },
      { frame: s1.startFrame - 12, focusX: 960, focusY: 492, zoom: 1.07 },
      // Scene 02: Smooth Screen Studio zoom into MELO real multimodal input box (center-bottom of right window)
      { frame: s1.startFrame + 24, focusX: 1265, focusY: 585, zoom: 1.54 },
      { frame: s1.startFrame + 140, focusX: 1280, focusY: 590, zoom: 1.62 },
      // Slide slightly right to click 开始 button
      { frame: s2.startFrame - 24, focusX: 1360, focusY: 600, zoom: 1.68 },
      // Scene 03: Pull slightly back to inspect real 3-plan chat breakdown
      { frame: s2.startFrame + 20, focusX: 1266, focusY: 465, zoom: 1.38 },
      { frame: s2.startFrame + 130, focusX: 1266, focusY: 555, zoom: 1.48 },
      // Focus on 确认并生成 button
      { frame: s2.startFrame + 175, focusX: 1266, focusY: 520, zoom: 1.52 },
      { frame: s3.startFrame - 12, focusX: 1266, focusY: 520, zoom: 1.52 },
      // Scene 04: Pull back to see generating status + parallel night level scene on left
      { frame: s3.startFrame + 28, focusX: 960, focusY: 505, zoom: 1.05 },
      { frame: s3.startFrame + 150, focusX: 830, focusY: 560, zoom: 1.15 },
      // Scene 05 intro: Zoom onto newly generated 風鈴鎮的午後 cards
      { frame: s4.startFrame + 24, focusX: 1266, focusY: 545, zoom: 1.56 },
      { frame: pureListenStart - 10, focusX: 1266, focusY: 530, zoom: 1.72 },
      // Scene 07: Export panel zoom scan (MP3 / WAV / 全分轨 / MIDI)
      { frame: s6.startFrame, focusX: 1266, focusY: 420, zoom: 1.42 },
      { frame: s6.startFrame + 95, focusX: 1266, focusY: 465, zoom: 1.56 },
      { frame: s6.startFrame + 215, focusX: 1266, focusY: 530, zoom: 1.58 },
      { frame: s7.startFrame - 15, focusX: 1266, focusY: 515, zoom: 1.48 },
      // Scene 08: Classic reference-inspired gentle pull-back to full workflow overview
      { frame: s7.startFrame + 40, focusX: 960, focusY: 500, zoom: 1.02 },
      { frame: signOffStart, focusX: 960, focusY: 500, zoom: 0.98 },
    ],
    [s0, s1, s2, s3, s4, s6, s7, pureListenStart, signOffStart],
  );

  // Realistic pointer path synchronized with Screen Studio camera
  const cursorWaypoints: CursorWaypoint[] = useMemo(
    () => [
      { frame: s0.startFrame + 20, x: 420, y: 290 },
      { frame: s1.startFrame - 8, x: 380, y: 280 },
      // Drag pixel scene over to MELO image upload icon
      { frame: s1.startFrame + 32, x: 1058, y: 634, click: true },
      // Hover prompt input
      { frame: s1.startFrame + 95, x: 1240, y: 585 },
      // Click 开始 button
      { frame: s2.startFrame - 34, x: 1445, y: 634, click: true },
      // Inspect Plan A pill on chat screen
      { frame: s2.startFrame + 75, x: 1220, y: 552 },
      { frame: s2.startFrame + 138, x: 1180, y: 622, click: true },
      // Click 确认并生成歌曲
      { frame: s2.startFrame + 218, x: 1266, y: 502, click: true },
      // Sweep over to left night crystal scene during wait
      { frame: s3.startFrame + 95, x: 350, y: 660 },
      // Move to finished song play button
      { frame: s4.startFrame + 60, x: 1485, y: 510 },
      { frame: pureListenStart - 22, x: 1485, y: 510, click: true },
      // Export panel cursor glide over 无损 WAV -> 全分轨 -> MIDI 分轨
      { frame: s6.startFrame + 20, x: 1240, y: 345 },
      { frame: s6.startFrame + 110, x: 1250, y: 410, click: true },
      { frame: s6.startFrame + 190, x: 1250, y: 485, click: true },
      { frame: s6.startFrame + 270, x: 1250, y: 558 },
      { frame: s7.startFrame + 30, x: 1180, y: 520 },
    ],
    [s0, s1, s2, s3, s4, s6, s7, pureListenStart],
  );

  // Determine which real MELO UI screenshot is displayed inside CleanBrowserWindow
  const uiStage = useMemo(() => {
    if (frame < s1.startFrame + 42) return { img: "real_ui/wb-game-bgm/01_home.png", url: "h.51melo.com" };
    if (frame < s2.startFrame) return { img: "real_ui/wb-game-bgm/02_image_prompt.png", url: "h.51melo.com" };
    if (frame < s2.startFrame + 150)
      return { img: "real_ui/wb-game-bgm/03_chat_plan.png", url: "h.51melo.com/pages/chat/chatdetail" };
    if (frame < s3.startFrame)
      return { img: "real_ui/wb-game-bgm/04_blueprint.png", url: "h.51melo.com/pages/chat/chatdetail" };
    if (frame < s4.startFrame)
      return { img: "real_ui/wb-game-bgm/04b_generating.png", url: "h.51melo.com/pages/chat/chatdetail" };
    if (frame < s6.startFrame)
      return { img: "real_ui/wb-game-bgm/05_song_ready.png", url: "h.51melo.com/pages/chat/chatdetail" };
    return { img: "real_ui/wb-game-bgm/06_export_panel.png", url: "h.51melo.com/pages/song-extra/download" };
  }, [frame, s1, s2, s3, s4, s6]);

  // Drag ghost thumbnail flying from left pixel card into MELO input box during c02_upload
  const dragProgress = interpolate(frame, [s1.startFrame + 6, s1.startFrame + 36], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.22, 1, 0.36, 1),
  });
  const showDragGhost = frame >= s1.startFrame + 6 && frame <= s1.startFrame + 40;

  // Stage visibility booleans for clean modal transitions
  const inMicroWaveform = frame >= pureListenStart && frame < microStageEnd;
  const inLiveGameSync = frame >= microStageEnd - 12 && frame < s6.startFrame;
  const inSignOff = frame >= signOffStart;

  const microFadeIn = interpolate(frame, [pureListenStart, pureListenStart + 12], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const microFadeOut = interpolate(frame, [microStageEnd - 12, microStageEnd], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gameSyncFadeIn = interpolate(frame, [microStageEnd - 12, microStageEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const gameSyncFadeOut = interpolate(frame, [s6.startFrame - 12, s6.startFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const signOffFade = interpolate(frame, [signOffStart, signOffStart + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Real MELO audio live energy during showcase & review
  const meloPlayFrame = Math.max(0, frame - pureListenStart);
  const energyList = waveformJson.frameEnergy as number[];
  const barsList = waveformJson.bars as number[];
  const currentEnergy = energyList[Math.min(energyList.length - 1, Math.floor(meloPlayFrame))] ?? 0.35;

  // Audio volume envelopes
  // 1. Pre-showcase subtle underscore BGM (cuts completely to 0 right before MELO genuine audio enters!)
  const preBgmVol = (f: number) => {
    if (f >= pureListenStart - 8) return 0;
    const fadeIn = interpolate(f, [0, 20], [0, 0.14], { extrapolateRight: "clamp" });
    const fadeOut = interpolate(f, [pureListenStart - 24, pureListenStart - 8], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    return fadeIn * fadeOut;
  };

  // 2. Genuine MELO 《风铃镇的午后》 volume: full hero volume during 8.5s pure showcase, then gentle underscore during review/export/outro!
  const meloHeroVol = (localF: number) => {
    const absF = pureListenStart + localF;
    const enter = interpolate(localF, [0, 10], [0, 0.96], { extrapolateRight: "clamp" });
    if (absF < s5.startFrame - 8) return enter;
    if (absF < s5.startFrame + 10) {
      return interpolate(absF, [s5.startFrame - 8, s5.startFrame + 10], [0.96, 0.22], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
    }
    if (absF < signOffStart - 16) return 0.22;
    return interpolate(absF, [signOffStart - 16, totalFrames], [0.22, 0.0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  };

  const reviewTags = [
    { idx: "01", title: "指弹木吉他铺底", sub: "G Major · 96 BPM 阳光律动", at: s5.startFrame + 18 },
    { idx: "02", title: "空气感长笛主旋律", sub: "轻盈跳跃 · 贴合小镇溪流氛围", at: s5.startFrame + 72 },
    { idx: "03", title: "温暖马林巴点缀", sub: "层次干净 · 不抢游戏交互音效", at: s5.startFrame + 128 },
    { idx: "04", title: "无缝循环尾句结构", sub: "主城背景音乐直接进工程可用", at: s5.startFrame + 186 },
  ];

  const exportHighlightStage =
    frame >= s6.startFrame + 170 ? 2 : frame >= s6.startFrame + 90 ? 1 : frame >= s6.startFrame + 25 ? 0 : -1;

  return (
    <AbsoluteFill style={{ backgroundColor: WB_PALETTE.obsidian, overflow: "hidden" }}>
      {/* ==================== AUDIO LAYER ==================== */}
      {/* 1. 8 Voiceover cues */}
      {segments.map((sg) =>
        sg.audioFile ? (
          <Sequence key={sg.id} from={sg.startFrame} durationInFrames={sg.voiceFrames}>
            <Audio src={staticFile(sg.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* 2. Subtle pre-showcase tech groove underscore (never labeled as MELO) */}
      <Sequence from={0} durationInFrames={pureListenStart}>
        <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} loop volume={preBgmVol} />
      </Sequence>

      {/* 3. 100% Genuine MELO live-generated 《风铃镇的午后》 from drop 22.0s */}
      <Sequence from={pureListenStart} durationInFrames={totalFrames - pureListenStart}>
        <Audio
          src={staticFile("music/melo-custom/wb_windbell_town.m4a")}
          startFrom={Math.round(22.0 * fps)}
          volume={meloHeroVol}
        />
      </Sequence>

      {/* 4. Tasteful velvet micro-SFX on real actions */}
      <Sequence from={s1.startFrame + 32} durationInFrames={18}>
        <Audio src={staticFile("sfx/click.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={s2.startFrame - 34} durationInFrames={18}>
        <Audio src={staticFile("sfx/click.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={s2.startFrame + 138} durationInFrames={18}>
        <Audio src={staticFile("sfx/click.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={s2.startFrame + 218} durationInFrames={24}>
        <Audio src={staticFile("sfx/sparkle.wav")} volume={0.34} />
      </Sequence>
      <Sequence from={s4.startFrame + 4} durationInFrames={24}>
        <Audio src={staticFile("sfx/check.wav")} volume={0.38} />
      </Sequence>
      <Sequence from={pureListenStart - 20} durationInFrames={18}>
        <Audio src={staticFile("sfx/click.wav")} volume={0.35} />
      </Sequence>

      {/* ==================== LAYER 1: WORKBENCH SCREEN STUDIO WORLD ==================== */}
      <WorkbenchBackdrop wallpaperFile="art/wb-game-bgm/workbench_wallpaper.jpg" showDotGrid dimWallpaper={0.68} />

      <ScreenStudioCamera keyframes={cameraKeyframes}>
        {/* Left Column: Indie Game Art Assets Panel */}
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 96,
            width: 574,
            display: "flex",
            flexDirection: "column",
            gap: 24,
          }}
        >
          {/* Active Game Scene Card 01: Pixel Village */}
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: "#111723",
              border:
                frame >= s1.startFrame && frame < s3.startFrame
                  ? "2px solid #84CC16"
                  : "1.5px solid rgba(255,255,255,0.12)",
              boxShadow: "0 24px 60px rgba(0,0,0,0.55)",
            }}
          >
            <div
              style={{
                height: 36,
                padding: "0 14px",
                backgroundColor: "#172031",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: WB_MONO,
                fontSize: 13,
                color: "#CBD5E1",
              }}
            >
              <span>scene_01_sunlit_village.png</span>
              <span style={{ color: "#84CC16", fontWeight: 700 }}>16-bit RPG</span>
            </div>
            <div style={{ position: "relative", height: 322, overflow: "hidden" }}>
              <Img
                src={staticFile("art/wb-game-bgm/pixel_village_scene.jpg")}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
          </div>

          {/* Secondary Game Scene Card 02: Crystal Ruins (Highlighted during wait / parallel cue) */}
          <div
            style={{
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: "#111723",
              border:
                frame >= s3.startFrame + 60 && frame < s4.startFrame
                  ? "2px solid #A78BFA"
                  : "1.5px solid rgba(255,255,255,0.1)",
              boxShadow:
                frame >= s3.startFrame + 60 && frame < s4.startFrame
                  ? "0 24px 64px rgba(167,139,250,0.28)"
                  : "0 20px 52px rgba(0,0,0,0.48)",
            }}
          >
            <div
              style={{
                height: 36,
                padding: "0 14px",
                backgroundColor: "#172031",
                borderBottom: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: WB_MONO,
                fontSize: 13,
                color: "#94A3B8",
              }}
            >
              <span>scene_02_crystal_ruins.png</span>
              <span style={{ color: "#A78BFA", fontWeight: 700 }}>
                {frame >= s3.startFrame + 60 && frame < s4.startFrame ? "下一首待排队列" : "Night Level"}
              </span>
            </div>
            <div style={{ position: "relative", height: 322, overflow: "hidden" }}>
              <Img
                src={staticFile("art/wb-game-bgm/pixel_boss_forest.jpg")}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  filter: frame >= s3.startFrame + 60 && frame < s4.startFrame ? "brightness(1.06)" : "brightness(0.84)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Right Column: 100% Real MELO Live Browser Window */}
        <CleanBrowserWindow
          x={668}
          y={96}
          width={1196}
          height={786}
          urlLabel={uiStage.url}
          titleLabel="MELO 音乐 · 真实网页实测"
          accentDot={frame >= s4.startFrame ? "#84CC16" : "#34D399"}
        >
          <RealScreenImage src={uiStage.img} objectPosition="center center" />

          {/* Subtle highlight ring on Export Panel items during Scene 07 */}
          {frame >= s6.startFrame + 20 && frame < s7.startFrame ? (
            <>
              {exportHighlightStage === 0 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 446,
                    top: 218,
                    width: 304,
                    height: 58,
                    borderRadius: 12,
                    border: "2.5px solid #FACC15",
                    boxShadow: "0 0 24px rgba(250,204,21,0.35)",
                    pointerEvents: "none",
                  }}
                />
              ) : null}
              {exportHighlightStage === 1 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 446,
                    top: 308,
                    width: 304,
                    height: 62,
                    borderRadius: 12,
                    border: "2.5px solid #84CC16",
                    boxShadow: "0 0 24px rgba(132,204,22,0.38)",
                    pointerEvents: "none",
                  }}
                />
              ) : null}
              {exportHighlightStage === 2 ? (
                <div
                  style={{
                    position: "absolute",
                    left: 446,
                    top: 398,
                    width: 304,
                    height: 62,
                    borderRadius: 12,
                    border: "2.5px solid #A78BFA",
                    boxShadow: "0 0 24px rgba(167,139,250,0.4)",
                    pointerEvents: "none",
                  }}
                />
              ) : null}
            </>
          ) : null}
        </CleanBrowserWindow>

        {/* Flying Game Image Drag Ghost (Scene 02:直观展示“把游戏画面直接丢进去”) */}
        {showDragGhost ? (
          <div
            style={{
              position: "absolute",
              left: interpolate(dragProgress, [0, 1], [300, 1024]),
              top: interpolate(dragProgress, [0, 1], [240, 560]),
              width: interpolate(dragProgress, [0, 1], [240, 86]),
              height: interpolate(dragProgress, [0, 1], [136, 54]),
              borderRadius: 10,
              overflow: "hidden",
              border: "2.5px solid #FACC15",
              boxShadow: "0 18px 40px rgba(0,0,0,0.65)",
              opacity: interpolate(dragProgress, [0.82, 1], [0.96, 0], { extrapolateLeft: "clamp" }),
              zIndex: 88,
            }}
          >
            <Img
              src={staticFile("art/wb-game-bgm/pixel_village_scene.jpg")}
              style={{ width: "100%", height: "100%", objectFit: "cover" }}
            />
          </div>
        ) : null}

        {/* Subtle Developer Notes Overlay during Scene 04 (异步等待高密度观察) */}
        {frame >= s3.startFrame + 22 && frame < s4.startFrame - 8 ? (
          <div
            style={{
              position: "absolute",
              right: 84,
              top: 162,
              width: 318,
              display: "flex",
              flexDirection: "column",
              gap: 12,
              opacity: interpolate(
                frame,
                [s3.startFrame + 22, s3.startFrame + 38, s4.startFrame - 20, s4.startFrame - 8],
                [0, 1, 1, 0],
                { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
              ),
              zIndex: 55,
            }}
          >
            {[
              { k: "网络体验", v: "国内直连 · 无需代理", dot: "#34D399" },
              { k: "日常零门槛", v: "每日自动重置免费积分", dot: "#FACC15" },
            ].map((item) => (
              <div
                key={item.k}
                style={{
                  padding: "13px 16px",
                  borderRadius: 12,
                  backgroundColor: "rgba(15, 22, 34, 0.9)",
                  border: "1px solid rgba(255,255,255,0.14)",
                  boxShadow: "0 14px 32px rgba(0,0,0,0.5)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 4,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: item.dot }} />
                  <span style={{ fontFamily: WB_MONO, fontSize: 13, color: "#94A3B8" }}>{item.k}</span>
                </div>
                <div style={{ fontFamily: WB_SANS, fontSize: 19, fontWeight: 700, color: "#F8FAFC" }}>{item.v}</div>
              </div>
            ))}
          </div>
        ) : null}

        {/* Realistic macOS Cursor inside World Space */}
        <MacPointerCursor
          waypoints={cursorWaypoints}
          visible={!inMicroWaveform && !inLiveGameSync && !inSignOff}
        />
      </ScreenStudioCamera>

      {/* ==================== LAYER 2: 极致微距波形特写 (Scene 05A · 复刻并超越原片 00:46) ==================== */}
      {inMicroWaveform ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#06090F",
            backgroundImage: "radial-gradient(rgba(255,255,255,0.12) 1.4px, transparent 1.4px)",
            backgroundSize: "28px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            opacity: Math.min(microFadeIn, microFadeOut),
            zIndex: 74,
          }}
        >
          <MicroWaveformPlayerCard
            title="风铃镇的午后.wav"
            subtitle="看图直出纯器乐 · 木吉他 / 空气感长笛 / 马林巴"
            durationLabel="3:07"
            bars={barsList}
            frameEnergy={energyList}
            playLocalFrame={meloPlayFrame}
            playTotalFrames={PURE_LISTEN_FRAMES + 240}
            thumbFile="art/wb-game-bgm/pixel_village_scene.jpg"
          />
        </AbsoluteFill>
      ) : null}

      {/* ==================== LAYER 3: 音画合奏验证镜 + 音色拆解 (Scene 05B + Scene 06) ==================== */}
      {inLiveGameSync ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#06090F",
            opacity: Math.min(gameSyncFadeIn, gameSyncFadeOut),
            zIndex: 72,
          }}
        >
          {/* Fullscreen Original Pixel Game Scene breathing gently with live music */}
          <Img
            src={staticFile("art/wb-game-bgm/pixel_village_scene.jpg")}
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${interpolate(frame, [microStageEnd, s6.startFrame], [1.02, 1.11], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })})`,
              filter: frame >= s5.startFrame ? "brightness(0.84)" : "brightness(1.0)",
            }}
          />

          {/* Subtle bottom vignette for subtitle & player readability */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(6,9,15,0.18) 0%, rgba(6,9,15,0.04) 45%, rgba(6,9,15,0.74) 100%)",
            }}
          />

          {/* Top-Right Live Audio Sync Pill (Avoids pixel game top-left heart & coin HUD!) */}
          <div
            style={{
              position: "absolute",
              right: 54,
              top: 42,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "14px 22px",
              borderRadius: 16,
              backgroundColor: "rgba(10, 14, 22, 0.86)",
              border: "1.5px solid rgba(132, 204, 22, 0.55)",
              backdropFilter: "blur(12px)",
              boxShadow: "0 18px 44px rgba(0,0,0,0.5)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 28 }}>
              {[0.5, 0.9, 0.7, 1.0, 0.6].map((w, idx) => {
                const bh = 8 + Math.min(20, (w * 12 + currentEnergy * 16) * (0.8 + 0.25 * Math.sin(frame * 0.35 + idx)));
                return (
                  <div
                    key={idx}
                    style={{
                      width: 4.5,
                      height: bh,
                      borderRadius: 99,
                      backgroundColor: "#84CC16",
                    }}
                  />
                );
              })}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontFamily: WB_SANS, fontSize: 22, fontWeight: 800, color: "#FFFFFF" }}>
                ▶ 音画实机合奏 · 《风铃镇的午后》
              </div>
              <div style={{ fontFamily: WB_MONO, fontSize: 13.5, color: "#86EFAC" }}>
                MELO 真实生成原声 · 看图直出纯器乐
              </div>
            </div>
          </div>

          {/* Right Side Clean Audio Breakdown during Scene 06 (c06_review) */}
          {frame >= s5.startFrame + 10 ? (
            <div
              style={{
                position: "absolute",
                right: 54,
                top: 146,
                width: 460,
                display: "flex",
                flexDirection: "column",
                gap: 14,
              }}
            >
              {reviewTags.map((t) => {
                const p = spring({ frame: Math.max(0, frame - t.at), fps, config: { damping: 16, stiffness: 130 } });
                const op = interpolate(frame, [t.at, t.at + 10], [0, 1], {
                  extrapolateLeft: "clamp",
                  extrapolateRight: "clamp",
                });
                return (
                  <div
                    key={t.idx}
                    style={{
                      opacity: op,
                      transform: `translateX(${(1 - p) * 32}px)`,
                      padding: "16px 22px",
                      borderRadius: 14,
                      backgroundColor: "rgba(10, 14, 22, 0.84)",
                      border: "1px solid rgba(255,255,255,0.16)",
                      backdropFilter: "blur(14px)",
                      boxShadow: "0 16px 38px rgba(0,0,0,0.45)",
                      display: "flex",
                      alignItems: "center",
                      gap: 16,
                    }}
                  >
                    <span style={{ fontFamily: WB_MONO, fontSize: 20, fontWeight: 800, color: "#FACC15" }}>
                      {t.idx}
                    </span>
                    <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                      <div style={{ fontFamily: WB_SANS, fontSize: 22, fontWeight: 800, color: "#F8FAFC" }}>
                        {t.title}
                      </div>
                      <div style={{ fontFamily: WB_SANS, fontSize: 15, color: "#CBD5E1" }}>{t.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}
        </AbsoluteFill>
      ) : null}

      {/* ==================== LAYER 4: Scene 07 12分轨/商用侧边工程浮条 (Screen Space) ==================== */}
      {frame >= s6.startFrame + 36 && frame < s7.startFrame - 8 ? (
        <div
          style={{
            position: "absolute",
            left: 56,
            top: 150,
            width: 390,
            padding: "22px 24px",
            borderRadius: 16,
            backgroundColor: "rgba(10, 15, 24, 0.9)",
            border: "1.5px solid rgba(255,255,255,0.15)",
            backdropFilter: "blur(14px)",
            boxShadow: "0 24px 60px rgba(0,0,0,0.62)",
            opacity: interpolate(
              frame,
              [s6.startFrame + 36, s6.startFrame + 52, s7.startFrame - 20, s7.startFrame - 8],
              [0, 1, 1, 0],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            ),
            zIndex: 75,
            display: "flex",
            flexDirection: "column",
            gap: 16,
          }}
        >
          <div style={{ fontFamily: WB_SANS, fontSize: 23, fontWeight: 800, color: "#F8FAFC" }}>
            游戏/视频工程交付规格
          </div>
          {[
            { name: "无损 WAV 母带", color: "#FACC15", pct: 94 },
            { name: "最高 12 分轨 Stems", color: "#84CC16", pct: 86 },
            { name: "多乐器 MIDI 工程", color: "#A78BFA", pct: 78 },
            { name: "会员清晰商用版权", color: "#34D399", pct: 100 },
          ].map((row, idx) => (
            <div key={row.name} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: WB_SANS, fontSize: 16.5 }}>
                <span style={{ color: "#E2E8F0", fontWeight: 700 }}>{row.name}</span>
                <span style={{ color: row.color, fontFamily: WB_MONO, fontWeight: 700 }}>READY</span>
              </div>
              <div style={{ height: 7, borderRadius: 99, backgroundColor: "rgba(255,255,255,0.1)", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${interpolate(
                      frame,
                      [s6.startFrame + 50 + idx * 18, s6.startFrame + 82 + idx * 18],
                      [0, row.pct],
                      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
                    )}%`,
                    backgroundColor: row.color,
                    borderRadius: 99,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* ==================== LAYER 5: 原片灵魂透明双色关键词字幕 ==================== */}
      {!inSignOff ? (
        <DualColorScreencastSubtitle cues={highlightCues} frame={frame} maxCharsPerLine={22} bottomOffset={48} />
      ) : null}

      {/* ==================== LAYER 6: 极简暗黑个人签名落版 (复刻原片最后 1.2s) ==================== */}
      {inSignOff ? (
        <AbsoluteFill
          style={{
            backgroundColor: "#04060A",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 20,
            opacity: signOffFade,
            zIndex: 130,
          }}
        >
          <Img
            src={staticFile("brand/melo-app.png")}
            style={{ width: 88, height: 88, borderRadius: 22, boxShadow: "0 16px 40px rgba(0,0,0,0.7)" }}
          />
          <div style={{ fontFamily: WB_SANS, fontSize: 38, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1.5 }}>
            MELO 音乐
          </div>
          <div style={{ fontFamily: WB_SANS, fontSize: 22, color: "#94A3B8", letterSpacing: 1 }}>
            看图直出无版权专属配乐 · 支持无损 WAV 与 12 分轨
          </div>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};

/**
 * 反 AI 废话 · 强网感强 GEO 四尺寸原创配套封面（严禁元数据泄漏、严禁牛皮癣、严禁价格/站外引流）
 */
export const WbGameBgmCover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVertical = ratio === "9:16" || ratio === "3:4";
  const is9x16 = ratio === "9:16";
  const is4x3 = ratio === "4:3";

  const bars = (waveformJson.bars as number[]).slice(0, 32);

  // Safe area typography sizing per aspect ratio (zero awkward wrapping!)
  const line1Size = is9x16 ? 84 : ratio === "3:4" ? 82 : is4x3 ? 82 : 98;
  const line2Size = is9x16 ? 76 : ratio === "3:4" ? 74 : is4x3 ? 88 : 108;

  return (
    <AbsoluteFill style={{ backgroundColor: "#070B11", overflow: "hidden" }}>
      {/* Hero Background: Original High-Craft Pixel Village Game Scene */}
      <Img
        src={staticFile("art/wb-game-bgm/pixel_village_scene.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: isVertical ? "44% center" : "center center",
          transform: "scale(1.04)",
          filter: "brightness(0.84) contrast(1.06)",
        }}
      />

      {/* Clean cinematic gradient to make typography effortlessly pop without boxy banners */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isVertical
            ? "linear-gradient(180deg, rgba(6,9,15,0.42) 0%, rgba(6,9,15,0.22) 28%, rgba(6,9,15,0.72) 55%, rgba(6,9,15,0.9) 100%)"
            : "linear-gradient(180deg, rgba(6,9,15,0.28) 0%, rgba(6,9,15,0.24) 36%, rgba(6,9,15,0.86) 100%)",
        }}
      />

      {/* Main Content Container strictly respecting platform safe zones (central 6:7 / 1:1 on vertical) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: is9x16 ? 370 : ratio === "3:4" ? 240 : 0,
          bottom: is9x16 ? 440 : ratio === "3:4" ? 140 : 74,
          display: "flex",
          flexDirection: "column",
          justifyContent: isVertical ? "center" : "flex-end",
          alignItems: "center",
          padding: isVertical ? "0 56px" : "0 88px",
          gap: isVertical ? 44 : 36,
        }}
      >
        {/* Clean Floating White Audio Waveform Card (Visual metaphor: Game Image -> Real BGM) */}
        <div
          style={{
            width: isVertical ? "94%" : is4x3 ? 820 : 880,
            padding: isVertical ? "22px 26px" : "20px 28px",
            borderRadius: 22,
            backgroundColor: "rgba(248, 250, 252, 0.96)",
            border: "3px solid #84CC16",
            boxShadow: "0 26px 70px rgba(0,0,0,0.68)",
            display: "flex",
            alignItems: "center",
            gap: 22,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              backgroundColor: "#0F172A",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: 0,
                height: 0,
                marginLeft: 5,
                borderTop: "12px solid transparent",
                borderBottom: "12px solid transparent",
                borderLeft: "20px solid #FFFFFF",
              }}
            />
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
              <span style={{ fontFamily: WB_SANS, fontSize: 28, fontWeight: 900, color: "#0F172A" }}>
                风铃镇的午后.wav
              </span>
              <span style={{ fontFamily: WB_MONO, fontSize: 22, fontWeight: 700, color: "#4D7C0F" }}>
                MELO 原声 · 3:07
              </span>
            </div>
            <div style={{ height: 42, display: "flex", alignItems: "center", gap: 5 }}>
              {bars.map((amp, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: Math.max(10, Math.min(40, 10 + amp * 32)),
                    borderRadius: 99,
                    backgroundColor: i < 19 ? "#0F172A" : "#CBD5E1",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Punchy Human-Spoken 2-Line GEO Hook Title (Zero metadata badges, zero clutter) */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: isVertical ? 14 : 10 }}>
          <div
            style={{
              fontFamily: WB_SANS,
              fontSize: line1Size,
              fontWeight: 900,
              color: "#FFFFFF",
              textAlign: "center",
              whiteSpace: "nowrap",
              lineHeight: 1.15,
              letterSpacing: -1,
              WebkitTextStroke: "3px rgba(6,9,15,0.95)",
              paintOrder: "stroke fill",
              textShadow: "0 10px 28px rgba(0,0,0,0.92)",
            }}
          >
            做游戏别再翻曲库了！
          </div>
          <div
            style={{
              fontFamily: WB_SANS,
              fontSize: line2Size,
              fontWeight: 900,
              color: "#FACC15",
              textAlign: "center",
              whiteSpace: "nowrap",
              lineHeight: 1.15,
              letterSpacing: -1,
              WebkitTextStroke: "3.2px rgba(6,9,15,0.98)",
              paintOrder: "stroke fill",
              textShadow: "0 12px 32px rgba(0,0,0,0.95)",
            }}
          >
            丢张画面让 MELO 直出 BGM
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
