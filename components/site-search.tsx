'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useId, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { searchItems, type SearchItem } from '@/lib/search';

/**
 * Site-wide search: the nav button, Ctrl/Cmd+K or "/" opens a native modal <dialog> (focus
 * trap, Escape and backdrop come with it). The index is one static JSON file, fetched on
 * first open. It is a combobox: focus stays in the field and arrow keys move the choice.
 */
export function SiteSearch() {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<SearchItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [q, setQ] = useState('');
  const [at, setAt] = useState(0);
  const loading = useRef(false);
  const id = useId();

  const show = () => {
    if (dialog.current?.open) return;
    setQ('');
    setAt(0);
    dialog.current?.showModal();
    if (items || loading.current) return;
    loading.current = true;
    setFailed(false);
    fetch('/search.json')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(setItems)
      .catch(() => setFailed(true))
      .finally(() => (loading.current = false));
  };

  const showRef = useRef(show);
  useEffect(() => {
    showRef.current = show;
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.(
        'input, textarea, select, [contenteditable]',
      );
      const combo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
      if (!combo && (e.key !== '/' || typing || e.ctrlKey || e.metaKey || e.altKey)) return;
      if (document.querySelector('dialog[open]')) return; // another dialog is in front
      e.preventDefault();
      showRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const results = items ? searchItems(items, q) : [];
  const go = (item: SearchItem) => {
    dialog.current?.close();
    router.push(item.href);
  };

  const onFieldKey = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!results.length) return;
      const next = (at + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length;
      setAt(next);
      document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && results[at]) {
      e.preventDefault();
      go(results[at]);
    }
  };

  const status = failed
    ? 'Search could not load. Check your connection and open it again.'
    : !items
      ? 'Loading…'
      : !results.length
        ? `Nothing matches “${q.trim()}”. Try a topic, such as security, or a course name.`
        : q.trim()
          ? `${results.length} ${results.length === 1 ? 'result' : 'results'}`
          : 'Papers, projects, courses, talks and news';

  return (
    <>
      <button
        type="button"
        onClick={show}
        aria-label="Search the site"
        aria-keyshortcuts="Control+K Meta+K /"
        title="Search (Ctrl K)"
        className="press grid h-9 w-9 place-items-center rounded-full text-ink-600 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white"
      >
        <Search aria-hidden className="h-4 w-4" />
      </button>

      {/* Clicking the backdrop is a mouse shortcut; Escape and the Close button cover keyboards. */}
      {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <dialog
        ref={dialog}
        className="search-panel"
        aria-label="Search the site"
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="flex items-center gap-3 border-b border-ink-100 px-5 dark:border-ink-800">
          <Search aria-hidden className="h-5 w-5 shrink-0 text-ink-400" />
          <input
            // The browser focuses this field when the dialog opens; it is the dialog's one job.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            type="text"
            role="combobox"
            aria-label="Search the site"
            aria-expanded={results.length > 0}
            aria-controls={`${id}-list`}
            aria-activedescendant={results[at] ? `${id}-${at}` : undefined}
            aria-autocomplete="list"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            placeholder="Search papers, courses, projects…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setAt(0);
            }}
            onKeyDown={onFieldKey}
            className="search-field"
          />
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            className="shrink-0 rounded-md px-2 py-1 text-sm text-ink-500 hover:bg-ink-100 hover:text-ink-900 dark:text-ink-300 dark:hover:bg-ink-800 dark:hover:text-white"
          >
            Close
          </button>
        </div>
        <p role="status" className="px-5 pb-1 pt-3 text-sm text-ink-500 dark:text-ink-400">
          {status}
        </p>
        <ul id={`${id}-list`} role="listbox" aria-label="Results" className="search-results">
          {results.map((r, i) => (
            // Keyboard selection happens on the field (combobox pattern), so options take no focus.
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events
            <li
              key={`${r.kind}-${r.title}-${i}`}
              id={`${id}-${i}`}
              role="option"
              aria-selected={i === at}
              onClick={() => go(r)}
              onPointerMove={() => i !== at && setAt(i)}
              className="search-option"
            >
              <span className="min-w-0 flex-1">{r.title}</span>
              <span className="shrink-0 text-sm text-ink-500 dark:text-ink-400">{r.kind}</span>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
