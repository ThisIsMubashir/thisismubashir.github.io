import { SectionHeading } from '@/components/section-heading';
import { PublicationsList } from '@/components/publications-list';
import { Decrypt } from '@/components/decrypt';
import { buildMetadata } from '@/lib/seo';
import { getPublications, getPublicationStats } from '@/lib/content';

export const metadata = buildMetadata({
  title: 'Publications',
  description:
    'Peer-reviewed publications by Dr. Mubashir Hussain — journals, conferences and chapters, with citation counts and UN Sustainable Development Goals.',
  path: '/publications',
});

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export default async function PublicationsPage() {
  const [pubs, stats] = await Promise.all([getPublications(), getPublicationStats()]);
  const [y, m] = stats.updated.split('-');

  const tiles = [
    { label: 'Publications', value: stats.count },
    { label: 'Citations', value: stats.citations },
    { label: 'h-index', value: stats.hIndex },
    { label: 'i10-index', value: stats.i10 },
    ...(stats.q1 > 0 ? [{ label: 'Q1 journal papers', value: stats.q1 }] : []),
    { label: 'UN SDGs addressed', value: stats.sdgs.length },
  ];

  return (
    <>
      <SectionHeading title="Publications" />

      <section aria-label="Research metrics" className="mb-8">
        <Decrypt>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {tiles.map((t) => (
              <div key={t.label} className="surface p-4">
                <dt className="text-xs text-ink-600 dark:text-ink-300">{t.label}</dt>
                <dd className="mt-1 font-serif text-3xl font-bold text-ink-900 dark:text-ink-50">
                  {t.value}
                </dd>
              </div>
            ))}
          </dl>
        </Decrypt>
        {stats.sdgs.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Sustainable Development Goals">
            {stats.sdgs.map((g) => (
              <li
                key={g.id}
                className="rounded-full bg-success-50 px-2.5 py-0.5 text-xs font-medium text-success-900 dark:bg-success-900/40 dark:text-success-50"
              >
                SDG {g.id} · {g.name}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-xs text-ink-500 dark:text-ink-400">
          Citations, h-index and SDG mapping from {stats.source}, updated automatically (last{' '}
          {MONTHS[Number(m) - 1]} {y}). Journal quartiles from SCImago (SJR 2025); conference ranks
          from CORE (ICORE2026). Counts cover the works listed here and may differ from Google
          Scholar.
        </p>
      </section>

      {pubs.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500 dark:border-ink-700 dark:text-ink-300">
          No publications loaded yet.
        </p>
      ) : (
        <PublicationsList publications={pubs} />
      )}
    </>
  );
}
