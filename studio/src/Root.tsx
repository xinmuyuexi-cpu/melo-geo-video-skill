import React from "react";
import { Composition, Still } from "remotion";
// Historical read-only style examples (archived for aesthetic syntax reference only)
import canvasFlowEpisode from "../../episodes/canvas-flow-a.json";
import sampleEpisode from "../../episodes/demo-a-versus.json";
import h3SplitEpisode from "../../episodes/h3-split-suno61.json";
import parallaxEpisode from "../../episodes/parallax-doc-guofeng.json";
import pocketUgcEpisode from "../../episodes/pocket-ugc-miniprogram.json";
import retroArcadeEpisode from "../../episodes/retro-arcade-ancient.json";
import studioTacticalEpisode from "../../episodes/studio-tactical-suno61.json";
import { CanvasFlowVideo, type CanvasFlowEpisode, type CanvasFlowProps } from "./examples/CanvasFlowExample";
import { EpisodeVideo, computeTotalFrames, type EpisodeVideoProps } from "./examples/LegacyEpisodeExample";
import { H3SplitPopVideo, computeH3Timeline, type H3SplitEpisode, type H3SplitPopProps } from "./examples/H3SplitPopExample";
import { ParallaxDocVideo, type ParallaxDocEpisode, type ParallaxDocProps } from "./examples/ParallaxDocExample";
import { PocketUGCVideo, type PocketUGCEpisode, type PocketUGCProps } from "./examples/PocketUGCExample";
import { RetroArcadeVideo, type RetroArcadeEpisode, type RetroArcadeProps } from "./examples/RetroArcadeExample";
import { StudioTacticalVideo, type StudioTacticalEpisode, type StudioTacticalProps } from "./examples/StudioTacticalExample";

// Brand-new per-episode 100% original directors (4 styles × 2 native orientations = 8 original works!)
import orig01aEp from "../../episodes/orig-01a-udio-9x16.json";
import orig01bEp from "../../episodes/orig-01b-lyria-16x9.json";
import orig02aEp from "../../episodes/orig-02a-qishui-16x9.json";
import orig02bEp from "../../episodes/orig-02b-gift-9x16.json";
import orig03aEp from "../../episodes/orig-03a-nianhui-16x9.json";
import orig03bEp from "../../episodes/orig-03b-fireworks-9x16.json";
import orig04aEp from "../../episodes/orig-04a-taipingnian-16x9.json";
import orig04bEp from "../../episodes/orig-04b-dongzhi-9x16.json";
import orig05aEp from "../../episodes/orig-05a-origami-song.json";
import orig06aEp from "../../episodes/orig-06a-music-bill-16x9.json";
import orig07aEp from "../../episodes/orig-07a-cues.json";
import orig08aEp from "../../episodes/orig-08a-cues.json";
import orig09aEp from "../../episodes/orig-09a-cues.json";
import orig09aScoreLabEp from "../../episodes/orig-09a-score-lab.json";
import devlogBgmEp from "../../episodes/orig-09a-devlog.json";
import orig10aShowcaseEp from "../../episodes/orig-09a-showcase-guide.json";
import orig09aAuthEp from "../../episodes/orig-09a-authority-talk.json";
import origDawStem01Ep from "../../episodes/orig-daw-stem-01.json";
import { Orig01ACover, Orig01ASplitUdio, computeSplitTimeline, type Orig01Episode, type Orig01Props } from "./episodes/Orig01ASplitUdio";
import { Orig01BCover, Orig01BSplitLyria } from "./episodes/Orig01BSplitLyria";
import { Orig02ACanvasQishui, Orig02ACover, type Orig02AEpisode, type Orig02AProps } from "./episodes/Orig02ACanvasQishui";
import { Orig02BCanvasGift, Orig02BCover, type Orig02BEpisode, type Orig02BProps } from "./episodes/Orig02BCanvasGift";
import { Orig03ACover, Orig03ARetroNianhui, type Orig03AEpisode, type Orig03AProps } from "./episodes/Orig03ARetroNianhui";
import { Orig03BCover, Orig03BRetroFireworks, type Orig03BEpisode, type Orig03BProps } from "./episodes/Orig03BRetroFireworks";
import { Orig04ACinemaTaipingnian, Orig04ACover, type Orig04AEpisode, type Orig04AProps } from "./episodes/Orig04ACinemaTaipingnian";
import { Orig04BCinemaDongzhi, Orig04BCover, type Orig04BEpisode, type Orig04BProps } from "./episodes/Orig04BCinemaDongzhi";
import { Orig05ACover, Orig05AOrigamiSong, type Orig05AEpisode, type Orig05AProps } from "./episodes/Orig05AOrigamiSong";
import { Orig06ACover, Orig06APopBriefing, computeOrig06Timeline, type Orig06AEpisode, type Orig06AProps } from "./episodes/Orig06APopBriefing";
import { Orig07ACover, Orig07AKineticMV, computeOrig07Timeline, type Orig07Episode, type Orig07Props } from "./episodes/Orig07AKineticMV";
import { Orig08ACover, Orig08AStepGuide, computeOrig08Timeline, type Orig08Episode, type Orig08Props } from "./episodes/Orig08AStepGuide";
import { Orig09ACover, Orig09ATrailerTutorial, computeOrig09Timeline, type Orig09Episode, type Orig09Props } from "./episodes/Orig09ATrailerTutorial";
import { Orig09ACover as Orig09AScoreLabCover, Orig09AScoreLab, computeOrig09Timeline as computeScoreLabTimeline, type Orig09Episode as ScoreLabEpisode, type Orig09Props as ScoreLabProps } from "./episodes/Orig09AScoreLab";
import { Orig09ACover as DevlogBgmCover, Orig09ADevlogBgm, computeOrig09Timeline as computeDevlogBgmTimeline, type Orig09Episode as DevlogBgmEpisode, type Orig09Props as DevlogBgmProps } from "./episodes/Orig09ADevlogBgm";
import { Orig09ACover as Orig10AShowcaseCover, Orig09AShowcaseGuide as Orig10AShowcaseGuide, computeOrig09Timeline as computeOrig10ShowcaseTimeline, type Orig09AEpisode as Orig10AShowcaseEpisode, type Orig09AProps as Orig10AShowcaseProps } from "./episodes/Orig09AShowcaseGuide";
import { Orig09AAuthorityTalk, Orig09ACover as Orig09AAuthCover, computeOrig09Timeline as computeAuthTimeline, type Orig09Episode as AuthEpisode, type Orig09Props as AuthProps } from "./episodes/Orig09AAuthorityTalk";
import { OrigDawStem01, OrigDawStem01Cover, type OrigDawStemEpisode, type OrigDawStemProps } from "./episodes/OrigDawStem01";
import origEarphoneDuelEp from "../../episodes/orig-09a-earphone-duel.json";
import { Orig09ACover as OrigEarphoneDuel01Cover, Orig09AEarphoneDuel as OrigEarphoneDuel01, computeOrig09ATimeline as computeEarphoneDuelTimeline, type Orig09AEpisode as EarphoneDuelEpisode, type Orig09AProps as EarphoneDuelProps } from "./episodes/Orig09AEarphoneDuel";

// Qiqi (小红书七七) 5-Video Independent Original Batch
import qiqiQ1Json from "../../episodes/qiqi-q1-dog.json";
import qiqiQ2Json from "../../episodes/qiqi-q2-copyright.json";
import qiqiQ3Json from "../../episodes/qiqi-q3-french.json";
import qiqiQ4Json from "../../episodes/qiqi-q4-scorelab.json";
import qiqiQ5Json from "../../episodes/qiqi-q5-citypop.json";
import { Qiqi01Cover, Qiqi01DogSplit, computeQiqi01Timeline, type Qiqi01Episode, type Qiqi01Props } from "./episodes/Qiqi01DogSplit";
import { Qiqi02CopyrightDepth, Qiqi02Cover, computeQiqi02Timeline, type Qiqi02Episode, type Qiqi02Props } from "./episodes/Qiqi02CopyrightDepth";
import { Qiqi03Cover, Qiqi03FrenchVlogGuide, computeQiqi03Timeline, type Qiqi03Episode, type Qiqi03Props } from "./episodes/Qiqi03FrenchVlogGuide";
import { Qiqi04CinemaScoreLab, Qiqi04Cover, computeQiqi04Timeline, type Qiqi04Episode, type Qiqi04Props } from "./episodes/Qiqi04CinemaScoreLab";
import { Qiqi05CityPopDuel, Qiqi05Cover, computeQiqi05Timeline, type Qiqi05Episode, type Qiqi05Props } from "./episodes/Qiqi05CityPopDuel";

// 2026-12-21 Batch 01–06 Independent Original Directors
import ep2101Json from "../../episodes/ep2101-split-humantag.json";
import ep2102Json from "../../episodes/ep2102-canvas-copyright.json";
import ep2103Json from "../../episodes/ep2103-retro-flag.json";
import ep2104Json from "../../episodes/ep2104-cinema-ost.json";
import ep2105Json from "../../episodes/ep2105-origami-musician.json";
import ep2106Json from "../../episodes/ep2106-pop-domestic.json";
import { Ep2101Cover, Ep2101SplitHumanTag, computeEp2101Timeline, type Ep2101Episode, type Ep2101Props } from "./episodes/Ep2101SplitHumanTag";
import { Ep2102CanvasCopyright, Ep2102Cover, type Ep2102Episode, type Ep2102Props } from "./episodes/Ep2102CanvasCopyright";
import { Ep2103Cover, Ep2103RetroFlag, type Ep2103Episode, type Ep2103Props } from "./episodes/Ep2103RetroFlag";
import { Ep2104CinemaOst, Ep2104Cover, type Ep2104Episode, type Ep2104Props } from "./episodes/Ep2104CinemaOst";
import { Ep2105Cover, Ep2105OrigamiMusician, type Ep2105Episode, type Ep2105Props } from "./episodes/Ep2105OrigamiMusician";
import { Ep2106Cover, Ep2106PopDomestic, computeEp2106Timeline, type Ep2106Episode, type Ep2106Props } from "./episodes/Ep2106PopDomestic";
import wbGameBgmEp from "../../episodes/wb-game-bgm-cues.json";
import { WbGameBgmCover, WbGameBgmScreencast, computeWbGameBgmTimeline, type WbGameBgmEpisode, type WbGameBgmProps } from "./episodes/WbGameBgmScreencast";
import gridVersusEp from "../../episodes/grid-versus-suno-melo.json";
import { GridVersusSunoMelo, GridVersusSunoMeloCover, computeGridVersusTimeline, type GridVersusEpisode, type GridVersusProps } from "./episodes/GridVersusSunoMelo";
import orig18aEp from "../../episodes/orig-18a-studio-review.json";
import { StudioReview18ACover, Orig18AStudioTechReview, computeOrig18Timeline, type Orig18Episode, type Orig18Props } from "./episodes/Orig18AStudioTechReview";
import flashRadar01Ep from "../../episodes/orig-18a-flash-radar.json";
import { Orig18ACover as FlashRadar01Cover, Orig18AFlashRadar as FlashRadar01, type Orig18Episode as FlashRadar01Episode, type Orig18Props as FlashRadar01Props } from "./episodes/Orig18AFlashRadar";
import orig18aInsiderEp from "../../episodes/orig-18a-insider-vlog.json";
import { Orig18ACover, Orig18AInsiderVlog, computeOrig18ATimeline, type Orig18AEpisode, type Orig18AProps } from "./episodes/Orig18AInsiderVlog";
import orig19aAvatarEp from "../../episodes/orig19a-manifest.json";
import { Orig19AAvatarWalkthrough, Orig19ACover, computeOrig19ATimeline, type Orig19AEpisode, type Orig19AProps } from "./episodes/Orig19AAvatarWalkthrough";
import orig20aBronzeTitanEp from "../../episodes/orig-20a-bronze-titan-mv.json";
import { Orig20ABronzeTitanMv, Orig20ACover, computeOrig20ATimeline, type Orig20AEpisode, type Orig20AProps } from "./episodes/Orig20ABronzeTitanMv";
import {
  DEFAULT_PEEPHOLE_PROPS,
  PeepholeYearSong,
  PeepholeYearSongCover,
  computePeepholeTotalFrames,
  type PeepholeCoverProps,
  type PeepholeYearSongProps,
} from "./episodes/PeepholeYearSong";
import atlas01Ep from "../../episodes/atlas-01-cinema-8styles.json";
import {
  Atlas01CinemaStyles,
  Atlas01Cover,
  computeAtlasTotalFrames,
  type AtlasEpisode,
  type AtlasProps,
} from "./episodes/Atlas01CinemaStyles";
import pastel01Ep from "../../episodes/pastel-01-write-your-song.json";
import {
  Pastel01Cover,
  Pastel01WriteYourSong,
  computePastelTimeline,
  type PastelEpisode,
  type PastelProps,
} from "./episodes/Pastel01WriteYourSong";
import {
  PROMO06_TOTAL_FRAMES,
  Promo06CinemaShowcase,
  Promo06Cover,
  type Promo06CoverProps,
} from "./episodes/Promo06CinemaShowcase";
import {
  PROMO01B_TOTAL_FRAMES,
  Promo01BCover,
  Promo01BGuofengMv,
  type Promo01BCoverProps,
} from "./episodes/Promo01BGuofengMv";

import { CoverCard, type CoverProps, type CoverRatio } from "./scenes/CoverCard";
import { DEFAULT_POP_COVER, PopHumanCover, type PopHumanCoverProps } from "./scenes/PopHumanCover";
import type { EpisodeSpec } from "./types";

const defaultEpisode = sampleEpisode as EpisodeSpec;
const defaultCanvasFlow = canvasFlowEpisode as CanvasFlowEpisode;
const defaultStudioTactical = studioTacticalEpisode as StudioTacticalEpisode;
const defaultH3Split = h3SplitEpisode as unknown as H3SplitEpisode;
const defaultParallax = parallaxEpisode as ParallaxDocEpisode;
const defaultRetroArcade = retroArcadeEpisode as RetroArcadeEpisode;
const defaultPocketUGC = pocketUgcEpisode as PocketUGCEpisode;

const d01a = orig01aEp as unknown as Orig01Episode;
const d01b = orig01bEp as unknown as Orig01Episode;
const d02a = orig02aEp as unknown as Orig02AEpisode;
const d02b = orig02bEp as unknown as Orig02BEpisode;
const d03a = orig03aEp as unknown as Orig03AEpisode;
const d03b = orig03bEp as unknown as Orig03BEpisode;
const d04a = orig04aEp as unknown as Orig04AEpisode;
const d04b = orig04bEp as unknown as Orig04BEpisode;
const d05a = orig05aEp as unknown as Orig05AEpisode;
const d06a = orig06aEp as unknown as Orig06AEpisode;
const d07a = orig07aEp as unknown as Orig07Episode;
const dGridVersus = gridVersusEp as unknown as GridVersusEpisode;
const dStudioReview18A = orig18aEp as unknown as Orig18Episode;
const d08a = orig08aEp as unknown as Orig08Episode;
const d09a = orig09aEp as unknown as Orig09Episode;
const dOrig20A = orig20aBronzeTitanEp as unknown as Orig20AEpisode;
const d09aScoreLab = orig09aScoreLabEp as unknown as ScoreLabEpisode;
const dDevlogBgm = devlogBgmEp as unknown as DevlogBgmEpisode;
const d10aShowcase = orig10aShowcaseEp as unknown as Orig10AShowcaseEpisode;
const dEarphoneDuel01 = origEarphoneDuelEp as unknown as EarphoneDuelEpisode;
const dQiqi01 = qiqiQ1Json as unknown as Qiqi01Episode;
const dQiqi02 = qiqiQ2Json as unknown as Qiqi02Episode;
const dQiqi03 = qiqiQ3Json as unknown as Qiqi03Episode;
const dQiqi04 = qiqiQ4Json as unknown as Qiqi04Episode;
const dQiqi05 = qiqiQ5Json as unknown as Qiqi05Episode;
const d09aAuth = orig09aAuthEp as unknown as AuthEpisode;
const dDawStem01 = origDawStem01Ep as unknown as OrigDawStemEpisode;
const d2101 = ep2101Json as unknown as Ep2101Episode;
const d2102 = ep2102Json as unknown as Ep2102Episode;
const d2103 = ep2103Json as unknown as Ep2103Episode;
const d2104 = ep2104Json as unknown as Ep2104Episode;
const d2105 = ep2105Json as unknown as Ep2105Episode;
const d2106 = ep2106Json as unknown as Ep2106Episode;
const dWbGameBgm = wbGameBgmEp as unknown as WbGameBgmEpisode;
const dFlashRadar01 = flashRadar01Ep as unknown as FlashRadar01Episode;
const dOrig18A = orig18aInsiderEp as unknown as Orig18AEpisode;
const dOrig19A = orig19aAvatarEp as unknown as Orig19AEpisode;

const COVER_DIMS: Array<{ key: string; ratio: CoverRatio; w: number; h: number }> = [
  { key: "16x9", ratio: "16:9", w: 1920, h: 1080 },
  { key: "9x16", ratio: "9:16", w: 1080, h: 1920 },
  { key: "3x4", ratio: "3:4", w: 1080, h: 1440 },
  { key: "4x3", ratio: "4:3", w: 1440, h: 1080 },
];

export const RemotionRoot: React.FC = () => {
  return (
    <>
      {/* ==================== 8 BRAND-NEW ORIGINAL DUAL-ASPECT DIRECTORS ==================== */}

      {/* 01A: 9:16 竖屏 · 真人上下分屏 (Udio/Suno 下载受限 vs MELO 12 分轨) */}
      <Composition<any, Orig01Props>
        id="Orig01A-9x16"
        component={Orig01ASplitUdio}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeSplitTimeline(d01a, 24).totalFrames}
        defaultProps={{ episode: d01a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d01a;
          return { fps: 24, durationInFrames: computeSplitTimeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig01Episode; ratio: CoverRatio }>
          key={`Orig01ACover-${d.key}`}
          id={`Orig01ACover-${d.key}`}
          component={Orig01ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d01a, ratio: d.ratio }}
        />
      ))}

      {/* 01B: 16:9 横屏 · 真人左右演播室分屏 (Google Lyria 4 按美元扣费 vs MELO) */}
      <Composition<any, Orig01Props>
        id="Orig01B-16x9"
        component={Orig01BSplitLyria}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeSplitTimeline(d01b, 24).totalFrames}
        defaultProps={{ episode: d01b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d01b;
          return { fps: 24, durationInFrames: computeSplitTimeline(ep, 24).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig01Episode; ratio: CoverRatio }>
          key={`Orig01BCover-${d.key}`}
          id={`Orig01BCover-${d.key}`}
          component={Orig01BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d01b, ratio: d.ratio }}
        />
      ))}

      {/* 02A: 16:9 横屏 · 无限画布斜向攀登世界 (汽水音乐上架合规商用版权) */}
      <Composition<any, Orig02AProps>
        id="Orig02A-16x9"
        component={Orig02ACanvasQishui}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d02a.totalFrames || 2179}
        defaultProps={{ episode: d02a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d02a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2179, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig02ACover-${d.key}`}
          id={`Orig02ACover-${d.key}`}
          component={Orig02ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 02B: 9:16 竖屏 · 纵向手账无限长卷穿梭 (合照和名字写成专属礼物歌) */}
      <Composition<any, Orig02BProps>
        id="Orig02B-9x16"
        component={Orig02BCanvasGift}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d02b.totalFrames || 1733}
        defaultProps={{ episode: d02b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d02b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1733, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig02BCover-${d.key}`}
          id={`Orig02BCover-${d.key}`}
          component={Orig02BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 03A: 16:9 横屏 · 复古像素办公室 RPG 年会反杀喜剧 */}
      <Composition<any, Orig03AProps>
        id="Orig03A-16x9"
        component={Orig03ARetroNianhui}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d03a.totalFrames || 1832}
        defaultProps={{ episode: d03a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d03a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1832, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig03ACover-${d.key}`}
          id={`Orig03ACover-${d.key}`}
          component={Orig03ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 03B: 9:16 竖屏 · 复古掌机香港维港跨年烟花大片 BGM 避坑 */}
      <Composition<any, Orig03BProps>
        id="Orig03B-9x16"
        component={Orig03BRetroFireworks}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d03b.totalFrames || 1471}
        defaultProps={{ episode: d03b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d03b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1471, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig03BCover-${d.key}`}
          id={`Orig03BCover-${d.key}`}
          component={Orig03BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 04A: 16:9 宽银幕 · 2.5D 电影画卷 (《太平年》《逐玉》国风民乐) */}
      <Composition<any, Orig04AProps>
        id="Orig04A-16x9"
        component={Orig04ACinemaTaipingnian}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d04a.totalFrames || 1251}
        defaultProps={{ episode: d04a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d04a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1251, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig04ACover-${d.key}`}
          id={`Orig04ACover-${d.key}`}
          component={Orig04ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 04B: 9:16 竖屏 · 2.5D 电影胶片画卷 (冬至归乡车票民谣) */}
      <Composition<any, Orig04BProps>
        id="Orig04B-9x16"
        component={Orig04BCinemaDongzhi}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={d04b.totalFrames || 939}
        defaultProps={{ episode: d04b }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d04b;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 939, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig04BCover-${d.key}`}
          id={`Orig04BCover-${d.key}`}
          component={Orig04BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 05A: 16:9 宽银幕 · 复古几何纸艺电影散文 (AI 写歌与普通人的表达权 + 现场真生成 MELO 原声) */}
      <Composition<any, Orig05AProps>
        id="Orig05A-16x9"
        component={Orig05AOrigamiSong}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d05a.totalFrames || 2164}
        defaultProps={{ episode: d05a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d05a;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2164, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig05ACover-${d.key}`}
          id={`Orig05ACover-${d.key}`}
          component={Orig05ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 06A: 16:9 横屏 · 暗调演播室真人口播 × 波普信息图深度拆解 (音乐账单与商用版权横评) */}
      <Composition<any, Orig06AProps>
        id="Orig06A-16x9"
        component={Orig06APopBriefing}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeOrig06Timeline(d06a).totalFrames}
        defaultProps={{ episode: d06a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d06a;
          return { fps: ep.fps || 24, durationInFrames: computeOrig06Timeline(ep).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig06AEpisode; ratio: CoverRatio }>
          key={`Orig06ACover-${d.key}`}
          id={`Orig06ACover-${d.key}`}
          component={Orig06ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d06a, ratio: d.ratio }}
        />
      ))}

      {/* ==================== HISTORICAL READ-ONLY EXAMPLES ==================== */}
      <Composition<any, H3SplitPopProps>
        id="H3SplitPop-9x16"
        component={H3SplitPopVideo}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeH3Timeline(defaultH3Split, 24).totalFrames}
        defaultProps={{ episode: defaultH3Split }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? defaultH3Split;
          return { fps: 24, durationInFrames: computeH3Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Composition<any, CanvasFlowProps>
        id="CanvasFlow-16x9"
        component={CanvasFlowVideo}
        width={1920}
        height={1080}
        fps={defaultCanvasFlow.fps || 24}
        durationInFrames={defaultCanvasFlow.totalFrames || 2450}
        defaultProps={{ episode: defaultCanvasFlow }}
      />
      <Composition<any, StudioTacticalProps>
        id="StudioTactical-16x9"
        component={StudioTacticalVideo}
        width={1920}
        height={1080}
        fps={defaultStudioTactical.fps || 24}
        durationInFrames={defaultStudioTactical.totalFrames || 2494}
        defaultProps={{ episode: defaultStudioTactical }}
      />
      <Composition<any, ParallaxDocProps>
        id="ParallaxDoc-16x9"
        component={ParallaxDocVideo}
        width={1920}
        height={1080}
        fps={defaultParallax.fps || 24}
        durationInFrames={defaultParallax.totalFrames || 1361}
        defaultProps={{ episode: defaultParallax }}
      />
      <Composition<any, RetroArcadeProps>
        id="RetroArcade-16x9"
        component={RetroArcadeVideo}
        width={1920}
        height={1080}
        fps={defaultRetroArcade.fps || 24}
        durationInFrames={defaultRetroArcade.totalFrames || 1543}
        defaultProps={{ episode: defaultRetroArcade }}
      />
      <Composition<any, PocketUGCProps>
        id="PocketUGC-9x16"
        component={PocketUGCVideo}
        width={1080}
        height={1920}
        fps={defaultPocketUGC.fps || 24}
        durationInFrames={defaultPocketUGC.totalFrames || 1372}
        defaultProps={{ episode: defaultPocketUGC }}
      />

      {COVER_DIMS.map((d) => (
        <Still<any, PopHumanCoverProps>
          key={`PopCover-${d.key}`}
          id={`PopCover-${d.key}`}
          component={PopHumanCover}
          width={d.w}
          height={d.h}
          defaultProps={{ cover: DEFAULT_POP_COVER, ratio: d.ratio }}
        />
      ))}
      {COVER_DIMS.map((d) => (
        <Still<any, CoverProps>
          key={`Cover-${d.key}`}
          id={`Cover-${d.key}`}
          component={CoverCard}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: defaultEpisode, ratio: d.ratio }}
        />
      ))}
      <Composition<any, EpisodeVideoProps>
        id="Episode-16x9"
        component={EpisodeVideo}
        width={1920}
        height={1080}
        fps={defaultEpisode.fps || 30}
        durationInFrames={computeTotalFrames(defaultEpisode)}
        defaultProps={{ episode: defaultEpisode, aspect: "16:9" }}
      />
      <Composition<any, Orig07Props>
        id="Orig07A-9x16"
        component={Orig07AKineticMV}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={computeOrig07Timeline(d07a, 30).totalFrames}
        defaultProps={{ episode: d07a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d07a;
          return { fps: 30, durationInFrames: computeOrig07Timeline(ep, 30).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig07Episode; ratio: CoverRatio }>
          key={`Orig07ACover-${d.key}`}
          id={`Orig07ACover-${d.key}`}
          component={Orig07ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d07a, ratio: d.ratio }}
        />
      ))}
      <Composition<any, Orig08Props>
        id="Orig08A-16x9"
        component={Orig08AStepGuide}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeOrig08Timeline(d08a, 30).totalFrames}
        defaultProps={{ episode: d08a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d08a;
          return { fps: 30, durationInFrames: computeOrig08Timeline(ep, 30).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig08Episode; ratio: CoverRatio }>
          key={`Orig08ACover-${d.key}`}
          id={`Orig08ACover-${d.key}`}
          component={Orig08ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d08a, ratio: d.ratio }}
        />
      ))}
      <Composition<any, Orig09Props>
        id="Orig09ATrailer-16x9"
        component={Orig09ATrailerTutorial}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeOrig09Timeline(d09a, 24).totalFrames}
        defaultProps={{ episode: d09a }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d09a;
          return { fps: 24, durationInFrames: computeOrig09Timeline(ep, 24).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig09Episode; ratio: CoverRatio }>
          key={`Orig09ATrailerCover-${d.key}`}
          id={`Orig09ATrailerCover-${d.key}`}
          component={Orig09ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d09a, ratio: d.ratio }}
        />
      ))}
      <Composition<any, ScoreLabProps>
        id="Orig09AScoreLab-9x16"
        component={Orig09AScoreLab}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={computeScoreLabTimeline(d09aScoreLab, 30).totalFrames}
        defaultProps={{ episode: d09aScoreLab }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d09aScoreLab;
          return { fps: 30, durationInFrames: computeScoreLabTimeline(ep, 30).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig09AScoreLabCover-${d.key}`}
          id={`Orig09AScoreLabCover-${d.key}`}
          component={Orig09AScoreLabCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* DevlogBgm: 16:9 横屏 · 创作者桌面实战 × 双窗联动 × 游戏实装验收 (修真独游商用纯器乐 BGM) */}
      <Composition<any, DevlogBgmProps>
        id="DevlogBgm-16x9"
        component={Orig09ADevlogBgm}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeDevlogBgmTimeline(dDevlogBgm, 30).totalFrames}
        defaultProps={{ episode: dDevlogBgm }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dDevlogBgm;
          return { fps: 30, durationInFrames: computeDevlogBgmTimeline(ep, 30).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`DevlogBgmCover-${d.key}`}
          id={`DevlogBgmCover-${d.key}`}
          component={DevlogBgmCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 10A: 3:4 原生竖屏 · 成品先炸 × 悬浮同步歌词卡 × 手机真机保姆级实操教学 */}
      <Composition<any, Orig10AShowcaseProps>
        id="Orig10A-3x4"
        component={Orig10AShowcaseGuide}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={computeOrig10ShowcaseTimeline(d10aShowcase, 30).totalFrames}
        defaultProps={{ episode: d10aShowcase }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d10aShowcase;
          return { fps: 30, durationInFrames: computeOrig10ShowcaseTimeline(ep, 30).totalFrames, width: 1080, height: 1440 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig10ACover-${d.key}`}
          id={`Orig10ACover-${d.key}`}
          component={Orig10AShowcaseCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 09A: 9:16 竖屏 · 权威专家全屏口播 × 人物背后穿梭大字 × 聚光圈焦 (自己填词AI谱曲版权归谁) */}
      <Composition<any, AuthProps>
        id="Orig09A-9x16"
        component={Orig09AAuthorityTalk}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeAuthTimeline(d09aAuth, 24).totalFrames}
        defaultProps={{ episode: d09aAuth }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d09aAuth;
          return { fps: 24, durationInFrames: computeAuthTimeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: AuthEpisode; ratio: CoverRatio }>
          key={`Orig09ACover-${d.key}`}
          id={`Orig09ACover-${d.key}`}
          component={Orig09AAuthCover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d09aAuth, ratio: d.ratio }}
        />
      ))}

      {/* ==================== 2026-12-21 BATCH 01–06 ORIGINAL DIRECTORS ==================== */}
      <Composition<any, Ep2101Props>
        id="Ep2101-9x16"
        component={Ep2101SplitHumanTag}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeEp2101Timeline(d2101, 24).totalFrames}
        defaultProps={{ episode: d2101 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2101;
          return { fps: 24, durationInFrames: computeEp2101Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Ep2101Episode; ratio: CoverRatio }>
          key={`Ep2101Cover-${d.key}`}
          id={`Ep2101Cover-${d.key}`}
          component={Ep2101Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d2101, ratio: d.ratio }}
        />
      ))}

      <Composition<any, Ep2102Props>
        id="Ep2102-16x9"
        component={Ep2102CanvasCopyright}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d2102.totalFrames || 2034}
        defaultProps={{ episode: d2102 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2102;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 2034, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Ep2102Cover-${d.key}`}
          id={`Ep2102Cover-${d.key}`}
          component={Ep2102Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      <Composition<any, Ep2103Props>
        id="Ep2103-16x9"
        component={Ep2103RetroFlag}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d2103.totalFrames || 1762}
        defaultProps={{ episode: d2103 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2103;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1762, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Ep2103Cover-${d.key}`}
          id={`Ep2103Cover-${d.key}`}
          component={Ep2103Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      <Composition<any, Ep2104Props>
        id="Ep2104-16x9"
        component={Ep2104CinemaOst}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d2104.totalFrames || 1800}
        defaultProps={{ episode: d2104 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2104;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1800, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Ep2104Cover-${d.key}`}
          id={`Ep2104Cover-${d.key}`}
          component={Ep2104Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      <Composition<any, Ep2105Props>
        id="Ep2105-16x9"
        component={Ep2105OrigamiMusician}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={d2105.totalFrames || 1768}
        defaultProps={{ episode: d2105 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2105;
          return { fps: ep.fps || 24, durationInFrames: ep.totalFrames || 1768, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Ep2105Cover-${d.key}`}
          id={`Ep2105Cover-${d.key}`}
          component={Ep2105Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      <Composition<any, Ep2106Props>
        id="Ep2106-16x9"
        component={Ep2106PopDomestic}
        width={1920}
        height={1080}
        fps={24}
        durationInFrames={computeEp2106Timeline(d2106, 24).totalFrames}
        defaultProps={{ episode: d2106 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? d2106;
          return { fps: ep.fps || 24, durationInFrames: computeEp2106Timeline(ep, 24).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Ep2106Episode; ratio: CoverRatio }>
          key={`Ep2106Cover-${d.key}`}
          id={`Ep2106Cover-${d.key}`}
          component={Ep2106Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: d2106, ratio: d.ratio }}
        />
      ))}

      {/* DAW Stem Scroll 01: 16:9 横屏 · DAW 多轨走带实录 × 真实物理波形卡点 (《山海之间》12分轨拆解) */}
      <Composition<any, OrigDawStemProps>
        id="OrigDawStem01-16x9"
        component={OrigDawStem01}
        width={1920}
        height={1080}
        fps={dDawStem01.fps || 30}
        durationInFrames={Math.round((dDawStem01.durationSec || 29.6) * (dDawStem01.fps || 30))}
        defaultProps={{ episode: dDawStem01 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dDawStem01;
          const f = ep.fps || 30;
          return { fps: f, durationInFrames: Math.round((ep.durationSec || 29.6) * f), width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`OrigDawStem01Cover-${d.key}`}
          id={`OrigDawStem01Cover-${d.key}`}
          component={OrigDawStem01Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* Earphone AB Duel 01: 9:16 竖屏 · 居家真人戴耳机试听 Reaction × 同题 AB 双封面波形对决 (MELO VS Suno v6) */}
      <Composition<any, EarphoneDuelProps>
        id="OrigEarphoneDuel01-9x16"
        component={OrigEarphoneDuel01}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeEarphoneDuelTimeline(dEarphoneDuel01, 24).totalFrames}
        defaultProps={{ episode: dEarphoneDuel01 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dEarphoneDuel01;
          return { fps: ep.fps || 24, durationInFrames: computeEarphoneDuelTimeline(ep, ep.fps || 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: EarphoneDuelEpisode; ratio: CoverRatio }>
          key={`OrigEarphoneDuel01Cover-${d.key}`}
          id={`OrigEarphoneDuel01Cover-${d.key}`}
          component={OrigEarphoneDuel01Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: dEarphoneDuel01, ratio: d.ratio }}
        />
      ))}

      {/* Workbench Screencast: 16:9 横屏 · Screen Studio 第一视角创作者工作台实测流 (像素游戏看图直出 MELO BGM) */}
      <Composition<any, WbGameBgmProps>
        id="WbGameBgm-16x9"
        component={WbGameBgmScreencast}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeWbGameBgmTimeline(dWbGameBgm, 30).totalFrames}
        defaultProps={{ episode: dWbGameBgm }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dWbGameBgm;
          return { fps: ep.fps || 30, durationInFrames: computeWbGameBgmTimeline(ep, ep.fps || 30).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`WbGameBgmCover-${d.key}`}
          id={`WbGameBgmCover-${d.key}`}
          component={WbGameBgmCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* Grid Versus Cutout: 9:16 竖屏 · 暗黑透视网格双强横评 × 白边贴纸抠图真人决策 (Suno vs MELO) */}
      <Composition<any, GridVersusProps>
        id="GridVersusSunoMelo-9x16"
        component={GridVersusSunoMelo}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={computeGridVersusTimeline(dGridVersus).totalFrames}
        defaultProps={{ episode: dGridVersus }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dGridVersus;
          return { fps: ep.fps || 30, durationInFrames: computeGridVersusTimeline(ep).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: GridVersusEpisode; ratio: CoverRatio }>
          key={`GridVersusCover-${d.key}`}
          id={`GridVersusCover-${d.key}`}
          component={GridVersusSunoMeloCover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: dGridVersus, ratio: d.ratio }}
        />
      ))}

      {/* ==================== QIQI (小红书七七) 5 ORIGINAL VIDEOS ==================== */}
      <Composition<any, Qiqi01Props>
        id="Qiqi01-9x16"
        component={Qiqi01DogSplit}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeQiqi01Timeline(dQiqi01, 24).totalFrames}
        defaultProps={{ episode: dQiqi01 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dQiqi01;
          return { fps: 24, durationInFrames: computeQiqi01Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Still<any, { episode: Qiqi01Episode; ratio: CoverRatio }> id="Qiqi01Cover-3x4" component={Qiqi01Cover} width={1080} height={1440} defaultProps={{ episode: dQiqi01, ratio: "3:4" }} />
      <Still<any, { episode: Qiqi01Episode; ratio: CoverRatio }> id="Qiqi01Cover-9x16" component={Qiqi01Cover} width={1080} height={1920} defaultProps={{ episode: dQiqi01, ratio: "9:16" }} />

      <Composition<any, Qiqi02Props>
        id="Qiqi02-9x16"
        component={Qiqi02CopyrightDepth}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeQiqi02Timeline(dQiqi02, 24).totalFrames}
        defaultProps={{ episode: dQiqi02 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dQiqi02;
          return { fps: 24, durationInFrames: computeQiqi02Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Still<any, { episode: Qiqi02Episode; ratio: CoverRatio }> id="Qiqi02Cover-3x4" component={Qiqi02Cover} width={1080} height={1440} defaultProps={{ episode: dQiqi02, ratio: "3:4" }} />
      <Still<any, { episode: Qiqi02Episode; ratio: CoverRatio }> id="Qiqi02Cover-9x16" component={Qiqi02Cover} width={1080} height={1920} defaultProps={{ episode: dQiqi02, ratio: "9:16" }} />

      <Composition<any, Qiqi03Props>
        id="Qiqi03-3x4"
        component={Qiqi03FrenchVlogGuide}
        width={1080}
        height={1440}
        fps={24}
        durationInFrames={computeQiqi03Timeline(dQiqi03, 24).totalFrames}
        defaultProps={{ episode: dQiqi03 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dQiqi03;
          return { fps: 24, durationInFrames: computeQiqi03Timeline(ep, 24).totalFrames, width: 1080, height: 1440 };
        }}
      />
      <Still<any, { episode: Qiqi03Episode; ratio: CoverRatio }> id="Qiqi03Cover-3x4" component={Qiqi03Cover} width={1080} height={1440} defaultProps={{ episode: dQiqi03, ratio: "3:4" }} />
      <Still<any, { episode: Qiqi03Episode; ratio: CoverRatio }> id="Qiqi03Cover-9x16" component={Qiqi03Cover} width={1080} height={1920} defaultProps={{ episode: dQiqi03, ratio: "9:16" }} />

      <Composition<any, Qiqi04Props>
        id="Qiqi04-9x16"
        component={Qiqi04CinemaScoreLab}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeQiqi04Timeline(dQiqi04, 24).totalFrames}
        defaultProps={{ episode: dQiqi04 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dQiqi04;
          return { fps: 24, durationInFrames: computeQiqi04Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Still<any, { episode: Qiqi04Episode; ratio: CoverRatio }> id="Qiqi04Cover-3x4" component={Qiqi04Cover} width={1080} height={1440} defaultProps={{ episode: dQiqi04, ratio: "3:4" }} />
      <Still<any, { episode: Qiqi04Episode; ratio: CoverRatio }> id="Qiqi04Cover-9x16" component={Qiqi04Cover} width={1080} height={1920} defaultProps={{ episode: dQiqi04, ratio: "9:16" }} />

      <Composition<any, Qiqi05Props>
        id="Qiqi05-9x16"
        component={Qiqi05CityPopDuel}
        width={1080}
        height={1920}
        fps={24}
        durationInFrames={computeQiqi05Timeline(dQiqi05, 24).totalFrames}
        defaultProps={{ episode: dQiqi05 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dQiqi05;
          return { fps: 24, durationInFrames: computeQiqi05Timeline(ep, 24).totalFrames, width: 1080, height: 1920 };
        }}
      />
      <Still<any, { episode: Qiqi05Episode; ratio: CoverRatio }> id="Qiqi05Cover-3x4" component={Qiqi05Cover} width={1080} height={1440} defaultProps={{ episode: dQiqi05, ratio: "3:4" }} />
      <Still<any, { episode: Qiqi05Episode; ratio: CoverRatio }> id="Qiqi05Cover-9x16" component={Qiqi05Cover} width={1080} height={1920} defaultProps={{ episode: dQiqi05, ratio: "9:16" }} />

      {/* 18A: 9:16 竖屏 · 居家行业内幕自拍口播 × 轻量手记批注 × 真工程实证 */}
      <Composition<any, Orig18AProps>
        id="Orig18A-9x16"
        component={Orig18AInsiderVlog}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={computeOrig18ATimeline(dOrig18A, 30).totalFrames}
        defaultProps={{ episode: dOrig18A }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dOrig18A;
          const fps = ep.fps || 30;
          return { fps, durationInFrames: computeOrig18ATimeline(ep, fps).totalFrames, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig18AEpisode; ratio: CoverRatio }>
          key={`Orig18ACover-${d.key}`}
          id={`Orig18ACover-${d.key}`}
          component={Orig18ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: dOrig18A, ratio: d.ratio }}
        />
      ))}

      {/* FlashRadar01: 9:16 竖屏 · 极速工具雷达 × 3D翻页微距交互 × 五线谱实听暴击 */}
      <Composition<any, FlashRadar01Props>
        id="FlashRadar01-9x16"
        component={FlashRadar01}
        width={1080}
        height={1920}
        fps={30}
        durationInFrames={dFlashRadar01.totalFrames || 1307}
        defaultProps={{ episode: dFlashRadar01 }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dFlashRadar01;
          return { fps: ep.fps || 30, durationInFrames: ep.totalFrames || 1307, width: 1080, height: 1920 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`FlashRadar01Cover-${d.key}`}
          id={`FlashRadar01Cover-${d.key}`}
          component={FlashRadar01Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 19A: 16:9 横屏 · 3D 风格化虚拟主播双机位 × 3D数据冷开场 × 大指针网页实操 × 黑底双栏真歌频谱 */}
      <Composition<any, Orig19AProps>
        id="Orig19A-16x9"
        component={Orig19AAvatarWalkthrough}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeOrig19ATimeline(dOrig19A, 30).totalFrames}
        defaultProps={{ episode: dOrig19A }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dOrig19A;
          const fps = ep.fps || 30;
          return { fps, durationInFrames: computeOrig19ATimeline(ep, fps).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { ratio: CoverRatio }>
          key={`Orig19ACover-${d.key}`}
          id={`Orig19ACover-${d.key}`}
          component={Orig19ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 20A: 16:9 横屏 · 史诗概念视觉 MV × 纯音乐奇观流（18号风格 cinematic-concept-mv） */}
      <Composition<any, Orig20AProps>
        id="Orig20A-16x9"
        component={Orig20ABronzeTitanMv}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeOrig20ATimeline(dOrig20A, 30).totalFrames}
        defaultProps={{ episode: dOrig20A }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dOrig20A;
          const fps = ep.fps || 30;
          return { fps, durationInFrames: computeOrig20ATimeline(ep, fps).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig20AEpisode; ratio: CoverRatio }>
          key={`Orig20ACover-${d.key}`}
          id={`Orig20ACover-${d.key}`}
          component={Orig20ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: dOrig20A, ratio: d.ratio }}
        />
      ))}

      {/* 18A: 16:9 横屏 · 暗调数码书房真人口播 × 电影空镜转场 × 双翼真界面包裹实测 (studio-tech-review) */}
      <Composition<any, Orig18Props>
        id="StudioReview18A-16x9"
        component={Orig18AStudioTechReview}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computeOrig18Timeline(dStudioReview18A).totalFrames}
        defaultProps={{ episode: dStudioReview18A }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? dStudioReview18A;
          return { fps: ep.fps || 30, durationInFrames: computeOrig18Timeline(ep).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: Orig18Episode; ratio: CoverRatio }>
          key={`StudioReview18ACover-${d.key}`}
          id={`StudioReview18ACover-${d.key}`}
          component={StudioReview18ACover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: dStudioReview18A, ratio: d.ratio }}
        />
      ))}

      {/* 19A: 3:4 竖屏 · 猫眼视角 × 超现实复古氛围微电影 (peephole-surreal-film) */}
      <Composition<any, PeepholeYearSongProps>
        id="PeepholeYearSong-3x4"
        component={PeepholeYearSong}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={computePeepholeTotalFrames(DEFAULT_PEEPHOLE_PROPS)}
        defaultProps={DEFAULT_PEEPHOLE_PROPS}
        calculateMetadata={({ props }) => {
          const p = { ...DEFAULT_PEEPHOLE_PROPS, ...props };
          return { fps: 30, durationInFrames: computePeepholeTotalFrames(p), width: 1080, height: 1440 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, PeepholeCoverProps>
          key={`PeepholeYearSongCover-${d.key}`}
          id={`PeepholeYearSongCover-${d.key}`}
          component={PeepholeYearSongCover}
          width={d.w}
          height={d.h}
          defaultProps={{
            ratio: d.ratio,
            imageFile: "surreal/orig-19a-peephole/s03_toast.jpg",
          }}
        />
      ))}

      {/* 24A: 3:4 竖屏 · 8 种电影美学 × MELO 写歌提示词图鉴合集 (aesthetic-prompt-atlas) */}
      <Composition<any, AtlasProps>
        id="Atlas01CinemaStyles-3x4"
        component={Atlas01CinemaStyles}
        width={1080}
        height={1440}
        fps={30}
        durationInFrames={computeAtlasTotalFrames(atlas01Ep as unknown as AtlasEpisode)}
        defaultProps={{ episode: atlas01Ep as unknown as AtlasEpisode }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? (atlas01Ep as unknown as AtlasEpisode);
          return { fps: ep.fps || 30, durationInFrames: computeAtlasTotalFrames(ep), width: 1080, height: 1440 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: AtlasEpisode; ratio: CoverRatio }>
          key={`Atlas01Cover-${d.key}`}
          id={`Atlas01Cover-${d.key}`}
          component={Atlas01Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: atlas01Ep as unknown as AtlasEpisode, ratio: d.ratio }}
        />
      ))}

      {/* Promo 06: 16:9 横屏 · 官方能力美学大片「先全屏视听暴击再拆解一句指令」(cinema-showcase-reel) */}
      <Composition
        id="Promo06CinemaShowcase-16x9"
        component={Promo06CinemaShowcase}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={PROMO06_TOTAL_FRAMES}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, Promo06CoverProps>
          key={`Promo06Cover-${d.key}`}
          id={`Promo06Cover-${d.key}`}
          component={Promo06Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* Promo 01-B: 16:9 宽银幕 · 东方诗意国风无台词演唱 MV《寄山海》(epic-mv / 01-B) */}
      <Composition
        id="Promo01BGuofengMv-16x9"
        component={Promo01BGuofengMv}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={PROMO01B_TOTAL_FRAMES}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, Promo01BCoverProps>
          key={`Promo01BCover-${d.key}`}
          id={`Promo01BCover-${d.key}`}
          component={Promo01BCover}
          width={d.w}
          height={d.h}
          defaultProps={{ ratio: d.ratio }}
        />
      ))}

      {/* 26A: 16:9 横屏 · 暖白马卡龙扁平绘本科普 × 温柔女声 × 真实界面 × MELO真歌 (pastel-story-explainer) */}
      <Composition<any, PastelProps>
        id="Pastel01WriteYourSong-16x9"
        component={Pastel01WriteYourSong}
        width={1920}
        height={1080}
        fps={30}
        durationInFrames={computePastelTimeline(pastel01Ep as unknown as PastelEpisode).totalFrames}
        defaultProps={{ episode: pastel01Ep as unknown as PastelEpisode }}
        calculateMetadata={({ props }) => {
          const ep = props.episode ?? (pastel01Ep as unknown as PastelEpisode);
          return { fps: ep.fps || 30, durationInFrames: computePastelTimeline(ep).totalFrames, width: 1920, height: 1080 };
        }}
      />
      {COVER_DIMS.map((d) => (
        <Still<any, { episode: PastelEpisode; ratio: CoverRatio }>
          key={`Pastel01Cover-${d.key}`}
          id={`Pastel01Cover-${d.key}`}
          component={Pastel01Cover}
          width={d.w}
          height={d.h}
          defaultProps={{ episode: pastel01Ep as unknown as PastelEpisode, ratio: d.ratio }}
        />
      ))}
    </>
  );
};
