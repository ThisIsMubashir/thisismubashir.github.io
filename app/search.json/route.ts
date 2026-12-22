import { getCourses, getCpdEntries, getNews, getProjects, getPublications } from '@/lib/content';
import type { SearchItem } from '@/lib/search';

export const dynamic = 'force-static';

const PAGES: [string, string, string][] = [
  ['/about/', 'About', 'biography path education experience skills phd'],
  ['/teaching/', 'Teaching', 'courses subjects units philosophy students'],
  ['/publications/', 'Publications', 'papers research citations h-index doi'],
  ['/projects/', 'Projects', 'software apps hardware github'],
  ['/cpd/', 'Professional development', 'cpd talks workshops certifications peer review outreach'],
  ['/news/', 'News', 'events insights posts linkedin'],
  ['/work/', 'All work', 'wall everything'],
  ['/cv/', 'CV', 'resume curriculum vitae experience employer'],
  ['/contact/', 'Contact', 'email supervision collaboration talk hire job'],
];

/** Everything the site search can find, built once and fetched when the search first opens. */
export async function GET() {
  const [pubs, projects, courses, cpd, news] = await Promise.all([
    getPublications(),
    getProjects(),
    getCourses(),
    getCpdEntries(),
    getNews(),
  ]);
  const uniqueCourses = [...new Map(courses.map((c) => [c.name, c])).values()];

  const items: SearchItem[] = [
    ...PAGES.map(([href, title, text]) => ({ kind: 'Page', title, href, text })),
    ...pubs.map((p) => ({
      kind: p.type === 'thesis' ? 'Thesis' : 'Paper',
      title: p.title,
      href: `/publications/${p.slug}/`,
      text: [p.year, p.venue, ...p.authors, ...(p.keywords ?? [])].join(' '),
    })),
    ...projects.map((p) => ({
      kind: 'Project',
      title: p.title,
      href: `/projects/${p.slug}/`,
      text: [p.role, p.summary, ...(p.tags ?? [])].join(' '),
    })),
    ...uniqueCourses.map((c) => ({
      kind: 'Course',
      title: c.name,
      href: '/teaching/#courses',
      text: `${c.area ?? ''} ${c.level === 'PG' ? 'postgraduate' : 'undergraduate'}`,
    })),
    ...news.map((n) => ({
      kind: 'News',
      title: n.title,
      href: `/news/#${n.slug}`,
      text: [n.kind, n.summary, ...(n.tags ?? [])].join(' '),
    })),
    ...cpd.map((c) => ({
      kind: 'CPD',
      title: c.title,
      href: '/cpd/',
      text: [c.year, c.kind, c.provider].join(' '),
    })),
  ];
  return Response.json(items);
}
