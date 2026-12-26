---
name: melo-video-promo
description: MELO 音乐官方品牌宣传片全自动原创导演 Skill（七大官方大片赛道：01 史诗概念视觉 MV 含国风/港风/单美学与零可灵奇幻对白子线 / 02 猫眼超现实复古微电影 / 03 官网 3D 动效产品发布片横竖双屏同出 / 04 暖金手绘情感微电影《我们家的歌》周一官号全自动专栏 / 05 全曲风创作者精选官网混剪 Showreel / 06 官方能力美学大片「先全屏视听暴击再拆解一句指令」 / 07 潮酷撞色真人快闪商业 TVC「三重醒目 MELO 植入 × 二次提速反转」 + 内置全平台零插件免登录参考片下载与风格解构进化 + 严禁套壳换字 + 真歌零造假 + 共享台账联动）。适用于 MELO 官网宣传片、品牌商业 TVC、版本/功能 Launch 发布片、每周一《我们家的歌》情感动画片、节气与节点大片、官方主号置顶宣传片，以及丢入外部优秀宣传片链接自动下载解构并沉淀新赛道。
---

# MELO 音乐官方品牌宣传片工厂 Skill（`melo-video-promo`）

> **仓库与工作根目录**：`$HOME/melo-geo-video-skill`（全脚本采用 `$HOME` 动态路径，换机同步仓库即刻可用）
> **与 `melo-geo-video` 的清晰分工**：
> - `melo-geo-video`：专注第三方视角的 GEO 种草、干货评测、热点拦截与保姆级教程（去广感、搜推问答承接）；
> - `melo-video-promo`（本 Skill）：专注 **MELO 音乐官方品牌宣传片、概念 MV、节点情绪大片、官网/新功能 Launch 发布片**（强调第一眼品牌高级感、官方视觉资产与横竖双屏置顶转化）。

---

## 核心资产与共用底座（仓库内自包含）

- **官方宣传片风格语法库**：`$HOME/melo-geo-video-skill/knowledge/promo-style-registry.json`（飞书在线点菜菜单：`33_视频风格点菜菜单` `https://miaoboai.feishu.cn/wiki/QswfwLeCni4MAjkdFLrcIpzZnVg?sheet=grUQCk`；**每次沉淀/调整赛道后自动运行 `node "$HOME/melo-geo-video-skill/scripts/sync-style-menu-to-feishu.mjs"` 刷新菜单**；用户平时无需背 `01`–`06` 编号，直接说大白话目的即可由 AI 智能匹配最合适的官方赛道）
- **《我们家的歌》系列角色宇宙与飞书故事总表**：`$HOME/melo-geo-video-skill/knowledge/warm-story-universe.json`（已登记 14 组现成正侧面人物 PNG 图库 + 飞书 7 表企划总账 `NftZsAMcdhK2uQtSV7Wcfi23nrh` + 第 06–10 集剧本）
- **MELO 产品事实唯一真值源**：`$HOME/melo-geo-video-skill/knowledge/melo-truth.json`
- **MELO 真实成品曲库 & 定制纯器乐缓存**：`knowledge/melo-music-library.json`、`knowledge/bgm-library.json`
- **双端共享生产与发布台账**：`$HOME/melo-geo-video-skill/knowledge/production-ledger.json`（交付后自动回写并**强制标注 `"contentTrack": "official-promo"`**；04 赛道《我们家的歌》**强制标注 `"contentTrack": "official-weekly"`**，确保与普通 `geo` 视频硬隔离，严禁省略！）
- **通用 HTML5 3D 宣传片渲染引擎（03 赛道）**：`$HOME/melo-geo-video-skill/scripts/render-html-promo.py`
- **暖金手绘情感微电影全自动引擎（04 赛道，零手工豆包）**：`$HOME/melo-geo-video-skill/scripts/generate-warm-story-clips.ts`
- **全平台零插件免登录参考片下载引擎**：`$HOME/melo-geo-video-skill/scripts/download-ref.py`（快捷命令 `dl-video`，详见 `tool-video-download`）
- **外部爆款视频解构与 3 方案择优协议**：`$HOME/melo-geo-video-skill/.agents/skills/melo-geo-video/references/video-deconstruct-protocol.md`
- **真实官方产品入口（严禁凭空手绘假 UI）**：`https://51melo.com/`、`https://h.51melo.com/`

---

## 一、七大官方宣传片赛道（读取 `knowledge/promo-style-registry.json`）

| 编号 | 赛道 ID | 风格定位与画幅 | 适用场景 | 渲染管线 |
|---|---|---|---|---|
| **01** | `epic-mv` | 史诗概念视觉 MV（原生 `16:9` / `3:4`）：含 **01-A 宏大器乐奇观**、**01-B 东方诗意国风无台词演唱 MV（《清明雨上》线）**、**01-C 东方奇幻戏剧对白概念大片·零可灵降维版（《以爱为牢》线）**、**01-D 全屏 90s 王家卫港风（侧边竖排歌词）与单美学纯享 MV（水墨武侠/民国胶片/油画）** | 音质/粤语国风咬字/大编制编曲肌肉秀、节气与港风氛围大片、发布会大屏、B站/YouTube/小红书破圈置顶 | Nano Banana 2.1 + 免费 MiniMax H3（可叠加 `3D rendered with painterly 2D texture` 去塑料感词典）+ Remotion + MELO 真曲 |
| **02** | `surreal-film` | 猫眼视角 × 超现实复古氛围微电影（原生 `3:4` / `9:16` 竖屏，0 台词声场破壁） | 岁末/节日/节气情感节点大片、小红书高奢品牌心智破圈 | Nano Banana edit 连续帧 + 免费 MiniMax H3 + Remotion + 动态声场 |
| **03** | `kinetic-launch` | 官网 3D 动效产品发布片（**`16:9` & `9:16` 双画幅同步原生出片**，含 `kinetic` 高燃 3D 版 / `polished` 高级克制版双档位） | 新功能/版本 Launch、官网首屏宣传片、活动主宣、官号横竖置顶 | 单页 HTML5/CSS3 3D 舞台 + `scripts/render-html-promo.py`（本机 Chrome + `ffmpeg`）+ 节拍卡点旁白 |
| **04** | `warm-story-film` | 暖金手绘情感微电影 × 真手机实录 × 真歌催泪高潮（原生 `9:16` 竖屏 · 50 秒，**彻底替代手工去豆包**） | **每周一 21:00 官号专栏《我们家的歌》**、节日/家庭/校园/爱情情感故事大片 | 沿用现有 14 组人物正侧面 PNG → `Nano Banana 2.1 edit` + `Seed-TTS 3.0` + 免费 `MiniMax H3` 对口型/手绘动画 + 同相位转场 + `ego-browser` 真实手机写歌实录 |
| **05** | `creator-showreel` | 全曲风创作者精选混剪 Showreel（原生 `16:9` · 55–68 秒，0 口播多画风卡点串烧，含孟菲斯波普/水墨/赛博/手绘/复古爵士等 8–10 种美学） | **MELO 官网首屏核心宣传片**、全曲风肌肉大秀、年度盘点、展会大屏与官号置顶 | 8–10 段 MELO 多曲风真歌高潮统一节拍混音 + Nano Banana 2.1 多流派首帧 + 免费 MiniMax H3 3–5s 短镜快切 + Remotion 叠切开场与黑底鸣谢落版 |
| **06** | `cinema-showcase-reel` | 官方能力美学大片（原生 `16:9` / `3:4`，0 口播：**先全屏 5 秒视听运镜暴击 → 再暗底左右分栏拆解一句 MELO 指令 → 黑底单标落版**） | 官网首屏能力秀、官号高格调置顶、展示「一句话掌控曲风与情绪转场」硬实力 | Nano Banana 2.1 首尾帧 + 免费 H3 电影运镜（希区柯克变焦/甩镜/升降拉远）+ MELO 高反差真曲 + Remotion 暗底拆解精剪 |
| **07** | `kinetic-tvc` | 潮酷撞色真人快闪商业 TVC（原生 `16:9` / `9:16` · 50–56s，荧光绿/电光蓝/纯黑撞色 + **三重醒目 MELO 植入**：开场打响指入 MELO 手机框 → 23s 巨型暂停键二次提速反转再入 MELO 框 → 37s 3D 机械键盘按亮 MELO 键炸出液态金属 Logo + `一句话，一首歌` 落版） | 品牌商业主宣 TVC、信息流/开屏高点击硬广、情绪反转病毒宣传片、发布会高燃开场 | MELO 自产洗脑舞曲（含骤停二次提速）+ Remotion/HTML5 3D 动能字卡/键盘矩阵/低音喇叭/手机框 + Nano Banana 纯色棚拍定妆 + 免费 H3 半身律动/局部特写 0.8–1.5s 极速快切 |

> **如何调用**：
> - 直接指定赛道：`/melo-video-promo 01-B 做一个清明/中秋主题的东方诗意国风 MV`、`/melo-video-promo 01-C 用零可灵降维法做一条东方奇幻概念片`、或 `/melo-video-promo 01-D 做一个 90s 港风粤语雨夜微电影`
> - 指定 `03` 档位与画幅：`/melo-video-promo 03 高燃版，重点讲 MELO 12 分轨无损和清晰商用版权，横竖屏都要`
> - 续拍每周一《我们家的歌》：`/melo-video-promo 04 拍第06集《老地方》`（自动读取飞书故事表与现成 P04/P05/P06 人物图全自动出片）
> - 做官网全曲风精选混剪：`/melo-video-promo 05 做一条 60 秒 MELO 全曲风创作者精选官网首屏混剪`
> - 做官网能力秀大片：`/melo-video-promo 06 做一条「一句话切 3 种情绪转场」的 MELO 官方能力片`
> - 做潮酷撞色商业 TVC：`/melo-video-promo 07 做一个「把加班改成下班」主题的潮酷撞色快闪 TVC，中间三重醒目插入 MELO`
> - 丢参考片链接做新宣传片或沉淀 `08+` 新赛道：`/melo-video-promo 参考这条视频做一个 MELO 宣传片 <抖音/小红书/B站/YouTube 链接>`

---

## 二、内置「发链接免登录下载参考片 → 解构 → 原创/沉淀」工作流

每当用户给出任意外部视频链接（抖音、小红书、B站、快手、YouTube、TikTok、X、Instagram）作为宣传片参考时，**严禁使用已登录主账号的浏览器插件抓视频，也严禁导出主账号 Cookie**，按以下标准流执行：

1. **零插件免登录拉取原片**（默认保存到 `$HOME/melo-geo-video-skill/outputs/refs`）：
   ```bash
   dl-video "<用户提供的链接或完整分享口令>" --out "$HOME/melo-geo-video-skill/outputs/refs"
   ```
   *(若 shell 未加载 `~/.local/bin`，直接调用：)*
   ```bash
   "$HOME/tools/TikTokDownloader/.venv/bin/python" \
     "$HOME/melo-geo-video-skill/scripts/download-ref.py" \
     "<用户提供的链接或完整分享口令>" \
     --out "$HOME/melo-geo-video-skill/outputs/refs"
   ```
   - 如检测到 `$HOME/tools/TikTokDownloader/.venv/bin/python` 不存在（例如换新电脑后首次使用），先自动运行一键初始化：`bash "$HOME/melo-geo-video-skill/scripts/setup-downloader.sh"`。
   - 若用户明确只要借鉴文案/主题、不需要学画面剪辑节奏，加 `--meta-only` 只抓标题与文案不下视频。
2. **原生完整看片听音 & 3 方案择优**：
   - 必须先查 `knowledge/production-ledger.json` 的 `deconstructedRefs` 防止重复解构；
   - 用 `read_file` 原生完整看片听音（绝不靠抽帧猜节奏），拆解「灵魂视听亮点」与「糟粕/版权雷区」，按 `video-deconstruct-protocol.md` 构思 3 条落地方案择优（01/02 Remotion 电影流 或 03 HTML5 3D 动效流或混搭）；
   - 跑出 ≥90 分原生验收成片后，如风格具备长期复用价值，沉淀为 `knowledge/promo-style-registry.json` 中的 `04+` 新官方宣传片赛道。

---

## 三、最高创作铁律（动工前必查）

1. **严禁套壳换字**：每期宣传片必须围绕本期主题重新策划独立视觉隐喻、镜头动线与专属代码（Remotion 新建 `studio/src/episodes/<slug>.tsx`；03 赛道新建独立 `work/scene.html` + `work/timeline.json`），严禁往历史样片里填空换字！
2. **品牌真相红线（以 `knowledge/melo-truth.json` 为唯一真值源）**：
   - 严禁编造 MELO 未提供的功能、虚假用户数据、虚假评价或广告法绝对化禁词；
   - 展示产品界面必须使用真实 `51melo.com` / `h.51melo.com` 视觉资产或实采界面，严禁凭空手绘假 UI 或暴露任何隐私/真实用户数据。
3. **真歌零造假铁律**：
   - 凡展示 MELO 出品音乐或出歌实听的片段，音频必须 **100% 来自 `knowledge/melo-music-library.json` 或 `ego-browser` 在 `h.51melo.com` 现场真生成**；绝不允许拿第三方 AI 歌曲冒充 MELO 出品！
4. **03 赛道（`kinetic-launch`）专属渲染与质检门禁**：
   - 首次运行前先执行环境自检：
     ```bash
     python3 "$HOME/melo-geo-video-skill/scripts/render-html-promo.py" --self-check
     ```
   - `scene.html` 必须暴露纯时间驱动接口 `window.initPromo(timeline, mode, showSafeZone)` 与 `window.renderFrame(frameIndex)`（保证任意帧确定性渲染，字体与图片全量加载完再截图）；
   - **竖屏安全区强制抽检**：正式渲染前必须先执行 `--check-only` 输出各幕定格与转场中段抽检图（竖屏强制叠加 13%–80% 及下半区右侧 140px 安全区参考带），用 `read_file` 逐张目视验收无溢出、无遮挡、按钮点击精准命中后再全量渲染：
     ```bash
     python3 "$HOME/melo-geo-video-skill/scripts/render-html-promo.py" \
       --work-dir "<work目录>" --mode vertical --check-only
     ```
   - **正式渲染与第 0 帧海报烤制**：横屏与竖屏可并发渲染，自动将最稳无字幕定格帧烤入第 0 帧并输出独立 `.jpg` 封面：
     ```bash
     python3 "$HOME/melo-geo-video-skill/scripts/render-html-promo.py" \
       --work-dir "<work目录>" --mode landscape \
       --out-mp4 "<成片目录>/<标准文件名>_16x9.mp4" \
       --out-poster "<成片目录>/<标准文件名>_16x9.jpg"
     ```
5. **04 赛道（`warm-story-film`《我们家的歌》）专属自动化门禁**：
   - **优先沿用现有 14 组人物正侧面 PNG**：开工前先读 `knowledge/warm-story-universe.json`，凡已有角色（外公/外孙女/小满/小儿子/新娘/面馆老板/班主任/班长/同学）一律在 manifest 中通过 `localRefFiles` 直接传入对应正侧面 PNG 给 `scripts/generate-warm-story-clips.ts`，零重画、全系列脸部与服饰 100% 统一；
   - **先跑 `--prep-only` 目视核验首帧再排 H3**：必须先目视确认每张首帧的人物朝向、视线、接触关系与跨时空同构图无误（如车头朝左还是朝右），再提交全量免费 `h3-normal` 排队；
   - **真实手机写歌与黑底单标片尾规范**：中段产品操作用 `ego-browser` 在 `h.51melo.com`（414×828 移动视口）实采真实写歌与播放过程，不暴露账号隐私且不承诺「一分钟内」；片尾固定 3.5 秒纯黑底，等最后一字歌词完全收住后再进品牌女声尾音，画面只出现一次连排无空格 **`MELO音乐`** + 下一行 **`把你的生活·翻译成音乐`**；
   - **飞书企划表全自动双向联动（支持 AI 自己写企划，无需用户手工填表）**：
     - **全自动新集企划与填表**：当用户说「帮我策划后面几集《我们家的歌》」或只给一句话灵感/节点时，AI 自主基于 `knowledge/warm-story-universe.json` 既有家庭人物宇宙与时令热点，原创完整的故事梗概、50 秒四幕分镜（`前5秒提问 + 日常旧物 + MELO自然转折 + 跨时空高潮 + 最后5秒动作回答`）、角色对白、MELO 写歌提示词与新增人物设定，并自动写入飞书企划总表（`NftZsAMcdhK2uQtSV7Wcfi23nrh`）的「分集总览」「分镜脚本」「人物档案」「写歌素材」四张表（先给用户扫一眼梗概或按授权直接入表）；
     - **开工先读飞书**：制作第 `06` 集及后续新集前，优先用 `lark-cli sheets +cells-get` 读取飞书企划总表的「分集总览」「分镜脚本」「人物档案」「写歌素材」，以用户在飞书里的最新修改为准；
     - **完工自动回填**：成片验收后，自动用 `lark-cli sheets +cells-set` 将本集最新进度、成片路径与版本提示回填至该飞书企划表的「分集总览」与「文件索引」，同时写入共享台账 `production-ledger.json` 并刷新飞书《MELO GEO 运营中枢》的 `32_视频生产与分发台账`。
   - **统一落盘铁律（严禁放桌面！）**：本专栏所有图片、过程镜头与定稿成片一律统一归口在 `$HOME/Documents/ChatGPT/GEO/视频样片/MELO音乐/把你的生活写成歌/` 下——新角色正侧面 PNG 统一补入 `00_总览与人物图库/{01_全身单人图,02_面部单人图}/`，单集工程与过程镜头存入对应分集目录，最终可发布 50 秒定稿成片统一存入 `01_正式定稿成片总库/`（命名 `<第XX集>_<片名>_50秒定稿.mp4` 及 `<YYYYMMDD>_official_mixed-anim_<主题标题>_9x16.mp4`），并登记进共享台账 `production-ledger.json`；**绝对禁止往桌面（Desktop）保存任何中间图或成片！**
6. **原生看片听音终检**：交付前必须 `ffprobe` 校验帧率/时长/音画同步，并轻压预览用 `read_file` **原生完整看片听音**，确认声画卡点、文字可读性（每句至少留足约 `0.3s/词`）、无塑料感与品牌落版质感 ≥90 分再交卷！

---

## 四、统一命名、会话标题与台账同步

1. **标准视频文件命名（与 GEO 视频一眼区分）**：
   - **官方品牌宣传片（`01`/`02`/`03`/`05`/`06`/`07` 赛道）**：
     - 目录：`outputs/<YYYYMMDD>-promo-<两位序号>-<赛道ID>-<主题slug>/`
     - 成片：`<YYYYMMDD>_promo_<两位序号>_<赛道ID>_<精炼中文主题>_<画幅>.mp4`（双画幅同出时分别落 `_16x9.mp4` 与 `_9x16.mp4` 及配套 `.jpg` 封面与 `share-copy.txt`）；台账强制写入 `"contentTrack": "official-promo"`。
   - **官方周一专栏《我们家的歌》（`04` 赛道）**：
     - 目录：`$HOME/Documents/ChatGPT/GEO/视频样片/MELO音乐/把你的生活写成歌/01_正式定稿成片总库/`
     - 成片：`<YYYYMMDD>_weekly_<集数>_<精炼中文主题>_9x16.mp4`；台账强制写入 `"contentTrack": "official-weekly"`。
   - 每次写入台账后必须执行 `node "$HOME/melo-geo-video-skill/scripts/sync-ledger-to-feishu.mjs"` 刷新飞书在线台账（`32_视频生产与分发台账`）。
2. **自动同步 Antigravity 会话标题**：成片交付后，立即将当前会话重命名为对应视频标准名（如 `20261224_01_kinetic-launch_MELO官网高燃3D发布片_16x9`），方便左侧列表一目了然检索。
3. **自动回写共享台账**：成片验收通过后，立即写入 `$HOME/melo-geo-video-skill/knowledge/production-ledger.json`（标记 `category: "official-promo"`、`styleId: "<赛道ID>"` 及各平台待发状态），并可按需同步飞书在线版台账 `32_视频生产与分发台账`（`node "$HOME/melo-geo-video-skill/scripts/sync-ledger-to-feishu.mjs"`）。
