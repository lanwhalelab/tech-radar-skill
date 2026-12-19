# Source tiers & extra sources

## Source tiers (primary first)

- **T1 primary / official**: official blog, release notes / changelog, repo README / Release, paper / author page, official docs, official pricing page.
- **T2 community / discovery**: GitHub Trending, GitHub Search, Hacker News (Algolia), Product Hunt, Dev.to, Lobsters, Hugging Face, npm registry, awesome lists.
- **T3 secondary / rehashed**: tech media, aggregation blogs, newsletter roundups — leads only; verify against T1 when citing.

Link each item to T1 when possible; metadata (license / last update / size / deps) must come from the repo or official page; if you cannot verify it, write "not verified".

## Data timestamp

- Start the report with "Data as of: YYYY-MM-DD HH:MM (user timezone)".
- Say so when something cannot be fetched or is stale; never pretend it is fresh. Tool failures go under "Tools & sources" with the reason.

## Relevance scoring (screen before writing)

Score each candidate 1–5 on three axes:

| Axis | What to look for |
|---|---|
| Relevance | Fits today's topics / the user's direction |
| Freshness | Updated within the last year, or just released |
| Substance | Has README / docs / demo; usable or readable |

Sort by total, take the top items; put the scoring table in the report appendix (candidate / three scores / total / one-line verdict). Don't pad with low scorers.

## Extra sources

- **GitHub Trending**: bundled script `scripts/fetch-sources.mjs trending` (Node 18+, zero deps). Add `--lang javascript` for a language, `--since daily|weekly|monthly` for the window.
- **Hacker News**: bundled script `scripts/fetch-sources.mjs hn --query "three.js" --min-points 50 --hours 48` (HN Algolia API).
- **GitHub Search**: `https://api.github.com/search/repositories?q=<keywords>&sort=stars&order=desc&per_page=10` (rate-limited without a token; switch sources instead of hammering).
- **npm registry search**: `https://registry.npmmirror.com/-/v1/search?text=<keywords>&size=20`.
- **Others**: Product Hunt GraphQL, ArXiv API, Hugging Face Hub API, Dev.to Forem API, Lobsters RSS (call their official endpoints when needed).

## Four-quadrant view

Once the record has enough entries, paste / upload `记录.md` into `radar-view.html` (single file, offline, no network):

- Quadrants = plugins / repos / articles / offbeat; rings = adopt / trial / assess / hold.
- Status mapping: 已安装 → adopt; 值得看 / 值得读 → trial; 先记着 → assess; 已放弃 / 暂缓 → hold; unrecognized defaults to assess and can be changed per item on the page.
- Use it to see how accumulated recommendations distribute, or for a presentation.
