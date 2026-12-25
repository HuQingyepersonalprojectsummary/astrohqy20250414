# Requirements Analysis (EGM Phase 1)

> **Governance Mode**: EGM Mode B — **Phase 1 (Requirements Analysis)**
> **Baseline**: [docs/SITEMAP.md](../SITEMAP.md) (Commit `7fbe154`)
> **Status Convention**: `Confirmed` = already implemented in production or explicitly approved by the owner; `Proposed` = candidate improvement/remediation awaiting owner decision.

---

## 1. Product Vision & Target Users

**`海岚的个人博客` (`astrohqy20250414`)** is a Chinese-first personal technical blog and knowledge base hosted as a static site on Vercel (`https://personalblogproject.dgbjbnz.com.cv`) with interactive user accounts and article comments powered by Vercel Marketplace Supabase.

- **Primary Audience**: Technical readers browsing long-form Markdown articles on desktop and mobile, subscribing via RSS, and engaging via authenticated comments/likes.
- **Site Owner / Author**: Publishes Markdown articles via Git push, manages Supabase database/auth through Vercel Storage integration, and relies on automated CI checks (`npm run verify`) to prevent regressions.

---

## 2. Functional Requirements (`REQ-FUNC-*`)

| ID | Requirement | Status | Priority | Evidence / Notes |
| :--- | :--- | :---: | :---: | :--- |
| `REQ-FUNC-001` | Static blog publishing from `src/content/blog/*.md` with Zod schema validation, RSS (`/rss.xml`), sitemap (`/sitemap-index.xml`), and year/month archives | **Confirmed** | P0 | Implemented in `src/pages/blog/*`, `rss.xml.js`, `archiveHelpers.ts` |
| `REQ-FUNC-002` | Preserve all existing article URLs (`/blog/<slug>/`) and canonical `postSlug` bindings to comments across releases | **Confirmed** | P0 | Enforced by `scripts/check-build.mjs` baseline slug checks |
| `REQ-FUNC-003` | Email/password registration, login, logout, email verification callback (`/auth/callback`), and password reset (`/auth/reset-password`) via Supabase Auth | **Confirmed** | P0 | Implemented in `UserLogin.jsx`, `UserRegistration.jsx`, `auth/*` |
| `REQ-FUNC-004` | Per-article comments with persistent atomic floor numbers, pagination (20/page), author-only edit (optimistic concurrency lock + edit history), author-only delete, and authenticated like/unlike | **Confirmed** | P0 | Implemented in `Comment*.jsx` + `2026090801_comments.sql` |
| `REQ-FUNC-005` | Graceful guest read-only fallback when Supabase env vars are missing/placeholders (zero broken network requests) | **Confirmed** | P0 | Implemented in `src/lib/supabaseClient.ts` |
| `REQ-FUNC-006` | Support both `PUBLIC_SUPABASE_*` and Vercel Marketplace `NEXT_PUBLIC_SUPABASE_*` client-safe environment variables | **Confirmed** | P0 | Implemented in `astro.config.mjs` & `supabaseClient.ts` |
| `REQ-FUNC-007` | Update `astro.config.mjs` `site` from `https://astrohqy20250414.vercel.app` to custom production domain `https://personalblogproject.dgbjbnz.com.cv` so canonical URLs, RSS, and sitemap match live domain | **Proposed** | P1 | Resolves Phase 0 config drift (`OQ-001`) |
| `REQ-FUNC-008` | Replace placeholder English Lorem Ipsum in `src/pages/about.astro` with real Chinese author/blog introduction and fix `BlogPost.astro` missing `entry.id` build warning | **Proposed** | P1 | Resolves Phase 0 placeholder & build warning (`OQ-002`) |
| `REQ-FUNC-009` | Decide fate of `HeatmapDisplay.jsx` (keep mock, remove/hide, or replace with real analytics) | **Proposed** | P2 | Currently hardcoded 6-point mock (`OQ-004`) |

---

## 3. Non-Functional Requirements (`REQ-NFR-*`)

| ID | Category | Requirement | Status | Priority |
| :--- | :--- | :--- | :---: | :---: |
| `REQ-NFR-001` | **Security (RLS)** | Anonymous users must never read `comments.ip_address`, `comment_edit_history`, or `comment_likes` user mappings; clients must never forge `likes_count`, `floor_number`, `user_id`, or `is_edited` | **Confirmed** | P0 |
| `REQ-NFR-002` | **Security (Env)** | Client bundle must never expose `SUPABASE_SERVICE_ROLE_KEY`, `POSTGRES_URL`, or any non-`PUBLIC_`/`NEXT_PUBLIC_` secret | **Confirmed** | P0 |
| `REQ-NFR-003` | **Security (Debug Isolation)** | Debug pages (`debug-env`, `test-supabase`, `auth/debug`) must return 404 content with zero client debug scripts in production `dist/` | **Confirmed** | P0 |
| `REQ-NFR-004` | **Security (Supply Chain)** | Resolve the 17 `npm audit` advisories (including `vite` critical and `astro`/`sharp`/`undici`/`parse5`/`zod` high/moderate) so `npm run verify` and GitHub Actions CI pass cleanly | **Proposed** | P0 |
| `REQ-NFR-005` | **UI/UX & A11y** | Pure CSS token-driven light/dark themes with WCAG AA contrast (`>= 4.5:1`), FOUC prevention, mobile responsive nav (`375px`+), `:focus-visible`, and `prefers-reduced-motion` | **Confirmed** | P1 |
| `REQ-NFR-006` | **Quality & Testing** | Expand offline automated tests to cover currently untested core modules (`CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`, `supabaseClient.ts`, `authHandler.ts`, `archiveHelpers.ts`) | **Proposed** | P1 |
| `REQ-NFR-007` | **Maintainability** | Clean up or formally archive unused code (`app/` Edge Function drafts, unreferenced `GoBackButton.astro`, root historical audit docs) | **Proposed** | P2 |

---

## 4. Explicit Out-of-Scope Constraints

- No migration from Astro SSG to SSR or from Supabase to Neon Postgres (owner selected Vercel Marketplace Supabase — Plan A).
- No introduction of Tailwind CSS or heavy UI component libraries (retain lean Astro + React + pure CSS architecture).
- No destructive schema migrations against live Supabase data without isolated test verification and explicit approval.
