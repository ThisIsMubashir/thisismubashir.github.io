// Checks the machine-checkable rules in DESIGN.md. Run: pnpm check:design
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const RULES = [
  { name: 'middle dot in copy (use a colon or comma)', re: /·/ },
  {
    name: 'tracked caps (uppercase + tracking)',
    re: /\buppercase\b[^"'`]*\btracking-wide|\btracking-wide\w*\b[^"'`]*\buppercase\b/,
  },
  { name: 'tracked caps (inline style)', re: /textTransform:\s*'uppercase'/ },
  {
    name: 'purple/pink family colour',
    re: /\b(purple|violet|fuchsia|pink|lavender)\b|(purple|violet|fuchsia|pink)-\d/i,
  },
  {
    name: 'justified or hyphenated text',
    re: /text-justify|hyphens-auto|text-align:\s*justify|hyphens:\s*auto/,
  },
];

const walk = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts|css)$/.test(p) ? [p] : [];
  });

const hits = [];
for (const file of ['app', 'components'].flatMap(walk)) {
  readFileSync(file, 'utf8')
    .split('\n')
    .forEach((line, i) => {
      for (const r of RULES) if (r.re.test(line)) hits.push(`${file}:${i + 1}  ${r.name}`);
    });
}

console.log(hits.join('\n') || 'check:design: no violations');
if (hits.length) {
  console.error(`\ncheck:design: ${hits.length} violation(s). See DESIGN.md.`);
  process.exit(1);
}
