#!/usr/bin/env node
// Zero-dependency source fetchers for tech-radar (Node 18+).
// Usage:
//   node fetch-sources.mjs trending [--lang javascript] [--since daily|weekly|monthly] [--limit 15]
//   node fetch-sources.mjs hn [--query "three.js"] [--min-points 50] [--hours 48] [--limit 15]

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) out[key] = true;
      else { out[key] = next; i++; }
    }
  }
  return out;
}

async function fetchText(url, opts = {}) {
  const tries = opts.tries || 3;
  let lastErr;
  for (let i = 0; i < tries; i++) {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), opts.timeoutMs || 20000);
    try {
      const r = await fetch(url, {
        headers: { 'User-Agent': 'tech-radar-sources/1.0', ...(opts.headers || {}) },
        signal: ctl.signal
      });
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.text();
    } catch (e) {
      clearTimeout(timer);
      lastErr = e;
      if (i < tries - 1) await new Promise((res) => setTimeout(res, 2000));
    }
  }
  throw lastErr;
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function clean(s) {
  return decodeEntities(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

async function cmdTrending(args) {
  const lang = args.lang ? String(args.lang).toLowerCase() : '';
  const since = ['daily', 'weekly', 'monthly'].includes(args.since) ? args.since : 'daily';
  const limit = Math.max(1, Math.min(50, parseInt(args.limit, 10) || 15));
  const url = 'https://github.com/trending' + (lang ? '/' + encodeURIComponent(lang) : '') + '?since=' + since;
  const html = await fetchText(url);
  const blocks = html.split('<article class="Box-row">').slice(1);
  const items = [];
  for (const b of blocks) {
    if (items.length >= limit) break;
    const h2 = b.match(/<h2[^>]*>([\s\S]*?)<\/h2>/);
    const scope = h2 ? h2[1] : b;
    const m = scope.match(/href="\/([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+)"/);
    if (!m) continue;
    const repo = m[1];
    const descM =
      b.match(/<p class="col-9[^"]*"[^>]*>([\s\S]*?)<\/p>/) ||
      b.match(/<p[^>]*>([\s\S]*?)<\/p>/);
    const langM = b.match(/itemprop="programmingLanguage"[^>]*>([^<]+)</);
    const starsM =
      b.match(/id="repo-stars-counter-star"[^>]*title="([\d,]+)"/) ||
      b.match(/href="\/[^"]+\/stargazers"[^>]*>[\s\S]*?([\d,]+)\s*<\/a>/);
    const periodM = b.match(/([\d,]+)\s*stars?\s*(?:today|this week|this month)/i);
    items.push({
      repo,
      desc: descM ? clean(descM[1]) : '',
      lang: langM ? clean(langM[1]) : '',
      stars: starsM ? starsM[1] : '',
      period: periodM ? periodM[1] : ''
    });
  }
  if (!items.length) {
    console.error('No repositories parsed (GitHub may be unreachable or the trending HTML changed).');
    console.error('Fallback: GitHub Search API, e.g. https://api.github.com/search/repositories?q=created:>2026-01-01&sort=stars&order=desc');
    process.exit(1);
  }
  console.log('# GitHub Trending (' + (lang || 'all languages') + ', ' + since + ')');
  for (const it of items) {
    console.log(
      '- [' + it.repo + '](https://github.com/' + it.repo + ')' +
        (it.lang ? ' · ' + it.lang : '') +
        (it.stars ? ' · ' + it.stars + '★' : '') +
        (it.desc ? ' — ' + it.desc.slice(0, 150) : '')
    );
  }
}

async function cmdHn(args) {
  const limit = Math.max(1, Math.min(50, parseInt(args.limit, 10) || 15));
  const minPoints = parseInt(args['min-points'], 10) || 0;
  const hours = parseInt(args.hours, 10) || 48;
  const since = Math.floor(Date.now() / 1000) - hours * 3600;
  const filters = ['created_at_i>' + since];
  if (minPoints > 0) filters.push('points>' + minPoints);
  let url =
    'https://hn.algolia.com/api/v1/search?tags=story&hitsPerPage=' + limit +
    '&numericFilters=' + encodeURIComponent(filters.join(','));
  if (args.query) url += '&query=' + encodeURIComponent(String(args.query));
  const text = await fetchText(url, { headers: { Accept: 'application/json' } });
  const j = JSON.parse(text);
  const hits = (j.hits || []).filter((h) => h.title);
  if (!hits.length) { console.log('# Hacker News: 0 hits'); return; }
  console.log('# Hacker News (' + (args.query ? 'query: ' + args.query + ', ' : '') + 'last ' + hours + 'h, points>' + minPoints + ')');
  for (const h of hits) {
    const link = h.url || ('https://news.ycombinator.com/item?id=' + h.objectID);
    console.log(
      '- [' + h.title + '](' + link + ') · ' + (h.points || 0) + ' points · ' +
        (h.num_comments || 0) + ' comments · hn: https://news.ycombinator.com/item?id=' + h.objectID
    );
  }
}

const [cmd, ...rest] = process.argv.slice(2);
const args = parseArgs(rest);
(async () => {
  if (cmd === 'trending') await cmdTrending(args);
  else if (cmd === 'hn') await cmdHn(args);
  else {
    console.error('Usage: node fetch-sources.mjs trending [--lang L] [--since daily|weekly|monthly] [--limit N] | hn [--query Q] [--min-points N] [--hours H] [--limit N]');
    process.exit(1);
  }
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
