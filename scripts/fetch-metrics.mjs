/**
 * Refresh publication metrics from OpenAlex (free, no key) into data/metrics.json.
 *
 *   per DOI: citations, UN Sustainable Development Goals, open-access flag
 *
 * Run: `pnpm metrics` (CI runs it before every build; a weekly schedule keeps it fresh).
 * Never fails the build: if OpenAlex is unreachable, the last committed numbers stay.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const pubs = JSON.parse(readFileSync(new URL('data/publications.json', root), 'utf8'));
const outFile = new URL('data/metrics.json', root);

let previous = { works: {} };
try {
  previous = JSON.parse(readFileSync(outFile, 'utf8'));
} catch {
  /* first run */
}

const SDG_MIN_SCORE = 0.4; // OpenAlex's own threshold for tagging a work with an SDG

const works = {};
let fetched = 0;
for (const p of pubs) {
  if (!p.doi) continue;
  const url = `https://api.openalex.org/works/doi:${encodeURIComponent(p.doi.toLowerCase())}?select=cited_by_count,sustainable_development_goals,open_access`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': 'academic-portfolio-metrics' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const w = await res.json();
    works[p.slug] = {
      citations: w.cited_by_count ?? 0,
      sdgs: (w.sustainable_development_goals ?? [])
        .filter((g) => g.score >= SDG_MIN_SCORE)
        .map((g) => ({ id: Number(g.id.split('/').pop()), name: g.display_name })),
      openAccess: Boolean(w.open_access?.is_oa),
      // Legal free copy (publisher PDF or repository); skipped when it is just the DOI link.
      ...(w.open_access?.oa_url && !/doi\.org\//i.test(w.open_access.oa_url)
        ? { oaUrl: w.open_access.oa_url }
        : {}),
    };
    fetched++;
  } catch (err) {
    if (previous.works[p.slug]) works[p.slug] = previous.works[p.slug];
    console.warn(
      `metrics: ${p.slug} — ${err.message}${previous.works[p.slug] ? ' (kept last value)' : ''}`,
    );
  }
}

if (fetched === 0 && Object.keys(previous.works).length) {
  console.warn('metrics: OpenAlex unreachable — keeping data/metrics.json unchanged');
} else {
  const updated = new Date().toISOString().slice(0, 7); // month precision is plenty
  writeFileSync(outFile, JSON.stringify({ source: 'OpenAlex', updated, works }, null, 2) + '\n');
  console.log(`metrics: ${fetched}/${pubs.filter((p) => p.doi).length} works refreshed`);
}
