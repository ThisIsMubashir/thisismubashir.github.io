'use client';

import { useSyncExternalStore } from 'react';
import { cn } from '@/lib/utils';

/**
 * The audience lens: a visitor says who they are (student, researcher, engineer,
 * employer) and the showroom, the thread and the wall each bring their pieces forward.
 * One choice, remembered across pages in localStorage; every lens on the page follows it.
 */
export const AUDIENCES = ['student', 'researcher', 'engineer', 'employer'] as const;
export type Audience = (typeof AUDIENCES)[number];
export type Lens = Audience | 'all';

export const AUDIENCE_NAME: Record<Audience, string> = {
  student: 'Student',
  researcher: 'Researcher',
  engineer: 'Engineer',
  employer: 'Employer',
};

const KEY = 'lens';
const EVENT = 'lens-change';

const read = (): Lens => {
  try {
    const v = localStorage.getItem(KEY);
    return (AUDIENCES as readonly string[]).includes(v ?? '') ? (v as Audience) : 'all';
  } catch {
    return 'all'; // storage blocked: the lens still works for this page view
  }
};

const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener('storage', cb); // another tab changed it
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener('storage', cb);
  };
};

export function useLens(): [Lens, (l: Lens) => void] {
  const lens = useSyncExternalStore(subscribe, read, () => 'all' as Lens);
  const choose = (l: Lens) => {
    try {
      localStorage.setItem(KEY, l);
    } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return [lens, choose];
}

/** True when an item tagged for `audiences` should stand out under `lens`. */
export const inLens = (lens: Lens, audiences: readonly Audience[]) =>
  lens === 'all' || audiences.includes(lens);

export function LensChips({ label, className }: { label: string; className?: string }) {
  const [lens, choose] = useLens();
  const options: [Lens, string][] = [
    ['all', 'Everyone'],
    ...AUDIENCES.map((a): [Lens, string] => [a, AUDIENCE_NAME[a]]),
  ];
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map(([value, name]) => (
        <button
          key={value}
          type="button"
          aria-pressed={lens === value}
          onClick={() => choose(value)}
          className="press rounded-full border border-ink-200 bg-white px-4 py-2 text-sm font-medium text-ink-800 transition-colors hover:border-brand-500 aria-pressed:border-brand-600 aria-pressed:bg-brand-600 aria-pressed:text-white dark:border-ink-700 dark:bg-ink-900 dark:text-ink-100 dark:aria-pressed:border-brand-500 dark:aria-pressed:bg-brand-500"
        >
          {name}
        </button>
      ))}
    </div>
  );
}
