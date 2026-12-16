# Design rules

Rules Mubashir has set for this site, each with its reason. Follow them on every page and component.
A reason marked _inferred_ was not stated by Mubashir; treat it as a best guess.
Machine-checkable rules are enforced by `pnpm check:design` (scripts/check-design.mjs), which also runs in `pnpm lint` and CI.

## Surfaces

- **At most one decorative background layer: the faint 0/1 rain. Never add dot grids, or purple, pink, violet, fuchsia or lavender gradients or glows.**
  Why: Mubashir's "no purple gradients" rule (Hallmark floor rule). _Inferred:_ stacked background layers compete with the text.
  <!-- 2026-12-16: approved removing the dot grid and lavender/pink corner glows (PR #72) -->

## Color

- **Every primary action uses the brand blue in one button style. Never a black (ink) primary button.**
  Why: _inferred:_ one action style makes the site read as one system.
  <!-- 2026-12-16: approved nav "Contact" changing from black to brand blue (PR #72) -->

## Typography

- **Body prose is left-aligned, at most about 68ch wide, never justified (`text-justify`) or hyphenated (`hyphens-auto`).**
  Why: _inferred:_ justified web text leaves uneven word gaps, and long lines are hard to read.
  <!-- 2026-12-16: approved teaching/about text moving from justified ~115ch to left-aligned 68ch (PR #72) -->

- **No tracked caps: never combine `uppercase` with letter-spacing (`tracking-wide`, `tracking-wider`, `tracking-widest`).**
  Why: Mubashir's Hallmark floor rule.
  <!-- 2026-12-07: Hallmark floor rules: no tracked caps, no middle-dot strings, no purple gradients -->

## Motion

- **When asked to "redesign" or "improve", ship changes a visitor notices at normal speed without being told where to look (layout, type, colour, hero/nav/list motion). Micro-polish alone (press scale, easing or duration tweaks, icon crossfades) is never the whole deliverable.**
  Why: _inferred:_ PR #71 answered "give me a redesign" with polish that could not be seen, and Mubashir rejected it.
  <!-- 2026-12-16: PR #71 "This is not good." PR #72 (hero word rise, gliding nav pill, animated filters) approved -->

## Copy

- **A page has one name everywhere: the nav, the footer and its own heading use the same word (e.g. "Publications", never "Research" for that page).**
  Why: _inferred:_ a visitor shouldn't wonder whether two labels are two pages.
  <!-- 2026-12-16: approved renaming nav/footer "Research" to "Publications" (PR #72) -->

- **No middle-dot (·) separators in visible copy. Use a colon, a comma or a line break ("SDG 4: Quality education").**
  Why: Mubashir's Hallmark floor rule.
  <!-- 2026-12-07: Hallmark floor rules; 2026-12-16: approved "SDG 3 · Good health" -> "SDG 3: Good health" -->
