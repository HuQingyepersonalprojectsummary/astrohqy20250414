# Independent Goldfish Architecture Review (EGM Phase 4)

> **Governance Mode**: EGM Mode B — **Phase 4 (Independent Goldfish Review)**
> **Reviewers**: 3 fresh-context read-only subagents (`egm-design`, `egm-codebase-details`, `egm-zoom-out`)
> **Snapshot**: Commit `7fbe154` + Phase 0–3 docs (`docs/SITEMAP.md`, `docs/requirements/*`, `docs/research/*`, `docs/architecture/system-architecture.md`, `docs/adr/ADR-001..004`)
> **Read-Only Guarantee**: Zero modifications to source code, configs, or architecture docs during Phase 4.

---

## Executive Summary

- **Critical**: `0`
- **High**: `6`
- **Medium**: `10`
- **Low**: `5`

Core database RLS and trigger isolation on `public.comments`, `comment_likes`, and `comment_edit_history` were independently verified as strong. However, the independent review uncovered **real runtime bugs in authentication & mobile navigation**, a **DOM XSS sink in `callback.astro`**, an **unmitigated PostgREST storage/spam abuse vector**, and **soft-404 debug pages leaking into `sitemap-index.xml`**.

---

## High Severity Findings

| ID | Source(s) | Location | Root Cause & Real Impact | Concrete Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| `GF-H-001` | `egm-design`, `egm-codebase-details` | `src/components/Header.astro:89-97,141-150`, `BaseHead.astro:42` | **Mobile nav broken & duplicate sign-out on initial load**: `Header.astro` calls `setupHeaderInteractions()` directly AND registers it on `astro:page-load`. Because `<ClientRouter />` fires `astro:page-load` on initial load, `#mobile-menu-toggle` gets 2 click listeners (toggling `.is-open` on and immediately back off) and `#logout-button` triggers `signOut()` twice without `try/catch/finally`. | Remove the direct `setupHeaderInteractions()` call (rely on `astro:page-load` + `dataset.bound` guard) and wrap `handleLogout` in `try/catch/finally` to restore `disabled = false`. |
| `GF-H-002` | `egm-design`, `egm-codebase-details` | `src/pages/auth/callback.astro:49,65`, `vercel.json:15-32` | **DOM XSS sink + missing CSP/HSTS**: `callback.astro` interpolates `error.message` directly into `statusDiv.innerHTML` (unlike `reset-password.astro` which uses `textContent`). `vercel.json` lacks `Content-Security-Policy` and `Strict-Transport-Security`, leaving `localStorage` Supabase JWTs exposed if any XSS fires. | Replace `innerHTML` in `callback.astro` with `document.createElement` + `textContent`; add baseline `CSP`, `HSTS`, and `Permissions-Policy` headers in `vercel.json`. |
| `GF-H-003` | `egm-design`, `egm-codebase-details` | `src/lib/supabaseClient.ts:87`, `src/pages/auth/callback.astro:47-68`, `src/pages/auth/reset-password.astro:104-136,179-201` | **PKCE double-consumption race & reset-password flow bugs**: Default `detectSessionInUrl: true` races with manual `exchangeCodeForSession(code)` (single-use PKCE code fails on second exchange). `reset-password.astro` also falls through to `getSession()` on PKCE error, leaves the form submittable before token verification finishes, re-enables the submit button during post-success redirect, accepts query-string tokens, and neither page scrubs URL tokens via `history.replaceState`. | Standardize on a single session-exchange path, fail closed on invalid PKCE `code`, disable form until verified, keep button disabled after success, reject query-string bearer tokens, and scrub URL via `history.replaceState`. |
| `GF-H-004` | `egm-design` | `database/migrations/2026090801_comments.sql:140-150,184-190,408-427` | **Unmitigated spam & 500MB free-tier storage exhaustion**: Open email signup + direct PostgREST writes with no CAPTCHA, no per-user write rate limit, no `post_slug` format constraint, and unbounded `comment_edit_history` growth allow a single account to exhaust free-tier Postgres storage. | Enable Supabase Auth CAPTCHA (Turnstile) & rate limits; consider DB-level `post_slug` `CHECK` constraint and write throttling / edit-history cap; document quota risk in `technical-risks.md`. |
| `GF-H-005` | `egm-zoom-out`, `egm-design`, `egm-codebase-details` | `src/pages/debug-env.astro`, `test-supabase.astro`, `auth/debug.astro`, `astro.config.mjs:27`, `scripts/check-build.mjs:27-33` | **Dev debug pages emitted as HTTP 200 soft-404s & indexed in `sitemap-index.xml`**: All 3 pages exist in `dist/`, return HTTP 200 on Vercel, appear in `sitemap-index.xml` (no `sitemap({ filter })`), contain dev-only `innerHTML` sinks, ignore `NEXT_PUBLIC_*`, and `check-build.mjs` checks a script regex that does not match hashed `/_astro/*.js` bundles. | Delete the 3 dev debug pages (or exclude from production build + `sitemap` filter) and update `scripts/check-build.mjs` to assert those routes do not exist in `dist/`. |
| `GF-H-006` | `egm-zoom-out` | Root `README.md`, `DEVELOPMENT.md`, `VERCEL_DEPLOYMENT.md`, triplicated root SQLs | **Drifted primary docs & SQL duplication overhead**: `README.md` still describes a "游戏资讯博客", `DEVELOPMENT.md` claims auth/comments are unpersisted mocks, `VERCEL_DEPLOYMENT.md` hardcodes `.vercel.app`; meanwhile the same 519-line SQL is stored 3 times with a sync script. | Refresh `README.md`, `DEVELOPMENT.md`, and `VERCEL_DEPLOYMENT.md` to match reality; evaluate consolidating SQL entrypoints in Phase 5 (respecting existing `database.test.mjs` contract). |

---

## Medium Severity Findings

| ID | Source(s) | Location | Root Cause & Real Impact | Concrete Recommendation |
| :--- | :--- | :--- | :--- | :--- |
| `GF-M-001` | `egm-design`, `egm-codebase-details` | `src/lib/authHandler.ts:15-50,63` | **Race between parallel `getSession()` and `onAuthStateChange()` + `PASSWORD_RECOVERY` gap**: Slow `getSession()` can overwrite newer `SIGNED_IN`/`SIGNED_OUT` events; `PASSWORD_RECOVERY` clears loading without calling `setAuthSession(user, session)`; stale comment references `Layout.astro`. | Drive initial state from `onAuthStateChange` (`INITIAL_SESSION`) or guard with a monotonic flag; call `setAuthSession(user, session)` on `PASSWORD_RECOVERY`; fix stale comment. |
| `GF-M-002` | `egm-codebase-details` | `src/components/UserLogin.jsx:17-72`, `UserRegistration.jsx:12-49` | **Missing `try/catch/finally` (permanent loading lock) & dead `authChange` event**: Uncaught network rejections leave `loading === true` permanently; `UserLogin.jsx` lacks early `!isSupabaseConfigured` guard in handlers and dispatches unused `CustomEvent('authChange')`. | Wrap async auth calls in `try/catch/finally`, add early `!isSupabaseConfigured` checks, and remove dead `authChange` dispatch. |
| `GF-M-003` | `egm-design`, `egm-codebase-details` | `src/components/CommentItem.jsx:35,92-154,169`, `2026090801_comments.sql:16-24,456-457` | **Unvalidated `avatar_url` (IP tracking pixel / `data:` bloat) & missing edit/delete auth-switch guards**: `profiles` allows unrestricted `avatar_url` updates and `CommentItem.jsx` renders `<img src={avatarUrl}>` without scheme validation or `referrerPolicy="no-referrer"`; `handleDelete`/`handleSaveEdit` lack `isSupabaseConfigured` and user-switch guards. | Restrict rendered `avatarUrl` to `https:`/`/` with `referrerPolicy="no-referrer"`, add auth-switch/configured guards in `CommentItem.jsx`, and consider DB column length/`CHECK` constraints on `profiles`. |
| `GF-M-004` | `egm-codebase-details`, `egm-design` | `src/lib/supabaseClient.ts:34-49` | **`createMockClient()` missing `abortSignal()` & silent write success**: Guest mock client lacks `abortSignal` (used by `CommentList.jsx`) and resolves `insert`/`update`/`delete` with `{ error: null }` instead of failing closed. | Add `abortSignal: () => chainable` and make mock writes return `{ data: null, error: new Error('访客只读模式') }`. |
| `GF-M-005` | `egm-codebase-details` | `src/components/CommentForm.jsx:57-59`, `UserLogin.jsx:62-65` | **Uncleaned `setTimeout` timers**: 3-second success-clear timers are not stored/cleared on unmount or rapid resubmission. | Store timer IDs in `useRef` and clear on re-submit and unmount. |
| `GF-M-006` | `egm-design` | `database/migrations/2026090801_comments.sql:8`, `system-architecture.md` | **Hosted Supabase parity risk (`LOCK TABLE auth.users`) & missing backup/rollback notes**: `LOCK TABLE auth.users` may differ in privilege/behavior on hosted Supabase vs. PGlite; architecture lacks rollback/PITR notes. | Document hosted Supabase backup/rollback expectations in `system-architecture.md` and evaluate `LOCK TABLE auth.users` before any future DB migration. |
| `GF-M-007` | `egm-zoom-out` | `package.json:15`, `.github/workflows/verify.yml:15` | **Bare `npm audit` in `verify` couples static-blog PRs to dev-only transitive advisories**: After fixing current 17 advisories, future dev-only advisories can randomly break deploys. | Fix all 17 advisories first (`npm audit fix`); evaluate `--omit=dev` or separate audit CI job in Phase 5. |
| `GF-M-008` | `egm-zoom-out` | `docs/requirements/requirements-analysis.md:40`, `tests/` | **Over-broad test scope (`archiveHelpers.ts` vs. build verification)**: Mocking `astro:content` for `archiveHelpers.ts` is brittle; verifying archive output in `check-build.mjs` is cleaner. | Focus new unit tests on `supabaseClient.ts`, `authHandler.ts`, `CommentForm.jsx`, `UserLogin.jsx`, and `UserRegistration.jsx`; verify archive pages in `check-build.mjs`. |
| `GF-M-009` | `egm-zoom-out` | `src/components/HeatmapDisplay.jsx`, `docs/requirements/open-questions.md:11` | **Ambiguous `OQ-004` wording ("Hide / remove")**: Only unmounting `HeatmapDisplay.jsx` would leave another orphan file. | Delete `src/components/HeatmapDisplay.jsx` completely alongside removing its mount in `BlogPost.astro`. |
| `GF-M-010` | `egm-codebase-details` | `scripts/check-build.mjs:35` | **Build verifier misses canonical domain & core page checks**: Does not assert canonical domain in `rss.xml`/`sitemap` or verify `index.html`/`about/index.html`. | Add canonical domain check on `rss.xml` and verify core routes (`index.html`, `blog/index.html`, `about/index.html`) in `scripts/check-build.mjs`. |

---

## Low Severity Findings

| ID | Source(s) | Location | Issue & Concrete Fix |
| :--- | :--- | :--- | :--- |
| `GF-L-001` | `egm-design` | `src/components/CommentList.jsx:117-118` | Editing/deleting a comment on page 2+ calls `fetchComments(false)`, resetting pagination to page 1. Update/remove the item in local state instead. |
| `GF-L-002` | `egm-codebase-details`, `egm-design` | `astro.config.mjs:34` | `new URL('./src', import.meta.url).pathname` produces `/C:/...` on Windows; replace with `fileURLToPath(new URL('./src', import.meta.url))`. |
| `GF-L-003` | `egm-codebase-details` | `src/lib/supabaseClient.ts:13-18` | `isSupabaseConfigured` checks placeholder `supabaseUrl` but not placeholder `supabaseAnonKey`. Add `supabaseAnonKey` placeholder guard. |
| `GF-L-004` | `egm-zoom-out`, `egm-codebase-details` | `tests/comments.test.mjs:27-28`, `src/stores/authStore.ts:50`, `src/lib/authHandler.ts:57` | `comments.test.mjs` leaks `.astro/tests/comments-${pid}.mjs` temp files; `authStore.ts` and `authHandler.ts` emit raw `console.log` in prod. Add `after()` cleanup and guard logs with `import.meta.env.DEV`. |
| `GF-L-005` | `egm-codebase-details` | `docs/SITEMAP.md:27`, `docs/architecture/system-architecture.md:19` | Doc drift: `SITEMAP.md` lists 14 instead of 15 files in `src/components/`; `system-architecture.md` omits `HeatmapDisplay` from currently hydrated islands. Fix in Phase 5 baseline convergence. |
