import { buildMetadata } from '@/lib/seo';
import { getCourses, getCpdEntries, getProjects, getPublications } from '@/lib/content';
import { LensChips, type Audience } from '@/components/story/lens';
import { Wall, type WallItem } from '@/components/story/wall';

export const metadata = buildMetadata({
  title: 'All work',
  description:
    'Every paper, project, course, talk and review on one wall, with a lens for students, researchers, engineers and employers.',
  path: '/work',
});

const CPD_KIND = {
  talk: ['Talk', ['researcher', 'employer']],
  outreach: ['Outreach', ['student']],
  review: ['Peer review', ['researcher']],
  certification: ['Certification', ['employer']],
} as const satisfies Record<string, readonly [string, readonly Audience[]]>;

/** Take one item from each kind in turn, so the wall mixes papers, projects, courses and talks. */
function interleave<T>(groups: T[][]): T[] {
  const out: T[] = [];
  for (let i = 0; groups.some((g) => i < g.length); i++)
    for (const g of groups) if (i < g.length) out.push(g[i]);
  return out;
}

export default async function WorkPage() {
  const [pubs, projects, courses, cpd] = await Promise.all([
    getPublications(),
    getProjects(),
    getCourses(),
    getCpdEntries(),
  ]);

  const papers: WallItem[] = pubs.map((p) => ({
    kind: p.type === 'thesis' ? 'Thesis' : 'Paper',
    title: p.title,
    meta: p.type === 'thesis' ? `${p.year}, UNSW Sydney` : `${p.year}, ${p.type}`,
    href: `/publications/${p.slug}/`,
    for: /learning|education/i.test(p.title)
      ? ['researcher', 'student', 'employer']
      : ['researcher', 'employer'],
  }));
  const built: WallItem[] = projects.map((p) => {
    const tags = p.tags ?? [];
    const audiences: Audience[] = ['engineer', 'employer'];
    if (tags.some((t) => ['Teaching', 'Education', 'Learning'].includes(t)))
      audiences.push('student');
    if (p.relatedPublications?.length || tags.includes('PhD')) audiences.push('researcher');
    return {
      kind: 'Project',
      title: p.title,
      meta: p.role ?? '',
      href: `/projects/${p.slug}/`,
      for: audiences,
    };
  });
  const seen = new Set<string>();
  const taught: WallItem[] = courses
    .filter((c) => !seen.has(c.name) && seen.add(c.name))
    .map((c) => ({
      kind: 'Course',
      title: c.name,
      meta: c.level === 'UG' ? 'Undergraduate' : 'Postgraduate',
      href: '/teaching/',
      for: ['student'],
    }));
  const done: WallItem[] = cpd.flatMap((e) => {
    if (!(e.kind in CPD_KIND)) return [];
    const [kind, audiences] = CPD_KIND[e.kind as keyof typeof CPD_KIND];
    return [{ kind, title: e.title, meta: String(e.year), href: '/cpd/', for: [...audiences] }];
  });

  const items = interleave([papers, built, taught, done]);

  return (
    <>
      <header className="text-center">
        <p className="text-sm font-medium text-brand-700 dark:text-brand-300">All work</p>
        <h1 className="mt-2 text-balance font-serif text-5xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-7xl">
          Everything, on one wall.
        </h1>
        <p className="mx-auto mt-4 max-w-[60ch] text-lg text-ink-600 dark:text-ink-300">
          {pubs.filter((p) => p.type !== 'thesis').length} papers, a PhD thesis, {built.length} projects, {taught.length} courses and {done.length}{' '}
          talks, reviews and certifications.
        </p>
        <LensChips label="Show me what matters to a" className="mt-6 justify-center" />
      </header>
      <Wall items={items} />
    </>
  );
}
