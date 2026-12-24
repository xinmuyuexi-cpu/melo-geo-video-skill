#!/Users/ziqing/tools/TikTokDownloader/.venv/bin/python
"""
零插件、零主号风险的抖音 / TikTok 参考片自动下载器（双引擎架构）。

- 引擎 1（默认优先 · 零 Cookie 公开分享页）：
  完全无需登录任何抖音账号、不装任何浏览器插件，0 封号风险。
  支持任意格式输入：整段抖音 App 分享口令、v.douyin.com 短链、www.douyin.com/video|note/xxx 或纯作品 ID。
  自动拉取高清无水印视频（.mp4）或图集高清原图。
- 引擎 2（兜底 · JoeanAmier/TikTokDownloader v5.8）：
  当引擎 1 未能解析、或传入 --tiktok / --engine=ttd（需在 /Users/ziqing/tools/TikTokDownloader/Volume/settings.json 中配置无登录游客 Cookie）时自动接管。

用法示例:
  /Users/ziqing/tools/TikTokDownloader/.venv/bin/python \
    /Users/ziqing/melo-geo-video-skill/scripts/download-douyin.py \
    "https://v.douyin.com/xxxxxx/"

  /Users/ziqing/tools/TikTokDownloader/.venv/bin/python \
    /Users/ziqing/melo-geo-video-skill/scripts/download-douyin.py \
    "7.84 复制打开抖音，看看【某某的作品】... https://v.douyin.com/xxxxxx/" \
    --out /Users/ziqing/melo-geo-video-skill/outputs/refs
"""

import argparse
import asyncio
import json
import os
import re
import sys
from pathlib import Path

TTD_ROOT = Path("/Users/ziqing/tools/TikTokDownloader")
os.chdir(TTD_ROOT)
sys.path.insert(0, str(TTD_ROOT))

from curl_cffi.requests import AsyncSession

IOS_UA = (
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) "
    "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1"
)


def sanitize_filename(name: str, max_len: int = 42) -> str:
    cleaned = re.sub(r'[\\/:*?"<>|\r\n\t]+', "_", name or "").strip(" ._")
    cleaned = re.sub(r"\s+", " ", cleaned)
    if len(cleaned) > max_len:
        cleaned = cleaned[:max_len].rstrip(" ._")
    return cleaned or "douyin_ref"


async def resolve_douyin_ids(text: str) -> list[tuple[str, str]]:
    """
    从任意分享口令 / 短链 / 网页链接 / 纯 ID 中提取 [(kind, item_id), ...]
    kind 为 'video' 或 'note'。
    """
    results: list[tuple[str, str]] = []

    def add(kind: str, item_id: str):
        pair = (kind, item_id)
        if pair not in results:
            results.append(pair)

    # 1. 直接匹配标准 URL 里的 video / note / slides ID
    for m in re.finditer(r"/(video|note|slides)/(\d{15,21})", text):
        kind = "note" if m.group(1) in ("note", "slides") else "video"
        add(kind, m.group(2))

    # 2. 匹配 modal_id=xxxx
    for m in re.finditer(r"modal_id=(\d{15,21})", text):
        add("video", m.group(1))

    # 3. 处理 v.douyin.com 等短链接重定向
    short_urls = re.findall(r"https?://v\.douyin\.com/[A-Za-z0-9_-]+/?", text)
    if short_urls:
        async with AsyncSession(impersonate="safari_ios") as client:
            for su in short_urls:
                try:
                    r = await client.get(
                        su,
                        headers={"User-Agent": IOS_UA},
                        timeout=15,
                        allow_redirects=True,
                    )
                    final_url = str(r.url)
                    for m in re.finditer(r"/(video|note|slides)/(\d{15,21})", final_url):
                        kind = "note" if m.group(1) in ("note", "slides") else "video"
                        add(kind, m.group(2))
                except Exception:
                    pass

    # 4. 兜底纯数字作品 ID
    if not results and re.fullmatch(r"\d{15,21}", text.strip()):
        add("video", text.strip())

    return results


async def download_via_public_share(
    items_spec: list[tuple[str, str]],
    out_dir: Path,
    meta_only: bool = False,
) -> dict:
    """引擎 1：零 Cookie 零登录公开分享页解析与无水印下载。"""
    out_dir.mkdir(parents=True, exist_ok=True)
    res = {
        "ok": False,
        "engine": "public-share-no-cookie",
        "ids": [item_id for _, item_id in items_spec],
        "items": [],
        "saved_files": [],
        "errors": [],
    }

    async with AsyncSession(impersonate="safari_ios") as client:
        for kind, item_id in items_spec:
            # 依次尝试对应类型路径，避免 video/note 互判
            try_paths = [kind, "note" if kind == "video" else "video"]
            item_obj = None
            for p_kind in try_paths:
                share_url = f"https://www.iesdouyin.com/share/{p_kind}/{item_id}/"
                try:
                    r = await client.get(
                        share_url,
                        headers={"User-Agent": IOS_UA},
                        timeout=15,
                        allow_redirects=True,
                    )
                except Exception as e:
                    res["errors"].append(f"{item_id} 请求异常: {e}")
                    continue

                m = re.search(r"window\._ROUTER_DATA\s*=\s*(\{.*?\})</script>", r.text)
                if not m:
                    continue
                try:
                    router = json.loads(m.group(1))
                except Exception:
                    continue

                loader = router.get("loaderData", {})
                for val in loader.values():
                    if isinstance(val, dict) and "videoInfoRes" in val:
                        lst = val["videoInfoRes"].get("item_list") or []
                        if lst:
                            item_obj = lst[0]
                            break
                if item_obj:
                    break

            if not item_obj:
                res["errors"].append(f"{item_id} 公开分享页未返回作品数据（可能已删除/私密）")
                continue

            desc = (item_obj.get("desc") or "").strip()
            author = (item_obj.get("author") or {}).get("nickname") or ""
            images = item_obj.get("images") or []
            video_obj = item_obj.get("video") or {}
            duration_ms = video_obj.get("duration") or 0
            cover_list = ((video_obj.get("cover") or {}).get("url_list")) or []

            is_note = bool(images)
            media_type = "图集" if is_note else "视频"
            safe_title = sanitize_filename(desc)
            item_meta = {
                "id": item_id,
                "type": media_type,
                "desc": desc,
                "author": author,
                "duration_sec": round(duration_ms / 1000.0, 2) if duration_ms else None,
                "cover": cover_list[0] if cover_list else None,
                "files": [],
            }

            if is_note:
                if not meta_only:
                    note_dir = out_dir / f"{item_id}_{safe_title}"
                    note_dir.mkdir(parents=True, exist_ok=True)
                    for idx, img in enumerate(images, start=1):
                        img_urls = img.get("url_list") or []
                        if not img_urls:
                            continue
                        try:
                            ir = await client.get(img_urls[0], timeout=25, allow_redirects=True)
                            if ir.status_code == 200 and len(ir.content) > 1000:
                                ext = ".webp" if "webp" in ir.headers.get("content-type", "") else ".jpg"
                                fp = note_dir / f"{idx:02d}{ext}"
                                fp.write_bytes(ir.content)
                                item_meta["files"].append(str(fp))
                                res["saved_files"].append(str(fp))
                        except Exception as e:
                            res["errors"].append(f"{item_id} 图片{idx}下载失败: {e}")
            else:
                play_urls = ((video_obj.get("play_addr") or {}).get("url_list")) or []
                no_wm_urls = [u.replace("playwm", "play") for u in play_urls]
                # 优先尝试 1080p 清晰度，若失败回退原始 play 链接
                candidates = []
                for u in no_wm_urls:
                    if "ratio=720p" in u:
                        candidates.append(u.replace("ratio=720p", "ratio=1080p"))
                    candidates.append(u)
                item_meta["download_url"] = candidates[0] if candidates else None

                if not meta_only and candidates:
                    saved = False
                    out_file = out_dir / f"{item_id}_{safe_title}.mp4"
                    for cand in candidates:
                        try:
                            vr = await client.get(
                                cand,
                                headers={"User-Agent": IOS_UA, "Referer": "https://www.iesdouyin.com/"},
                                timeout=60,
                                allow_redirects=True,
                            )
                            ctype = vr.headers.get("content-type", "")
                            if vr.status_code == 200 and len(vr.content) > 50000 and ("video" in ctype or "octet-stream" in ctype):
                                out_file.write_bytes(vr.content)
                                item_meta["files"].append(str(out_file))
                                item_meta["size_mb"] = round(len(vr.content) / (1024 * 1024), 2)
                                res["saved_files"].append(str(out_file))
                                saved = True
                                break
                        except Exception:
                            continue
                    if not saved:
                        res["errors"].append(f"{item_id} 视频流下载失败")

            res["items"].append(item_meta)

    res["ok"] = bool(res["items"]) and (meta_only or bool(res["saved_files"]))
    return res


async def download_via_ttd(
    input_text: str,
    out_dir: Path,
    tiktok_mode: bool = False,
    cookie_override: str | None = None,
    meta_only: bool = False,
) -> dict:
    """引擎 2：JoeanAmier/TikTokDownloader v5.8 完整引擎（需配置游客 Cookie 或用于 TikTok）。"""
    from src.application.TikTokDownloader import TikTokDownloader
    from src.application.main_terminal import TikTok

    out_dir.mkdir(parents=True, exist_ok=True)
    result = {
        "ok": False,
        "engine": "TikTokDownloader-v5.8",
        "ids": [],
        "items": [],
        "saved_files": [],
        "errors": [],
    }

    async with TikTokDownloader() as app:
        app.check_config()
        await app.check_settings(False)
        app.parameter.root = out_dir
        app.parameter.folder_name = "."
        app.parameter.folder_mode = False
        app.parameter.recorder.switch = False
        if cookie_override:
            app.parameter.cookie_str = cookie_override
            app.parameter.set_headers_cookie()
        await app.parameter.update_params()

        worker = TikTok(app.parameter, app.database, server_mode=True)
        extractor = worker.links_tiktok if tiktok_mode else worker.links
        ids = await extractor.run(input_text)
        if not ids:
            result["errors"].append("TikTokDownloader 未能从输入解析作品 ID")
            return result
        result["ids"] = ids

        before_files = set(out_dir.rglob("*"))
        rec_root, rec_params, rec_logger = worker.record.run(app.parameter)
        async with rec_logger(rec_root, console=worker.console, **rec_params) as record:
            detail_data = await worker._handle_detail(
                ids,
                tiktok=tiktok_mode,
                record=record,
                api=True,
                cookie=cookie_override,
            )

        if not detail_data:
            result["errors"].append(
                "TikTokDownloader 未能获取作品详情（如需使用完整 Web API，请先在 /Users/ziqing/tools/TikTokDownloader/Volume/settings.json 填入无痕游客 Cookie）。"
            )
            return result

        for item in detail_data:
            result["items"].append(
                {
                    "id": item.get("id"),
                    "type": item.get("type"),
                    "desc": item.get("desc"),
                    "author": item.get("nickname"),
                    "duration": item.get("duration"),
                    "downloads": item.get("downloads"),
                }
            )

        if not meta_only:
            await worker.downloader.run(detail_data, "detail", tiktok=tiktok_mode)
            after_files = set(out_dir.rglob("*"))
            new_files = sorted(
                str(p)
                for p in (after_files - before_files)
                if p.is_file() and not p.name.startswith(".")
            )
            result["saved_files"] = new_files

        result["ok"] = True
        return result


async def run_cli(args) -> dict:
    out_dir = Path(args.out)

    if args.tiktok or args.engine == "ttd":
        return await download_via_ttd(
            args.link,
            out_dir,
            tiktok_mode=args.tiktok,
            cookie_override=args.cookie,
            meta_only=args.meta_only,
        )

    # 默认优先走引擎 1（零 Cookie 零登录公开分享页）
    items_spec = await resolve_douyin_ids(args.link)
    if items_spec:
        res1 = await download_via_public_share(items_spec, out_dir, meta_only=args.meta_only)
        if res1["ok"]:
            return res1
        if args.engine == "public":
            return res1
        # 若自动模式且引擎 1 失败，尝试引擎 2 兜底
        res2 = await download_via_ttd(
            args.link,
            out_dir,
            tiktok_mode=False,
            cookie_override=args.cookie,
            meta_only=args.meta_only,
        )
        if res2["ok"]:
            return res2
        res1["fallback_errors"] = res2.get("errors", [])
        return res1

    return {
        "ok": False,
        "engine": "none",
        "ids": [],
        "items": [],
        "saved_files": [],
        "errors": ["未能从输入文本中识别有效的抖音链接或作品 ID。"],
    }


def main():
    parser = argparse.ArgumentParser(description="零插件抖音/TikTok 参考片下载器")
    parser.add_argument("link", help="抖音分享口令、v.douyin.com 短链、网页链接或作品 ID")
    parser.add_argument(
        "--out",
        default="/Users/ziqing/melo-geo-video-skill/outputs/refs",
        help="保存目录（默认 /Users/ziqing/melo-geo-video-skill/outputs/refs）",
    )
    parser.add_argument(
        "--engine",
        choices=["auto", "public", "ttd"],
        default="auto",
        help="下载引擎：auto(默认，零Cookie优先+TikTokDownloader兜底) / public / ttd",
    )
    parser.add_argument("--tiktok", action="store_true", help="下载国际版 TikTok 链接")
    parser.add_argument("--cookie", default=None, help="可选：自定义无痕游客 Cookie")
    parser.add_argument("--meta-only", action="store_true", help="仅解析元数据不下载文件")
    args = parser.parse_args()

    res = asyncio.run(run_cli(args))
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if res["ok"] else 1)


if __name__ == "__main__":
    main()
