# Tech Radar · Tech Radar Skill

**English** | [中文](README.zh.md)

**Also listed on [Agensi](https://www.agensi.io/skills/tech-radar-daily-opinionated-tech-digest) (free).**

A "scheduled tech radar" skill for AI agents: based on the topics you choose, it periodically browses GitHub, plugin registries, and articles, picks out things worth a look, writes an opinion-style daily report, and keeps a record of what was recommended so it doesn't repeat itself. **Recommend only, never install.**

After installing, the AI will first ask which topics you want to follow and what time it should run, then show you the scheduled task it is about to create — it only writes that task into the current conversation's automation after you reply "agree".

## What each issue looks like

The body is opinion-style, not tables:

- Each issue: 2–3 items related to your topics + at least 1 "offbeat" item (from a random unrelated domain, no forced connection to your interests); plus 1 extra anti-echo-chamber item on Sundays.
- Each item: what it is → what it could mean for you → whether to look (you can say "don't install yet").
- Risks in one sentence, link right after the name; license / dependencies / last update / verification go in the report appendix.
- Ends with one optional follow-up line.

## Directory

```
tech-radar-skill/
├── SKILL.md                     Chinese skill doc (for AI)
├── SKILL.en.md                  English skill doc (for AI)
├── README.md                    English README (this file, shown on GitHub by default)
├── README.zh.md                 Chinese README
├── config.example.json          Full config example
├── radar-form.html              Single-file config builder (offline, zh/en switchable)
├── radar-view.html              Four-quadrant radar view (offline; imports 记录.md)
├── preview.png                  Screenshot of the config builder
├── preview-radar.png            Screenshot of the four-quadrant view
├── LICENSE
├── scripts/
│   └── fetch-sources.mjs        GitHub Trending / Hacker News fetchers (Node 18+, zero deps)
├── references/
│   ├── setup-and-schedule.md    First-time onboarding / scheduling rules (zh)
│   ├── style-guide.md           Opinion style + anti-echo-chamber (zh)
│   ├── sources.md               Source tiers / relevance scoring / extra sources (zh)
│   ├── report-template.md       Daily report template (zh)
│   ├── record-template.md       Recommendation record template (zh)
│   └── en/
│       ├── setup-and-schedule.md
│       ├── style-guide.md
│       ├── sources.md
│       ├── report-template.md
│       └── record-template.md
└── examples/
    ├── example-report.md        Chinese fictional example
    └── example-report.en.md     English fictional example
```

## Install

- **DSH**: copy this directory to `~/.dsh/skills/tech-radar/` (or `.dsh/skills/tech-radar/` in your workspace).
- **Other agents that read `SKILL.md`**: put it in their skill directory, or hand `SKILL.md` (or `SKILL.en.md` for English) directly to the agent.
- No plugins to install, no runtime dependencies.

## First-time setup

1. Tell your AI "set up a tech radar" (or "启用技术雷达").
2. The AI says it will make this a scheduled task and **first asks you two things**: **which topics to follow** (multi-select presets, custom topics, or use `radar-form.html`) and **what time to run** (default 21:30, local timezone; say e.g. 08:00 or 12:30 to change). Then it shows the task it is about to create.
3. **Only after you reply "agree"** does it create the task (at your chosen time):
   - Environments with scheduling tools (like DSH's `schedule_create`) → it writes the task into the current conversation's automation;
   - Environments without one → it gives you a copyable task prompt to add to Task Scheduler / cron / GitHub Actions yourself.
4. To change topics or time later: just tell the AI, or open `radar-form.html`.
5. From then on each trigger runs the flow; it won't ask "want automation?" again.

## Config builder UI

![Config builder](preview.png)

Open `radar-form.html` (single file, offline, no network):

- Switch 中文 / EN in the top-right corner;
- Tick/fill topics, items per issue, offbeat count, frequency, time, delivery target, etc.;
- Click Generate → get `tech-radar.config.json` and an enable prompt to paste to your AI.

## Config

See `config.example.json`:

| Field | Meaning |
|---|---|
| `interests[]` | Topics to follow: `label` name, `keywords` search terms |
| `rotation` | `rotate` rotate topics by weekday / `all` cover every topic each run |
| `offbeat` | `per_issue` offbeat count, `sunday_extra` add 1 on Sundays, `exploration_theme` optional weekly theme |
| `report` | Related min/max, total min/max, style, output dir, metadata appendix on/off |
| `exclude_keywords` | Words to skip (any match is excluded) |
| `schedule` | Frequency (daily / weekdays / weekly + weekday), time, timezone, delivery target (this_session / new / new_once) |

## Output

Written under the workspace `tech-radar/` by default (change `report.output_dir` in the form or config):

- `日报-YYYYMMDD.md` — the issue (opinion-style body + metadata appendix; the file name stays Chinese for compatibility)
- `记录.md` — list of past recommendations, used for de-duplication

## Platform notes

- **DSH (DeepSeek Harness)**: `schedule_create` can write the task into the current conversation (`target: this_session`); its `prompt` references this skill's `SKILL.en.md` path and the config path.
- **Other agents**: if they have scheduling / loop / cron abilities, follow the same rule (preview → user agrees → create); if not, output a copyable task prompt for the user to add manually.

## Enhancements

- **Source tiers**: official / primary sources before community sources before secondary write-ups; see `references/en/sources.md`.
- **Extra sources**: bundled `scripts/fetch-sources.mjs` (Node 18+, zero deps) fetches GitHub Trending and Hacker News:
  ```
  node scripts/fetch-sources.mjs trending --lang javascript --since weekly
  node scripts/fetch-sources.mjs hn --query "three.js" --min-points 50 --hours 48
  ```
- **Relevance scoring**: score each candidate 1–5 on relevance / freshness / substance, sort and pick the top; the scoring table goes in the report appendix.
- **Data timestamp**: the report starts with "Data as of YYYY-MM-DD HH:MM".
- **Four-quadrant view**: once the record grows, paste/upload `记录.md` into `radar-view.html` (offline single file) to get a "plugins / repos / articles / offbeat × adopt / trial / assess / hold" radar; change rings per item on the page.

![Four-quadrant view](preview-radar.png)

## Safety & privacy

- Research and recommend only: never install, enable, or change config.
- A scheduled task is created only after explicit user consent; if the user declines or doesn't answer, nothing is created.
- This repo contains no personal data; `radar-form.html` makes no network calls and uploads nothing; at runtime the skill only reads your config.
- Web access is subject to the security policy of the environment the AI runs in.

## License

MIT
