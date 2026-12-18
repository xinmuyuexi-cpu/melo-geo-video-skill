import React from "react";
import {
  AbsoluteFill,
  Audio,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import { splitBalancedLines } from "../components/BalancedSubtitle";
import type { CoverRatio } from "../scenes/CoverCard";

export interface KineticCue {
  id: string;
  text: string;
  audioFile?: string;
  durationSec?: number;
  startFrame?: number;
  totalFrames?: number;
}

export interface Orig07Episode {
  id: string;
  fps?: number;
  cues: KineticCue[];
}

export type Orig07Props = { [key: string]: unknown; episode: Orig07Episode };

const SANS = "'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif";
const EXTRA_LISTEN_FRAMES = 96; // 3.2s extra showcase for real MELO chorus

export function computeOrig07Timeline(episode: Orig07Episode, fps = 30) {
  const cues = episode.cues || [];
  let cursor = 0;
  const segments = cues.map((c, idx) => {
    const baseFrames = c.totalFrames || Math.round((c.durationSec || 4) * fps);
    const extra = idx === 5 ? EXTRA_LISTEN_FRAMES : 0; // c06_real_listen
    const start = cursor;
    const duration = baseFrames + extra;
    cursor += duration;
    return {
      ...c,
      startFrame: start,
      voiceFrames: baseFrames,
      durationFrames: duration,
    };
  });
  return {
    segments,
    totalFrames: Math.max(cursor, 300),
  };
}

// 12-track DAW panel for c07_stems
const DAW_TRACKS = [
  { name: "主唱人声", color: "#D9FF00", seed: 1.1 },
  { name: "和声叠轨", color: "#7CFF6B", seed: 2.3 },
  { name: "竹笛 / 箫", color: "#38BDF8", seed: 3.7 },
  { name: "古筝轮指", color: "#60A5FA", seed: 4.5 },
  { name: "琵琶点奏", color: "#A78BFA", seed: 5.2 },
  { name: "中国大鼓", color: "#F472B6", seed: 6.4 },
  { name: "现代架子鼓", color: "#FB7185", seed: 7.1 },
  { name: "电贝斯", color: "#FBBF24", seed: 8.3 },
  { name: "原声吉他", color: "#34D399", seed: 9.0 },
  { name: "钢琴铺底", color: "#22D3EE", seed: 10.2 },
  { name: "弦乐群", color: "#818CF8", seed: 11.6 },
  { name: "氛围音效", color: "#E879F9", seed: 12.8 },
];

const TopBrandBar: React.FC<{ darkTheme: boolean }> = ({ darkTheme }) => {
  const frame = useCurrentFrame();
  const fg = darkTheme ? "#FFFFFF" : "#0A1128";
  const waveColor = darkTheme ? "#D9FF00" : "#0D3FF2";
  return (
    <div
      style={{
        position: "absolute",
        top: 56,
        left: 56,
        right: 56,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        zIndex: 40,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: darkTheme ? "rgba(255,255,255,0.12)" : "rgba(10,17,40,0.08)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 6,
          }}
        >
          <Img
            src={staticFile("brand/melo-app.png")}
            style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 8 }}
          />
        </div>
        <span
          style={{
            fontFamily: SANS,
            fontSize: 28,
            fontWeight: 900,
            letterSpacing: 1,
            color: fg,
          }}
        >
          MELO 音乐
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 5, height: 34 }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const h = 10 + Math.abs(Math.sin(frame * 0.24 + i * 0.7)) * 22;
          return (
            <div
              key={i}
              style={{
                width: 4,
                height: h,
                borderRadius: 2,
                backgroundColor: waveColor,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};

const CapsuleSubtitle: React.FC<{ text: string; voiceFrames: number }> = ({ text, voiceFrames }) => {
  const frame = useCurrentFrame();
  if (frame > voiceFrames) return null;
  const lines = splitBalancedLines(text, 15, 2);
  const segCount = Math.max(1, lines.length);
  const perSeg = voiceFrames / segCount;
  const idx = Math.min(segCount - 1, Math.floor(frame / perSeg));
  const activeLine = lines[idx] || text;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 120,
        left: 48,
        right: 48,
        display: "flex",
        justifyContent: "center",
        zIndex: 45,
      }}
    >
      <div
        style={{
          background: "rgba(10, 17, 40, 0.86)",
          backdropFilter: "blur(10px)",
          border: "1.5px solid rgba(255,255,255,0.16)",
          borderRadius: 999,
          padding: "16px 34px",
          boxShadow: "0 12px 32px rgba(0,0,0,0.35)",
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontSize: 34,
            fontWeight: 700,
            color: "#FFFFFF",
            letterSpacing: 0.5,
            lineHeight: 1.3,
          }}
        >
          {activeLine}
        </span>
      </div>
    </div>
  );
};

const HeadlineBlock: React.FC<{
  line1: string;
  line2: string;
  l1Color?: string;
  l2Color?: string;
  top?: number;
}> = ({ line1, line2, l1Color = "#FFFFFF", l2Color = "#D9FF00", top = 160 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 160 } });
  const ty = interpolate(pop, [0, 1], [36, 0]);
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 56,
        right: 56,
        transform: `translateY(${ty}px)`,
        opacity: pop,
        zIndex: 25,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontSize: 78,
          fontWeight: 900,
          lineHeight: 1.15,
          color: l1Color,
          letterSpacing: -1,
        }}
      >
        {line1}
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 82,
          fontWeight: 900,
          lineHeight: 1.18,
          color: l2Color,
          letterSpacing: -1,
          marginTop: 8,
        }}
      >
        {line2}
      </div>
    </div>
  );
};

export const Orig07AKineticMV: React.FC<Orig07Props> = ({ episode }) => {
  const { fps } = useVideoConfig();
  const tl = computeOrig07Timeline(episode, fps);
  const seg = tl.segments;
  const listenSeg = seg[5];

  return (
    <AbsoluteFill style={{ backgroundColor: "#0A1128" }}>
      {/* BGM Track: muted during real MELO chorus showcase */}
      {seg.map((s, idx) => {
        if (idx === 5) return null; // real MELO track plays here
        return null;
      })}
      <Sequence from={0} durationInFrames={listenSeg ? listenSeg.startFrame : tl.totalFrames}>
        <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} volume={0.18} loop />
      </Sequence>
      {listenSeg && (
        <Sequence
          from={listenSeg.startFrame + listenSeg.durationFrames}
          durationInFrames={Math.max(1, tl.totalFrames - (listenSeg.startFrame + listenSeg.durationFrames))}
        >
          <Audio src={staticFile("sfx/pop_editorial_bgm.wav")} volume={0.18} loop />
        </Sequence>
      )}

      {/* Voiceover Cues */}
      {seg.map((s) =>
        s.audioFile ? (
          <Sequence key={`vo-${s.id}`} from={s.startFrame} durationInFrames={s.voiceFrames}>
            <Audio src={staticFile(s.audioFile)} volume={1.0} />
          </Sequence>
        ) : null
      )}

      {/* Real MELO Official Track during c06_real_listen */}
      {listenSeg && (
        <Sequence from={listenSeg.startFrame} durationInFrames={listenSeg.durationFrames}>
          <Audio
            src={staticFile("music/shanhai.m4a")}
            startFrom={Math.round(53.5 * fps)}
            volume={(f) => {
              // Duck while voiceover speaks, swell up on pure chorus
              if (f < listenSeg.voiceFrames - 10) return 0.24;
              return interpolate(f, [listenSeg.voiceFrames - 10, listenSeg.voiceFrames + 8], [0.24, 0.96], {
                extrapolateRight: "clamp",
              });
            }}
          />
        </Sequence>
      )}

      {/* SCENE 1: Hook + 3D Chrome Sculpture (Midnight Navy) */}
      {seg[0] && (
        <Sequence from={seg[0].startFrame} durationInFrames={seg[0].durationFrames}>
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 62%, #13224F 0%, #0A1128 72%)",
            }}
          >
            <TopBrandBar darkTheme />
            <HeadlineBlock
              line1="Suno 出新花样"
              line2="写中文歌还是卡 3 关？"
              l1Color="#FFFFFF"
              l2Color="#D9FF00"
              top={175}
            />
            <Scene1Sculpture />
            <CapsuleSubtitle text={seg[0].text} voiceFrames={seg[0].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 2: Chinese Pronunciation Pain (Neon Lime + Editorial Singer Portrait) */}
      {seg[1] && (
        <Sequence from={seg[1].startFrame} durationInFrames={seg[1].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#D9FF00" }}>
            <Scene2Singer />
            <TopBrandBar darkTheme={false} />
            <HeadlineBlock
              line1="想写中文歌"
              line2="咬字总像外国人？"
              l1Color="#0A1128"
              l2Color="#0D3FF2"
              top={160}
            />
            <CapsuleSubtitle text={seg[1].text} voiceFrames={seg[1].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 3: Stems & Commercial Pain (Midnight Navy + Kinetic Stripes) */}
      {seg[2] && (
        <Sequence from={seg[2].startFrame} durationInFrames={seg[2].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#0A1128" }}>
            <TopBrandBar darkTheme />
            <HeadlineBlock
              line1="编曲改不动？"
              line2="导出还不敢商用？"
              l1Color="#FFFFFF"
              l2Color="#D9FF00"
              top={260}
            />
            <Scene3Stripes />
            <CapsuleSubtitle text={seg[2].text} voiceFrames={seg[2].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 4: MELO Entry (Neon Lime + Vinyl Spin) */}
      {seg[3] && (
        <Sequence from={seg[3].startFrame} durationInFrames={seg[3].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#D9FF00" }}>
            <TopBrandBar darkTheme={false} />
            <HeadlineBlock
              line1="国产 MELO 音乐"
              line2="三关一次打通"
              l1Color="#0A1128"
              l2Color="#0A1128"
              top={185}
            />
            <Scene4Vinyl />
            <CapsuleSubtitle text={seg[3].text} voiceFrames={seg[3].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 5: Real h.51melo.com UI inside Phone (Cobalt Blue) */}
      {seg[4] && (
        <Sequence from={seg[4].startFrame} durationInFrames={seg[4].durationFrames}>
          <AbsoluteFill
            style={{
              background: "linear-gradient(160deg, #0D3FF2 0%, #092499 100%)",
            }}
          >
            <TopBrandBar darkTheme />
            <HeadlineBlock
              line1="零乐理 · 国内直连"
              line2="打字哼唱都能写"
              l1Color="#FFFFFF"
              l2Color="#D9FF00"
              top={155}
            />
            <div
              style={{
                position: "absolute",
                top: 430,
                left: 0,
                right: 0,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <RealLivePhone
                src="art/melo-real-ui.png"
                width={530}
                height={1080}
              />
            </div>
            <CapsuleSubtitle text={seg[4].text} voiceFrames={seg[4].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 6: Real MELO Chorus Showcase (Midnight Vinyl Stage) */}
      {seg[5] && (
        <Sequence from={seg[5].startFrame} durationInFrames={seg[5].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#0A1128" }}>
            <MidnightVinylStage
              coverSrc="brand/cover-shanhai.jpg"
              songTitle="《山海之间》"
              lyricLine="老家的山，和我现在住的这片海"
              accentGlow="rgba(217, 255, 0, 0.28)"
              caption="▶ MELO 真实生成原声 · 国风民乐"
              vertical
            />
            <TopBrandBar darkTheme />
            <Scene6Spectrum />
            <CapsuleSubtitle text={seg[5].text} voiceFrames={seg[5].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 7: 12-Track Stems DAW Panel (Cobalt Blue) */}
      {seg[6] && (
        <Sequence from={seg[6].startFrame} durationInFrames={seg[6].durationFrames}>
          <AbsoluteFill
            style={{
              background: "linear-gradient(170deg, #0D3FF2 0%, #071E7A 100%)",
            }}
          >
            <TopBrandBar darkTheme />
            <HeadlineBlock
              line1="最高 12 轨分轨"
              line2="无损 WAV / MIDI 导出"
              l1Color="#FFFFFF"
              l2Color="#D9FF00"
              top={160}
            />
            <Scene7DawPanel />
            <CapsuleSubtitle text={seg[6].text} voiceFrames={seg[6].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 8: Copyright & Commercial License (Light Gray + 3D Glass Card) */}
      {seg[7] && (
        <Sequence from={seg[7].startFrame} durationInFrames={seg[7].durationFrames}>
          <AbsoluteFill style={{ backgroundColor: "#F3F6FA" }}>
            <TopBrandBar darkTheme={false} />
            <HeadlineBlock
              line1="会员享完整版权"
              line2="发歌配乐合规商用"
              l1Color="#0A1128"
              l2Color="#0D3FF2"
              top={175}
            />
            <Scene8CopyrightCard />
            <CapsuleSubtitle text={seg[7].text} voiceFrames={seg[7].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}

      {/* SCENE 9: Brand Outro (Midnight Navy) */}
      {seg[8] && (
        <Sequence from={seg[8].startFrame} durationInFrames={seg[8].durationFrames}>
          <AbsoluteFill
            style={{
              background: "radial-gradient(circle at 50% 45%, #16285E 0%, #0A1128 75%)",
            }}
          >
            <TopBrandBar darkTheme />
            <Scene9Outro />
            <CapsuleSubtitle text={seg[8].text} voiceFrames={seg[8].voiceFrames} />
          </AbsoluteFill>
        </Sequence>
      )}
    </AbsoluteFill>
  );
};

const Scene1Sculpture: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 120], [0.92, 1.04], { extrapolateRight: "clamp" });
  const rot = interpolate(frame, [0, 120], [-4, 6]);
  return (
    <div
      style={{
        position: "absolute",
        top: 520,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <Img
        src={staticFile("art/orig07a_sculpture.jpg")}
        style={{
          width: 820,
          height: 820,
          objectFit: "contain",
          transform: `scale(${scale}) rotate(${rot}deg)`,
          borderRadius: 48,
        }}
      />
    </div>
  );
};

const Scene2Singer: React.FC = () => {
  const frame = useCurrentFrame();
  const scale = interpolate(frame, [0, 110], [1.0, 1.07]);
  return (
    <div style={{ position: "absolute", inset: 0, top: 380, overflow: "hidden" }}>
      <Img
        src={staticFile("art/orig07a_singer.jpg")}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: "center top",
          transform: `scale(${scale})`,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 140,
          background: "linear-gradient(to bottom, #D9FF00 0%, rgba(217,255,0,0) 100%)",
        }}
      />
    </div>
  );
};

const Scene3Stripes: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        top: 660,
        left: 56,
        right: 56,
        display: "flex",
        flexDirection: "column",
        gap: 28,
      }}
    >
      {Array.from({ length: 7 }).map((_, i) => {
        const w = 55 + Math.abs(Math.sin(frame * 0.14 + i * 0.8)) * 45;
        return (
          <div
            key={i}
            style={{
              height: 22,
              width: `${w}%`,
              borderRadius: 11,
              background:
                i % 2 === 0
                  ? "linear-gradient(90deg, #0D3FF2 0%, #38BDF8 100%)"
                  : "linear-gradient(90deg, #D9FF00 0%, #7CFF6B 100%)",
            }}
          />
        );
      })}
    </div>
  );
};

const Scene4Vinyl: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 14, stiffness: 130 } });
  const rot = frame * 3.5;
  return (
    <div
      style={{
        position: "absolute",
        top: 560,
        left: 0,
        right: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        transform: `scale(${enter})`,
      }}
    >
      <div
        style={{
          width: 720,
          height: 720,
          borderRadius: "50%",
          background:
            "repeating-radial-gradient(circle, #0A1128 0px, #0A1128 8px, #1B2542 9px, #0A1128 11px)",
          boxShadow: "0 30px 80px rgba(10,17,40,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: `rotate(${rot}deg)`,
        }}
      >
        <div
          style={{
            width: 240,
            height: 240,
            borderRadius: "50%",
            backgroundColor: "#D9FF00",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            border: "12px solid #0A1128",
          }}
        >
          <Img
            src={staticFile("brand/melo-app.png")}
            style={{ width: 110, height: 110, objectFit: "contain", borderRadius: 24 }}
          />
        </div>
      </div>
    </div>
  );
};

const Scene6Spectrum: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div
      style={{
        position: "absolute",
        bottom: 270,
        left: 80,
        right: 80,
        height: 110,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        gap: 8,
        zIndex: 30,
      }}
    >
      {Array.from({ length: 28 }).map((_, i) => {
        const h = 18 + Math.abs(Math.sin(frame * 0.28 + i * 0.55)) * 84;
        return (
          <div
            key={i}
            style={{
              flex: 1,
              height: h,
              borderRadius: 6,
              backgroundColor: i % 3 === 0 ? "#D9FF00" : "#38BDF8",
            }}
          />
        );
      })}
    </div>
  );
};

const Scene7DawPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const playheadPct = ((frame * 0.9) % 100);
  const formats = ["WAV 无损", "MP3", "MIDI 工程"];
  const activeFmt = Math.floor(frame / 45) % 3;

  return (
    <div
      style={{
        position: "absolute",
        top: 460,
        left: 48,
        right: 48,
        backgroundColor: "#0A1128",
        borderRadius: 36,
        padding: "32px 28px",
        border: "2px solid rgba(255,255,255,0.16)",
        boxShadow: "0 28px 70px rgba(0,0,0,0.45)",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <span style={{ fontFamily: SANS, fontSize: 28, fontWeight: 800, color: "#FFFFFF" }}>
          12 轨专业分轨工程
        </span>
        <div style={{ display: "flex", gap: 10 }}>
          {formats.map((fmt, idx) => (
            <div
              key={fmt}
              style={{
                padding: "8px 18px",
                borderRadius: 999,
                backgroundColor: idx === activeFmt ? "#D9FF00" : "rgba(255,255,255,0.1)",
                color: idx === activeFmt ? "#0A1128" : "#FFFFFF",
                fontFamily: SANS,
                fontSize: 22,
                fontWeight: 800,
              }}
            >
              {fmt}
            </div>
          ))}
        </div>
      </div>

      <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 14 }}>
        {DAW_TRACKS.map((t) => (
          <div key={t.name} style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 150,
                fontFamily: SANS,
                fontSize: 22,
                fontWeight: 700,
                color: "rgba(255,255,255,0.88)",
              }}
            >
              {t.name}
            </div>
            <div
              style={{
                flex: 1,
                height: 40,
                borderRadius: 10,
                backgroundColor: "rgba(255,255,255,0.06)",
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "0 10px",
                overflow: "hidden",
              }}
            >
              {Array.from({ length: 32 }).map((_, b) => {
                const bh = 8 + Math.abs(Math.sin(t.seed * 3.1 + b * 0.65 + frame * 0.08)) * 26;
                return (
                  <div
                    key={b}
                    style={{
                      flex: 1,
                      height: bh,
                      borderRadius: 2,
                      backgroundColor: t.color,
                      opacity: 0.9,
                    }}
                  />
                );
              })}
            </div>
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            top: -8,
            bottom: -8,
            left: `calc(164px + (100% - 164px) * ${playheadPct / 100})`,
            width: 3,
            backgroundColor: "#D9FF00",
            boxShadow: "0 0 12px #D9FF00",
          }}
        />
      </div>
    </div>
  );
};

const Scene8CopyrightCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 16, stiffness: 120 } });
  const floatY = Math.sin(frame * 0.08) * 10;
  return (
    <div
      style={{
        position: "absolute",
        top: 500,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        transform: `translateY(${floatY}px) scale(${enter})`,
      }}
    >
      <Img
        src={staticFile("art/orig07a_copyright_card.jpg")}
        style={{
          width: 860,
          height: 645,
          objectFit: "cover",
          borderRadius: 36,
          boxShadow: "0 28px 65px rgba(10,17,40,0.16)",
        }}
      />
      <div
        style={{
          marginTop: 48,
          display: "flex",
          gap: 20,
          flexWrap: "wrap",
          justifyContent: "center",
        }}
      >
        {["音乐平台发行", "社媒商用配乐", "支持版权登记"].map((item) => (
          <div
            key={item}
            style={{
              padding: "16px 30px",
              borderRadius: 999,
              backgroundColor: "#0A1128",
              color: "#D9FF00",
              fontFamily: SANS,
              fontSize: 30,
              fontWeight: 800,
            }}
          >
            {item}
          </div>
        ))}
      </div>
    </div>
  );
};

const Scene9Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        paddingBottom: 140,
        transform: `scale(${pop})`,
      }}
    >
      <div
        style={{
          width: 190,
          height: 190,
          borderRadius: 44,
          backgroundColor: "rgba(255,255,255,0.08)",
          border: "2px solid rgba(217,255,0,0.45)",
          padding: 24,
          marginBottom: 42,
        }}
      >
        <Img
          src={staticFile("brand/melo-app.png")}
          style={{ width: "100%", height: "100%", objectFit: "contain", borderRadius: 28 }}
        />
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 92,
          fontWeight: 900,
          color: "#D9FF00",
          letterSpacing: 2,
        }}
      >
        MELO 音乐
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontSize: 48,
          fontWeight: 700,
          color: "#FFFFFF",
          marginTop: 22,
          letterSpacing: 1,
        }}
      >
        你的灵感，自成一曲。
      </div>
    </div>
  );
};

// High-contrast anti-AI-slop Cover Still (supports 9:16, 16:9, 3:4, 4:3)
export const Orig07ACover: React.FC<{ episode?: Orig07Episode; ratio: CoverRatio }> = ({ ratio }) => {
  const isPortrait = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill style={{ backgroundColor: "#D9FF00" }}>
      {/* Editorial Singer Portrait */}
      <Img
        src={staticFile("art/orig07a_singer.jpg")}
        style={{
          position: "absolute",
          ...(isPortrait
            ? { bottom: 0, left: 0, width: "100%", height: "74%", objectFit: "cover", objectPosition: "center top" }
            : { right: 0, top: 0, width: "54%", height: "100%", objectFit: "cover", objectPosition: "center top" }),
        }}
      />
      {/* Smooth gradient blend into neon lime */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: isPortrait
            ? "linear-gradient(to bottom, #D9FF00 0%, #D9FF00 28%, rgba(217,255,0,0) 48%)"
            : "linear-gradient(to right, #D9FF00 0%, #D9FF00 44%, rgba(217,255,0,0) 68%)",
        }}
      />
      {/* Central Safe-Zone Bold Title — ZERO metadata jargon, ZERO extra capsules */}
      <div
        style={{
          position: "absolute",
          ...(isPortrait
            ? { top: ratio === "9:16" ? 290 : 120, left: 68, right: 68 }
            : { top: "50%", left: 88, width: "52%", transform: "translateY(-50%)" }),
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? (ratio === "9:16" ? 96 : 86) : 92,
            fontWeight: 900,
            lineHeight: 1.14,
            color: "#0A1128",
            letterSpacing: -1.5,
          }}
        >
          中文 AI 写歌
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? (ratio === "9:16" ? 96 : 86) : 92,
            fontWeight: 900,
            lineHeight: 1.16,
            color: "#0D3FF2",
            letterSpacing: -1.5,
            marginTop: 10,
          }}
        >
          别卡在这 3 关
        </div>
        <div
          style={{
            fontFamily: SANS,
            fontSize: isPortrait ? 40 : 38,
            fontWeight: 800,
            color: "#0A1128",
            marginTop: 28,
            opacity: 0.9,
          }}
        >
          咬字 · 12 分轨 · 商用版权 · MELO
        </div>
      </div>
    </AbsoluteFill>
  );
};
