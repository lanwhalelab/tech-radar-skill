---
name: tech-radar
description: Tech Radar — periodically browses GitHub, plugin registries, and articles for the topics the user chose, and writes an opinion-style daily report with a dedupe record. When this skill is first read after installation, it proactively tells the user they can turn it into a scheduled automation task, and only writes the task into the current conversation's automation after the user replies "agree". Use when the user asks to set up or run a tech radar / 技术雷达 / daily tech recommendations / a recurring digest of new things in chosen topics, or when a scheduled tech-radar task fires.
---

# Tech Radar

Find things worth a look in the topics the user chose, on a schedule, and write an opinion-style daily report. **Recommend only, never install.**

中文版：`SKILL.md`

## Hard rules

- **Research and recommend only**: never install, enable, or change any plugin or configuration; file writes are limited to the report and record in the output directory (plus `tech-radar.config.json` after the user agrees).
- **Scheduling is the user's call**: never call any scheduling tool without the user's explicit consent. Consent only applies to the exact task shown to the user; if requirements change, show it again and confirm again.
- Do not collect or write the user's personal information; the config only holds the topics and preferences the user filled in.
- Every recommendation must include a link; do not invent metadata you cannot verify — write "not verified".

## First time this skill is read after install: onboard, don't run

When the user first asks you to enable/use the tech radar (or has just installed this skill), **do not start researching, and do not create a scheduled task directly**. Do this:

1. **Tell the user about publishing an automation task**: in one or two sentences — "I can turn the tech radar into a daily scheduled task — research and recommend only, nothing gets installed; by default daily at 21:30 (user's local timezone): 2–3 related items + at least 1 offbeat item, plus 1 extra anti-echo-chamber item on Sundays; output goes to `tech-radar/`".
2. **Let the user choose the run time (must ask once)**: ask "What time should it run? Default 21:30 (your timezone); say another time like 08:00, 12:30, 20:00, or pick one in `radar-form.html`".
   - If a question tool is available (e.g. DSH's `ask_user_question`), offer options: `21:30 (default)` / `08:00` / `12:30` / `Custom`; otherwise ask in text.
   - If the user replies "agree" without specifying a time → use default 21:30; if they gave another time → use theirs.
   - Default the timezone to the user's local timezone (fall back to `Asia/Shanghai` if unknown) and show it in the preview for confirmation.
3. **Let the user choose topics (must ask once)**: ask "Which topics do you want to follow? (multi-select)" — do not pick them for the user and create the task.
   - Use a question tool if available (e.g. DSH's `ask_user_question` with `multi_select`) with presets: Design tools / PPT / layout / typography; AI plugins / skills / MCP; 3D modeling / Blender; Game dev / three.js; Video / MG; Writing / knowledge management; Hardware / DIY; Scientific visualization / data; Sound design — plus a "Custom" option for the user to write topics + keywords. Otherwise ask in text.
   - The user can also open `radar-form.html` and tick/fill topics ("Custom topics" one per line: `name | keywords`), then send you the generated enable prompt (or config.json).
   - If the user already gave a config (pasted, or `tech-radar.config.json` exists and already has topics) → use the config for the preview without asking again.
   - Only use the default 6 topics (Design tools/PPT/layout/typography, AI plugins/skills/MCP, 3D modeling, Game dev/three.js, Video/MG, Writing/knowledge management) when the user explicitly says "use defaults / whatever"; otherwise do not decide for them.
   - If the user chooses more than 8 topics, remind them the per-issue item count is limited and suggest narrowing or raising the count.
4. **Show the task preview**: task name, frequency and time (with timezone, using the chosen time), delivery target (default: this conversation), task prompt or summary, output location, research-only/no-install. Then ask explicitly: "Reply 'agree' and I'll write it into the automation task of this conversation; tell me if you want anything changed."
5. **Only create when the user explicitly agrees** ("agree", "ok", "sure", "go ahead"), see `references/en/setup-and-schedule.md` (`rrule` must use the chosen time). No reply, refusal, or casual mention → do not create, do not push.
6. After creating: tell the user the task id, next trigger time, and how to pause/change/delete; never ask "want automation?" again.

### Changing time / frequency (only when the user asks)

1. Update `schedule.time` (or `frequency` / `weekday`) in `tech-radar.config.json`, keeping other fields.
2. Recompute `rrule` for the new time with the environment's task-edit tool (DSH: `schedule_edit`; `DTSTART` = the next occurrence of the target time; if today's time has passed, roll to tomorrow).
3. Tell the user the new next trigger time. Only edit scheduled tasks through explicit user requests.

> When the user manually says "run the tech radar once" / "what's new today": run the "Every trigger" flow below directly; do not ask about automation.

## Config

- Read workspace `tech-radar.config.json` (or a path the user specifies). Fields: `config.example.json`; missing fields use defaults.
- No config file: ask the user for topics and time during first-time onboarding (see "First time this skill is read" above); only use the default 6 topics if the user says "use defaults"; other missing fields use defaults. You may write `tech-radar.config.json` after the user agrees.
- `rotation`: `rotate` = rotate topics by weekday (pick 1–2 topics per day, don't repeat the same batch every day; you can spread topics across Mon/Wed/Fri, Tue/Thu/Sat, Sunday); `all` = cover all topics daily, pick by freshness/value.
- `offbeat.sunday_extra`: `1` = add 1 extra anti-echo-chamber item on Sundays; `0` = no extra.

## Every trigger (scheduled or manual)

1. **Read records**: read `<output_dir>/记录.md` (create if missing), list already-recommended items to avoid duplicates; then read the config.
2. **Pick today's topics**: use the current date (user timezone) and `rotation` to choose topics from `interests`.
3. **Find sources**:
   - Plugin/ecosystem directories: this environment's plugin-directory tool (when available); npm registry search (e.g. `https://registry.npmmirror.com/-/v1/search?text=keyword&size=20` or the matching registry); other plugin marketplaces, awesome lists.
   - GitHub: `https://api.github.com/search/repositories?q=<keyword>&sort=stars&order=desc&per_page=10` or web search. Unauthenticated access may be rate-limited; don't hammer it; if limited, switch sources and note it.
   - Extra sources (bundled script `scripts/fetch-sources.mjs`, Node 18+, zero deps): GitHub Trending → `node scripts/fetch-sources.mjs trending --lang javascript --since weekly`; Hacker News → `node scripts/fetch-sources.mjs hn --query "three.js" --min-points 50 --hours 48`. Also consider Product Hunt, ArXiv, Hugging Face, Dev.to, Lobsters (endpoints in `references/en/sources.md`).
   - **Source tiers**: primary / official sources (official blog, release notes, repo README / Release, paper) before community sources (HN, GitHub Trending, Product Hunt, Dev.to, Lobsters) before secondary write-ups; link each item to a primary source when possible. See `references/en/sources.md`.
   - Offbeat: pick a random domain unrelated to the user's topics (sound design, generative art, typography history, materials/craft, physics simulation, hardware DIY, indie game postmortems, archaeology/craft, music theory, ...); sources may include Hacker News, indie game dev logs, design blogs.
   - Open the README / metadata to verify candidates; prefer repos updated within 1 year, with stars and a README.
   - Skip anything matching `exclude_keywords`.
4. **Choose items (score before picking)**: score each candidate 1–5 on **relevance** (fits today's topics), **freshness** (updated within a year or just released), and **substance** (README / docs / demo; usable); sort by total and take the top ones; put the scoring table in the report appendix. Related `report.relevant_min`–`relevant_max`; offbeat `offbeat.per_issue` (plus `sunday_extra` on Sundays); total within `report.total_min`–`total_max`. Don't pad with low scorers.
5. **Write the daily report**: `<report.output_dir>/日报-YYYYMMDD.md`, opinion-style body + metadata appendix (template: `references/en/report-template.md`); start with "Data as of: YYYY-MM-DD HH:MM (timezone)"; say so when data cannot be fetched or is stale. The file names `日报-YYYYMMDD.md` and `记录.md` stay Chinese for compatibility across both language versions.
6. **Update the record**: append items to `<report.output_dir>/记录.md` (template: `references/en/record-template.md`).
7. **Summarize**: final reply is the short version — 2–3 related + at least 1 offbeat + one follow-up line + report path.

## Opinion-style writing (user-chosen style)

- Like a friend forwarding something they just came across, not a manual.
- Each item: what it is → what it means for the user (their project/direction) → whether to look (can say "worth a look", "save it", "don't install yet").
- Offbeat items: don't force a connection — "what it is + why it's counterintuitive / fun".
- No tables, no metadata dumping in the body; risks in one sentence (e.g. "needs a browser extension; new version unverified"); link right after the name.
- Full metadata (license, dependencies/size, last update, permissions/network, verification) goes to the report appendix.
- End with one optional follow-up line.
- Anti-echo-chamber rules: `references/en/style-guide.md`.

## Four-quadrant view (optional)

Once the record has enough entries, paste / upload `记录.md` into `radar-view.html` (single file, offline) to render a four-quadrant radar: quadrants = plugins / repos / articles / offbeat; rings = adopt / trial / assess / hold (status mapping: 已安装 → adopt; 值得看 / 值得读 → trial; 先记着 → assess; 已放弃 / 暂缓 → hold; unrecognized defaults to assess and can be changed per item on the page). Useful when the user wants to see the distribution of accumulated recommendations or for a presentation.

## When tools are unavailable

If the plugin directory or search APIs are rejected / rate-limited / down: note the reason under "Tools & sources" in the report, switch to an available source (npm registry search, web search, README mirrors, etc.), don't hammer and don't fabricate.
