import { SectionHeading } from '@/components/section-heading';
import { Badge } from '@/components/ui/badge';
import { buildMetadata } from '@/lib/seo';
import { siteConfig } from '@/lib/utils';
import { formatMonth, getNews } from '@/lib/content';

export const metadata = buildMetadata({
  title: 'News & insights',
  description:
    'Updates on teaching, outreach, industry engagement and responsible AI from Dr Mubashir Hussain at the University of Strathclyde (Bahrain).',
  path: '/news',
});

export default async function NewsPage() {
  const news = await getNews();
  return (
    <>
      <SectionHeading
        title="News & insights"
        description={
          <>
            Teaching, outreach, industry engagement and thoughts on responsible AI. Longer posts and
            discussion are on{' '}
            <a
              href={siteConfig.social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="whitespace-nowrap font-medium text-brand-700 hover:underline dark:text-brand-300"
            >
              LinkedIn&nbsp;&rarr;
            </a>
          </>
        }
      />
      <ol className="space-y-4">
        {news.map((n) => (
          <li key={n.slug} id={n.slug} className="surface scroll-mt-24 p-6 sm:p-8">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge tone="brand">{n.kind}</Badge>
              <time dateTime={n.date} className="text-ink-500 dark:text-ink-400">
                {formatMonth(n.date)}
              </time>
            </div>
            <h2 className="card-title mt-3">{n.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-700 dark:text-ink-200">
              {n.summary}
            </p>
            {n.link && (
              <a
                href={n.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline dark:text-brand-300"
              >
                Read the post<span className="sr-only">: {n.title}</span> &rarr;
              </a>
            )}
            {n.tags && (
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Topics">
                {n.tags.map((t) => (
                  <li key={t}>
                    <Badge>{t}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
