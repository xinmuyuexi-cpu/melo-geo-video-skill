---
name: melo-video-publisher
description: MELO GEO 多平台短视频异步上传、排期续排与防重台账总控 Skill。负责将 melo-geo-video 生成的视频按需分发至抖音、小红书、B站、微信视频号、快手及腾讯内容开放平台，严格执行 ego-browser 空间隔离、先查后台再排期（支持每日 1~2 条与弹性衔接确认）、各平台话题/封面/AIGC声明规范，并实时回写 production-ledger.json。
---

# MELO 多平台视频发布总控 Skill

> **共享生产与分发台账**：`/Users/ziqing/melo-geo-video-skill/knowledge/production-ledger.json`
> **权威 `ego-browser` 空间登记表**：`/Users/ziqing/WorkBuddy/GEO一站式管理平台/geo-operation-center/docs/ego_profile_registry.md`

---

## 一、开工前强制检查（铁律）

1. **先读空间登记表与台账**：每次调用 `ego-browser` 前，必须先读 `ego_profile_registry.md` 与 `production-ledger.json`，确认待发视频路径、字幕、封面、以及目标账号归属的 `profileId`。
2. **显式传 `profileId`（严禁省略）**：
   - **抖音「晚渡」（个人矩阵号）**：`profileId: "Default"`（ego 显示名：`您的 ego`）
   - **抖音官方号「MELO音乐」（仅限官方周一专栏）**：`profileId: "Profile 11"`（ego 显示名：`MELO 抖音官方号`，**常规矩阵排期严禁触碰**）
   - **快手「别问我是谁」**：`profileId: "Profile 14"`
   - **B站新号「死要面子先生」**：`profileId: "Profile 1"`（ego 显示名：`Profile 16`）
   - **B站官方号「MELO音乐」（仅限官方周一专栏）**：`profileId: "Profile 10"`（ego 显示名：`MELO B站官方号`，**默认容器，常规矩阵排期严禁误触**）
   - **腾讯内容开放平台「声图工坊」**：`profileId: "Profile 1"`（ego 显示名：`Profile 16`）
   - **微信视频号「风落禾知晚」**：`profileId: "Profile 2"`（ego 显示名：`MELO 小红书官方号`，**仅操作 `channels.weixin.qq.com` 标签页**，写入前实读确认账号）
   - **小红书官方号「MELO音乐」（仅限官方周一专栏或用户明确指定）**：`profileId: "Profile 2"`（ego 显示名：`MELO 小红书官方号`）
   - **小红书个人号「七七」**：`profileId: "Profile 3"`（ego 显示名：`MELO 小红书观察号(七七)`，2026-12-22 用户指定启用为 15 号人物原创视频发布号；**仅操作小红书域名，快手端仍保持只读不误触**）
3. **开工必先实读账号身份 & 静默拒定位弹窗**：进入后台前每轮脚本开头优先调用 `await page.cdp("Browser.setPermission", { permission: { name: "geolocation" }, setting: "denied", origin: "<站点origin>" })`（不传 `browserContextId`）以静默拒绝定位权限弹窗；注意在 `ego-browser v2.3.1+` 等版本中该 CDP 可能抛出 `Browser context management is not supported.`，**脚本务必用 `try / catch` 包裹兜底**，切勿因该警告中断上传流程。进入后台后先核对右上角头像/昵称确认账号无误，再执行上传。遇任何验证码、滑块或登录过期，立刻停手并调用 `await task.handOff()` 请用户接管。

---

## 二、弹性排期与防重确认规则

1. **每日可发 1～2 条（弹性排期，不绝对限死 1 条）**：
   - 每个平台每天允许发布或定时排期 **1～2 条**视频（例如上午 10:00 / 11:00 一条 + 晚间时段第二条，或按用户当次指定时间）。
2. **先回查后台、再决定排期或覆盖**：
   - 上传前先实读该平台后台「作品管理 / 定时发布 / 草稿箱」的最后一条标题与日期，并比对 `production-ledger.json`：
     - 若待发视频在该平台状态已是 `published` / `scheduled`，先提醒用户确认是否需要重发，默认不重复上传；
     - 若目标日期后台已有排期（例如已有 1 条），**先向用户确认是「同日加排第 2 条」「顺延衔接下一可用日期」还是「覆盖/调整指定排期」**（若用户当次指令已明确说明衔接或同日加排，则直接按用户指令执行）。
3. **历史批次衔接**：
   - Codex 历史交接文档（`/Users/ziqing/Documents/ChatGPT/GEO/三平台视频发布交接.md`）中的 `01–58` 号批次与 `melo-geo-video` 新生成视频可并行或衔接排期，统一以**平台后台实读最新排期**为基准。
4. **四赛道硬隔离过滤铁律（强制按台账 `contentTrack` 筛选，严禁串号混传！）**：
   - 台账 `production-ledger.json` 每条视频均有强制字段 `contentTrack`（四选一），上传筛选必须严格按以下映射执行，**绝不允许靠猜或混排**：
     - **`contentTrack === "geo"`（GEO 通用矩阵）**：当用户说「把未发的 **GEO 视频**传到晚渡 / B站 / 快手 / 视频号」时，**严格只筛选 `contentTrack === "geo"` 且目标平台为 `pending` 的视频**，自动屏蔽 `official-promo`、`official-weekly`、`xhs-qiqi` 以及标记 `skipped` 的条目。
     - **`contentTrack === "official-promo"`（官方品牌宣传片）**：仅限 `melo-video-promo` 产出的官方大片（史诗 MV、能力大片、官网 3D 发布片、商业 TVC、猫眼微电影等），**仅在用户明确要求发官方主号（抖音 `Profile 11` / 小红书 `Profile 2` / B站 `Profile 10`）或官网宣传片时才筛选**，严禁混入矩阵号批量排期。
     - **`contentTrack === "official-weekly"`（官方号·周一专栏《我们家的歌》）**：固定**每周一发 1 条**（默认周一 `21:00`），仅投放官方账号（抖音官方号 `Profile 11`、小红书官方号 `Profile 2`，按需含 B站官方号 `Profile 10`），须由用户审片后单独指令触发，并勾选加入官方合集「`我们家的歌`」。
     - **`contentTrack === "xhs-qiqi"`（小红书·七七专属矩阵）**：仅投放小红书个人号「七七」（`Profile 3`），不混入抖音晚渡等其他矩阵号批量续排。
   - **通用标题提取兼容**：若文件名按 `YYYYMMDD_<geo|promo|weekly>_序号_风格ID_发布标题_画幅.mp4` 或旧版 `YYYYMMDD_序号_风格ID_发布标题_画幅.mp4` 命名，直接提取 `<发布标题>`（或台账 `title`）。

---

## 三、分平台上传与合规规范

- **通用标题提取**：若文件名按 `YYYYMMDD_序号_风格ID_发布标题_画幅.mp4` 命名，直接提取 `<发布标题>`（或台账中的 `title`）；若是编号历史原片，去掉开头序号、连字符和 `.mp4`。
- **通用底线**：所有平台均须按规则**勾选「AI 辅助创作 / AIGC 声明」**；抖音 / 小红书 / B站严禁出现「微信搜 / 小程序 / 加V」等站外引流词及价格促销角标。
- **自动生成章节偏好（用户 2026-12-22 明确指示）**：上传视频到各平台（如小红书、抖音、B站等）时，默认优先点击平台自带的 **「智能生成章节 / 自动生成章节」**；**如果该平台无此功能或无法自动生成，直接略过，严禁自己手动填写章节**（自动生成后顺手核查品牌词统一写作 `MELO音乐`）。
  - **抖音智能章节实战细节**：
    1. ASR 语音识别高频误词需自动校对（同时检查「全文总结」textarea 与逐条章节标题/简介，行内点编辑图标修改后须点「确认」，最后点「保存」）：`麦乐/美洛/梅洛/米洛/迈乐/麦洛/脉络`（+音乐）→ `MELO音乐`；`米迪/米弟` → `MIDI`；`苏诺/速诺` → `Suno`。
    2. 2 分钟以上较长视频生成到 98%～100% 时常弹出「知道了 / 后台自动生成」二次确认框，直接点「后台自动生成」或「知道了」放行，切勿死等卡住。
    3. 判定生成失败须精确匹配 `生成失败|无法生成|暂不支持|未检测到`，切勿只匹配「失败」二字导致正文含「失败」被误跳。

1. **抖音（`creator.douyin.com`）**：
   - **标题与简介**：作品标题输入框上限 **30 字**，简介框放正文 + 5 个 `#话题`（必带 `#MELO音乐` + 相关性话题如 `#AI音乐` `#AI写歌` `#编曲` + 1 个引流词 `#Suno`）；发布包若含具体价格数字（如「月卡58元」），抖音简介建议软化为「开通会员即享完整商用版权」以防限流。
   - **封面规范**：**优先自己上传配套双封面**（`covers/cover_3x4.png` 填「竖封面 3:4」+ `covers/cover_4x3.png` 填「横封面 4:3」，消除发文助手「横/竖双封面缺失」提示并保证搜索结果页与主页大字清晰不裁切）；注意横屏与竖屏视频在封面弹窗中「设置横封面 / 设置竖封面」Tab 默认先后顺序相反，脚本应按 Tab 文案定位并直接对 `input.semi-upload-hidden-input` 传文件。仅当历史老片无配套定制封面时，再采用平台自动识别封面。
   - **定时窗口上限**：抖音定时发布仅支持 **2 小时后至 14 天内**，批量续排前需先核对 14 天边界。
   - **AIGC 声明**：在「自主声明」弹窗中必选「内容由AI生成」并点「确定」。
2. **小红书（`creator.xiaohongshu.com`）**：
   - 优先使用 `3:4`（`cover_3x4.png`）或 `9:16` 封面；正文与首评克制自然，严禁站外引流与绝对化用语。
3. **B站（`member.bilibili.com`）**：
   - 优先匹配 `16:9` 横屏视频与 `cover_16x9.png`（或 `4:3`）；选对音乐/科技数码分区与相关性标签。
4. **微信视频号（`channels.weixin.qq.com`）**：
   - 支持定时发布或先存草稿；**注意若存草稿会重置定时开关，正式提交前务必重设时间并核验显示为定时发布**。
5. **快手（`cp.kuaishou.com`）**：
   - 上传配套封面与去序号标题，按计划时段定时或立即发布。

---

## 四、发布后回写台账与浏览器收尾

1. 每完成一个平台的上传 / 定时 / 存草稿后，必须在后台列表页回查确认标题、时间、状态无误，并立即更新 `/Users/ziqing/melo-geo-video-skill/knowledge/production-ledger.json` 中对应视频的 `platforms.<platform>` 状态（`scheduled` / `drafted` / `published`、`scheduledAt`、`account`、`note`）；更新完毕后顺手执行 `/Users/ziqing/.local/bin/node /Users/ziqing/melo-geo-video-skill/scripts/sync-ledger-to-feishu.mjs` 刷新飞书在线版台账（`32_视频生产与分发台账`）。
2. 临时浏览器窗口完成后，务必调用 `await task.finish({ keep: [] })` 关闭（不关闭用户自己的常驻窗口）。

- **《我们家的歌》周一官号系列合集铁律**：在 MELO 官方号（抖音 `Profile 11`、小红书 `Profile 2` 等）发布任何《我们家的歌》系列视频时，**一律勾选加入官方合集「`我们家的歌`」**（合集 1080×1080 封面存档于 `~/Documents/ChatGPT/GEO/视频样片/MELO音乐/把你的生活写成歌/00_总览与人物图库/03_品牌片尾资产/`）。
