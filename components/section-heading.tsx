import type { ReactNode } from 'react';
import { RainBand } from '@/components/story/rain-band';
import { LineFigure } from '@/components/line-figure';
import type { FigureName } from '@/components/story/line-figures';

interface Props {
  title: string;
  description?: ReactNode;
  /** The page's line figure, drawn beside the title from `sm` up. */
  figure?: FigureName;
  /** Let the pointer lift the figure's plates apart (layered figures, like the chip). */
  spread?: boolean;
}

/** Every inner page's header: the home page's code rain behind it, and the page's line figure. */
export function SectionHeading({ title, description, figure, spread }: Props) {
  return (
    <header className="relative isolate mb-10">
      <RainBand />
      <div className="flex items-end justify-between gap-6">
        <div className="min-w-0">
          <h1 className="font-serif text-2xl font-bold tracking-tight text-ink-900 dark:text-ink-50 sm:text-4xl lg:text-5xl">
            {title}
          </h1>
          {description && <p className="mt-4 text-ink-600 dark:text-ink-300">{description}</p>}
        </div>
        {figure && <LineFigure name={figure} spread={spread ? 1 : 0} />}
      </div>
      <div className="mt-6 h-px w-full bg-ink-200 dark:bg-ink-700" />
    </header>
  );
}
