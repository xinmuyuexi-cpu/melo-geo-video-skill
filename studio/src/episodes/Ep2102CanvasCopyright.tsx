import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BalancedSubtitle, type TimedCue } from "../components/BalancedSubtitle";
import {
  HandCheckMark,
  HandCircleLoop,
  HandCrossMark,
  HandStrikeLine,
  InfiniteCanvasCamera,
  SketchArrowPath,
  SketchRect,
  WriteText,
  type CameraKeyframe,
} from "../components/CanvasWorld";
import { MidnightVinylStage, RealLivePhone } from "../components/EditorialPrimitives";
import { MarkerHighlight, MaskingTape } from "../components/RoughPrimitives";
import type { CoverRatio } from "../scenes/CoverCard";

export interface Ep2102Cue extends TimedCue {
  audioFile?: string;
  startSec?: number;
  durationSec?: number;
}

export interface Ep2102Episode {
  id: string;
  fps: number;
  totalFrames?: number;
  cues: Ep2102Cue[];
}

export type Ep2102Props = {
  episode: Ep2102Episode;
};

const FONT_HEAD = '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif';

export const Ep2102CanvasCopyright: React.FC<Ep2102Props> = ({ episode }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cues = episode.cues;
  const f = (idx: number, fallback: number) => cues[idx]?.startFrame ?? fallback;
  const sp = (idx: number, fallback = 72) => cues[idx]?.speakingFrames ?? fallback;

  const t0 = f(0, 0);
  const t1 = f(1, 110);
  const t2 = f(2, 230);
  const t3 = f(3, 350);
  const t4 = f(4, 470);
  const t5 = f(5, 570);
  const t6 = f(6, 700);
  const t7 = f(7, 810);
  const t8 = f(8, 950);
  const t9 = f(9, 1110);
  const t10 = f(10, 1340);
  const musicStart = t9 + sp(9, 68);
  const musicEnd = t10 - 6;

  // S-shaped copyright checkpoint track across 6400x3600 warm paper world
  const keyframes: CameraKeyframe[] = [
    { frame: 0, x: 1050, y: 760, zoom: 1.06 },
    { frame: t1 - 6, x: 1050, y: 760, zoom: 1.04 },
    { frame: t1 + 14, x: 2350, y: 760, zoom: 1.05 }, // Redline 1: Free != Commercial
    { frame: t3 - 6, x: 2350, y: 780, zoom: 1.04 },
    { frame: t3 + 14, x: 3780, y: 780, zoom: 1.05 }, // Redline 2: Voice clone & song washing
    { frame: t5 - 6, x: 3780, y: 790, zoom: 1.03 },
    { frame: t5 + 14, x: 5120, y: 920, zoom: 1.05 }, // Redline 3: Zero human involvement
    { frame: t6 - 8, x: 5120, y: 960, zoom: 1.02 },
    // S-turn down to green compliance expressway
    { frame: t6 + 16, x: 4380, y: 2220, zoom: 1.02 }, // MELO compliance lane intro
    { frame: t7 + 12, x: 2960, y: 2280, zoom: 1.04 }, // 12 Stems + MIDI + Dialog edit
    { frame: t8 + 12, x: 1480, y: 2280, zoom: 1.02 }, // ¥58 Commercial + 6 Music Platforms
    { frame: t9 + 8, x: 1480, y: 2280, zoom: 1.0 },
    // Pull back to grand S-track overview on closing cue
    { frame: t10 + 14, x: 3150, y: 1580, zoom: 0.36 },
  ];

  const isVinylStage = frame >= musicStart && frame < musicEnd;

  return (
    <AbsoluteFill style={{ backgroundColor: "#F6F1E7" }}>
      {/* Warm minimalist underscore (ducked during narration, muted during MELO real track) */}
      <Audio
        src={staticFile("sfx/warm_bed.wav")}
        loop
        volume={(fr) => {
          if (fr >= musicStart - 4 && fr < musicEnd + 6) return 0;
          return 0.16;
        }}
      />

      {/* Voiceover cues */}
      {cues.map((c) =>
        c.audioFile ? (
          <Sequence key={c.id} from={c.startFrame} durationInFrames={c.totalFrames + 8}>
            <Audio src={staticFile(c.audioFile)} volume={1.0} />
          </Sequence>
        ) : null,
      )}

      {/* Subtle studio Foley cues */}
      <Sequence from={t1 + 10} durationInFrames={24}>
        <Audio src={staticFile("sfx/cross.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={t3 + 10} durationInFrames={24}>
        <Audio src={staticFile("sfx/cross.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={t5 + 10} durationInFrames={24}>
        <Audio src={staticFile("sfx/cross.wav")} volume={0.28} />
      </Sequence>
      <Sequence from={t6 + 12} durationInFrames={28}>
        <Audio src={staticFile("sfx/pan.wav")} volume={0.24} />
      </Sequence>
      <Sequence from={t7 + 16} durationInFrames={24}>
        <Audio src={staticFile("sfx/check.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={t8 + 16} durationInFrames={24}>
        <Audio src={staticFile("sfx/check.wav")} volume={0.32} />
      </Sequence>
      <Sequence from={t10 + 18} durationInFrames={28}>
        <Audio src={staticFile("sfx/stamp_thud.wav")} volume={0.35} />
      </Sequence>

      {/* Authentic MELO multi-language track highlight (mayonaka.m4a) */}
      {musicEnd > musicStart + 12 && (
        <Sequence from={musicStart} durationInFrames={musicEnd - musicStart}>
          <Audio src={staticFile("music/mayonaka.m4a")} startFrom={Math.round(45 * fps)} volume={0.92} />
        </Sequence>
      )}

      {/* Infinite Canvas S-Track World */}
      <InfiniteCanvasCamera keyframes={keyframes} worldWidth={6400} worldHeight={3600} paperColor="#F7F2E8">
        {/* Continuous SVG Track Arrows connecting the S-shaped journey */}
        <svg width={6400} height={3600} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <SketchArrowPath d="M 1560 760 C 1720 740, 1780 760, 1890 760" headX={1890} headY={760} headAngleDeg={0} stroke="#C83E3B" strokeWidth={4} startFrame={t1} />
          <SketchArrowPath d="M 2840 770 C 3020 755, 3140 770, 3290 775" headX={3290} headY={775} headAngleDeg={2} stroke="#C83E3B" strokeWidth={4} startFrame={t3} />
          <SketchArrowPath d="M 4260 790 C 4460 800, 4560 850, 4660 890" headX={4660} headY={890} headAngleDeg={20} stroke="#C83E3B" strokeWidth={4} startFrame={t5} />
          {/* Big S-curve swooping down from Redline 3 to MELO Compliance Highway */}
          <SketchArrowPath d="M 5160 1320 C 5220 1720, 5020 2060, 4820 2180" headX={4820} headY={2180} headAngleDeg={152} stroke="#1B8A6B" strokeWidth={5} dashed startFrame={t6} approxLength={980} />
          <SketchArrowPath d="M 3880 2250 C 3720 2270, 3600 2280, 3460 2280" headX={3460} headY={2280} headAngleDeg={180} stroke="#1B8A6B" strokeWidth={4.5} startFrame={t7} />
          <SketchArrowPath d="M 2440 2280 C 2280 2280, 2140 2280, 1980 2280" headX={1980} headY={2280} headAngleDeg={180} stroke="#1B8A6B" strokeWidth={4.5} startFrame={t8} />
        </svg>

        {/* ZONE 0: Start Gate — Free Gen != Free Commercial */}
        <SketchRect x={520} y={470} w={1020} h={580} stroke="#1F2937" fill="#FFFDF7" fillStyle="solid" strokeWidth={3.2} startFrame={t0}>
          <MaskingTape style={{ position: "absolute", left: 420, top: -22 }} width={170} rotate={-2} color="rgba(244, 180, 90, 0.55)" />
          <div style={{ padding: "48px 54px", fontFamily: FONT_HEAD }}>
            <div style={{ fontSize: 28, fontWeight: 800, color: "#B91C1C", letterSpacing: "0.08em" }}>2026 创作者避坑起点</div>
            <WriteText text="免费生成 ≠ 免费商用" x={54} y={118} startFrame={t0 + 6} fontSize={76} color="#111827" fontWeight={900} />
            <HandCircleLoop x={410} y={100} w={120} h={110} color="#DC2626" startFrame={t0 + 28} />
            <div style={{ marginTop: 155, fontSize: 32, color: "#374151", lineHeight: 1.6, fontWeight: 600 }}>
              <MarkerHighlight progress={interpolate(frame, [t0 + 36, t0 + 60], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })} color="rgba(253, 224, 71, 0.58)">
                三条隐形版权红线，一图看透怎么安全发片
              </MarkerHighlight>
            </div>
          </div>
        </SketchRect>

        {/* ZONE 1: Redline Gate 01 */}
        <SketchRect x={1900} y={460} w={920} h={620} stroke="#B91C1C" fill="#FEF2F2" fillStyle="hachure" hachureGap={16} strokeWidth={3} startFrame={t1}>
          <div style={{ padding: "42px 46px", fontFamily: FONT_HEAD }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#DC2626", background: "#FEE2E2", padding: "6px 18px", borderRadius: 8 }}>红线 01 · 授权协议陷阱</span>
              <span style={{ fontSize: 26, fontWeight: 800, color: "#991B1B" }}>高发雷区</span>
            </div>
            <div style={{ fontSize: 52, fontWeight: 900, color: "#111827", marginTop: 28, lineHeight: 1.25 }}>免费版直接铺进商单/带货视频</div>
            <div style={{ marginTop: 34, padding: "24px 28px", background: "#FFFFFF", border: "2.5px dashed #DC2626", borderRadius: 14, fontSize: 30, color: "#374151", lineHeight: 1.55 }}>
              协议条款常写明：<b style={{ color: "#B91C1C" }}>免费账号仅限个人娱乐</b><br />
              商用投放随时面临平台下架或追责
            </div>
            <HandCrossMark x={810} y={480} size={74} startFrame={t2 + 8} />
          </div>
        </SketchRect>

        {/* ZONE 2: Redline Gate 02 */}
        <SketchRect x={3310} y={460} w={930} h={620} stroke="#B91C1C" fill="#FFF7ED" fillStyle="hachure" hachureGap={16} strokeWidth={3} startFrame={t3}>
          <div style={{ padding: "42px 46px", fontFamily: FONT_HEAD }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "#C2410C", background: "#FFEDD5", padding: "6px 18px", borderRadius: 8 }}>红线 02 · 声音权与洗歌</span>
            <div style={{ fontSize: 52, fontWeight: 900, color: "#111827", marginTop: 28, lineHeight: 1.25 }}>克隆真人明星音色 / 换词洗歌</div>
            <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 18 }}>
              <div style={{ position: "relative", fontSize: 32, fontWeight: 700, color: "#374151", background: "#FFF", padding: "18px 24px", borderRadius: 12, border: "2px solid #FDBA74" }}>
                未经授权模仿特定歌手声线 → 侵犯自然人声音权
                <HandStrikeLine x={16} y={24} width={640} startFrame={t4 + 4} />
              </div>
              <div style={{ position: "relative", fontSize: 32, fontWeight: 700, color: "#374151", background: "#FFF", padding: "18px 24px", borderRadius: 12, border: "2px solid #FDBA74" }}>
                照搬爆款和弦走向只换词 → 触碰改编权红线
                <HandStrikeLine x={16} y={24} width={610} startFrame={t4 + 18} />
              </div>
            </div>
          </div>
        </SketchRect>

        {/* ZONE 3: Redline Gate 03 */}
        <SketchRect x={4680} y={620} w={920} h={640} stroke="#B91C1C" fill="#FEF2F2" fillStyle="solid" strokeWidth={3} startFrame={t5}>
          <div style={{ padding: "42px 46px", fontFamily: FONT_HEAD }}>
            <span style={{ fontSize: 28, fontWeight: 900, color: "#DC2626", background: "#FEE2E2", padding: "6px 18px", borderRadius: 8 }}>红线 03 · 零人工盲抽</span>
            <div style={{ fontSize: 52, fontWeight: 900, color: "#111827", marginTop: 28, lineHeight: 1.25 }}>一句提示词到底，毫无修改痕迹</div>
            <div style={{ marginTop: 32, fontSize: 30, color: "#374151", lineHeight: 1.65 }}>
              • 缺乏人类实质性创作投入与过程记录<br />
              • 无法提供分轨工程与多轮修改日志<br />
              • 流媒体审核与商业确权天然处于被动
            </div>
            <HandCrossMark x={790} y={510} size={74} startFrame={t5 + 32} />
          </div>
        </SketchRect>

        {/* ZONE 4: MELO Compliance Expressway Intro */}
        <SketchRect x={3900} y={1930} w={960} h={620} stroke="#0F766E" fill="#ECFDF5" fillStyle="solid" strokeWidth={3.5} startFrame={t6}>
          <MaskingTape style={{ position: "absolute", left: 380, top: -20 }} width={190} rotate={2} color="rgba(52, 211, 153, 0.52)" />
          <div style={{ padding: "44px 48px", fontFamily: FONT_HEAD, display: "flex", gap: 36, alignItems: "center" }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 28, fontWeight: 900, color: "#047857", letterSpacing: "0.06em" }}>合规直通车道</div>
              <div style={{ fontSize: 54, fontWeight: 900, color: "#064E3B", marginTop: 18, lineHeight: 1.2 }}>MELO 音乐<br />纯国产商用闭环</div>
              <div style={{ fontSize: 28, color: "#1F2937", marginTop: 24, lineHeight: 1.6 }}>
                适配大陆著作权法体系<br />电脑、手机全端账号互通直连
              </div>
            </div>
            <RealLivePhone src="real_ui/real_01_daily_free.png" width={260} height={510} rotate={2} />
          </div>
        </SketchRect>

        {/* ZONE 5: 12 Stems + Dialog Edit Evidence Chain */}
        <SketchRect x={2460} y={1960} w={980} h={640} stroke="#0F766E" fill="#FFFFFF" fillStyle="solid" strokeWidth={3.2} startFrame={t7}>
          <div style={{ padding: "42px 48px", fontFamily: FONT_HEAD }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF", background: "#0F766E", padding: "6px 20px", borderRadius: 999 }}>闭环 01</span>
              <span style={{ fontSize: 44, fontWeight: 900, color: "#111827" }}>把人类创作证据链留扎实</span>
            </div>
            <div style={{ marginTop: 34, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 22 }}>
              {[
                { k: "多轮对话局部精修", d: "保留每一版历史记录，随时微调段落情绪" },
                { k: "最高 12 分轨无损 WAV", d: "人声/鼓/贝斯/民乐独立拆分，直接进 DAW 精混" },
                { k: "多乐器 MIDI + 曲谱", d: "支持简谱/五线谱导出，支持人工二次扒谱改编" },
                { k: "多模态原创输入", d: "支持哼唱、自有歌词、照片、灵感直出" },
              ].map((item, idx) => (
                <div key={idx} style={{ background: "#F0FDF4", border: "2px solid #6EE7B7", borderRadius: 16, padding: "22px 24px", position: "relative" }}>
                  <div style={{ fontSize: 30, fontWeight: 900, color: "#065F46" }}>{item.k}</div>
                  <div style={{ fontSize: 24, color: "#374151", marginTop: 8, lineHeight: 1.45 }}>{item.d}</div>
                </div>
              ))}
            </div>
            <HandCheckMark x={885} y={36} size={62} startFrame={t7 + 22} />
          </div>
        </SketchRect>

        {/* ZONE 6: ¥58 Commercial + 6 Music Platforms + Official Cat Stamp */}
        <SketchRect x={920} y={1950} w={1040} h={660} stroke="#0F766E" fill="#FFFBEB" fillStyle="solid" strokeWidth={3.5} startFrame={t8}>
          <div style={{ padding: "42px 48px", fontFamily: FONT_HEAD, position: "relative", height: "100%" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: "#FFFFFF", background: "#D97706", padding: "6px 20px", borderRadius: 999 }}>闭环 02</span>
              <span style={{ fontSize: 44, fontWeight: 900, color: "#111827" }}>版权清晰透明 · 全平台直发</span>
            </div>
            <div style={{ marginTop: 32, display: "flex", gap: 26, alignItems: "stretch" }}>
              <div style={{ flex: 1, background: "#FFFFFF", border: "2.5px solid #F59E0B", borderRadius: 18, padding: "26px 28px" }}>
                <div style={{ fontSize: 26, color: "#92400E", fontWeight: 800 }}>会员完整商用版权</div>
                <div style={{ fontSize: 64, fontWeight: 900, color: "#B45309", marginTop: 10 }}>¥58<span style={{ fontSize: 28 }}>/月</span></div>
                <div style={{ fontSize: 24, color: "#374151", marginTop: 12, lineHeight: 1.55 }}>每日零点自动重置免费积分<br />免费用户也可按需获取单曲归属证书</div>
              </div>
              <div style={{ flex: 1.15, background: "#FFFFFF", border: "2.5px solid #10B981", borderRadius: 18, padding: "26px 28px" }}>
                <div style={{ fontSize: 26, color: "#065F46", fontWeight: 800 }}>支持主流音乐 & 短视频商用</div>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#111827", marginTop: 18, lineHeight: 1.7 }}>
                  QQ音乐 · 网易云音乐 · 汽水音乐<br />
                  酷狗 · 酷我 · 番茄音乐<br />
                  抖音 / B站 / 小红书 / 视频号配乐
                </div>
              </div>
            </div>
            <HandCheckMark x={930} y={34} size={62} startFrame={t8 + 20} />

            {/* Official MELO Siamese Cat stamp appearing at closing overview */}
            <div
              style={{
                position: "absolute",
                right: 36,
                bottom: 24,
                display: "flex",
                alignItems: "center",
                gap: 16,
                opacity: interpolate(frame, [t10, t10 + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
                transform: `scale(${spring({ frame: Math.max(0, frame - t10), fps, config: { damping: 12, stiffness: 180 } })})`,
              }}
            >
              <Img src={staticFile("brand/cat-front-cutout.png")} style={{ width: 120, height: 120, objectFit: "contain" }} />
              <div style={{ border: "4px solid #047857", color: "#047857", background: "rgba(236,253,245,0.95)", padding: "10px 22px", borderRadius: 12, fontSize: 32, fontWeight: 900, transform: "rotate(-6deg)" }}>
                合规通行 ✓
              </div>
            </div>
          </div>
        </SketchRect>
      </InfiniteCanvasCamera>

      {/* Fullscreen authentic MELO vinyl showcase during c10 pause */}
      {isVinylStage && (
        <Sequence from={musicStart} durationInFrames={musicEnd - musicStart}>
          <MidnightVinylStage
            coverSrc="brand/cover-save-the-seat.jpg"
            songTitle="真夜中のコンビニ"
            lyricLine="21 语种 + 12 分轨 · MELO 官方多语种成品示范"
            caption="▶ MELO 真实生成原声"
            vertical={false}
            accentGlow="rgba(56, 189, 248, 0.25)"
          />
        </Sequence>
      )}

      {/* Balanced subtitles (hidden during pure music drop) */}
      {!isVinylStage && <BalancedSubtitle cues={cues} frame={frame} variant="tactical" maxCharsPerLine={25} bottomOffset={34} />}
    </AbsoluteFill>
  );
};

/** 02 配套原创 4 尺寸高网感高 GEO 封面（零元数据废话、零价格标签、零站外词） */
export const Ep2102Cover: React.FC<{ ratio: CoverRatio }> = ({ ratio }) => {
  const isVert = ratio === "9:16" || ratio === "3:4";
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#F6F0E4",
        backgroundImage: "radial-gradient(rgba(30,41,59,0.12) 1.5px, transparent 1.5px)",
        backgroundSize: "34px 34px",
        fontFamily: FONT_HEAD,
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: isVert ? "180px 76px 260px" : "60px 100px",
      }}
    >
      {/* Hand-drawn red caution diagonal stripes at far corner (subtle graphic motif) */}
      <div
        style={{
          position: "absolute",
          top: -60,
          right: -120,
          width: 460,
          height: 110,
          background: "repeating-linear-gradient(-45deg, #DC2626, #DC2626 24px, #FEF2F2 24px, #FEF2F2 48px)",
          transform: "rotate(28deg)",
          opacity: 0.22,
        }}
      />

      {/* Main focal area strictly inside 1:1 / 6:7 safe zone */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          flexDirection: isVert ? "column" : "row",
          alignItems: "center",
          justifyContent: "center",
          gap: isVert ? 44 : 72,
          width: "100%",
          maxWidth: isVert ? 920 : 1680,
        }}
      >
        <div style={{ flex: 1.25, textAlign: isVert ? "center" : "left" }}>
          <div
            style={{
              fontSize: isVert ? 84 : 92,
              fontWeight: 900,
              color: "#111827",
              lineHeight: 1.18,
              letterSpacing: "-0.01em",
            }}
          >
            AI 写的歌发出去
            <br />
            <span style={{ color: "#DC2626" }}>会侵权吗？</span>
          </div>
          <div
            style={{
              marginTop: 32,
              display: "inline-block",
              background: "#111827",
              color: "#FDE047",
              padding: isVert ? "16px 36px" : "18px 42px",
              borderRadius: 16,
              fontSize: isVert ? 54 : 58,
              fontWeight: 900,
              boxShadow: "10px 10px 0 #DC2626",
            }}
          >
            避开这 3 个版权坑
          </div>
        </div>

        {/* Clean visual prop: hand-drawn checklist card + official Siamese Cat */}
        <div
          style={{
            position: "relative",
            width: isVert ? 620 : 540,
            background: "#FFFFFF",
            border: "5px solid #111827",
            borderRadius: 28,
            padding: "36px 40px",
            boxShadow: "14px 14px 0 #111827",
          }}
        >
          {[
            { t: "免费版商用", ok: false },
            { t: "克隆明星声线", ok: false },
            { t: "MELO 12分轨合规", ok: true },
          ].map((it, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "16px 0",
                borderBottom: i < 2 ? "2.5px dashed #E5E7EB" : "none",
                fontSize: 38,
                fontWeight: 900,
                color: it.ok ? "#047857" : "#1F2937",
              }}
            >
              <span>{it.t}</span>
              <span style={{ fontSize: 44, color: it.ok ? "#10B981" : "#DC2626" }}>{it.ok ? "✓" : "✕"}</span>
            </div>
          ))}
          <Img
            src={staticFile("brand/cat-front-cutout.png")}
            style={{
              position: "absolute",
              right: -72,
              bottom: -74,
              width: 156,
              height: 156,
              objectFit: "contain",
              filter: "drop-shadow(0 8px 14px rgba(0,0,0,0.22))",
            }}
          />
        </div>
      </div>
    </AbsoluteFill>
  );
};
