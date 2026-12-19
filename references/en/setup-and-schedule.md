# First-time setup: creating the scheduled task (needs explicit user consent)

## Principles

- Do not create or modify any scheduled task without the user's explicit consent.
- Consent applies only to the task that was shown; if the user changes requirements → show it again → confirm again.
- The created task researches and recommends only and writes the specified report and record files; nothing gets installed.
- Create one task at a time; if the user already has a task of the same name/kind, ask whether to edit it or create a new one.

## Preview checklist for the user

Show these before creating:

- Task name
- Frequency and time (with timezone), e.g. "daily 21:30 (Asia/Shanghai)"
- Delivery target (default: this conversation)
- What it does: research and recommend only; no install, no enable, no config change
- Where it writes: `<OUTPUT_DIR>/日报-YYYYMMDD.md`, `<OUTPUT_DIR>/记录.md`
- Task prompt (full text or summary)
- One line: "Reply 'agree' and I'll create it; tell me if you want anything changed."

## Choosing topics (the user must be able to choose)

- **During first-time setup, ask the user once which topics to follow** (multi-select); do not pick them for the user and create the task.
- If a question tool is available (e.g. DSH's `ask_user_question` with `multi_select`), offer: Design tools/PPT/layout/typography, AI plugins/skills/MCP, 3D modeling/Blender, Game dev/three.js, Video/MG, Writing/knowledge management, Hardware/DIY, Scientific visualization/data, Sound design + Custom; otherwise ask in text.
- The user can also open `radar-form.html`, tick/fill custom topics, and hand the generated enable prompt or config.json to the AI.
- Only use the default 6 topics when the user explicitly says "use defaults / whatever".
- When topics change: update `interests` in `tech-radar.config.json` first; no need to recreate the task.

## Choosing the time (the user must be able to set it)

- **Ask the user once during first-time setup**: what time should it run daily? Default 21:30 (user's local timezone).
- Options are better: if a question tool is available (e.g. DSH's `ask_user_question`), offer `21:30 (default)` / `08:00` / `12:30` / `Custom`; otherwise ask in text. The user can also use the time picker in `radar-form.html`.
- "agree" without a time / no time specified → use 21:30; if the user gave a time → use it.
- Timezone defaults to the user's local timezone (fall back to `Asia/Shanghai`), and is shown in the preview.
- `rrule`'s `DTSTART` must use **the time the user chose**, with the date set to the next occurrence of that time (roll to tomorrow if it has passed today).
- Later, if the user says "change it to 08:00" / "make it weekdays": first update `schedule.time` / `frequency` / `weekday` in `tech-radar.config.json`, then recompute `rrule` with the task-edit tool (DSH: `schedule_edit`), and tell the user the new next trigger time.

## Creating in DSH (DeepSeek Harness)

Tool: `schedule_create`, arguments:

- `title`: `Tech Radar · Daily` (or whatever the user names it)
- `prompt`: a short prompt referencing this skill, see the template below (replace `<SKILL_DIR>`, `<CONFIG_PATH>`, `<OUTPUT_DIR>` with real paths)
- `rrule` (replace `HHMMSS` with the user's chosen time; e.g. 08:00 → `080000`; date = the next occurrence):
  - Daily:
    ```
    DTSTART;TZID=<user timezone>:YYYYMMDDTHHMMSS
    RRULE:FREQ=DAILY
    ```
  - Weekdays:
    ```
    DTSTART;TZID=<user timezone>:YYYYMMDDTHHMMSS
    RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR
    ```
  - Weekly on a given day: `RRULE:FREQ=WEEKLY;BYDAY=MO` (the day the user chose)
  - Example: daily 21:30, timezone `Asia/Shanghai` → `DTSTART;TZID=Asia/Shanghai:YYYYMMDDT213000`
- `target`: `this_session` (write into the current conversation's automation); `new` or `new_once` only if the user explicitly wants a separate conversation.

After creating, tell the user the returned task id and next trigger time; edit/pause/delete via `schedule_edit` / `schedule_view`.

## Other environments

- Agents with scheduled-task / loop / cron / sub-agent timer abilities: use their equivalent tools with the same principle (preview → user agrees → create).
- Environments without scheduling: give the user the task prompt below and the suggested frequency, so they can add it to Task Scheduler / cron / GitHub Actions manually.

## Task prompt template

If there is no config file on disk, embed the config JSON in the prompt instead of `<CONFIG_PATH>`. Write the prompt in the user's language; English example:

```
This is the scheduled "Tech Radar" task. Read and follow the skill `tech-radar` (`<SKILL_DIR>/SKILL.en.md`) section "Every trigger (scheduled or manual)", then:
1. Read the config `<CONFIG_PATH>` and the record `<OUTPUT_DIR>/记录.md` (avoid repeats).
2. Following the config's topics and rotation, find 2–3 worth-a-look related items + at least 1 offbeat item today (plus 1 extra on Sundays per config).
3. Write `<OUTPUT_DIR>/日报-YYYYMMDD.md` and update `<OUTPUT_DIR>/记录.md`.
4. Finish with a short opinion-style summary: 2–3 related + at least 1 offbeat + one follow-up line + report path.
Research and recommend only — do not install, enable, or change any configuration.
```

## After creating

- Tell the user the task id and next trigger time.
- Tell the user how to pause / change the time / delete it (per this environment's task management).
- Do not ask "want automation?" again.
