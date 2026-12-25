# Technology Research (EGM Phase 2)

> **Governance Mode**: EGM Mode B — **Phase 2 (Technology Research & Risks)**
> **Inputs**: [docs/SITEMAP.md](../SITEMAP.md), [docs/requirements/requirements-analysis.md](../requirements/requirements-analysis.md), [docs/requirements/open-questions.md](../requirements/open-questions.md) (all `OQ-001`~`OQ-006` Approved)
> **Read-Only Guarantee**: Zero source, config, or lockfile edits performed in Phase 2.

---

## 1. Architecture & Stack Verification

### 1.1 Frontend & Build Layer
- **Astro `7.3.1` (`output: "static"`)**: Pre-renders all 24 HTML routes (`dist/`) with zero server runtime required on Vercel. Uses `ClientRouter` (`astro:transitions`) for smooth navigation.
- **React `19.1.0` Islands (`@astrojs/react`)**: Hydrates only interactive surfaces (`CommentsContainer`, `UserLogin`, `UserRegistration`, `HeatmapDisplay`) via `client:visible` / `client:load`.
- **NanoStores `1.0.1` (`@nanostores/react`)**: Cross-framework reactive store bridging Astro `<script>` (`Header.astro`, `authHandler.ts`) and React islands (`CommentList.jsx`, `CommentForm.jsx`, `CommentItem.jsx`).
- **Pure CSS Design System (`src/styles/global.css`, `src/styles/components.css`)**: Zero runtime CSS-in-JS overhead; light/dark theme tokens with `<head>` FOUC prevention.

### 1.2 Backend, Auth & Database Layer
- **Vercel Marketplace Supabase (`@supabase/supabase-js` `2.116.0`)**:
  - Managed PostgreSQL + GoTrue Auth + PostgREST API with Row Level Security (RLS).
  - Authoritative schema migration: `database/migrations/2026090801_comments.sql` (idempotent, transactional, advisory-locked, synced to root SQL files via `scripts/sync-database.mjs`).
  - Client env resolution supports both `PUBLIC_SUPABASE_*` and Vercel Marketplace `NEXT_PUBLIC_SUPABASE_*` via `vite.envPrefix: ['PUBLIC_', 'NEXT_PUBLIC_']` while keeping private keys (`SUPABASE_SERVICE_ROLE_KEY`, `POSTGRES_URL`) strictly excluded from the client bundle.

### 1.3 Testing & Verification Tooling
- **Node Native Test Runner (`node --test`)** on Node `>= 22.12.0` (verified on `v24.22.1`).
- **Frontend Test Harness**: `esbuild` + `jsdom` + `@testing-library/react` (offline, fast, zero browser overhead).
- **Database Test Harness**: `@electric-sql/pglite` (in-memory PostgreSQL running the exact production migration SQL and role/RLS simulations).
- **Build Artifact Verifier**: `scripts/check-build.mjs` (JSDOM inspection of emitted `dist/` HTML, RSS, sitemap, and debug-page 404 isolation).

---

## 2. Direct Dependency License Audit (19 Packages)

All 19 direct dependencies in `package.json` were verified directly from installed `node_modules/*/package.json`:

| Package | Installed Version | Scope | License | Compliance |
| :--- | :--- | :---: | :---: | :---: |
| `astro` | `7.3.1` | prod | `MIT` | Permissive |
| `@astrojs/mdx` | `8.0.0` | prod | `MIT` | Permissive |
| `@astrojs/react` | `6.0.5` | prod | `MIT` | Permissive |
| `@astrojs/rss` | `4.0.19` | prod | `MIT` | Permissive |
| `@astrojs/sitemap` | `3.7.4` | prod | `MIT` | Permissive |
| `react` / `react-dom` | `19.1.0` | prod | `MIT` | Permissive |
| `nanostores` / `@nanostores/react` | `1.0.1` / `1.0.0` | prod | `MIT` | Permissive |
| `@supabase/supabase-js` | `2.116.0` | prod | `MIT` | Permissive |
| `sharp` | `0.35.4` | prod | `Apache-2.0` | Permissive |
| `@astrojs/check` | `0.9.10` | dev | `MIT` | Permissive |
| `@electric-sql/pglite` | `0.5.8` | dev | `Apache-2.0` | Permissive |
| `@testing-library/react` | `16.3.3` | dev | `MIT` | Permissive |
| `@types/react` / `@types/react-dom` | `19.2.18` / `19.2.7` | dev | `MIT` | Permissive |
| `esbuild` | `0.28.2` | dev | `MIT` | Permissive |
| `jsdom` | `30.0.1` | dev | `MIT` | Permissive |
| `typescript` | `5.9.3` | dev | `Apache-2.0` | Permissive |

**Result**: 100% permissive licenses (`MIT` / `Apache-2.0`); zero GPL/AGPL copyleft obligations.

---

## 3. Supply-Chain Advisory Analysis (`npm audit --json`)

17 advisories detected (`1 critical`, `9 high`, `7 moderate`). Every advisory reports `fixAvailable: true` (**non-SemVer-major**, fixable via `npm audit fix` without `--force`):

| Package | Severity | Direct? | Runtime vs. Build/Dev Scope | Fix SemVer Major? |
| :--- | :---: | :---: | :--- | :---: |
| `vite` | **Critical** | No (via `astro`) | Dev server / static build tool only (not in `dist/`) | No (`fix=true`) |
| `sharp` | **High** | Yes | Build-time image processing | No (`fix=true`) |
| `undici`, `parse5`, `zod`, `devalue`, `css-select`, `domutils`, `source-map-js`, `http-cache-semantics` | **High** | No | Build/dev/tooling transitive deps | No (`fix=true`) |
| `astro` | **Moderate** | Yes | SSG compiler & View Transitions helper | No (`fix=true`) |
| `css-what`, `fast-uri`, `fast-xml-parser`, `semver`, `smol-toml`, `svgo` | **Moderate** | No | Build/dev/tooling transitive deps | No (`fix=true`) |

> **Status (`Unverified` until Phase 8)**: Exact post-fix lockfile resolution and regression compatibility must be verified by running `npm run verify` in Phase 8 after applying `npm audit fix`.
