---
name: tool-video-download
description: 全平台零插件、免登录无水印视频/图集/元数据下载 Skill（支持抖音、小红书、B站、快手、YouTube、TikTok、X、Instagram）。仅在用户显式调用或明确要求从链接下载视频、拉取原图、提取文案元数据时按需使用，绝不向已登录主账号的浏览器注入下载插件，彻底规避平台插件监测与封号风控。
---

# 全平台免登录视频下载 Skill（`tool-video-download`）

> **底层统一脚本**：`$HOME/melo-geo-video-skill/scripts/download-ref.py`（全机快捷命令：`dl-video`）
> **独立运行环境**：`$HOME/tools/TikTokDownloader/.venv`（独立 Python 3.12 + `TikTokDownloader v5.8` + `yt-dlp` + `ffmpeg`）
> **安全铁律**：严禁在登录主账号的浏览器中使用下载扩展插件抓包，也严禁导出主账号 Cookie！本 Skill 全程走零插件、免登录公开解析，与主账号完全物理隔离。

---

## 一、何时使用 / 何时不使用

- **使用**：用户显式唤起 `/tool-video-download`（Antigravity）或 `$tool-video-download`（Codex），或者明确给出一条/多条平台链接并要求「下载视频」「把原片拉到本地」「提取无水印图集」「拉取视频标题和文案」。
- **不使用**：用户只是粘贴链接讨论选题、并未要求下载本地文件，或明确说明不需要下载（若仅需看标题、简介、话题标签，优先加 `--meta-only` 只抓文字不下视频）。

---

## 二、支持平台一览

| 平台 | 支持输入形式 | 默认引擎 | 说明 |
|---|---|---|---|
| **抖音** | App 完整分享口令、`v.douyin.com` 短链、`douyin.com/video\|note/xxx`、纯作品 ID | 零 Cookie 公开分享页 + `TikTokDownloader v5.8` 兜底 | 免登录直出无水印 `.mp4`（优先尝试 `1080p`）与图集原图 |
| **B站** | `bilibili.com/video/BV...`、`b23.tv/...` | `yt-dlp` + `ffmpeg` | 免登录直出高清 H.264 + AAC `.mp4` 及标题/简介/标签 |
| **小红书** | App 分享口令、`xhslink.com/...`、完整 `xiaohongshu.com/explore/...`（带 `xsec_token`） | 公开页解析 + `yt-dlp` 兜底 | 免登录拉取视频 `.mp4` / 图文原图与话题（从 App 点「复制链接」成功率最高） |
| **快手 / YouTube / TikTok / X / Instagram** | 网页链接或短链 | `yt-dlp` + `ffmpeg` | 免登录自动识别平台并合并 `.mp4` |
| **微信视频号** | — | 不支持外链直下 | 视频号强绑定客户端加密，需由用户直接提供本地文件 |

---

## 三、标准调用方式

1. **下载无水印视频 / 图集到指定目录**（普通下载默认存 `~/Downloads/video-downloads`；若用于 `melo-geo-video` 参考片解构则存 `~/melo-geo-video-skill/outputs/refs`）：
   ```bash
   dl-video "<任意平台链接或完整分享口令>" --out "$HOME/Downloads/video-downloads"
   ```
   *(若当前 shell 未将 `~/.local/bin` 加入 `PATH`，可直接调用：)*
   ```bash
   "$HOME/tools/TikTokDownloader/.venv/bin/python" \
     "$HOME/melo-geo-video-skill/scripts/download-ref.py" \
     "<任意平台链接或完整分享口令>" \
     --out "$HOME/Downloads/video-downloads"
   ```
2. **仅抓取标题 / 文案 / 话题，不下载视频文件（借选题用）**：
   ```bash
   dl-video "<任意平台链接或完整分享口令>" --meta-only
   ```
3. **强制指定平台（极少数短链识别不准时）**：
   加 `--platform douyin|xiaohongshu|bilibili|youtube|tiktok|kuaishou|x|instagram`。

---

## 四、输出交付规范

- 脚本会返回标准 JSON（含 `ok`、`platform`、`engine`、`items`、`saved_files`、`errors`）。
- 下载完成后向用户汇报：识别到的平台、标题/作者/时长、以及带 `file://` 可点击链接的本地文件保存路径。
- 如遇「作品已删除 / 私密 / 缺少小红书 `xsec_token` / 微信视频号」等无法免登录拉取的情况，**如实告知原因**，提示用户重新复制带 `xsec_token` 的完整分享链接或直接发本地文件，严禁试图绕过登录限制或读取主号 Cookie。

---

## 五、换机或环境缺失时的一键修复

若检测到 `$HOME/tools/TikTokDownloader/.venv/bin/python` 不存在，直接执行一键初始化脚本（约 30 秒装好全部独立依赖）：

```bash
bash "$HOME/melo-geo-video-skill/scripts/setup-downloader.sh"
```
