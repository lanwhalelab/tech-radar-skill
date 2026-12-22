# 技术雷达 · Tech Radar Skill

**中文** | [English](README.md)

**也在 [Agensi](https://www.agensi.io/skills/tech-radar-daily-opinionated-tech-digest) 上架（免费）。**

一个给 AI 读的「定时技术雷达」skill：按你填的方面，定期逛 GitHub、插件商店和文章，挑出值得一看的东西，写成观点式日报，并记下推荐过的条目避免重复。**只推荐，不安装。**

装好后 AI 读到它会先问你**关注哪些方面、每天几点跑**，然后展示将要创建的定时任务——你回一句「同意」，它才会把任务写进当前对话的自动化任务里。

## 它每条推荐长什么样

正文是观点式，不是表格：

- 每天 2–3 条跟你关注方向相关的 + 至少 1 条「圈外」（随机领域的，不硬扯和你的关系）；周日再加 1 条反信息茧房。
- 每条：是什么 → 对你有什么用 → 建议看不看（可以先别装）。
- 风险压成一句，链接跟名字后面；许可证 / 依赖 / 更新时间 / 核对情况放日报附录。
- 结尾留一句可选跟进。

## 目录

```
tech-radar-skill/
├── SKILL.md                     给 AI 读的主文档（中文）
├── SKILL.en.md                  给 AI 读的主文档（英文）
├── README.md                    英文说明（GitHub 默认显示）
├── README.zh.md                 这份中文说明
├── config.example.json          配置示例（全部字段）
├── radar-form.html              单文件配置界面（离线、不联网、中英可切换）
├── radar-view.html              四象限雷达视图（离线；导入 记录.md）
├── preview.png                  配置界面截图
├── preview-radar.png            四象限视图截图
├── LICENSE
├── scripts/
│   └── fetch-sources.mjs        GitHub Trending / Hacker News 抓取（Node 18+，零依赖）
├── references/
│   ├── setup-and-schedule.md    首次启用 / 创建定时任务的规则与各环境做法
│   ├── style-guide.md           观点式写法 + 反信息茧房
│   ├── sources.md               信源分层 / 相关度打分 / 扩展来源
│   ├── report-template.md       日报模板
│   ├── record-template.md       记录模板
│   └── en/                      上面五份的英文版
└── examples/
    ├── example-report.md        虚构的示例日报（中文，看格式用）
    └── example-report.en.md     英文版虚构示例
```

## 安装

- **DSH**：把本目录复制到 `~/.dsh/skills/tech-radar/`（或工作区 `.dsh/skills/tech-radar/`）。
- **其他能读 `SKILL.md` 的 agent**：放进它的 skill 目录，或直接把 `SKILL.md` 丢给它读。
- 不需要安装任何插件，也不依赖任何运行时库。

## 首次启用

1. 对 AI 说「启用技术雷达」/「帮我开个技术雷达」。
2. AI 会说明要把这件事做成定时任务，并**先问你两件事**：**想关注哪些方面（可多选，也支持自定义或打开 `radar-form.html` 填）**、**每天几点跑（默认 21:30、本地时区；想换直接说，像 08:00、12:30）**；然后展示将要创建的任务。
3. **你回复「同意」后**它才创建（按你选的时间）：
   - 有定时任务能力的环境（比如 DSH 的 `schedule_create`）→ 直接写进当前对话的自动化任务；
   - 没有的环境 → AI 给你一段可复制的任务文本，你手动加到系统计划任务 / cron / GitHub Actions。
4. 想换关注的方面：直接告诉 AI，或打开 `radar-form.html` 填好把提示词发给它。
5. 之后每次触发按流程跑，不会再问你「要不要开自动化」。

## 界面

![配置界面](preview.png)

双击 `radar-form.html`（单文件、离线、不联网）：

- 右上角 **中文 / EN** 切换整个界面和生成的启用提示词语言（`language` 字段也会跟着变）；
- 勾选/填写想要的方面、每期条数、圈外条数、频率与时间、投递目标等；
- 点「生成」→ 得到 `tech-radar.config.json` 和一段可直接贴给 AI 的启用提示词。

## 配置

字段见 `config.example.json`：

| 字段 | 说明 |
|---|---|
| `interests[]` | 关注的方面：`label` 名称、`keywords` 搜索关键词 |
| `rotation` | `rotate` 按星期轮换方面 / `all` 每天覆盖全部方面 |
| `offbeat` | `per_issue` 每期圈外条数、`sunday_extra` 周日是否加 1 条、`exploration_theme` 可选探索主题 |
| `report` | 相关条数上下限、总条数上下限、风格、输出目录、是否写元数据附录 |
| `exclude_keywords` | 不想看到的词，命中即跳过 |
| `schedule` | 频率（daily / weekdays / weekly + weekday）、时间、时区、投递目标（this_session / new / new_once） |

## 输出

默认写在工作区 `tech-radar/` 下（可在表单或配置里改 `report.output_dir`）：

- `日报-YYYYMMDD.md` —— 当日观点式推荐 + 元数据附录
- `记录.md` —— 已推荐条目清单，避免重复

## 平台适配

- **DSH**：`schedule_create` 可把任务写进当前对话（`target: this_session`），`prompt` 里引用本 skill 的 `SKILL.md` 路径和配置文件路径。
- **其他 agent**：有定时/loop/cron 能力的按同样原则（先预览 → 用户同意 → 再建）；没有的就输出可复制的任务文本，让用户手动建。

## 增强能力

- **信源分层**：一手 / 官方源优先于社区源、二手转述；详见 `references/sources.md`。
- **多源**：随附 `scripts/fetch-sources.mjs`（Node 18+，零依赖）可抓 GitHub Trending 与 Hacker News：
  ```
  node scripts/fetch-sources.mjs trending --lang javascript --since weekly
  node scripts/fetch-sources.mjs hn --query "three.js" --min-points 50 --hours 48
  ```
- **相关度打分**：每个候选按 相关 / 新鲜 / 料实 各 1–5 分，排序取前，打分明细写进日报附录。
- **数据时间戳**：日报开头标「数据截至 YYYY-MM-DD HH:MM」。
- **四象限视图**：记录攒多了以后，把 `记录.md` 粘贴/上传到 `radar-view.html`（离线单文件），生成「插件 / 仓库 / 文章 / 圈外 × 采纳 / 试用 / 评估 / 暂缓」雷达图，可逐条改圈层。

![四象限视图](preview-radar.png)

## 安全与隐私

- 只调研推荐：绝不安装、启用、改配置。
- 定时任务只在用户明确同意后创建；用户拒绝或没回应就不建。
- 本仓库不含任何个人资料；`radar-form.html` 不联网、不上传任何内容；运行时只读你的配置。
- AI 的联网搜索受它所在环境的安全策略约束。

## 许可

MIT
