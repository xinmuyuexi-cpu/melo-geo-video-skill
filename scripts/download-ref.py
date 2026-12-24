#!/Users/ziqing/tools/TikTokDownloader/.venv/bin/python
"""
MELO GEO 全平台零插件、免登录参考片统一下载器。
支持平台：
  - 抖音（v.douyin.com / douyin.com / 整段 App 分享口令） -> 零 Cookie 公开分享页引擎 + TikTokDownloader v5.8 兜底
  - 小红书（xiaohongshu.com / xhslink.com / 分享口令） -> 零 Cookie 公开页解析器（视频 + 图文原图）+ yt-dlp 兜底
  - B站（bilibili.com / b23.tv） -> yt-dlp + ffmpeg 自动合流 MP4
  - 快手 / YouTube / TikTok / X(Twitter) / Instagram 等主流站点 -> yt-dlp + ffmpeg

特点：
  - 零浏览器插件、零主账号 Cookie，物理隔离账号环境，无封号风控隐患。
  - 支持 --meta-only 模式（仅取标题、简介、标签与时长，用于借选题而不下载视频文件）。

用法示例:
  /Users/ziqing/tools/TikTokDownloader/.venv/bin/python \
    /Users/ziqing/melo-geo-video-skill/scripts/download-ref.py "<任意平台链接或分享口令>"
"""

import argparse
import asyncio
import json
import os
import re
import subprocess
import sys
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
TTD_VENV_BIN = Path("/Users/ziqing/tools/TikTokDownloader/.venv/bin")
YT_DLP_BIN = TTD_VENV_BIN / "yt-dlp"
FFMPEG_DIR = "/Users/ziqing/.local/bin"

sys.path.insert(0, str(SCRIPT_DIR))
from curl_cffi.requests import AsyncSession

DESKTOP_UA = (
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
    "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
)


def sanitize_filename(name: str, max_len: int = 44) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|\r\n\t]+', "_", name or "").strip(" ._")
    cleaned = re.sub(r"\s+", " ", cleaned)
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len].rstrip(" ._")
    return cleaned or "ref_media"


def extract_first_url(text: str) -> str:
    m = re.search(r"https?://[^\s\"'<>，。！？、）】\]]+", text)
    return m.group(0) if m else text.strip()


def detect_platform(text: str) -> str:
    low = text.lower()
    if any(k in low for k in ("douyin.com", "iesdouyin.com")) or re.fullmatch(r"\d{15,21}", text.strip()):
        return "douyin"
    if any(k in low for k in ("xiaohongshu.com", "xhslink.com")):
        return "xiaohongshu"
    if any(k in low for k in ("bilibili.com", "b23.tv")):
        return "bilibili"
    if any(k in low for k in ("youtube.com", "youtu.be")):
        return "youtube"
    if "tiktok.com" in low:
        return "tiktok"
    if "kuaishou.com" in low:
        return "kuaishou"
    if any(k in low for k in ("x.com", "twitter.com")):
        return "x"
    if "instagram.com" in low:
        return "instagram"
    return "generic"


async def handle_douyin(link: str, out_dir: Path, meta_only: bool, cookie: str | None) -> dict:
    # 复用已验证的 download-douyin.py 双引擎
    cmd = [
        str(TTD_VENV_BIN / "python"),
        str(SCRIPT_DIR / "download-douyin.py"),
        link,
        "--out",
        str(out_dir),
    ]
    if meta_only:
        cmd.append("--meta-only")
    if cookie:
        cmd.extend(["--cookie", cookie])
    proc = subprocess.run(cmd, capture_output=True, text=True)
    stdout = proc.stdout.strip()
    # 取最后一段完整 JSON
    idx = stdout.rfind("\n{")
    json_str = stdout[idx + 1 :] if idx >= 0 else stdout
    try:
        data = json.loads(json_str)
    except Exception:
        data = {
            "ok": False,
            "engine": "download-douyin",
            "items": [],
            "saved_files": [],
            "errors": [proc.stderr.strip() or stdout or f"exit={proc.returncode}"],
        }
    data["platform"] = "douyin"
    return data


async def handle_xiaohongshu(text: str, out_dir: Path, meta_only: bool) -> dict:
    """小红书零 Cookie 公开页解析器（自动跟短链 + 解析 __INITIAL_STATE__ 视频/图文）。"""
    out_dir.mkdir(parents=True, exist_ok=True)
    url = extract_first_url(text)
    res = {
        "ok": False,
        "platform": "xiaohongshu",
        "engine": "xhs-public-no-cookie",
        "url": url,
        "items": [],
        "saved_files": [],
        "errors": [],
    }

    async with AsyncSession(impersonate="chrome") as client:
        try:
            r = await client.get(
                url,
                headers={
                    "User-Agent": DESKTOP_UA,
                    "Accept-Language": "zh-CN,zh;q=0.9",
                    "Referer": "https://www.xiaohongshu.com/",
                },
                timeout=20,
                allow_redirects=True,
            )
            final_url = str(r.url)
        except Exception as e:
            res["errors"].append(f"小红书页面请求失败: {e}")
            return res

        # 提取 window.__INITIAL_STATE__
        m = re.search(r"window\.__INITIAL_STATE__\s*=\s*(\{.*?\})\s*</script>", r.text, re.S)
        if not m:
            res["errors"].append(
                "未能在小红书公开页读取 __INITIAL_STATE__（可能缺少 xsec_token、链接已失效或触发公开页访问限制）"
            )
            return res

        raw_json = m.group(1).replace(":undefined", ":null").replace(",undefined", ",null")
        try:
            state = json.loads(raw_json)
        except Exception as e:
            res["errors"].append(f"解析 __INITIAL_STATE__ 失败: {e}")
            return res

        note_map = (state.get("note") or {}).get("noteDetailMap") or {}
        note_obj = None
        for v in note_map.values():
            if isinstance(v, dict) and v.get("note"):
                note_obj = v["note"]
                break

        if not note_obj:
            res["errors"].append("公开页未返回笔记详情（可能笔记已删除或需要完整分享链接含 xsec_token）")
            return res

        note_id = note_obj.get("noteId") or ""
        title = (note_obj.get("title") or "").strip()
        desc = (note_obj.get("desc") or "").strip()
        author = ((note_obj.get("user") or {}).get("nickname")) or ""
        note_type = note_obj.get("type") or "normal"
        tags = [t.get("name") for t in (note_obj.get("tagList") or []) if isinstance(t, dict) and t.get("name")]

        safe_name = sanitize_filename(title or desc or note_id)
        item_meta = {
            "id": note_id,
            "type": "视频" if note_type == "video" else "图文",
            "title": title,
            "desc": desc,
            "author": author,
            "tags": tags,
            "url": final_url,
            "files": [],
        }

        if note_type == "video":
            video = note_obj.get("video") or {}
            media = video.get("media") or {}
            stream = media.get("stream") or {}
            candidates = []
            # 优先 h264（通用兼容性最好），再试 h265 / av1
            for codec in ("h264", "h265", "av1"):
                for s in stream.get(codec) or []:
                    if s.get("masterUrl"):
                        candidates.append(s["masterUrl"])
                    for bu in s.get("backupUrls") or []:
                        candidates.append(bu)
            # 兼容 consumer.originVideoKey
            origin_key = (video.get("consumer") or {}).get("originVideoKey")
            if origin_key:
                candidates.insert(0, f"https://sns-video-bd.xhscdn.com/{origin_key}")

            item_meta["download_url"] = candidates[0] if candidates else None
            if not meta_only and candidates:
                out_file = out_dir / f"xhs_{note_id}_{safe_name}.mp4"
                for cand in candidates:
                    try:
                        vr = await client.get(
                            cand,
                            headers={"User-Agent": DESKTOP_UA, "Referer": "https://www.xiaohongshu.com/"},
                            timeout=60,
                            allow_redirects=True,
                        )
                        if vr.status_code == 200 and len(vr.content) > 30000:
                            out_file.write_bytes(vr.content)
                            item_meta["files"].append(str(out_file))
                            item_meta["size_mb"] = round(len(vr.content) / (1024 * 1024), 2)
                            res["saved_files"].append(str(out_file))
                            break
                    except Exception:
                        continue
                if not item_meta["files"]:
                    res["errors"].append("小红书视频流下载失败")
        else:
            img_list = note_obj.get("imageList") or []
            if not meta_only and img_list:
                img_dir = out_dir / f"xhs_{note_id}_{safe_name}"
                img_dir.mkdir(parents=True, exist_ok=True)
                for idx, img in enumerate(img_list, start=1):
                    img_url = img.get("urlDefault") or img.get("urlPre") or ""
                    if not img_url:
                        continue
                    try:
                        ir = await client.get(
                            img_url,
                            headers={"User-Agent": DESKTOP_UA, "Referer": "https://www.xiaohongshu.com/"},
                            timeout=30,
                            allow_redirects=True,
                        )
                        if ir.status_code == 200 and len(ir.content) > 1000:
                            ctype = ir.headers.get("content-type", "")
                            ext = ".webp" if "webp" in ctype else (".png" if "png" in ctype else ".jpg")
                            fp = img_dir / f"{idx:02d}{ext}"
                            fp.write_bytes(ir.content)
                            item_meta["files"].append(str(fp))
                            res["saved_files"].append(str(fp))
                    except Exception as e:
                        res["errors"].append(f"图片{idx}下载失败: {e}")

        res["items"].append(item_meta)
        res["ok"] = bool(res["items"]) and (meta_only or bool(res["saved_files"]))
        return res


def handle_ytdlp(platform: str, text: str, out_dir: Path, meta_only: bool) -> dict:
    """用 yt-dlp + ffmpeg 免登录下载 B站 / YouTube / 快手 / X / IG 等平台视频。"""
    out_dir.mkdir(parents=True, exist_ok=True)
    url = extract_first_url(text)
    res = {
        "ok": False,
        "platform": platform,
        "engine": "yt-dlp-no-cookie",
        "url": url,
        "items": [],
        "saved_files": [],
        "errors": [],
    }

    # 先拉取结构化元信息（不下载文件）
    info_cmd = [
        str(YT_DLP_BIN),
        "--no-playlist",
        "--dump-single-json",
        "--no-warnings",
        url,
    ]
    info_proc = subprocess.run(info_cmd, capture_output=True, text=True)
    if info_proc.returncode != 0 or not info_proc.stdout.strip():
        res["errors"].append((info_proc.stderr or info_proc.stdout or "yt-dlp 元数据拉取失败").strip()[-500:])
        return res

    try:
        info = json.loads(info_proc.stdout)
    except Exception as e:
        res["errors"].append(f"yt-dlp JSON 解析失败: {e}")
        return res

    vid = info.get("id") or "video"
    title = (info.get("title") or "").strip()
    desc = (info.get("description") or "").strip()
    author = info.get("uploader") or info.get("channel") or ""
    duration = info.get("duration")
    tags = info.get("tags") or []

    item_meta = {
        "id": vid,
        "type": "视频",
        "title": title,
        "desc": desc[:400],
        "author": author,
        "duration_sec": duration,
        "tags": tags[:12],
        "url": info.get("webpage_url") or url,
        "files": [],
    }

    if not meta_only:
        safe_title = sanitize_filename(title)
        out_tmpl = str(out_dir / f"{platform}_{vid}_{safe_title}.%(ext)s")
        dl_cmd = [
            str(YT_DLP_BIN),
            "--no-playlist",
            "--no-warnings",
            "--ffmpeg-location",
            FFMPEG_DIR,
            "-f",
            "bestvideo[vcodec^=avc1][ext=mp4]+bestaudio[ext=m4a]/bestvideo[ext=mp4]+bestaudio[ext=m4a]/bestvideo+bestaudio/best",
            "--merge-output-format",
            "mp4",
            "-o",
            out_tmpl,
            "--print",
            "after_move:filepath",
            url,
        ]
        dl_proc = subprocess.run(dl_cmd, capture_output=True, text=True)
        if dl_proc.returncode != 0:
            res["errors"].append((dl_proc.stderr or dl_proc.stdout or "yt-dlp 下载失败").strip()[-500:])
            return res

        saved = [line.strip() for line in dl_proc.stdout.splitlines() if line.strip() and Path(line.strip()).exists()]
        if not saved:
            # 兜底按前缀查找
            saved = [str(p) for p in sorted(out_dir.glob(f"{platform}_{vid}_*.mp4"))]
        for fp in saved:
            item_meta["files"].append(fp)
            item_meta["size_mb"] = round(Path(fp).stat().st_size / (1024 * 1024), 2)
            res["saved_files"].append(fp)

    res["items"].append(item_meta)
    res["ok"] = bool(res["items"]) and (meta_only or bool(res["saved_files"]))
    return res


async def main_async(args) -> dict:
    out_dir = Path(args.out)
    platform = args.platform if args.platform != "auto" else detect_platform(args.link)

    if platform == "douyin":
        return await handle_douyin(args.link, out_dir, args.meta_only, args.cookie)

    if platform == "xiaohongshu":
        res = await handle_xiaohongshu(args.link, out_dir, args.meta_only)
        if res["ok"]:
            return res
        # 兜底尝试 yt-dlp
        fb = handle_ytdlp("xiaohongshu", args.link, out_dir, args.meta_only)
        if fb["ok"]:
            return fb
        res["fallback_errors"] = fb.get("errors", [])
        return res

    return handle_ytdlp(platform, args.link, out_dir, args.meta_only)


def main():
    parser = argparse.ArgumentParser(description="MELO GEO 全平台零插件免登录参考片下载器")
    parser.add_argument("link", help="抖音 / B站 / 小红书 / 快手 / YouTube / TikTok 等平台链接或分享口令")
    parser.add_argument(
        "--out",
        default="/Users/ziqing/melo-geo-video-skill/outputs/refs",
        help="输出目录（默认 /Users/ziqing/melo-geo-video-skill/outputs/refs）",
    )
    parser.add_argument(
        "--platform",
        default="auto",
        choices=["auto", "douyin", "xiaohongshu", "bilibili", "youtube", "tiktok", "kuaishou", "x", "instagram", "generic"],
        help="手动指定平台（默认 auto 自动识别）",
    )
    parser.add_argument("--cookie", default=None, help="可选：自定义无痕游客 Cookie（仅抖音兜底时使用）")
    parser.add_argument("--meta-only", action="store_true", help="仅拉取标题/正文/标签，不下载视频文件")
    args = parser.parse_args()

    res = asyncio.run(main_async(args))
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()
