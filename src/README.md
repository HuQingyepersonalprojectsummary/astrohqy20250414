# `src/` — Application Source Contract

## Purpose
Contains all Astro pages, layouts, UI components, React interactive islands, client-side Supabase auth/state helpers, stylesheets, and Markdown blog content.

## Subdirectory Responsibilities
| Subdirectory | Role | Boundary Rules |
| :--- | :--- | :--- |
| `pages/` | File-based Astro SSG routes (`/`, `/blog`, `/blog/[...slug]`, `/blog/archive/*`, `/about`, `/login`, `/register`, `/auth/*`, `/rss.xml`) | Debug routes (`debug-env`, `test-supabase`, `auth/debug`) MUST remain 404-isolated in production builds (`scripts/check-build.mjs`). |
| `layouts/` | Shared page layout (`BlogPost.astro`) | Must pass canonical `postSlug = entry.id` to `CommentsContainer`; preserve `.prose` container for build verification. |
| `components/` | Astro static/light-script components + React islands (`Comment*.jsx`, `User*.jsx`, `HeatmapDisplay.jsx`) | React islands MUST NOT import `.css` files directly (keeps `tests/comments.test.mjs` esbuild bundling valid); load shared styles via `src/styles/components.css`. |
| `lib/` | External service adapters (`supabaseClient.ts`, `authHandler.ts`) | Only consume `PUBLIC_*` or `NEXT_PUBLIC_*` client-safe env vars; fall back to read-only Mock client when unconfigured. |
| `stores/` | Global reactive client state (`authStore.ts` via NanoStores) | Single source of truth for `user`, `session`, `isLoading`, `error` across Astro scripts and React islands. |
| `styles/` | Pure CSS design system (`global.css`, `components.css`) | Token-driven light/dark themes (`:root` / `html.dark`) with WCAG AA contrast (`>= 4.5:1`), `:focus-visible`, and `prefers-reduced-motion`. |
| `utils/` | Pure build-time utilities (`archiveHelpers.ts`) | Read-only aggregation from `astro:content`; no side effects. |
| `content/blog/` | Markdown/MDX blog entries | Must satisfy the Zod schema in `src/content.config.ts`. |

## Known Gaps / Unreferenced Files
- `src/components/GoBackButton.astro`: Unreferenced in `src/`.
- `src/components/HeatmapDisplay.jsx`: Mock visualization with hardcoded 6-point data.
- `src/pages/about.astro`: Placeholder English Lorem Ipsum content; lacks `entry` prop for `BlogPost.astro`.
