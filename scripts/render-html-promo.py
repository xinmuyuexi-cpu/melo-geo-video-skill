#!/usr/bin/env python3
"""
MELO 品牌宣传片通用 HTML5/CSS3 3D 动效渲染器（Chrome Headless CDP + FFmpeg）

功能：
- 启动本地临时静态文件服务承载工作目录（scene.html + assets/ + timeline.json）
- 自动探测本机 Chrome / Chromium 并分配空闲 CDP 调试端口（支持并发横竖屏同渲）
- 支持 4 种原生画幅：landscape (1920x1080) / vertical (1080x1920) / square (1080x1080) / portrait3x4 (1080x1440)
- 支持 --check-only 关键帧与平台安全区抽检
- 正式渲染自动将干净定格海报帧烤入第 0 帧并导出独立 .jpg 封面，直出 yuv420p +faststart 全平台兼容 MP4
"""

import argparse
import asyncio
import base64
import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time

try:
    import aiohttp
    from aiohttp import web
except ImportError:
    sys.stderr.write(
        "缺少 Python 依赖 aiohttp。请先安装：python3 -m pip install aiohttp\n"
    )
    sys.exit(2)

ASPECT_PRESETS = {
    "landscape": (1920, 1080),
    "vertical": (1080, 1920),
    "square": (1080, 1080),
    "portrait3x4": (1080, 1440),
}


def find_chrome() -> str:
    env_bin = os.environ.get("GOOGLE_CHROME_BIN") or os.environ.get("CHROME_BIN")
    if env_bin and os.path.exists(env_bin):
        return env_bin
    candidates = [
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
        "/Applications/Chromium.app/Contents/MacOS/Chromium",
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
        shutil.which("google-chrome"),
        shutil.which("chromium"),
        shutil.which("chromium-browser"),
    ]
    for path in candidates:
        if path and os.path.exists(path):
            return path
    raise FileNotFoundError(
        "未找到本机 Chrome / Chromium，请安装 Google Chrome 或设置环境变量 GOOGLE_CHROME_BIN。"
    )


def find_ffmpeg() -> str:
    ff = shutil.which("ffmpeg")
    if not ff:
        raise FileNotFoundError("未找到 ffmpeg，请先执行 brew install ffmpeg 安装。")
    return ff


def pick_free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


async def start_static_server(root_dir: str):
    app = web.Application()
    app.router.add_static("/", root_dir, show_index=True)
    runner = web.AppRunner(app)
    await runner.setup()
    site = web.TCPSite(runner, "127.0.0.1", 0)
    await site.start()
    return runner, site._server.sockets[0].getsockname()[1]


def parse_samples(samples_arg: str, fps: float, total_frames: int):
    if not samples_arg:
        marks = [0.08, 0.25, 0.45, 0.65, 0.85, 0.96]
        return [
            (f"sample_{i+1}", max(0, min(total_frames - 1, int(round(total_frames * r)))))
            for i, r in enumerate(marks)
        ]
    result = []
    for raw in samples_arg.split(","):
        raw = raw.strip()
        if not raw:
            continue
        if ":" in raw:
            label, val = raw.split(":", 1)
        else:
            label, val = f"t_{raw}", raw
        if val.endswith("f"):
            f_idx = int(val[:-1])
        else:
            f_idx = int(round(float(val) * fps))
        f_idx = max(0, min(total_frames - 1, f_idx))
        result.append((label.strip(), f_idx))
    return result


async def run_render(args):
    chrome_bin = find_chrome()
    ffmpeg_bin = find_ffmpeg()

    work_dir = os.path.abspath(args.work_dir)
    timeline_path = (
        os.path.abspath(args.timeline)
        if os.path.isabs(args.timeline)
        else os.path.join(work_dir, args.timeline)
    )
    with open(timeline_path, "r", encoding="utf-8") as f:
        timeline = json.load(f)

    fps = float(timeline.get("fps", 30))
    total_frames = int(timeline["totalFrames"])
    width, height = ASPECT_PRESETS[args.mode]

    out_dir = os.path.abspath(args.out_dir) if args.out_dir else os.path.dirname(work_dir)
    os.makedirs(out_dir, exist_ok=True)
    out_mp4 = os.path.abspath(args.out_mp4) if args.out_mp4 else os.path.join(out_dir, f"promo-{args.mode}.mp4")
    out_poster = (
        os.path.abspath(args.out_poster)
        if args.out_poster
        else os.path.splitext(out_mp4)[0] + ".jpg"
    )
    audio_path = (
        os.path.abspath(args.audio)
        if os.path.isabs(args.audio)
        else os.path.join(work_dir, args.audio)
    )

    runner, http_port = await start_static_server(work_dir)
    cdp_port = pick_free_port()
    profile_dir = tempfile.mkdtemp(prefix=f"melo_promo_{args.mode}_")

    proc = subprocess.Popen(
        [
            chrome_bin,
            "--headless=new",
            f"--remote-debugging-port={cdp_port}",
            "--no-sandbox",
            "--disable-gpu-sandbox",
            f"--window-size={width},{height}",
            "--hide-scrollbars",
            "--force-device-scale-factor=1",
            f"--user-data-dir={profile_dir}",
            "about:blank",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )

    try:
        ws_url = None
        for _ in range(60):
            try:
                async with aiohttp.ClientSession() as sess:
                    async with sess.get(f"http://127.0.0.1:{cdp_port}/json") as r:
                        for tab in await r.json():
                            if tab.get("type") == "page":
                                ws_url = tab["webSocketDebuggerUrl"]
                                break
                if ws_url:
                    break
            except Exception:
                await asyncio.sleep(0.2)
        if not ws_url:
            raise RuntimeError("Chrome CDP 未能按时启动，请检查本机 Chrome 状态。")

        async with aiohttp.ClientSession() as sess:
            async with sess.ws_connect(ws_url, max_msg_size=64 * 1024 * 1024) as ws:
                cid = 0

                async def send(method, params=None):
                    nonlocal cid
                    cid += 1
                    my_id = cid
                    await ws.send_json({"id": my_id, "method": method, "params": params or {}})
                    while True:
                        msg = await ws.receive_json()
                        if msg.get("id") == my_id:
                            if "error" in msg:
                                raise RuntimeError(f"CDP {method}: {msg['error']}")
                            return msg.get("result", {})

                await send("Page.enable")
                await send("Runtime.enable")
                await send(
                    "Emulation.setDeviceMetricsOverride",
                    {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": False},
                )
                await send("Page.navigate", {"url": f"http://127.0.0.1:{http_port}/{args.html}"})
                await asyncio.sleep(1.2)
                await send(
                    "Runtime.evaluate",
                    {
                        "expression": """
                        (async () => {
                          await document.fonts.ready;
                          await Promise.all(Array.from(document.images).map(img =>
                            img.complete ? Promise.resolve() : new Promise(r => { img.onload = r; img.onerror = r; })
                          ));
                        })()
                        """,
                        "awaitPromise": True,
                        "returnByValue": True,
                    },
                )

                tl_json = json.dumps(timeline, ensure_ascii=False)
                init_fn = args.init_fn
                render_fn = args.render_fn

                if args.check_only:
                    chk_dir = os.path.join(work_dir, f"check_{args.mode}")
                    os.makedirs(chk_dir, exist_ok=True)
                    samples = parse_samples(args.samples, fps, total_frames)
                    show_safe = args.show_safe_zone or (args.mode in ("vertical", "portrait3x4"))
                    for label, f_idx in samples:
                        await send(
                            "Runtime.evaluate",
                            {
                                "expression": (
                                    f"window.{init_fn}({tl_json}, {json.dumps(args.mode)}, {json.dumps(show_safe)}); "
                                    f"window.{render_fn}({f_idx});"
                                )
                            },
                        )
                        await asyncio.sleep(0.05)
                        shot = await send("Page.captureScreenshot", {"format": "png"})
                        out_p = os.path.join(chk_dir, f"{label}_f{f_idx}.png")
                        with open(out_p, "wb") as f:
                            f.write(base64.b64decode(shot["data"]))
                        print(f"[CHECK {args.mode}] {out_p}", flush=True)
                    return

                if not os.path.exists(audio_path):
                    raise FileNotFoundError(f"找不到混音音频母带：{audio_path}")

                await send(
                    "Runtime.evaluate",
                    {"expression": f"window.{init_fn}({tl_json}, {json.dumps(args.mode)}, false);"},
                )

                poster_idx = (
                    total_frames + args.poster_frame
                    if args.poster_frame < 0
                    else args.poster_frame
                )
                poster_idx = max(0, min(total_frames - 1, poster_idx))
                await send("Runtime.evaluate", {"expression": f"window.{render_fn}({poster_idx});"})
                poster_bytes = base64.b64decode(
                    (await send("Page.captureScreenshot", {"format": "png"}))["data"]
                )
                poster_png = os.path.join(work_dir, f"poster_{args.mode}.png")
                with open(poster_png, "wb") as f:
                    f.write(poster_bytes)
                subprocess.run(
                    [ffmpeg_bin, "-y", "-i", poster_png, "-q:v", "2", out_poster],
                    check=True,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.DEVNULL,
                )

                ff_cmd = [
                    ffmpeg_bin,
                    "-y",
                    "-f", "image2pipe",
                    "-vcodec", "png",
                    "-framerate", str(fps),
                    "-i", "-",
                    "-i", audio_path,
                    "-map", "0:v:0",
                    "-map", "1:a:0",
                    "-c:v", "libx264",
                    "-preset", args.preset,
                    "-crf", str(args.crf),
                    "-pix_fmt", "yuv420p",
                    "-movflags", "+faststart",
                    "-c:a", "aac",
                    "-b:a", "192k",
                    "-shortest",
                    out_mp4,
                ]
                ff = subprocess.Popen(
                    ff_cmd,
                    stdin=subprocess.PIPE,
                    stdout=subprocess.DEVNULL,
                    stderr=subprocess.PIPE,
                )

                t0 = time.time()
                for f_idx in range(total_frames):
                    if f_idx == 0 and args.bake_poster_frame0:
                        ff.stdin.write(poster_bytes)
                        continue
                    await send("Runtime.evaluate", {"expression": f"window.{render_fn}({f_idx});"})
                    shot = await send("Page.captureScreenshot", {"format": "png"})
                    ff.stdin.write(base64.b64decode(shot["data"]))
                    if f_idx % 120 == 0:
                        print(
                            f"[promo {args.mode}] frame {f_idx}/{total_frames} ({time.time() - t0:.1f}s)",
                            flush=True,
                        )

                ff.stdin.close()
                err = ff.stderr.read().decode(errors="ignore")
                rc = ff.wait()
                if rc != 0:
                    raise RuntimeError(f"ffmpeg failed ({rc}): {err[-600:]}")
                print(
                    json.dumps(
                        {
                            "ok": True,
                            "mode": args.mode,
                            "width": width,
                            "height": height,
                            "fps": fps,
                            "frames": total_frames,
                            "elapsedSec": round(time.time() - t0, 1),
                            "mp4": out_mp4,
                            "poster": out_poster,
                        },
                        ensure_ascii=False,
                    ),
                    flush=True,
                )
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=3)
        except Exception:
            proc.kill()
        await runner.cleanup()
        shutil.rmtree(profile_dir, ignore_errors=True)


def build_parser():
    p = argparse.ArgumentParser(description="MELO 官方品牌宣传片 HTML5 3D 动效通用渲染器")
    p.add_argument("--work-dir", required=True, help="包含 scene.html、timeline.json、assets/ 与音频的工作目录")
    p.add_argument("--mode", default="landscape", choices=list(ASPECT_PRESETS.keys()), help="输出画幅预设")
    p.add_argument("--html", default="scene.html", help="相对 work-dir 的入口 HTML 文件名")
    p.add_argument("--timeline", default="timeline.json", help="时间轴 JSON 路径（相对 work-dir 或绝对路径）")
    p.add_argument("--audio", default="audio_master.m4a", help="混音音频母带路径（相对 work-dir 或绝对路径）")
    p.add_argument("--out-dir", default="", help="输出目录（默认为 work-dir 上级目录）")
    p.add_argument("--out-mp4", default="", help="成片 MP4 完整输出路径")
    p.add_argument("--out-poster", default="", help="封面 JPG 完整输出路径")
    p.add_argument("--poster-frame", type=int, default=-8, help="封面采样帧索引（负数表示倒数第 N 帧，默认 -8）")
    p.add_argument("--no-bake-poster-frame0", dest="bake_poster_frame0", action="store_false", help="不在第 0 帧烤入海报封面")
    p.add_argument("--check-only", action="store_true", help="仅渲染关键帧与安全区静态抽检图，不合成视频")
    p.add_argument("--samples", default="", help="抽检采样点，如 hook:1.5,click:5.2,finale:22.5 或 45f")
    p.add_argument("--show-safe-zone", action="store_true", help="抽检时强制叠加平台安全区参考带")
    p.add_argument("--init-fn", default="initPromo", help="页面初始化全局函数名（默认 initPromo，兼容 initBrag）")
    p.add_argument("--render-fn", default="renderFrame", help="页面逐帧渲染全局函数名（默认 renderFrame）")
    p.add_argument("--crf", type=int, default=18, help="H.264 编码质量 CRF（默认 18）")
    p.add_argument("--preset", default="medium", help="x264 编码预设（默认 medium）")
    p.add_argument("--self-check", action="store_true", help="仅检测本机 Chrome / ffmpeg / aiohttp 环境是否就绪")
    return p


def main():
    parser = build_parser()
    if "--self-check" in sys.argv:
        info = {
            "ok": True,
            "chrome": find_chrome(),
            "ffmpeg": find_ffmpeg(),
            "python": sys.executable,
            "aiohttp": aiohttp.__version__,
        }
        print(json.dumps(info, ensure_ascii=False))
        return
    args = parser.parse_args()
    asyncio.run(run_render(args))


if __name__ == "__main__":
    main()
