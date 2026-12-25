# Task Breakdown (EGM Phase 6)

> **Governance Mode**: EGM Mode B — **Phase 6**
> Every task touches **1–3 cohesive modules**, declares explicit dependencies, links back to `REQ-*` / `GF-*`, and defines concrete acceptance & test criteria.

---

## Milestone M0: Runtime Bugs, Auth Flows & Client Security Hardening

| Task ID | Linked IDs | Target Files (1–3) | Scope & Acceptance Criteria | Depends On |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-001` | `GF-H-001` | `src/components/Header.astro` | Remove duplicate direct `setupHeaderInteractions()` call; guard `#mobile-menu-toggle` and `#logout-button` with `dataset.bound`; wrap `handleLogout` in `try/catch/finally` so `disabled` always resets. **AC**: Single click opens/closes mobile menu on initial load and after `ClientRouter` navigation. | None |
| `TASK-002` | `GF-M-001`, `GF-M-004`, `GF-L-003` | `src/lib/supabaseClient.ts`, `src/lib/authHandler.ts` | Add `supabaseAnonKey` placeholder guard, `abortSignal: () => chainable`, and fail-closed mock writes (`insert`/`update`/`delete` return guest-mode error) in `supabaseClient.ts`. Remove parallel `getSession()` race in `authHandler.ts` (use `onAuthStateChange` `INITIAL_SESSION` with monotonic guard), call `setAuthSession` on `PASSWORD_RECOVERY`, fix stale `Layout.astro` comment. **AC**: `astro check` 0 errors; guest mock rejects writes. | None |
| `TASK-003` | `GF-H-002`, `GF-H-003` | `src/pages/auth/callback.astro`, `src/pages/auth/reset-password.astro` | Replace `innerHTML` in `callback.astro` with safe DOM/`textContent`; prevent PKCE `code` double-consumption race (`getSession()` check before manual exchange or unified single path); fail closed on invalid PKCE `code` in `reset-password.astro`; disable reset form until token verified; keep button disabled after success; reject query-string bearer tokens; scrub URL via `history.replaceState`. **AC**: Zero `innerHTML` in auth pages; clean build. | `TASK-002` |
| `TASK-004` | `GF-M-002`, `GF-M-003`, `GF-M-005` | `src/components/UserLogin.jsx`, `src/components/UserRegistration.jsx`, `src/components/CommentItem.jsx`, `src/components/CommentForm.jsx` *(split into 2 focused edits: Auth forms + Comment components)* | Wrap `signInWithPassword` and `signUp` in `try/catch/finally`; add early `!isSupabaseConfigured` guard in `UserLogin.jsx`; remove dead `authChange` event; clean up 3s `setTimeout` refs in `CommentForm.jsx` & `UserLogin.jsx`; validate `avatarUrl` (`https:` or `/`) + `referrerPolicy="no-referrer"` and add `isSupabaseConfigured`/user-switch guards to `handleDelete` & `handleSaveEdit` in `CommentItem.jsx`. **AC**: `tests/comments.test.mjs` 5/5 pass; no stuck loading state on network rejection. | `TASK-002` |
| `TASK-005` | `GF-H-002` | `vercel.json` | Add `Strict-Transport-Security`, `Permissions-Policy`, and a compatible `Content-Security-Policy` header (allowing `'self'`, inline Astro/theme scripts or `'unsafe-inline'` for static SSG styles/scripts, and `https://*.supabase.co` in `connect-src`). **AC**: Valid JSON; existing headers preserved. | `TASK-003` |

---

## Milestone M1: Canonical Domain, Dead-Code Cleanup & Supply-Chain Remediation

| Task ID | Linked IDs | Target Files (1–3) | Scope & Acceptance Criteria | Depends On |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-006` | `REQ-FUNC-007`, `OQ-001`, `GF-L-002` | `astro.config.mjs` | Update `site` to `'https://personalblogproject.dgbjbnz.com.cv'`; add `sitemap({ filter })` excluding `/auth/` paths; replace `new URL('./src', import.meta.url).pathname` with `fileURLToPath(new URL('./src', import.meta.url))`. **AC**: `dist/rss.xml` and `dist/sitemap-0.xml` use custom domain and exclude `/auth/*`. | `M0` |
| `TASK-007` | `REQ-FUNC-008`, `REQ-FUNC-009`, `OQ-002`, `OQ-004`, `GF-M-009` | `src/pages/about.astro`, `src/layouts/BlogPost.astro`, `src/components/HeatmapDisplay.jsx` | Convert `about.astro` to standalone Chinese intro page (reusing `BaseHead`, `Header`, `Footer`, `.article-card`); remove `HeatmapDisplay` mount from `BlogPost.astro` and delete `src/components/HeatmapDisplay.jsx`. **AC**: `astro build` emits zero `BlogPost.astro` warnings. | `M0` |
| `TASK-008` | `REQ-NFR-007`, `OQ-003`, `OQ-006`, `GF-H-005` | `src/pages/{debug-env,test-supabase,auth/debug}.astro`, `app/`, `src/components/GoBackButton.astro`, `tsconfig.json`, `PROJECT_AUDIT_*.md`, `scripts/check-build.mjs` | Delete the 3 dev debug pages, `app/` (and remove `"app"` from `tsconfig.json`), and `GoBackButton.astro`; move root `PROJECT_AUDIT_*.md` into `docs/audits/archive/`; update `scripts/check-build.mjs` to assert deleted debug routes do NOT exist in `dist/`. **AC**: `dist/` contains zero debug routes; `check-build.mjs` passes. | `TASK-006` |
| `TASK-009` | `REQ-NFR-004`, `OQ-005`, `GF-M-007` | `package.json`, `package-lock.json` | Run non-breaking `npm audit fix` (strictly NO `--force`, zero SemVer major upgrades). **AC**: `npm audit` reports 0 vulnerabilities; `npm run verify` exits 0. | `TASK-008` |

---

## Milestone M2: Automated Test Expansion, Pagination UX & Primary Docs Sync

| Task ID | Linked IDs | Target Files (1–3) | Scope & Acceptance Criteria | Depends On |
| :--- | :--- | :--- | :--- | :--- |
| `TASK-010` | `REQ-NFR-006`, `GF-M-008` | `tests/auth-and-client.test.mjs`, `tests/comment-form.test.mjs` | Add offline unit tests via existing `node --test` + `esbuild` + `jsdom` harness covering `supabaseClient.ts` (env prefix + placeholder + fail-closed mock writes), `authHandler.ts` (singleton + `INITIAL_SESSION`/`PASSWORD_RECOVERY`), `CommentForm.jsx`, `UserLogin.jsx`, and `UserRegistration.jsx` (network error recovery + guest mode). **AC**: All new & existing tests pass under `CI=true`. | `M1` |
| `TASK-011` | `GF-L-001`, `GF-L-004` | `src/components/CommentList.jsx`, `src/stores/authStore.ts`, `tests/comments.test.mjs` | Update/remove edited or deleted comments in local state in `CommentList.jsx` (preserving page 2+ pagination); guard/remove prod `console.log` in `authStore.ts` & `authHandler.ts`; add `after()` temp bundle cleanup in `tests/comments.test.mjs`. **AC**: Pagination state preserved on edit/delete; zero leftover `.astro/tests/comments-*.mjs` files. | `M1` |
| `TASK-012` | `GF-M-010` | `scripts/check-build.mjs` | Assert canonical domain (`personalblogproject.dgbjbnz.com.cv`) in `rss.xml`, verify core pages (`index.html`, `blog/index.html`, `about/index.html`, archive pages), and verify absence of deleted debug routes. **AC**: `node scripts/check-build.mjs` passes. | `M1` |
| `TASK-013` | `GF-H-006` | `README.md`, `DEVELOPMENT.md`, `VERCEL_DEPLOYMENT.md` | Refresh drifted primary docs to match actual Astro 7 + Vercel Marketplace Supabase + `personalblogproject.dgbjbnz.com.cv` setup; remove references to deleted heatmap, mock-only auth, and `app/`. **AC**: Zero factual contradictions with `docs/SITEMAP.md`. | `TASK-012` |

---

## Isolated Optional / Deferred Tasks (`TASK-OPT-*` — NOT Approved for Current Cycle)

| Task ID | Linked IDs | Scope | Why Deferred |
| :--- | :--- | :--- | :--- |
| `TASK-OPT-001` | `GF-H-004`, `GF-M-003` (DB), `GF-M-006` (SQL) | Author migration `2026090802_hardening.sql`: DB-level comment write throttling, `post_slug` format `CHECK`, `profiles` column `CHECK`s, bounded `comment_edit_history`, and hosted Supabase `LOCK TABLE auth.users` parity check | Requires live Supabase staging & production migration window; deferred to Phase 13 / v2. |
| `TASK-OPT-002` | `GF-H-006` (SQL) | Consolidate triplicated root SQL copies (`supabase-setup-complete.sql`, `supabase-migration-upgrade.sql`, `scripts/sync-database.mjs`) into single canonical migration file | Preserves existing `database.test.mjs` & operator workflow during this cycle; evaluate in v2. |
