/**
 * Pull news posts from a Google Sheet (published to the web as CSV) into data/news.json.
 *
 * LinkedIn has no API for reading your own posts without partner approval, so the sheet is
 * the inbox: add one row per post. Columns (header row, any order, case-insensitive):
 *
 *   date     2026-11 or 2026-11-24          required
 *   title                                   required
 *   summary  one or two sentences            required
 *   kind     Insight | Event | Teaching | Industry | Outreach   (default Insight)
 *   link     https://www.linkedin.com/posts/...                  optional
 *   tags     separated by ;                                      optional
 *
 * Run: `pnpm news` (CI runs it before every build, and a schedule rebuilds every 2 days).
 * Needs NEWS_SHEET_CSV_URL. Never fails the build: without the URL, or if the sheet is
 * unreachable or malformed, the committed data/news.json is used as it is.
 * Sheet rows override committed items with the same slug; the rest are kept.
 *
 * Self-check: `node scripts/fetch-news.mjs --selftest`
 */
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const KINDS = ['Insight', 'Event', 'Teaching', 'Industry', 'Outreach'];
const MAX_ROWS = 200;

/** RFC 4180 CSV: quoted fields, "" escapes, commas and newlines inside quotes. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  const endField = () => {
    row.push(field);
    field = '';
  };
  const endRow = () => {
    endField();
    rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') endField();
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      endRow();
    } else field += c;
  }
  if (field !== '' || row.length) endRow();
  return rows.filter((r) => r.some((f) => f.trim() !== ''));
}

const slugify = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .slice(0, 60)
    .replace(/-+$/, '');

const clean = (s, max) => s.replace(/\s+/g, ' ').trim().slice(0, max);

/** Turn sheet rows into NewsItems; invalid rows are skipped with a warning. */
export function rowsToNews(rows) {
  const [header, ...body] = rows;
  if (!header) return [];
  const col = Object.fromEntries(header.map((h, i) => [h.trim().toLowerCase(), i]));
  for (const need of ['date', 'title', 'summary'])
    if (!(need in col)) throw new Error(`sheet has no "${need}" column`);
  const get = (r, k) => (k in col ? (r[col[k]] ?? '').trim() : '');

  const items = [];
  for (const [n, r] of body.slice(0, MAX_ROWS).entries()) {
    const date = get(r, 'date').match(/^(\d{4})-(\d{2})/);
    const title = clean(get(r, 'title'), 160);
    const summary = clean(get(r, 'summary'), 600);
    if (!date || +date[2] < 1 || +date[2] > 12 || !title || !summary) {
      console.warn(`news: skipped row ${n + 2} (needs date YYYY-MM, title and summary)`);
      continue;
    }
    const kindIn = get(r, 'kind').toLowerCase();
    const kind = KINDS.find((k) => k.toLowerCase() === kindIn) ?? 'Insight';
    let link;
    try {
      const u = new URL(get(r, 'link'));
      if (u.protocol === 'https:') link = u.href;
    } catch {
      /* empty or not a URL */
    }
    const tags = get(r, 'tags')
      .split(';')
      .map((t) => clean(t, 40))
      .filter(Boolean)
      .slice(0, 6);
    items.push({
      slug: slugify(title) || `post-${date[0]}`,
      date: `${date[1]}-${date[2]}`,
      kind,
      title,
      summary,
      ...(link && { link }),
      ...(tags.length && { tags }),
    });
  }
  return items;
}

/** Sheet items win on slug clashes; committed items without a row stay. */
export const mergeNews = (committed, sheet) => {
  const bySlug = new Map(committed.map((n) => [n.slug, n]));
  for (const n of sheet) bySlug.set(n.slug, n);
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date));
};

function selftest() {
  const csv =
    'Date,Title,Summary,Kind,Link,Tags\r\n' +
    '2026-12-03,"Talk at ""NCSC""","Line one,\nline two",event,https://www.linkedin.com/posts/x,AI; Security\r\n' +
    '2026-13,Bad month,x,,,\n' +
    ',No date,x,,,\n' +
    '2026-10,Plain,Short,Unknown,javascript:alert(1),\n';
  const news = rowsToNews(parseCsv(csv));
  assert.equal(news.length, 2);
  assert.deepEqual(news[0], {
    slug: 'talk-at-ncsc',
    date: '2026-12',
    kind: 'Event',
    title: 'Talk at "NCSC"',
    summary: 'Line one, line two',
    link: 'https://www.linkedin.com/posts/x',
    tags: ['AI', 'Security'],
  });
  assert.equal(news[1].kind, 'Insight');
  assert.equal(news[1].link, undefined);
  assert.throws(() => rowsToNews(parseCsv('title,summary\na,b')), /date/);
  const merged = mergeNews(
    [
      { slug: 'plain', date: '2020-01', title: 'old' },
      { slug: 'keep', date: '2026-11' },
    ],
    news,
  );
  assert.deepEqual(
    merged.map((n) => n.slug),
    ['talk-at-ncsc', 'keep', 'plain'],
  );
  assert.equal(merged[2].title, 'Plain');
  console.log('fetch-news selftest: ok');
}

async function main() {
  const url = process.env.NEWS_SHEET_CSV_URL;
  if (!url) return console.log('news: NEWS_SHEET_CSV_URL not set; using committed data/news.json');
  if (!/^https:\/\/docs\.google\.com\//.test(url))
    return console.warn('news: NEWS_SHEET_CSV_URL is not a docs.google.com URL; skipped');

  const file = new URL('../data/news.json', import.meta.url);
  const committed = JSON.parse(readFileSync(file, 'utf8'));
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(15_000), redirect: 'follow' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    if (/^\s*</.test(text)) throw new Error('got HTML, not CSV (is the sheet published as CSV?)');
    const sheet = rowsToNews(parseCsv(text));
    writeFileSync(file, JSON.stringify(mergeNews(committed, sheet), null, 2) + '\n');
    console.log(`news: ${sheet.length} sheet rows merged into data/news.json`);
  } catch (e) {
    console.warn(`::warning::news: sheet fetch failed (${e.message}); using committed data`);
  }
}

if (process.argv.includes('--selftest')) selftest();
else await main();
