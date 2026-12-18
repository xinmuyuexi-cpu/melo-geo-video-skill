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
   - **抖音「晚渡」**：`profileId: "Default"`（ego 显示名：`您的 ego`）
   - **快手「别问我是谁」**：`profileId: "Profile 14"`
   - **B站新号「死要面子先生」**：`profileId: "Profile 1"`（ego 显示名：`Profile 16`）
   - **腾讯内容开放平台「声图工坊」**：`profileId: "Profile 1"`（ego 显示名：`Profile 16`）
   - **微信视频号「风落禾知晚」**：`profileId: "Profile 2"`（ego 显示名：`MELO 小红书官方号`，**仅操作 `channels.weixin.qq.com` 标签页**，写入前实读确认账号）
   - **小红书官方号「MELO音乐」**：`profileId: "Profile 2"`（ego 显示名：`MELO 小红书官方号`）
3. **开工必先实读账号身份**：进入后台后先核对右上角头像/昵称确认账号无误，再执行上传。遇任何验证码、滑块或登录过期，立刻停手并调用 `await task.handOff()` 请用户接管。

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

---

## 三、分平台上传与合规规范

- **通用标题提取**：若文件名按 `YYYYMMDD_序号_风格ID_发布标题_画幅.mp4` 命名，直接提取 `<发布标题>`（或台账中的 `title`）；若是编号历史原片，去掉开头序号、连字符和 `.mp4`。
- **通用底线**：所有平台均须按规则**勾选「AI 辅助创作 / AIGC 声明」**；抖音 / 小红书 / B站严禁出现「微信搜 / 小程序 / 加V」等站外引流词及价格促销角标。

1. **抖音（`creator.douyin.com`）**：
   - 带 `#MELO音乐` + 相关性话题（如 `#AI音乐` `#AI写歌` `#编曲` `#Suno`）；
   - 上传配套竖屏封面（`9:16` / `3:4`），若生成智能章节，务必检查产品名称统一写作 **`MELO音乐`**（严禁出现错别字）。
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

1. 每完成一个平台的上传 / 定时 / 存草稿后，必须在后台列表页回查确认标题、时间、状态无误，并立即更新 `/Users/ziqing/melo-geo-video-skill/knowledge/production-ledger.json` 中对应视频的 `platforms.<platform>` 状态（`scheduled` / `drafted` / `published`、`scheduledAt`、`account`、`note`）。
2. 临时浏览器窗口完成后，务必调用 `await task.finish({ keep: [] })` 关闭（不关闭用户自己的常驻窗口）。
