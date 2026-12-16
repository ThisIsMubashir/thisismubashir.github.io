'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';

const noop = () => () => {};

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  // Avoid hydration mismatch: false during SSR/hydration, true on the client afterwards.
  const mounted = useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );

  const isDark = resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={mounted ? `Switch to ${isDark ? 'light' : 'dark'} mode` : 'Toggle theme'}
      className="press inline-flex h-9 w-9 items-center justify-center rounded-md border border-ink-100 text-ink-900 hover:bg-ink-50 dark:border-ink-900 dark:text-ink-50 dark:hover:bg-ink-900"
    >
      {mounted ? (
        isDark ? (
          <Sun key="sun" className="icon-swap h-4 w-4" />
        ) : (
          <Moon key="moon" className="icon-swap h-4 w-4" />
        )
      ) : (
        <span className="h-4 w-4" aria-hidden />
      )}
    </button>
  );
}
