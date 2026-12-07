import type { ReactNode } from 'react';
import { Decrypt } from '@/components/decrypt';
import { RainBand } from '@/components/story/rain-band';

interface Props {
  title: string;
  description?: ReactNode;
}

/** Every inner page's header: the home page's code rain behind it, and the title decrypting in. */
export function SectionHeading({ title, description }: Props) {
  return (
    <header className="relative isolate mb-10">
      <RainBand />
      <Decrypt replay={false}>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-4xl lg:text-5xl">
          {title}
        </h1>
      </Decrypt>
      {description && <p className="mt-4 text-ink-600 dark:text-ink-300">{description}</p>}
      <div className="mt-6 h-px w-full bg-ink-200 dark:bg-ink-700" />
    </header>
  );
}
