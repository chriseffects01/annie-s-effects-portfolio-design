# Annie Creates

## Backend integration

Set `ANNIE_API_URL` to the backend origin (for local development, the backend
defaults to `http://localhost:4000`). This variable is server-only. Browser
requests use the same-origin `/api/backend` route, which forwards to Express and
keeps the admin session cookie first-party to the frontend host. Configure the
backend `ADMIN_ALLOWED_ORIGINS` with the frontend origin and set
`ADMIN_SESSION_COOKIE_SAME_SITE=none` when the backend runs in production.
For per-visitor rate limits through the proxy, set `ANNIE_BACKEND_PROXY_SECRET`
in Vercel and the same value as `FRONTEND_PROXY_SECRET` in Render. The proxy
forwards Vercel's system-provided client IP ([request header docs](https://vercel.com/docs/headers/request-headers)) only with this server-only shared
secret; without it, Render sees the Vercel service IP for proxied requests.

The frontend and backend remain separate deployments. The proxy design avoids
depending on browser third-party-cookie support, but production cookie behavior
still needs verification with the assigned Vercel and Render domains.

Provider limits were checked against official documentation on 2026-11-16 and
can change. The current published constraints include:

- **Vercel Hobby:** 1 million function invocations and 100 GB-hours of function
  duration are included; Hobby is described as for personal, non-commercial use.
  Confirm portfolio/business eligibility and current usage limits in the
  [Hobby plan](https://vercel.com/docs/plans/hobby) and
  [limits](https://vercel.com/docs/limits) docs.
- **Render Free:** a web service spins down after 15 minutes idle and takes
  about a minute to resume. The workspace receives 750 free instance hours per
  month; the filesystem is ephemeral. See [Render Free services](https://render.com/docs/free).
- **MongoDB Atlas Free:** 0.5 GB total storage, up to 500 connections and
  100 operations/second, with data-transfer limits. See [Atlas Free cluster
  limits](https://www.mongodb.com/docs/atlas/reference/free-shared-limitations/).
- **Cloudinary Free:** 25 monthly credits shared across storage, bandwidth and
  transformations. The upload-signing API also returns media-type file-size
  guidance, but the backend identifies it as client guidance; observe Cloudinary
  account usage. See [Cloudinary billing](https://cloudinary.com/documentation/billing_and_plans).

The frontend proxy adds a Vercel function invocation per API request. No paid
services, production credentials, or deployment resources are provisioned here.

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

## Frontend testing

Run these commands from this frontend directory:

- `pnpm test` runs the complete Vitest suite once.
- `pnpm test path/to/file.test.tsx` runs a single test file.
- `pnpm test:watch` starts Vitest in watch mode.
- `pnpm typecheck` runs the TypeScript compiler without emitting files.
- `pnpm lint` runs ESLint.
- `pnpm build` creates the Next.js production build.

Coverage includes API transport and response envelopes, backend proxy forwarding,
project/contact services, theme and shared UI behavior, page composition, Admin
authentication state, login interactions, the Admin shell, and footer navigation.
Admin tests mock service responses; they do not establish real browser cookie
compatibility across the assigned Vercel and Render domains. Browser-level
accessibility, full responsive visual behavior, and live deployment session
behavior remain outside the current automated test coverage.

## Admin project management

The protected Admin Projects page uses `features/admin/projects/` for project
list/editor hooks and focused UI components. Endpoint calls stay in the existing
`features/admin/services/admin-service.ts`, which uses the centralized API
client and same-origin backend proxy.

The list loads the Admin project's paginated endpoint in batches of at most 100
(the backend limit), then applies title search, status/category filters and
12-item UI pagination. Create saves a draft with title, slug, description,
category, optional year, feature flag and optional manual position. Projects
without a manual position follow publication-date ordering. Edit loads by Admin
project ID and sends only the editable fields. Publish/unpublish use their
separate lifecycle endpoints; feature and ordering changes use the existing
partial update endpoint. Delete asks for confirmation and relies on backend
soft deletion and media cleanup. Projects can be previewed through the protected
Admin preview route. Preview routes use the Admin
project API and the shared public project detail component; drafts remain
excluded from public project APIs.

Run the feature suite with `pnpm test features/admin/projects` or run the whole
frontend suite with `pnpm test`. The tests mock the service and do not connect to
MongoDB or Cloudinary. Current backend limitations: title search is not
server-side and clearing an existing optional year is not supported by the update
validator. Loading every list page
keeps title search complete today, but is less efficient as the project
collection grows; a future backend phase could add server-side search.
Manual project positions are stored independently from publication-date ordering.

## Admin media management

Project media controls live under `features/admin/media/`; the existing project
editor mounts the project media manager, and `/admin/media` presents an overview
aggregated from active Admin projects. The overview can filter by image/video and
project and sort by associated project/saved order, media type, or available
alternative text. It has client-side pagination after loading project pages.
There is deliberately no media search.

Uploads request a signed authorization from the existing Admin API, send the file
directly to Cloudinary with the short-lived signed parameters and public API key,
then attach or replace through the Admin project media API. The backend independently
verifies uploaded assets and manages cleanup. The API secret is never sent to the
browser; upload credentials are held only for the request and are not persisted.
The browser reports upload progress. Image guidance is 20 MiB (JPG, JPEG, PNG,
WEBP); video uploads are limited in the UI to decimal 100 MB (MP4, WEBM, MOV) to
stay within Cloudinary's documented single-request threshold. The backend's video
guidance remains 100 MiB and is explicitly client-only; verification rejects
invalid/oversized uploaded assets after upload, so provider-side size enforcement
has not been established here. Cloudinary account limits still apply.

The backend exposes project-attached media only: there is no unassociated media
library, original filename, ordering operation, or metadata-only edit operation.
The overview uses the protected `GET /api/admin/media` endpoint for globally
paginated results. It supports newest-first and oldest-first upload-date sorting,
plus project and media-type filters. Sorting happens in the backend before
pagination, so pages follow one consistent global order. Legacy assets without a
known per-item upload time show “Date unavailable” and sort after dated assets in
either direction; dates are not inferred. New upload and replacement timestamps
are assigned by the backend after asset verification. There are no unattached
assets or media reorder controls. Image alternative text can be changed when
replacing the image; a metadata-only update is not available.
No video URL import is implemented: the backend has no safe import contract, and
this frontend does not fetch arbitrary URLs. Uploaded-but-unattached assets may
remain in Cloudinary if verification/attachment fails; the UI retains the signed
public ID in memory for an attachment retry, but there is no safe backend cleanup
endpoint for a page reload during that state.

Run media feature tests with `pnpm test features/admin/media` and Admin service
contract tests with `pnpm test features/admin/services/admin-service.test.ts`.
The library feature calls `adminService.listMediaLibrary` with the current page,
sort, and optional filters; upload, replacement, and deletion continue through the
existing project media service. Backend aggregation scans media embedded in
active projects and sorts the rows before pagination, so library queries may be
more expensive as the project collection grows.
The tests mock upload-provider responses and backend services; they do not verify
real Cloudinary credentials, browser upload behavior, provider-side size limits,
or deployed cookie compatibility.
