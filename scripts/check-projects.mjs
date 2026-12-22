/**
 * Regression checks for the data, search and small pure helpers. Run: `npm run check`
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

// ponytail: tiny TS/TSX loader so this runs on plain Node (local tsx/esbuild install is ia32-only).
// Handles `@/` aliases and extensionless paths only — swap for tsx/vitest if checks grow.
const root = new URL('../', import.meta.url);
registerHooks({
  resolve(spec, ctx, next) {
    if (!spec.startsWith('@/')) return next(spec, ctx);
    const base = fileURLToPath(new URL(spec.slice(2), root));
    const file = ['.ts', '.tsx', '/index.ts'].map((ext) => base + ext).find(existsSync);
    return next(pathToFileURL(file).href, ctx);
  },
  load(url, ctx, next) {
    if (!/\.tsx?$/.test(url)) return next(url, ctx);
    const { outputText } = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
      fileName: fileURLToPath(url),
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: 'module', source: outputText, shortCircuit: true };
  },
});

const { createElement } = await import('react');
const { renderToString } = await import('react-dom/server');
const { ThemeProvider } = await import('next-themes');
const { ThemeToggle } = await import('@/components/theme-toggle');

// 1. Public data files carry only displayed fields — private ones (dates, notes,
//    hours, institutions, …) live in the gitignored data/private/ and stay there.
const PRIVATE_KEYS = /^(dateCompleted|startDate|endDate|notes|hours|certificateReceived|certificateUrl|institution|topics|languages|years|semesters|hero|gallery)$/;
for (const name of ['projects', 'cpd', 'courses']) {
  const rows = JSON.parse(readFileSync(new URL(`data/${name}.json`, root), 'utf8'));
  assert.ok(rows.length > 0, `data/${name}.json is empty — run \`pnpm data\``);
  for (const row of rows) {
    const leaked = Object.keys(row).filter((k) => PRIVATE_KEYS.test(k));
    assert.deepEqual(leaked, [], `data/${name}.json "${row.slug ?? row.code}" exposes ${leaked}`);
    if (name === 'cpd') {
      assert.ok(Number.isInteger(row.year), `${row.slug}: cpd needs an integer year`);
      assert.match(row.kind, /^(talk|outreach|review|certification|workshop|professional|compliance)$/, `${row.slug}: unknown kind`);
    }
  }
}

// 2. Publications: the BibTeX people copy must agree with the record shown on the page, and
//    nothing may be labelled an abstract unless it is the publisher's (we only write summaries).
const pubs = JSON.parse(readFileSync(new URL('data/publications.json', root), 'utf8'));
const plain = (s) => s.replace(/[{}]/g, '').replace(/–|--/g, '-').toLowerCase();
for (const p of pubs) {
  const field = (k) => p.bibtex.match(new RegExp(`\\n\\s*${k}=\\{(.*)\\}`))?.[1] ?? '';
  assert.ok(!('abstract' in p), `${p.slug}: use "summary"; it must match the published abstract`);
  assert.equal(plain(field('title')), plain(p.title), `${p.slug}: BibTeX title differs`);
  assert.equal(field('year'), String(p.year), `${p.slug}: BibTeX year differs`);
  assert.equal(field('doi').toLowerCase(), (p.doi ?? '').toLowerCase(), `${p.slug}: BibTeX DOI`);
  assert.deepEqual(
    field('author').split(' and ').map((a) => a.split(', ').reverse().join(' ')),
    p.authors,
    `${p.slug}: BibTeX authors or their order differ`,
  );
  for (const [k, v] of [['volume', p.volume], ['number', p.issue], ['pages', p.pages]])
    if (v) assert.equal(plain(field(k)), plain(v), `${p.slug}: BibTeX ${k} differs`);
}

// 3. The server can't know the visitor's theme, so ThemeToggle's SSR label must not
//    name one — otherwise it mismatches on hydration for every dark-mode visitor.
const ssrLabel = renderToString(
  createElement(ThemeProvider, { attribute: 'class' }, createElement(ThemeToggle)),
).match(/aria-label="([^"]*)"/)?.[1];
assert.doesNotMatch(ssrLabel ?? '', /light|dark/i, `ThemeToggle SSR label is theme-specific: "${ssrLabel}"`);

// 4. Years of experience roll over on the start month, not on 1 January.
const { yearsSince } = await import('@/lib/utils');
const since = { year: 2013, month: 12 };
assert.equal(yearsSince(since, new Date(2026, 10, 29)), 12, 'Nov 2026 → 12 years');
assert.equal(yearsSince(since, new Date(2026, 11, 1)), 13, 'Dec 2026 → 13 years');

// 5. JSON-LD output can never close its <script> tag.
const { jsonLd } = await import('@/lib/seo');
assert.ok(!jsonLd({ x: '</script><script>alert(1)</script>' }).includes('<'), 'jsonLd must escape <');

// 6. Site search: titles beat hidden text, every word must match, accents are ignored.
const { searchItems } = await import('@/lib/search');
const found = (q) =>
  searchItems(
    [
      { kind: 'Page', title: 'CV', href: '/cv/', text: 'résumé' },
      { kind: 'Paper', title: 'Smart grids', href: '/a/', text: 'security' },
      { kind: 'Paper', title: 'Network planning for grid security', href: '/c/', text: '' },
      { kind: 'Course', title: 'Network Security', href: '/b/', text: 'cyber' },
    ],
    q,
  ).map((i) => i.href);
assert.deepEqual(found('security'), ['/c/', '/b/', '/a/']);
assert.deepEqual(found('network security'), ['/b/', '/c/']);
assert.deepEqual(found('security grids smart'), ['/a/']);
assert.deepEqual(found('resume'), ['/cv/']);
assert.deepEqual(found('zzz'), []);

console.log('check-projects: all passed');
