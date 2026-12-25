# Independent Code Quality Review (EGM Phase 10)

> **Governance Mode**: EGM Mode B — **Phase 10 (Independent Code Quality Review)**
> **Reviewed Snapshot**: Commit `5aed35d` (`feat/interactive-blog-enhancements`, post-`M0`/`M1`/`M2`)
> **Reviewers**: 2 isolated fresh-context read-only subagents (`egm-codebase-details`, `egm-design`)
> **Read-Only Guarantee**: Zero source code, config, or test modifications performed during Phase 10.

---

## 1. Executive Verdict & 15-Dimension Scorecard

- **Critical**: `0`
- **High**: `2` (`CQ-H-001`, `CQ-H-002` — both stem from `detectSessionInUrl: true` vs. manual URL exchange in `/auth/callback` and `/auth/reset-password`)
- **Medium**: `7`
- **Low**: `7`

| # | Quality Dimension | Rating | Evidence Summary |
| :---: | :--- | :---: | :--- |
| 1 | **Functional Correctness** | Good (1 High) | Core blog, archive, comments CRUD/likes/floors solid; `/auth/callback` & `/auth/reset-password` have a `detectSessionInUrl` race (`CQ-H-001`, `CQ-H-002`) |
| 2 | **Security (XSS / Secrets / Headers)** | Strong | Zero `innerHTML` sinks, `PUBLIC_`/`NEXT_PUBLIC_` prefix isolation, `CSP`/`HSTS`/`Permissions-Policy` verified; minor `form-action 'self'` & `/\` avatar edge case |
| 3 | **Database & RLS Integrity** | Strong | Column-level `GRANT`, `SECURITY DEFINER` triggers, private likes/edit history, persistent floor counters verified by PGlite |
| 4 | **Concurrency & Async Safety** | Good | `CommentList` abort/generation guard & `authHandler` monotonic guard solid; `BlogPost.astro` scroll timer & `reset-password` `signOut()` error path need tightening |
| 5 | **Error Handling & Fail-Closed** | Good | `UserLogin`/`UserRegistration`/`CommentForm` recover loading states; `supabaseClient` URL syntax & `CommentItem` 0-row delete verification need minor hardening |
| 6 | **State Management** | Strong | NanoStores `authStore` cleanly bridges Astro scripts and React islands |
| 7 | **Type Safety** | Strong | `astro check` passes 39 files with 0 errors, 0 warnings, 0 hints |
| 8 | **UI/UX & Accessibility** | Strong | Token-driven light/dark themes, FOUC-free `<head>` init, `:focus-visible`, `prefers-reduced-motion`, mobile drawer fixed; minor emoji `aria-label` in `CommentItem` |
| 9 | **Performance & Bundle Hygiene** | Strong | Static SSG (21 pages), selective React island hydration, pure CSS; minor non-blog scroll listener leak in `BlogPost.astro` |
| 10 | **Dead Code & Modularity** | Strong | `app/`, `GoBackButton.astro`, `HeatmapDisplay.jsx`, and 3 debug pages cleanly removed; 1 dead `refreshing` JSX branch in `CommentList.jsx` |
| 11 | **Build & Artifact Integrity** | Strong | `scripts/check-build.mjs` verifies canonical origin, legacy slugs, `postSlug`, core routes, sitemap `/auth/` exclusion, and debug-page removal |
| 12 | **Automated Test Quality** | Good | `16/16` offline tests pass in `7.5s` with zero temp-file leaks; factual symbol gaps documented in §3 below |
| 13 | **Supply-Chain Hygiene** | Acceptable (Blocked Upstream) | 100% MIT/Apache-2.0 direct deps; `npm audit` reduced `17 → 8` (remaining 8 are build-only transitive deps under `astro@7.x`) |
| 14 | **Operational Readiness** | Good | Vercel instant rollback & transactional SQL documented; live smoke checklist ready in `docs/qa/test-plan.md` |
| 15 | **Documentation Parity** | Strong | `README.md`, `DEVELOPMENT.md`, `VERCEL_DEPLOYMENT.md`, `AGENTS.md`, `PROJECT-STATUS.md` synchronized with code |

---

## 2. Prioritized Findings (Deduplicated)

### High
| ID | Location | Root Cause & Real Impact | Concrete Fix |
| :--- | :--- | :--- | :--- |
| `CQ-H-001` | `src/lib/supabaseClient.ts:100`, `src/pages/auth/callback.astro:78-112,136` | **`detectSessionInUrl: true` race & pre-existing session bypass**: `createClient` defaults to `detectSessionInUrl: true`, which can strip `#access_token`/`?code` before `astro:page-load` runs `handleAuthCallback()`, causing a false `"未找到认证信息。"` warning with no redirect. Conversely, if a pre-existing session is active, `existingSession && code` skips validating the new `code` and masks an invalid/expired link as success. | Pass `{ auth: { detectSessionInUrl: false } }` to `createClient(...)` so `callback.astro` and `reset-password.astro` are the sole authoritative URL credential consumers, removing the `existingSession`/`raceSession` bypass branches. |
| `CQ-H-002` | `src/pages/auth/reset-password.astro:121-133,194-211` | **Invalid reset `code` fallback + `signOut()` error deadlock**: On `exchangeCodeForSession(code)` error, falling back to `getSession()` can accept an unrelated active session; and `await supabase.auth.signOut()` inside the outer `try` block overwrites the success banner and deadlocks the disabled form if `signOut()` throws. | With `detectSessionInUrl: false`, fail closed immediately when `exchangeCodeForSession(code)` errors; wrap `signOut()` in its own inner `try/catch` so redirect to `/login` still runs. |

### Medium
| ID | Location | Root Cause & Impact | Concrete Fix |
| :--- | :--- | :--- | :--- |
| `CQ-M-001` | `src/layouts/BlogPost.astro:274-348` | Redundant direct `setupBlogPostInteractions()` call + attaches `window` scroll listener even on non-blog routes (`/`/`/about`/`/login`) + spawns unthrottled `setTimeout(..., 250)` on every scroll event when `scrollTop <= 300`. | Keep only `astro:page-load`, early-return when `!progressBar && !backToTopBtn`, and track/cancel hide timer. |
| `CQ-M-002` | `src/pages/auth/reset-password.astro:151-158`, `callback.astro:136` | Fallback/error paths do not scrub malformed/query-string URL params, and `reset-password.astro` does not display `error_description` (e.g., `otp_expired`). | Call `scrubUrlCredentials()` on all exit paths and render `error_description` in `reset-password.astro`. |
| `CQ-M-003` | `src/components/CommentItem.jsx:115-128,171-174`, `CommentList.jsx:133,175` | Delete does not chain `.select('id')` (0-row RLS denial looks like success); edit-conflict alert is immediately unmounted by `onCommentUpdated(null)` triggering `setLoading(true)`. | Chain `.select('id')` on delete and verify deleted row; pass conflict notice to parent or delay refetch briefly. |
| `CQ-M-004` | `src/lib/supabaseClient.ts:14-21,99` | `isSupabaseConfigured` does not validate `http(s)://` URL syntax; a malformed env var throws synchronously inside `createClient(...)` at import time. | Validate `new URL(supabaseUrl)` with `https:`/`http:` protocol inside `isSupabaseConfigured`. |
| `CQ-M-005` | `src/components/ThemeToggleButton.astro:57-85`, `Header.astro:18,58` | Two `<ThemeToggleButton />` instances duplicate `<script is:inline>` `astro:page-load` document listener registration. | Guard document listener registration with `window.__themeToggleInit`. |
| `CQ-M-006` | `src/components/CommentForm.jsx:21-75` | Missing non-empty `postSlug` guard and post-await `authStore.get().user?.id === actionUserId` check before invoking `onCommentSubmitted()`. | Add `postSlug` check and post-await `actionUserId` check. |
| `CQ-M-007` | `vercel.json:38-41` | CSP `connect-src` allows `https://*.supabase.co` (valid for current Vercel Marketplace Supabase) but would block a future Supabase Custom Domain unless updated. | Document in `VERCEL_DEPLOYMENT.md` before enabling any Supabase Custom Domain. |

### Low
- `CQ-L-001` (`callback.astro`, `reset-password.astro`): Clear 2s/3s redirect `setTimeout` on `astro:before-swap`; also check bare `?error=` when `error_description` is absent.
- `CQ-L-002` (`UserLogin.jsx:83-87,102-107`): Clear `resetTimerRef` inside `backToLogin()`.
- `CQ-L-003` (`CommentItem.jsx:10,279`): Reject `\\` after leading `/` in `getSafeAvatarUrl`; consider localized like-button `aria-label` when updating `tests/comments.test.mjs`.
- `CQ-L-004` (`CommentList.jsx:53-55,175,202-207`): Dead `refreshing` JSX branch (always shadowed by `if (loading)`).
- `CQ-L-005` (`vercel.json:37`): Append `; form-action 'self'` to CSP.
- `CQ-L-006` (`scripts/check-build.mjs:27-28`): Add `assert.ok(island, ...)` before `island.getAttribute('props')`.
- `CQ-L-007` (`src/lib/authHandler.ts:14,40-59`): Track `unsubscribed` flag so an in-flight `getSession()` cannot mutate `authStore` after unsubscribe.

---

## 3. Exact Factual Test Coverage Inventory (Zero Invented `%`)

### Covered by Automated Tests (`npm test` — 16/16 Passing)
- `src/lib/supabaseClient.ts` (`tests/auth-and-client.test.mjs`): placeholder anon key rejection, `NEXT_PUBLIC_*` fallback, guest mock `select().abortSignal()` & fail-closed `insert().single()`. *(Untested: real `createClient` runtime, mock `update`/`delete`/`auth.*`)*
- `src/lib/authHandler.ts` (`tests/auth-and-client.test.mjs`): `onAuthStateChange` priority over stale `getSession()`, `PASSWORD_RECOVERY`, `SIGNED_OUT`, unsubscribe. *(Untested: `getSession()` error fallback, duplicate-init idempotency)*
- `src/stores/authStore.ts` (all 3 frontend test files): `authStore`, `setAuthSession`, `clearAuthSession`, `setAuthLoading`. *(Untested: `setAuthError`)*
- `src/components/CommentList.jsx` (`tests/comments.test.mjs`): article-switch abort, account-switch like isolation, anonymous→auth transition, `refreshKey` invalidation, floor pagination + bounded likes batch, likes-error retry. *(Untested: `handleCommentUpdated`, `handleCommentDeleted`, `handleLikeToggled`, `!isSupabaseConfigured` branch)*
- `src/components/CommentItem.jsx` (`tests/comments.test.mjs`): initial author/content/like render. *(Untested: `getSafeAvatarUrl`, `handleLike`, `handleDelete`, `handleSaveEdit`, `handleCancelEdit`)*
- `src/components/CommentForm.jsx` (`tests/comment-form.test.mjs`): unauthenticated prompt, submit/trim/clear/callback, DB error recovery. *(Untested: `authIsLoading`, `!isSupabaseConfigured`, whitespace validation, timer cleanup)*
- `src/components/UserLogin.jsx` & `UserRegistration.jsx` (`tests/auth-and-client.test.mjs`): network-throw loading recovery. *(Untested: success flows, error responses, password reset flow)*
- `database/migrations/2026090801_comments.sql` (`tests/database.test.mjs`): RLS grants, private likes/edit history, triggers, optimistic concurrency, persistent floors, idempotent rerun, legacy migration, username retry, retired SQL guardrails.

### Build-Artifact Smoke Verified Only (`scripts/check-build.mjs`)
- `dist/rss.xml` (origin + 6 baseline slugs), `dist/blog/<slug>/index.html` (`postSlug`, `.prose`, internal links), core & auth HTML existence, absence of deleted debug routes, `dist/sitemap-index.xml` & `dist/sitemap-0.xml` (origin + `/auth/` exclusion).

### Zero Automated Behavioral Test Coverage
- `src/components/Header.astro`, `src/layouts/BlogPost.astro`, `src/pages/auth/callback.astro`, `src/pages/auth/reset-password.astro`, `src/components/CommentsContainer.jsx`, `src/components/ThemeToggleButton.astro`, `src/components/BaseHead.astro`, `src/utils/archiveHelpers.ts`, static Astro presentation components (`ArchiveWidget`, `Footer`, `FormattedDate`, `HeaderLink`), and `vercel.json` headers.
