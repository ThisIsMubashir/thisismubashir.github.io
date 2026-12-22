import { ViewTransition } from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Publication } from '@/lib/content';
import { CiteButton } from '@/components/cite-button';

const typeLabels: Record<string, string> = {
  journal: 'Journal',
  conference: 'Conference',
  chapter: 'Book chapter',
  preprint: 'Preprint',
  thesis: 'PhD thesis',
};

/**
 * One publication card. The title and "Read paper" go straight to the DOI (or publisher URL);
 * "Cite" opens APA / Harvard / BibTeX.
 */
export function PublicationCard({ pub: p }: { pub: Publication }) {
  const href = p.doi ? `https://doi.org/${p.doi}` : p.url;
  return (
    <article className="surface surface-hover p-6 sm:p-8">
      <div className="flex items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {p.type && <Badge tone="brand">{typeLabels[p.type] ?? p.type}</Badge>}
          {p.status === 'in-press' && <Badge tone="warning">Early access</Badge>}
          {p.status === 'submitted' && <Badge tone="warning">Submitted</Badge>}
          <Badge>{p.year}</Badge>
          {p.quartile && (
            <Badge
              tone={p.quartile === 'Q1' ? 'success' : 'neutral'}
              title="SCImago Journal Rank quartile"
            >
              SJR {p.quartile}
            </Badge>
          )}
          {p.core && (
            <Badge tone="neutral" title="CORE conference ranking">
              CORE {p.core}
            </Badge>
          )}
          {p.openAccess && <Badge tone="info">Open access</Badge>}
        </div>
        {(p.citations ?? 0) > 0 && (
          <p className="shrink-0 text-right text-xs text-ink-500 dark:text-ink-400">
            <span className="block font-serif text-xl font-bold leading-none text-ink-900 dark:text-ink-50">
              {p.citations}
            </span>
            citations
          </p>
        )}
      </div>

      <h3 className="card-title mt-4">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="no-underline hover:text-brand-700 dark:hover:text-brand-300"
          >
            {p.title}
          </a>
        ) : (
          p.title
        )}
      </h3>
      {p.venue && <p className="mt-2 text-sm italic text-ink-500 dark:text-ink-400">{p.venue}</p>}
      {p.summary && (
        <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
          {p.summary}
        </p>
      )}

      {((p.keywords?.length ?? 0) > 0 || (p.sdgs?.length ?? 0) > 0) && (
        <ul
          className="mt-5 flex flex-wrap gap-1.5"
          aria-label="Keywords and sustainable development goals"
        >
          {p.sdgs?.map((g) => (
            <li key={`sdg-${g.id}`}>
              <Badge tone="success" title={`UN Sustainable Development Goal ${g.id}: ${g.name}`}>
                SDG {g.id}: {g.name}
              </Badge>
            </li>
          ))}
          {p.keywords?.slice(0, 4).map((k) => (
            <li key={k}>
              <Badge>{k}</Badge>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-5 border-t border-ink-100 pt-4 dark:border-ink-800">
        <CiteButton
          pub={p}
          details={
            <>
              {p.oaUrl && (
                <a
                  href={p.oaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-success-900 hover:underline dark:text-success-50"
                >
                  Free PDF
                </a>
              )}
              <Link
                href={`/publications/${p.slug}/`}
                className="text-sm font-medium text-ink-600 hover:text-brand-700 dark:text-ink-300 dark:hover:text-brand-300"
              >
                Details
              </Link>
            </>
          }
          action={
            href && (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex shrink-0 items-center gap-1 text-sm font-medium text-brand-700 no-underline dark:text-brand-300"
              >
                {p.type === 'thesis' ? 'Read thesis' : p.doi ? 'Read paper (DOI)' : 'Read paper'}
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>
            )
          }
        />
      </div>
    </article>
  );
}

/** Plain card list — used everywhere except the home page. */
export function PublicationCards({ pubs }: { pubs: Publication[] }) {
  return (
    <ul className="space-y-4">
      {pubs.map((p) => (
        // Animates only inside a transition (the publications filters); a plain render is instant.
        <ViewTransition key={p.slug} update="pub-move" enter="pub-in" exit="pub-out" default="none">
          <li>
            <PublicationCard pub={p} />
          </li>
        </ViewTransition>
      ))}
    </ul>
  );
}
