# 首次启用：创建定时任务（需用户明确同意）

## 原则

- 未经用户明确同意，不创建、不修改任何定时任务。
- 同意只对展示过的那份任务有效；用户改了需求 → 重新展示 → 再确认。
- 创建的任务只做调研推荐，写入指定的日报与记录文件；不安装任何东西。
- 一次只建一个任务；用户已有同名/同类任务时先问是改还是新建。

## 给用户的预览清单

创建前把这几项展示给用户：

- 任务名
- 频率与时间（含时区），例如「每天 21:30（Asia/Shanghai）」
- 投递到哪（默认当前对话）
- 要做的事：只调研推荐，不安装、不启用、不改任何配置
- 写入位置：`<OUTPUT_DIR>/日报-YYYYMMDD.md`、`<OUTPUT_DIR>/记录.md`
- 任务 prompt 原文（或摘要）
- 一句：「回复『同意』我就创建；要改哪项直接说。」

## 关注方面怎么定（必须让用户能选）

- **首次启用时必须问一次用户想关注哪些方面**，可多选；不要让 AI 替他选好直接建。
- 有提问工具（如 DSH 的 `ask_user_question`，开 `multi_select`）就给选项：设计工具/PPT/排版/字体、AI 插件/技能/MCP、3D 建模/Blender、游戏开发/three.js、视频/MG、写作/知识管理、硬件/DIY、科学可视化/数据、声音设计 + 自定义；没有就文字问。
- 用户也可以打开 `radar-form.html` 勾选/填写自定义方面，把生成的启用提示词或 config.json 交给 AI。
- 只有用户明确说「用默认/随便」才用默认 6 个方面。
- 方面有变化时：先更新 `tech-radar.config.json` 的 `interests` 再继续；不用重建任务。

## 时间怎么定（必须让用户能设置）

- **首次启用时问用户一次**：每天几点跑？默认 21:30（用户本地时区）。
- 给选项更好：有提问工具（如 DSH 的 `ask_user_question`）就用它给选项——`21:30（默认）` / `08:00` / `12:30` / `自定义`；没有就文字问。用户也可以直接打开 `radar-form.html` 里的「每天几点」时间选择器。
- 用户回「同意」/没指定时间 → 用 21:30；用户给了时间 → 用用户给的时间。
- 时区默认用户本地时区（拿不到就用 `Asia/Shanghai`），在预览里写明。
- `rrule` 的 `DTSTART` 必须用**用户选的时间**，日期填下一次该时间的日期（已过就顺延到明天）。
- 之后用户说「改成 8:00」「改成每工作日」：先把 `tech-radar.config.json` 的 `schedule.time` / `frequency` / `weekday` 改掉，再用定时任务编辑方式（DSH：`schedule_edit`）按新时间重算 `rrule`，最后告诉用户新的下次触发时间。

## 在 DSH（DeepSeek Harness）里创建

工具：`schedule_create`，参数：

- `title`：`技术雷达 · 每日推荐`（或用户起的名字）
- `prompt`：引用本 skill 的短提示，见下方模板（把 `<SKILL_DIR>`、`<CONFIG_PATH>`、`<OUTPUT_DIR>` 换成实际路径）
- `rrule`（把 `HHMMSS` 换成用户选的时间，比如 `<TIME>` 选 08:00 就写 `080000`；日期填下一次该时间）：
  - 每天：
    ```
    DTSTART;TZID=<用户时区>:YYYYMMDDTHHMMSS
    RRULE:FREQ=DAILY
    ```
  - 工作日：
    ```
    DTSTART;TZID=<用户时区>:YYYYMMDDTHHMMSS
    RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR
    ```
  - 每周某天：`RRULE:FREQ=WEEKLY;BYDAY=MO`（按用户选的那天）
  - 示例：用户选每天 21:30、时区 `Asia/Shanghai` → `DTSTART;TZID=Asia/Shanghai:YYYYMMDDT213000`
- `target`：`this_session`（写进当前对话的自动化任务）；用户明确要单独会话时用 `new` 或 `new_once`。

创建后把返回的任务 id、下次触发时间告诉用户；改/停/删走 `schedule_edit` / `schedule_view`。

## 其他环境

- 有定时任务 / loop / cron / 子代理定时能力的 agent：用它的对应工具，按同一原则走（预览 → 用户同意 → 创建）。
- 没有定时能力的环境：把下面的任务 prompt 和建议的频率给用户，让他手动加到系统计划任务 / cron / GitHub Actions。

## 任务 prompt 模板

没有落盘配置文件时，把配置 JSON 直接写进 prompt 里代替 `<CONFIG_PATH>`。

```
这是「技术雷达」定时任务。请先阅读并遵循 skill `tech-radar`（`<SKILL_DIR>/SKILL.md`）的「每次触发执行流程」，然后：
1. 读配置 `<CONFIG_PATH>` 与记录 `<OUTPUT_DIR>/记录.md`（避免重复推荐）。
2. 按配置的方面与轮换规则，今天找值得一看的 2–3 条相关内容 + 至少 1 条圈外内容（周日按配置加 1 条）。
3. 写 `<OUTPUT_DIR>/日报-YYYYMMDD.md`，更新 `<OUTPUT_DIR>/记录.md`。
4. 最后用简短观点式汇报：相关 2–3 条 + 圈外至少 1 条 + 一行跟进 + 日报路径。
只调研推荐，不安装、不启用、不改任何配置。
```

## 创建之后

- 告知任务 id 与下次触发时间。
- 告知怎么暂停 / 改时间 / 删除（用本环境的定时任务管理方式）。
- 不要再问用户「要不要开自动化」。
