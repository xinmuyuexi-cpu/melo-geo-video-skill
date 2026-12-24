#!/usr/bin/env bash
# 一键安装/恢复全平台零插件参考片下载环境（TikTokDownloader v5.8 + Python 3.12 + yt-dlp）
# 换新电脑后直接运行：bash ~/melo-geo-video-skill/scripts/setup-downloader.sh
set -euo pipefail

export PATH="$HOME/.local/bin:/opt/homebrew/bin:/usr/local/bin:$PATH"
TTD_DIR="${TTD_ROOT:-$HOME/tools/TikTokDownloader}"

if ! command -v uv >/dev/null 2>&1; then
  echo "⏳ 未检测到 uv，正在自动安装 uv..."
  curl -LsSf https://astral.sh/uv/install.sh | sh
  export PATH="$HOME/.local/bin:$PATH"
fi

mkdir -p "$(dirname "$TTD_DIR")"
if [ ! -d "$TTD_DIR/.git" ]; then
  echo "⏳ 正在克隆开源仓库 JoeanAmier/TikTokDownloader..."
  git clone --depth 1 https://github.com/JoeanAmier/TikTokDownloader.git "$TTD_DIR"
else
  echo "✅ 已存在 $TTD_DIR"
fi

echo "⏳ 正在用 uv 安装独立 Python 3.12 与全部依赖..."
cd "$TTD_DIR"
uv sync
uv pip install --python "$TTD_DIR/.venv/bin/python" -U yt-dlp aiohttp

# 安装全局快捷命令 dl-video 并建立 Antigravity / Codex 的仓库内多 Skill 共享软链接
mkdir -p "$HOME/.local/bin" "$HOME/.gemini/config/skills" "$HOME/.agents/skills"
cat > "$HOME/.local/bin/dl-video" <<'EOS'
#!/usr/bin/env bash
set -euo pipefail
TTD_PY="${TTD_ROOT:-$HOME/tools/TikTokDownloader}/.venv/bin/python"
exec "$TTD_PY" "$HOME/melo-geo-video-skill/scripts/download-ref.py" "$@"
EOS
chmod +x "$HOME/.local/bin/dl-video"
rm -f "$HOME/.gemini/config/skills/video-downloader" "$HOME/.agents/skills/video-downloader"
for s in tool-video-download melo-video-publisher melo-video-promo; do
  if [ -d "$HOME/melo-geo-video-skill/.agents/skills/$s" ]; then
    ln -sfn "$HOME/melo-geo-video-skill/.agents/skills/$s" "$HOME/.gemini/config/skills/$s"
    ln -sfn "$HOME/melo-geo-video-skill/.agents/skills/$s" "$HOME/.agents/skills/$s"
  fi
done

echo "✅ 全平台零插件参考片下载环境与 tool-video-download Skill 就绪！"
echo "   Python: $("$TTD_DIR/.venv/bin/python" --version)"
echo "   yt-dlp: $("$TTD_DIR/.venv/bin/yt-dlp" --version)"
echo "   快捷命令: dl-video \"<任意平台链接>\""
