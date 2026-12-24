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
uv pip install --python "$TTD_DIR/.venv/bin/python" -U yt-dlp

echo "✅ 全平台零插件参考片下载环境就绪！"
echo "   Python: $("$TTD_DIR/.venv/bin/python" --version)"
echo "   yt-dlp: $("$TTD_DIR/.venv/bin/yt-dlp" --version)"
echo "   调用示例: $TTD_DIR/.venv/bin/python $HOME/melo-geo-video-skill/scripts/download-ref.py \"<链接>\""
