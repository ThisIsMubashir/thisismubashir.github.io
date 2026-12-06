import type { ReactNode } from 'react';

interface Props {
  title: string;
  description?: ReactNode;
  /** A real, short fact shown on the background network's labelled neuron. */
  fact?: string;
}

export function SectionHeading({ title, description, fact }: Props) {
  return (
    <header className="mb-10" data-fact={fact}>
      <h1 className="font-serif text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-4xl lg:text-5xl">
        {title}
      </h1>
      {description && <p className="mt-4 text-ink-600 dark:text-ink-300">{description}</p>}
      <div className="mt-6 h-px w-full bg-ink-200 dark:bg-ink-700" />
    </header>
  );
}
