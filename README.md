# Annie Creates

## Design System and UI Rules

This section documents conventions visible in the current implementation. The
final **Implementation Guidelines** subsection contains recommendations for
future changes, not claims that every page already follows each recommendation.

### Visual Identity

- **Established direction:** An editorial, typography-led portfolio with warm
  neutral surfaces, fine rules, restrained motion, and generous whitespace.
- **Typography:** `--serif` (Playfair Display with Georgia fallback) is used for
  expressive headings and selected emphasis. `--sans` (DM Sans) is the body
  face. `--mono` (DM Mono) is used for small uppercase labels, section numbers,
  and metadata.
- **Theme tokens:** Use `--ink`, `--paper`, `--warm`, `--muted`, and `--line`
  rather than fixed foreground/background colors for page surfaces and text.
  The dark palette is defined on `:root.dark` in `app/globals.css`.

### Layout

- **Established structure:** Pages use semantic sections with clear headings.
  About-page editorial sections carry numbered labels; the introductory hero
  is unnumbered.
- Main content commonly uses a `5vw` horizontal gutter and a centered
  `max-w-[1440px]` container. Editorial sections often use `py-20 sm:py-28`;
  page-specific layouts may vary where the design requires it.
- Layouts adapt with Tailwind responsive variants such as `sm:`, `md:`, and
  `lg:`. The shared navigation has a dedicated `700px` breakpoint in
  `styles/portfolio-responsive.css`; contact layouts use a `701px` breakpoint.
- Use grid/flex layouts that collapse to a single column on narrow screens.
  Keep text readable and preserve spacing when sections stack.

### Interactions

- **Established hover treatments:** Navigation underlines draw in; text links
  and service rows animate their underline; project imagery scales subtly; and
  `.circle-link` fills from the center on hover, focus, or active state.
- Existing transition timings are intentionally short (typically about
  `0.2–0.35s` for controls and links). Avoid adding large or continuous
  animations to editorial content.
- Honor `prefers-reduced-motion`: custom CSS disables key transitions and
  animations, and Tailwind-driven transitions should use `motion-reduce`
  variants where appropriate.
- **Accessibility expectation:** Use semantic links/buttons, descriptive names
  for icon-only controls, and visible `:focus-visible` outlines. Preserve
  keyboard operation for interactive elements.

### Component Architecture

- Shared elements belong in `components/` (for example `SiteHeader`,
  `SiteFooter`, and `ThemeControl`). Prefer reusing them instead of recreating
  navigation, footer, or interaction patterns on individual pages.
- Page composition belongs in route/page components; reusable page sections
  belong in focused components. Feature-specific copy and data live under
  `features/<feature>/` (for example `features/about/content.ts`).
- Keep content separate from presentation when it makes the page easier to
  maintain. Use the existing CSS tokens and Tailwind utilities; add custom CSS
  only when a shared or otherwise awkward interaction needs it.

### Theme Support

- The supported preferences are **Light**, **Dark**, and **System**. The
  selection is stored under `annie-theme`; System follows
  `prefers-color-scheme` changes.
- `app/layout.tsx` applies the stored/system preference before the page becomes
  interactive, and `ThemeProvider` keeps the document theme synchronized.
- New page surfaces should use the existing CSS variables so they follow both
  palettes. Add new theme tokens in `app/globals.css` only when existing tokens
  cannot express the design.

### Implementation Guidelines

The following are project recommendations for future UI work:

- Make targeted enhancements rather than redesigning established pages.
- Reuse shared components, theme tokens, spacing, focus states, and existing
  hover/animation treatments.
- Keep page content and feature data distinct from presentation where practical.
- Add comments for non-obvious layout, accessibility, or interaction decisions;
  do not comment obvious markup.
- Keep authored source files under the project's 300-line guideline. Split
  large sections into focused components when that improves comprehension.
- Update relevant tests when behavior, content ordering, or accessible
  interactions change.
