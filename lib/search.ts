export interface SearchItem {
  kind: string;
  title: string;
  href: string;
  /** Extra words that match but are not shown. */
  text: string;
}

/** Lower-case and strip accents, so "Resume" finds "Résumé". */
const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

/**
 * Every word must match somewhere. Title matches rank above hidden text, the exact phrase
 * above scattered words, and the start of a word above the middle; ties keep the index order (pages, papers, projects, courses, news, CPD).
 */
export function searchItems(items: SearchItem[], query: string, limit = 12): SearchItem[] {
  const phrase = fold(query).trim().replace(/\s+/g, ' ');
  const words = phrase.split(' ').filter(Boolean);
  if (!words.length) return items.filter((i) => i.kind === 'Page');
  const rank = (hay: string, w: string) => {
    const at = hay.indexOf(w);
    if (at < 0) return 0;
    return ` ${hay}`.includes(` ${w}`) ? 2 : 1;
  };
  return items
    .map((item) => {
      const title = fold(item.title);
      const text = fold(item.text);
      // The words together, in order, beat the same words scattered; an exact title beats both.
      let score = title === phrase ? 20 : title.includes(phrase) ? 10 : 0;
      for (const w of words) {
        const s = rank(title, w) * 3 || rank(text, w);
        if (!s) return { item, score: 0 };
        score += s;
      }
      return { item, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.item);
}
