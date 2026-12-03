import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/utils';
import { getProjectSlugs, getPublicationSlugs } from '@/lib/content';

export const dynamic = 'force-static';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;
  const pages = [
    '',
    '/about',
    '/publications',
    '/projects',
    '/teaching',
    '/cpd',
    '/news',
    '/cv',
    '/contact',
    '/privacy',
  ];
  const [pubs, projects] = await Promise.all([getPublicationSlugs(), getProjectSlugs()]);

  // trailingSlash is on, so list the canonical (slash-terminated) URLs.
  // No lastModified: a build date on every URL tells crawlers every page changed each week.
  const entry = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly') => ({
    url: `${base}${path}/`,
    changeFrequency,
    priority,
  });

  return [
    ...pages.map((p) =>
      entry(p, p === '' ? 1 : 0.8, p === '' || p === '/publications' ? 'weekly' : 'monthly'),
    ),
    ...pubs.map((s) => entry(`/publications/${s}`, 0.6, 'monthly')),
    ...projects.map((s) => entry(`/projects/${s}`, 0.5, 'monthly')),
  ];
}
