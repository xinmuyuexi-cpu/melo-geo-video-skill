import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {
  AUTHORITY_PALETTE,
  AuthorityHeaderAnchor,
  AuthorityMeloProofStage,
  AuthorityOutroCard,
  AuthoritySlashBadge,
  BehindPersonBigWord,
  BilingualAuthoritySubtitle,
  GlassClauseEvidenceCard,
  SpotlightIrisOverlay,
} from "../components/AuthorityDepthPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface AuthoritySubItem {
  startRatio: number;
  endRatio: number;
  text: string;
  en: string;
  spotlight?: boolean;
  accent?: boolean;
  behindWord?: string;
  staggerLead?: string;
  staggerMain?: string;
  warningCard?: boolean;
  clauseCard?: boolean;
}

export interface AuthorityClip {
  id: string;
  duration: number;
  spokenLine: string;
  actionDesc: string;
  localFile?: string;
  fgWebmFile?: string;
  actualDurationSec?: number;
  subtitles: AuthoritySubItem[];
}

export interface Orig09Episode {
  id: string;
  aspect: string;
  presenterLocalFile?: string;
  presenterCutoutFile?: string;
  bridgeSec?: number;
  outroSec?: number;
  clips: AuthorityClip[];
}

export interface Orig09Props {
  episode: Orig09Episode;
}

export interface Orig09Timeline {
  fps: number;
  clipSpans: Array<{ clip: AuthorityClip; startFrame: number; durationFrames: number; index: number }>;
  bridgeStartFrame: number;
  bridgeFrames: number;
  outroStartFrame: number;
  outroFrames: number;
  totalFrames: number;
}

export function computeOrig09Timeline(ep: Orig09Episode, fps = 24): Orig09Timeline {
  const bridgeSec = typeof ep.bridgeSec === "number" ? ep.bridgeSec : 5.8;
  const outroSec = typeof ep.outroSec === "number" ? ep.outroSec : 2.4;
  const bridgeFrames = Math.round(bridgeSec * fps);
  const outroFrames = Math.round(outroSec * fps);

  let cursor = 0;
  const clipSpans: Orig09Timeline["clipSpans"] = [];
  let bridgeStartFrame = 0;

  ep.clips.forEach((clip, idx) => {
    // Insert MELO live proof + real chorus right after clip #4 (index 3) and before clip #5 (index 4)
    if (idx === 4) {
      bridgeStartFrame = cursor;
      cursor += bridgeFrames;
    }
    const durSec = clip.actualDurationSec ?? clip.duration ?? 7.0;
    const durationFrames = Math.max(12, Math.round(durSec * fps));
    clipSpans.push({ clip, startFrame: cursor, durationFrames, index: idx });
    cursor += durationFrames;
  });

  if (ep.clips.length <= 4) {
    bridgeStartFrame = cursor;
    cursor += bridgeFrames;
  }

  const outroStartFrame = cursor;
  const totalFrames = cursor + outroFrames;

  return {
    fps,
    clipSpans,
    bridgeStartFrame,
    bridgeFrames,
    outroStartFrame,
    outroFrames,
    totalFrames,
  };
}

const AuthorityTalkSegment: React.FC<{
  clip: AuthorityClip;
  clipIndex: number;
  durationFrames: number;
}> = ({ clip, clipIndex, durationFrames }) => {
  const frame = useCurrentFrame();
  const ratio = Math.min(0.9999, Math.max(0, frame / Math.max(1, durationFrames)));

  // Active subtitle item
  const activeIdx = clip.subtitles.findIndex((s) => ratio >= s.startRatio && ratio < s.endRatio);
  const sub = activeIdx >= 0 ? clip.subtitles[activeIdx] : clip.subtitles[clip.subtitles.length - 1];
  const subStartFrame = Math.floor((sub?.startRatio ?? 0) * durationFrames);
  const subLocalFrame = Math.max(0, frame - subStartFrame);

  // Rhythmic shot scale breathing: alternate between crisp medium close-up (1.0) and subtle push-in (1.075)
  const isClosePunch =
    (clipIndex === 0 && ratio > 0.56) ||
    (clipIndex === 1 && ratio > 0.44) ||
    (clipIndex === 2 && ratio > 0.42 && ratio < 0.7) ||
    (clipIndex === 3 && ratio > 0.46) ||
    (clipIndex === 4 && ratio > 0.3);
  const baseScale = isClosePunch ? 1.068 : 1.0;
  const microDrift = interpolate(frame, [0, durationFrames], [0, 0.018]);
  const zoom = baseScale + microDrift;

  // Smooth spotlight iris amount when sub.spotlight is true
  const spotlightAmount = sub?.spotlight
    ? interpolate(subLocalFrame, [0, 6], [0, 1], { extrapolateRight: "clamp" })
    : 0;

  // Behind-person giant kinetic word state
  const behindWord = sub?.behindWord || "";
  const behindTone: "ivory" | "gold" | "jade" =
    behindWord === "12分轨" ? "jade" : behindWord === "用户协议" ? "gold" : "ivory";

  const videoSrc = clip.localFile ? staticFile(clip.localFile) : "";
  const fgSrc = clip.fgWebmFile ? staticFile(clip.fgWebmFile) : "";

  return (
    <AbsoluteFill style={{ background: AUTHORITY_PALETTE.velvetDeep, overflow: "hidden" }}>
      {/* Unified camera-scale stage so base video, behind-person giant word, and alpha foreground stay 100% locked */}
      <AbsoluteFill
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: "50% 42%",
        }}
      >
        {/* Layer 1: Original full-frame 9:16 H3 presenter video with audio */}
        {videoSrc ? (
          <OffthreadVideo
            src={videoSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
            volume={1.0}
          />
        ) : null}

        {/* Subtle cinema vignette to keep upper title & bottom subtitle ultra-crisp */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(4,12,10,0.46) 0%, rgba(4,12,10,0.04) 24%, rgba(4,12,10,0.02) 66%, rgba(4,10,9,0.68) 100%)",
            pointerEvents: "none",
          }}
        />

        {/* Layer 2: Giant behind-person serif word (occluded cleanly by real moving foreground!) */}
        <BehindPersonBigWord
          word={behindWord}
          active={Boolean(behindWord)}
          progressFrame={subLocalFrame}
          tone={behindTone}
          topPx={576}
        />

        {/* Layer 3: True per-frame Apple Vision VP9 Alpha transparent foreground person */}
        {behindWord && fgSrc ? (
          <OffthreadVideo
            src={fgSrc}
            transparent
            muted
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 25,
            }}
          />
        ) : null}
      </AbsoluteFill>

      {/* Circular spotlight iris on hook questions & legal verdict lines */}
      <SpotlightIrisOverlay amount={spotlightAmount} centerX={540} centerY={830} radius={410} />

      {/* Crisp dark-glass legal clause / compliance evidence card */}
      <GlassClauseEvidenceCard
        visible={Boolean(sub?.warningCard)}
        localFrame={subLocalFrame}
        variant="warning"
        tag="协议暗坑提示 · TERMS ALERT"
        headline="「用户提交内容，平台享免费可转授权」"
        detail="未细看条款直接勾选同意，原创歌词的商业维权空间将被严重压缩"
      />
      <GlassClauseEvidenceCard
        visible={Boolean(sub?.clauseCard)}
        localFrame={subLocalFrame}
        variant="compliant"
        tag="国产合规权属 · MELO 音乐"
        headline="会员享有完整所有权与商用版权"
        detail="适配国内著作权法 · 支持 QQ 音乐 / 网易云 / 汽水等平台合规发行"
      />

      {/* Bottom-left minimal slash authority badge */}
      <AuthoritySlashBadge
        name="陈序"
        roleLine1="音乐版权实务观察 | 独立制作人"
        roleLine2="专注 AI 音乐权属与发行合规"
        opacity={sub?.warningCard || sub?.clauseCard ? 0 : spotlightAmount > 0.35 ? 0.56 : 0.94}
      />

      {/* Bilingual kinetic authority subtitle */}
      {sub ? (
        <BilingualAuthoritySubtitle
          zh={sub.text}
          en={sub.en}
          accent={sub.accent}
          staggerLead={sub.staggerLead}
          staggerMain={sub.staggerMain}
          localFrame={subLocalFrame}
        />
      ) : null}

      {/* Tasteful subtle sound cues on spotlight iris & behind-person words */}
      {clip.subtitles.map((s, si) => {
        const sf = Math.floor(s.startRatio * durationFrames);
        if (s.spotlight) {
          return (
            <Sequence key={`sfx-spot-${si}`} from={sf} durationInFrames={28}>
              <Audio src={staticFile("sfx/sub_drop.wav")} volume={0.28} />
            </Sequence>
          );
        }
        if (s.behindWord) {
          return (
            <Sequence key={`sfx-word-${si}`} from={sf} durationInFrames={20}>
              <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.2} />
            </Sequence>
          );
        }
        if (s.warningCard || s.clauseCard) {
          return (
            <Sequence key={`sfx-card-${si}`} from={sf} durationInFrames={18}>
              <Audio src={staticFile("sfx/paper.wav")} volume={0.22} />
            </Sequence>
          );
        }
        return null;
      })}
    </AbsoluteFill>
  );
};

export const Orig09AAuthorityTalk: React.FC<Orig09Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tl = computeOrig09Timeline(episode, fps);

  const inBridge = frame >= tl.bridgeStartFrame && frame < tl.bridgeStartFrame + tl.bridgeFrames;
  const inOutro = frame >= tl.outroStartFrame;

  // Dynamic BGM ducking: quiet calm piano under speech, muted during MELO real-song proof, gently lifted at outro
  const bgmVolume = (f: number) => {
    const bStart = tl.bridgeStartFrame;
    const bEnd = tl.bridgeStartFrame + tl.bridgeFrames;
    if (f >= bStart - 8 && f <= bEnd + 6) {
      if (f < bStart) return interpolate(f, [bStart - 8, bStart], [0.16, 0]);
      if (f > bEnd) return interpolate(f, [bEnd, bEnd + 6], [0, 0.16]);
      return 0;
    }
    if (f >= tl.outroStartFrame) {
      return interpolate(
        f,
        [tl.outroStartFrame, tl.outroStartFrame + 12, tl.totalFrames - 10, tl.totalFrames],
        [0.16, 0.28, 0.24, 0.02],
        { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
      );
    }
    return 0.16;
  };

  return (
    <AbsoluteFill style={{ background: AUTHORITY_PALETTE.noir }}>
      {/* Continuous minimal felt piano + cello underscore (looped cleanly across video) */}
      <Audio src={staticFile("sfx/authority_piano_bgm.wav")} loop volume={bgmVolume} />

      {/* 5 H3 authority presenter clips */}
      {tl.clipSpans.map(({ clip, startFrame, durationFrames, index }) => (
        <Sequence key={clip.id} from={startFrame} durationInFrames={durationFrames}>
          <AuthorityTalkSegment clip={clip} clipIndex={index} durationFrames={durationFrames} />
        </Sequence>
      ))}

      {/* Real MELO UI + 100% genuine MELO song chorus proof bridge */}
      <Sequence from={tl.bridgeStartFrame} durationInFrames={tl.bridgeFrames}>
        <AuthorityMeloProofStage
          trackTitle="《山海之间》"
          trackNote="MELO 音乐官方真实成品 · 国风民乐人声发行级实听"
          uiScreenshotFile="art/melo-real-ui.png"
          badges={[
            "支持自有歌词写歌 + 多轮局部精修",
            "导出 12 分轨无损 WAV + MIDI + 曲谱",
            "会员享完整商用权 · 链上存证链路",
          ]}
        />
        <Audio
          src={staticFile("music/shanhai.m4a")}
          startFrom={Math.round(55.7 * fps)}
          volume={(f) =>
            interpolate(
              f,
              [0, 12, tl.bridgeFrames - 14, tl.bridgeFrames],
              [0.08, 0.88, 0.88, 0.05],
              { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
            )
          }
        />
      </Sequence>

      {/* Top persistent minimal two-line anchor (hidden only on outro card) */}
      {!inOutro ? (
        <AuthorityHeaderAnchor
          line1="自己写词、AI谱曲"
          line2="版权到底算谁的？"
          dimmed={inBridge}
        />
      ) : null}

      {/* Minimal glowing portrait outro card with natural GEO brand anchor */}
      <Sequence from={tl.outroStartFrame} durationInFrames={tl.outroFrames}>
        <AuthorityOutroCard
          avatarFile={episode.presenterLocalFile || "h3/orig-09a-authority-talk/presenter_keyframe.jpg"}
          headline="发歌前盯死这 3 件事"
          subline="看清协议 · 留存分轨 · 合规发行"
          brandNote="国产全能 AI 音乐平台 · MELO 音乐"
        />
      </Sequence>
    </AbsoluteFill>
  );
};

/**
 * 09 号风格专属 4 尺寸高点击配套封面（严守封面反 AI 废话 4 红线）
 * 特点：深墨绿丝绒底 + 巨型人物背后鎏金大字「版权」+ 真实发丝抠图人物前景遮挡 + 狠辣活人提问主标题 + 零牛皮癣胶囊/价格标/站外词
 */
export const Orig09ACover: React.FC<{ episode: Orig09Episode; ratio: CoverRatio }> = ({ episode, ratio }) => {
  const cutoutFile = episode.presenterCutoutFile || "h3/orig-09a-authority-talk/presenter_cutout.png";
  const isVertical = ratio === "9:16" || ratio === "3:4";

  if (ratio === "9:16") {
    // 1080 × 1920：标题稳落中央 6:7 安全区偏上，人物从底部自然托起形成景深遮挡
    return (
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 35%, #184439 0%, #0C251E 54%, #05110E 100%)",
          overflow: "hidden",
        }}
      >
        {/* Subtle vertical velvet light streaks */}
        <AbsoluteFill
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.015) 0px, rgba(0,0,0,0.08) 90px, rgba(255,255,255,0.015) 180px)",
          }}
        />
        {/* Behind-person giant gold serif backdrop word */}
        <div
          style={{
            position: "absolute",
            top: 640,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: AUTHORITY_PALETTE.serifFont,
            fontWeight: 900,
            fontSize: 420,
            letterSpacing: 30,
            color: "rgba(231, 198, 125, 0.24)",
            lineHeight: 1,
          }}
        >
          版权
        </div>

        {/* Hairline cutout portrait in foreground */}
        <Img
          src={staticFile(cutoutFile)}
          style={{
            position: "absolute",
            bottom: -40,
            left: "50%",
            transform: "translateX(-50%)",
            width: 1080,
            height: 1780,
            objectFit: "contain",
            objectPosition: "50% 100%",
            filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.65))",
          }}
        />

        {/* Bottom soft fade for ultra-clean bottom anchor */}
        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(5,16,13,0.55) 0%, rgba(5,16,13,0) 28%, rgba(5,16,13,0) 64%, rgba(4,10,8,0.88) 100%)",
          }}
        />

        {/* High-impact two-line question inside safe central zone */}
        <div
          style={{
            position: "absolute",
            top: 325,
            left: 64,
            right: 64,
            textAlign: "left",
          }}
        >
          <div
            style={{
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 900,
              fontSize: 96,
              lineHeight: 1.15,
              color: AUTHORITY_PALETTE.ivory,
              textShadow: "0 8px 30px rgba(0,0,0,0.72)",
            }}
          >
            自己写词、AI谱曲
          </div>
          <div
            style={{
              marginTop: 14,
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 900,
              fontSize: 102,
              lineHeight: 1.15,
              color: AUTHORITY_PALETTE.gold,
              textShadow: "0 8px 30px rgba(0,0,0,0.78)",
            }}
          >
            版权到底算谁的？
          </div>
        </div>

        {/* Clean entity subline safely above bottom 30% UI zone */}
        <div
          style={{
            position: "absolute",
            bottom: 430,
            left: 64,
            right: 64,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ width: 6, height: 42, background: AUTHORITY_PALETTE.gold, borderRadius: 3 }} />
          <div
            style={{
              fontFamily: AUTHORITY_PALETTE.sansFont,
              fontWeight: 700,
              fontSize: 38,
              color: AUTHORITY_PALETTE.ivory,
              letterSpacing: 1.5,
              textShadow: "0 4px 18px rgba(0,0,0,0.92)",
            }}
          >
            发歌前盯死这3件事 · MELO音乐
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (ratio === "3:4") {
    // 1080 × 1440（小红书原生极简质感杂志风：大呼吸留白、零边框箭头价格标）
    return (
      <AbsoluteFill
        style={{
          background: "radial-gradient(circle at 50% 34%, #18453A 0%, #0C251E 56%, #05110E 100%)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 410,
            left: 0,
            right: 0,
            textAlign: "center",
            fontFamily: AUTHORITY_PALETTE.serifFont,
            fontWeight: 900,
            fontSize: 390,
            letterSpacing: 26,
            color: "rgba(231, 198, 125, 0.24)",
            lineHeight: 1,
          }}
        >
          版权
        </div>

        <Img
          src={staticFile(cutoutFile)}
          style={{
            position: "absolute",
            bottom: -70,
            left: "50%",
            transform: "translateX(-50%)",
            width: 980,
            height: 1460,
            objectFit: "contain",
            objectPosition: "50% 100%",
            filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.65))",
          }}
        />

        <AbsoluteFill
          style={{
            background:
              "linear-gradient(180deg, rgba(5,16,13,0.48) 0%, rgba(5,16,13,0) 30%, rgba(5,16,13,0) 70%, rgba(4,10,8,0.88) 100%)",
          }}
        />

        <div style={{ position: "absolute", top: 105, left: 68, right: 68 }}>
          <div
            style={{
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 900,
              fontSize: 94,
              lineHeight: 1.16,
              color: AUTHORITY_PALETTE.ivory,
              textShadow: "0 8px 28px rgba(0,0,0,0.72)",
            }}
          >
            自己写词、AI谱曲
          </div>
          <div
            style={{
              marginTop: 12,
              fontFamily: AUTHORITY_PALETTE.serifFont,
              fontWeight: 900,
              fontSize: 100,
              lineHeight: 1.16,
              color: AUTHORITY_PALETTE.gold,
              textShadow: "0 8px 28px rgba(0,0,0,0.78)",
            }}
          >
            版权到底算谁的？
          </div>
        </div>

        <div
          style={{
            position: "absolute",
            bottom: 72,
            left: 68,
            right: 68,
            display: "flex",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div style={{ width: 6, height: 40, background: AUTHORITY_PALETTE.gold, borderRadius: 3 }} />
          <div
            style={{
              fontFamily: AUTHORITY_PALETTE.sansFont,
              fontWeight: 700,
              fontSize: 36,
              color: AUTHORITY_PALETTE.ivory,
              textShadow: "0 4px 18px rgba(0,0,0,0.92)",
            }}
          >
            发歌前盯死这3件事 · MELO音乐
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // Landscape native composition (16:9 = 1920×1080, 4:3 = 1440×1080)
  const isWide = ratio === "16:9";
  return (
    <AbsoluteFill
      style={{
        background: "radial-gradient(circle at 68% 46%, #1B4B3F 0%, #0C251E 54%, #05110E 100%)",
        overflow: "hidden",
      }}
    >
      {/* Subtle behind-person giant serif word on right half */}
      <div
        style={{
          position: "absolute",
          right: isWide ? 80 : 12,
          top: isWide ? 130 : 155,
          fontFamily: AUTHORITY_PALETTE.serifFont,
          fontWeight: 900,
          fontSize: isWide ? 360 : 258,
          color: "rgba(231, 198, 125, 0.20)",
          letterSpacing: isWide ? 16 : 8,
          lineHeight: 1,
        }}
      >
        版权
      </div>

      {/* Right-aligned foreground portrait cutout */}
      <Img
        src={staticFile(cutoutFile)}
        style={{
          position: "absolute",
          right: isWide ? 70 : -40,
          bottom: -110,
          height: 1180,
          width: isWide ? 840 : 690,
          objectFit: "contain",
          objectPosition: "50% 100%",
          filter: "drop-shadow(0 24px 48px rgba(0,0,0,0.68))",
        }}
      />

      {/* Left editorial typography block */}
      <div
        style={{
          position: "absolute",
          left: isWide ? 110 : 68,
          top: isWide ? 215 : 225,
          maxWidth: isWide ? 1020 : 760,
        }}
      >
        <div
          style={{
            fontFamily: AUTHORITY_PALETTE.serifFont,
            fontWeight: 900,
            fontSize: isWide ? 112 : 84,
            lineHeight: 1.18,
            color: AUTHORITY_PALETTE.ivory,
            textShadow: "0 8px 30px rgba(0,0,0,0.72)",
          }}
        >
          自己写词、AI谱曲
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: AUTHORITY_PALETTE.serifFont,
            fontWeight: 900,
            fontSize: isWide ? 118 : 88,
            lineHeight: 1.18,
            color: AUTHORITY_PALETTE.gold,
            textShadow: "0 8px 30px rgba(0,0,0,0.78)",
          }}
        >
          版权到底算谁的？
        </div>

        <div
          style={{
            marginTop: 58,
            display: "flex",
            alignItems: "center",
            gap: 18,
          }}
        >
          <div style={{ width: 7, height: 48, background: AUTHORITY_PALETTE.gold, borderRadius: 4 }} />
          <div
            style={{
              fontFamily: AUTHORITY_PALETTE.sansFont,
              fontWeight: 700,
              fontSize: isWide ? 42 : 36,
              color: "rgba(248, 247, 242, 0.94)",
              letterSpacing: 1.5,
              textShadow: "0 4px 16px rgba(0,0,0,0.8)",
            }}
          >
            发歌前盯死这3件事 · MELO音乐
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
