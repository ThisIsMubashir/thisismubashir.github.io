'use client';

import { startTransition, useMemo, useState } from 'react';
import { Input } from '@/components/ui/form';
import { ClearFilters, FilterChips } from '@/components/filter-chips';
import { PublicationCards } from '@/components/publication-cards';
import type { Publication, PublicationType } from '@/lib/content';

interface Props {
  publications: Publication[];
}

type SortOrder = 'Newest' | 'Most cited';
const SORTS: readonly SortOrder[] = ['Newest', 'Most cited'];

const typeOrder: readonly PublicationType[] = [
  'journal',
  'conference',
  'chapter',
  'thesis',
  'preprint',
];

export function PublicationsList({ publications }: Props) {
  const [year, setYear] = useState<string | null>(null);
  const [type, setType] = useState<PublicationType | null>(null);
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<SortOrder>('Newest');

  const years = useMemo(
    () =>
      Array.from(new Set(publications.map((p) => String(p.year)))).sort((a, b) =>
        b.localeCompare(a),
      ),
    [publications],
  );
  const types = useMemo(
    () => typeOrder.filter((t) => publications.some((p) => p.type === t)),
    [publications],
  );

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = publications.filter((p) => {
      if (year && String(p.year) !== year) return false;
      if (type && p.type !== type) return false;
      if (needle) {
        const hay = [p.title, p.venue ?? '', p.authors.join(' '), (p.keywords ?? []).join(' ')]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    // Newest keeps the incoming order (year desc); Most cited re-sorts, newest first on ties.
    return sort === 'Most cited'
      ? [...list].sort((a, b) => (b.citations ?? 0) - (a.citations ?? 0) || b.year - a.year)
      : list;
  }, [publications, year, type, q, sort]);

  const anyActive = year !== null || type !== null || q.length > 0;
  // Filter and sort clicks run as transitions so the cards slide to their new places
  // (publication-cards.tsx). Typing in search stays instant: it fires on every key.
  const clear = () =>
    startTransition(() => {
      setYear(null);
      setType(null);
      setQ('');
    });

  return (
    <>
      <div className="surface mb-6 space-y-4 p-4">
        <Input
          aria-label="Search publications"
          placeholder="Search title, author, venue, keyword…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <div className="grid gap-4 sm:grid-cols-[2fr_1.5fr_1fr]">
          <FilterChips
            label="Year"
            options={years}
            selected={year}
            onChange={(v) => startTransition(() => setYear(v))}
          />
          <FilterChips
            label="Type"
            options={types}
            selected={type}
            onChange={(v) => startTransition(() => setType(v))}
          />
          <FilterChips
            label="Sort"
            options={SORTS}
            selected={sort}
            onChange={(v) => startTransition(() => setSort(v ?? 'Newest'))}
            hideAll
          />
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-ink-500 dark:text-ink-300">
            Showing {filtered.length} of {publications.length}
          </p>
          <ClearFilters visible={anyActive} onClear={clear} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-ink-200 p-6 text-center text-sm text-ink-500 dark:border-ink-700 dark:text-ink-300">
          No publications match those filters.
        </p>
      ) : (
        <>
          <h2 className="sr-only">Publication list</h2>
          <PublicationCards pubs={filtered} />
        </>
      )}
    </>
  );
}
