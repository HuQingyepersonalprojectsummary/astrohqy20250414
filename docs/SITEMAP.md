# Project Knowledge Map (EGM Phase 0 — SITEMAP)

> **Governance Mode**: EGM Mode B (13-Phase Full Governance) — **Phase 0 Bootstrap Inventory**
> **Snapshot Commit**: `7fbe154` (`feat/interactive-blog-enhancements`)
> **Read-Only Guarantee**: Zero source code, configuration, or dependency modifications performed during Phase 0.

---

## 1. Repository Identity & Runtime Baseline

| Dimension | Verified Reality |
| :--- | :--- |
| **Project Name** | `astrohqy20250414` (`海岚的个人博客`) |
| **Primary Stack** | Astro `7.3.1` (Static SSG) + React `19.1.0` (Islands) + MDX + NanoStores `1.0.1` + Supabase JS `2.49.8` + TypeScript `5.9.3` |
| **Styling System** | Pure CSS (`src/styles/global.css`, `src/styles/components.css`, Astro scoped `<style>`) — no Tailwind CSS |
| **Node Engine** | `>= 22.12.0` (CI uses Node 24; local verified on Node `v24.22.1`) |
| **Hosting / DB** | Vercel Static Hosting (`dist/`) + Vercel Marketplace Supabase (Postgres + Auth + RLS) |
| **Production Domain** | `https://personalblogproject.dgbjbnz.com.cv` (plus `https://astrohqy20250414.vercel.app`) |
| **CI Pipeline** | `.github/workflows/verify.yml` → `npm ci && npm run verify` |

---

## 2. Directory & Module Map (Tracked Files: 98)

| Directory | Files | Role & Ownership | README Contract |
| :--- | :---: | :--- | :--- |
| `(root)` | 23 | Package manifests, Astro/TS/Vercel configs, root SQL entrypoints (`supabase-setup-complete.sql`, `supabase-migration-upgrade.sql`, retired stubs), historical audit docs (`PROJECT_AUDIT_*.md`), `AGENTS.md` | `README.md`, `DEVELOPMENT.md`, `VERCEL_DEPLOYMENT.md` |
| `src/pages/` | 14 | Astro routes: home, blog list, post `[...slug]`, archive `[year]` & `[year]/[month]`, about, login/register, auth `callback` / `reset-password`, RSS, and 404-isolated debug pages (`auth/debug`, `debug-env`, `test-supabase`) | `src/README.md` (Present) |
| `src/layouts/` | 1 | `BlogPost.astro` — two-column article layout, prev/next nav, reading progress bar, back-to-top, comments & heatmap mounts | `src/README.md` (Present) |
| `src/components/` | 15 | Astro UI (`BaseHead`, `Header`, `HeaderLink`, `Footer`, `ThemeToggleButton`, `ArchiveWidget`, `FormattedDate`, `GoBackButton`) + React Islands (`CommentsContainer`, `CommentList`, `CommentItem`, `CommentForm`, `UserLogin`, `UserRegistration`, `HeatmapDisplay`) | `src/README.md` (Present) |
| `src/lib/` | 2 | `supabaseClient.ts` (env resolution + safe guest Mock client), `authHandler.ts` (singleton Supabase Auth listener) | `src/README.md` (Present) |
| `src/stores/` | 1 | `authStore.ts` (NanoStores atom for `user`, `session`, `isLoading`, `error`) | `src/README.md` (Present) |
| `src/styles/` | 2 | `global.css` (design tokens, typography, dark mode, a11y), `components.css` (shared cards, forms, alerts, comments) | `src/README.md` (Present) |
| `src/utils/` | 1 | `archiveHelpers.ts` (year/month archive aggregation from `blog` collection) | `src/README.md` (Present) |
| `src/content/blog/` | 9 | Markdown blog posts validated by `src/content.config.ts` (Zod schema) | N/A (Content) |
| `database/` | 6 | Authoritative migration `migrations/2026090801_comments.sql` + 4 disabled legacy regression fixtures (`legacy/*.sql.disabled`) | `database/README.md` (Present) |
| `scripts/` | 2 | `sync-database.mjs` (syncs/checks root SQL copies against authoritative migration), `check-build.mjs` (verifies `dist/` URLs, slugs, RSS, auth routes, debug page 404 isolation) | `scripts/README.md` (Present) |
| `tests/` | 2 | `comments.test.mjs` (5 React/JSDOM concurrency & pagination tests), `database.test.mjs` (4 PGlite SQL migration & RLS security tests) | `tests/README.md` (Present) |
| `app/` | 2 | Unreferenced/legacy Deno Edge Function drafts (`supabase_function_shared_cors.ts`, `supabase_function_submit_comment_index.ts`); excluded from `tsconfig.json` | `app/README.md` (Present) |
| `docs/` | 3 | Existing guides (`article-management-guide.md`, `project-setup-and-deployment.md`, `quick-reference.md`) | `docs/SITEMAP.md` (This file) |
| `public/` | 9 | Static placeholder images, `favicon.svg`, `Atkinson` WOFF fonts | N/A (Assets) |
| `.github/` | 1 | `workflows/verify.yml` | N/A |

---

## 3. Verified vs. Unimplemented / Drift Inventory

| Feature / Artifact | Claimed or Present In | Verified Status | Evidence |
| :--- | :--- | :--- | :--- |
| **Blog SSG + RSS + Sitemap + Archive** | `src/pages/`, `astro.config.mjs` | **Implemented & Verified** | `astro build` outputs 24 pages; `check-build.mjs` passes for all 9 posts & RSS |
| **Supabase Auth (Email Login / Register / Reset)** | `UserLogin.jsx`, `UserRegistration.jsx`, `auth/*` | **Implemented (Runtime External)** | Client code + `PUBLIC_*`/`NEXT_PUBLIC_*` env fallback verified; live email delivery requires Supabase project runtime check |
| **Comments CRUD + Likes + Floor Numbers + RLS** | `Comment*.jsx`, `database/migrations/2026090801_comments.sql` | **Implemented & Tested** | 5 frontend concurrency tests + 4 PGlite DB/RLS tests pass (`npm test`) |
| **Guest Read-Only Fallback** | `src/lib/supabaseClient.ts` | **Implemented & Verified** | Safe Mock client blocks placeholder network calls when env vars absent |
| **Debug Pages Production Isolation** | `debug-env.astro`, `test-supabase.astro`, `auth/debug.astro` | **Implemented & Verified** | `check-build.mjs` asserts 404 body & zero client debug bundles in `dist/` |
| **Page Activity Heatmap (`HeatmapDisplay.jsx`)** | `src/components/HeatmapDisplay.jsx` | **Mock / Unimplemented** | Hardcoded 6-point static array; no real analytics/event tracking backend |
| **About Page (`about.astro`)** | `src/pages/about.astro` | **Placeholder Content** | Still contains default English Lorem Ipsum + triggers `BlogPost.astro` missing `entry.id` build warning |
| **Edge Functions (`app/`)** | `app/supabase_function_*.ts` | **Legacy / Unused** | Comment submission writes directly via Supabase client + RLS; `app/` is excluded from `tsconfig.json` and undeployed |
| **Site URL in `astro.config.mjs`** | `astro.config.mjs:21` | **Config Drift** | Set to `https://astrohqy20250414.vercel.app`, whereas live custom domain is `https://personalblogproject.dgbjbnz.com.cv` (affects canonical URLs, RSS, and sitemap) |
| **Root Historical Audit Docs & Retired SQL** | Root `PROJECT_AUDIT_*.md`, `supabase-setup*.sql` | **Legacy Clutter** | 4 historical audit reports & 4 retired SQL stubs remain at repo root (retired SQL stubs intentionally throw errors, verified by test) |
| **`GoBackButton.astro`** | `src/components/GoBackButton.astro` | **Unverified Usage** | Present in `src/components/`; confirm in Phase 1/4 whether referenced anywhere |

---

## 4. Phase 0 Read-Only Verification Baseline

Executed via `one-shot-verify.ps1` (`CI=true`, zero source modifications):

| Step | Command | Status | Real Output Summary |
| :--- | :--- | :---: | :--- |
| **DB Sync Check** | `npm run db:check` | **Passed** | Root SQL copies match `database/migrations/2026090801_comments.sql` |
| **Type & Astro Check** | `npm run check` | **Passed** | `42 files: 0 errors, 0 warnings, 0 hints` |
| **Unit & DB Tests** | `npm run test` | **Passed** | `9/9 passed` (5 comment concurrency tests + 4 PGlite DB/RLS tests) |
| **Production Build** | `npm run build` | **Passed** | `24 page(s) built in 3.48s` (static output in `dist/`) |
| **Build Artifact Check** | `node scripts/check-build.mjs` | **Passed** | 9 posts, URLs, comment `postSlug`, RSS, auth routes & 404 debug pages verified |
| **Security Audit** | `npm audit` | **Failed (Advisories)** | **17 vulnerabilities** (`7 moderate`, `9 high`, `1 critical`: `vite`, `astro`, `sharp`, `undici`, `parse5`, `zod`, `source-map-js`, `http-cache-semantics`, `semver`, `smol-toml`, `fast-xml-parser`). Causes `npm run verify` / CI to exit non-zero |

---

## 5. Exact Test Coverage Inventory (Factual, No Invented `%`)

- **Covered by Automated Tests**:
  - `src/components/CommentList.jsx` + `src/components/CommentItem.jsx` + `src/stores/authStore.ts` (covered by `tests/comments.test.mjs`: article switch abort, account switch like isolation, anonymous-to-authenticated transition, floor-based pagination, likes error retry).
  - `database/migrations/2026090801_comments.sql` + root SQL entrypoints (covered by `tests/database.test.mjs`: field permissions, private likes, edit history, counts, persistent floors, legacy profile/floor repair, username collision retry, retired SQL guard).
  - Emitted `dist/` HTML/RSS/Sitemap invariants (covered by `scripts/check-build.mjs`).
- **Zero Automated Test Coverage**:
  - `src/components/CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`, `HeatmapDisplay.jsx`
  - `src/lib/supabaseClient.ts`, `src/lib/authHandler.ts`
  - `src/utils/archiveHelpers.ts`
  - `src/pages/auth/callback.astro`, `src/pages/auth/reset-password.astro`, `src/components/Header.astro`
- **Typecheck Coverage Note**: `tsconfig.json` includes `**/*` (excluding `dist` and `app`), so `tests/*.test.mjs` are JS modules outside strict TS checking (`checkJs` not enabled).

---

## 6. Phase 0 Mandatory Stop Gate

Before advancing to **Phase 1 (Requirements Analysis)**, please confirm:
1. Whether this Phase 0 knowledge map accurately reflects project boundaries and priorities.
2. Whether you want directory-level `README.md` contracts generated for `src/`, `scripts/`, `tests/`, and `app/` now, or proceed directly to **Phase 1** (`docs/requirements/{requirements-analysis,feature-list,open-questions}.md`).
3. Key Phase 0 observations to feed into Phase 1 requirements:
   - `npm audit` currently blocks `npm run verify` / GitHub Actions CI with 17 advisories (including `vite` critical & `astro`/`sharp` high/moderate).
   - `astro.config.mjs` `site` still points to `astrohqy20250414.vercel.app` instead of `personalblogproject.dgbjbnz.com.cv`.
   - Unimplemented/placeholder items: `HeatmapDisplay.jsx` (mock), `about.astro` (Lorem Ipsum), and `app/` (unused Edge Functions).
