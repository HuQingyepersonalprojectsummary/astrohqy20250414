# Goldfish Review Resolution (EGM Phase 5)

> **Governance Mode**: EGM Mode B — **Phase 5 (Resolution & Baseline Convergence)**
> **Input**: [docs/audits/goldfish-architecture-review.md](./goldfish-architecture-review.md) (21 findings: `6 High`, `10 Medium`, `5 Low`)
> **Status Policy**:
> - `Resolved` — **Pure documentation fix already applied & verified in Phase 5.**
> - `Accepted` — **Code/config/test change approved for Phase 6 Roadmap & Phase 8 Milestone Execution (NOT yet implemented).**
> - `Deferred` — **Postponed to v2 / next migration window with documented rationale.**
> - `Rejected` — **Declined with explicit architectural rationale.**

---

## Resolution Table (All 21 Findings)

| Finding ID | Severity | Status | Disposition & Target Milestone |
| :--- | :---: | :---: | :--- |
| `GF-H-001` | High | **Accepted** | Fix `Header.astro` double listener binding (remove direct call, guard with `dataset.bound`, wrap `handleLogout` in `try/catch/finally`). Target: **M0**. |
| `GF-H-002` | High | **Accepted** | Replace `innerHTML` in `callback.astro` with safe DOM/`textContent`; add baseline `CSP`, `HSTS`, and `Permissions-Policy` in `vercel.json`. Target: **M0**. |
| `GF-H-003` | High | **Accepted** | Eliminate PKCE double-consumption race in `callback.astro` & `reset-password.astro`, fail closed on invalid PKCE `code`, keep form disabled until verified, reject query-string tokens, scrub URL via `history.replaceState`. Target: **M0**. |
| `GF-H-004` | High | **Deferred** (Ops) / **Accepted** (Docs) | Risk recorded as `RISK-008` in `docs/research/technical-risks.md`. Turning on Supabase Auth CAPTCHA/rate limits is an operational Supabase Dashboard task; DB-level write throttling / `post_slug` `CHECK` constraint requires a new schema migration (`2026090802`), deferred to **Phase 13 / v2** to avoid unapproved live schema mutations during this cycle. |
| `GF-H-005` | High | **Accepted** | Delete the 3 dev debug pages (`debug-env.astro`, `test-supabase.astro`, `auth/debug.astro`), add `sitemap` filter excluding `/auth/*`, and update `scripts/check-build.mjs` to assert those routes do not exist in `dist/`. Target: **M1**. |
| `GF-H-006` | High | **Accepted** (Docs) / **Deferred** (SQL) | Refresh drifted `README.md`, `DEVELOPMENT.md`, and `VERCEL_DEPLOYMENT.md` in **M2**. Keep `scripts/sync-database.mjs` + root SQL copies for now to preserve existing `database.test.mjs` and operator instructions without mid-cycle workflow churn. |
| `GF-M-001` | Medium | **Accepted** | Remove parallel `getSession()` race in `authHandler.ts`, drive initial state cleanly via `onAuthStateChange` (`INITIAL_SESSION`) with monotonic guard, fix `PASSWORD_RECOVERY` session update and stale comment. Target: **M0**. |
| `GF-M-002` | Medium | **Accepted** | Wrap `UserLogin.jsx` & `UserRegistration.jsx` auth calls in `try/catch/finally`, add early `!isSupabaseConfigured` guards in `UserLogin.jsx`, remove dead `authChange` event. Target: **M0**. |
| `GF-M-003` | Medium | **Accepted** (UI) / **Deferred** (DB) | Validate `avatarUrl` protocol (`https:` or `/`) + add `referrerPolicy="no-referrer"` and auth-switch/configured guards in `CommentItem.jsx` in **M0**. DB `profiles` `CHECK` constraints deferred to next migration (`v2`). |
| `GF-M-004` | Medium | **Accepted** | Add `abortSignal: () => chainable` to `createMockClient()` in `supabaseClient.ts` and make mock `insert`/`update`/`delete` fail closed with guest-mode error. Target: **M0**. |
| `GF-M-005` | Medium | **Accepted** | Track and clear 3s `setTimeout` refs on re-submit and unmount in `CommentForm.jsx` and `UserLogin.jsx`. Target: **M0**. |
| `GF-M-006` | Medium | **Resolved** (Docs) / **Deferred** (SQL) | Added backup/rollback & hosted parity notes to `docs/architecture/system-architecture.md` (Section 4). Any change to `LOCK TABLE auth.users` deferred to next DB migration (`v2`). |
| `GF-M-007` | Medium | **Accepted** | Run non-breaking `npm audit fix` to clear all 17 advisories in **M1** while keeping `npm run verify` green. Defer changing CI audit policy unless future dev-only noise recurs. |
| `GF-M-008` | Medium | **Accepted** | Narrow new unit tests to high-value client modules (`supabaseClient.ts`, `authHandler.ts`, `CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`) and verify archive/core routes in `scripts/check-build.mjs`. Target: **M2**. |
| `GF-M-009` | Medium | **Accepted** | Delete `src/components/HeatmapDisplay.jsx` completely alongside removing its mount in `BlogPost.astro`. Target: **M1**. |
| `GF-M-010` | Medium | **Accepted** | Expand `scripts/check-build.mjs` to assert canonical domain in `rss.xml` and verify `index.html`, `blog/index.html`, and `about/index.html`. Target: **M2**. |
| `GF-L-001` | Low | **Accepted** | Update/remove edited or deleted comments in local state in `CommentList.jsx` to preserve page 2+ pagination state. Target: **M2**. |
| `GF-L-002` | Low | **Accepted** | Replace `new URL('./src', import.meta.url).pathname` with `fileURLToPath(new URL('./src', import.meta.url))` in `astro.config.mjs`. Target: **M1**. |
| `GF-L-003` | Low | **Accepted** | Add `supabaseAnonKey` placeholder guard in `src/lib/supabaseClient.ts`. Target: **M0**. |
| `GF-L-004` | Low | **Accepted** | Add `after()` temp bundle cleanup in `tests/comments.test.mjs`; remove/guard production `console.log` in `authStore.ts` and `authHandler.ts`. Target: **M2**. |
| `GF-L-005` | Low | **Resolved** | Fixed `docs/SITEMAP.md` component count (`14` → `15`) and updated `docs/architecture/system-architecture.md` to list `HeatmapDisplay` accurately. |

---

## Summary Counts
- **Resolved (Pure Docs, Verified in Phase 5)**: `2` (`GF-L-005`, `GF-M-006` doc portion)
- **Accepted (Code/Config/Test Pending Phase 8)**: `18`
- **Deferred (Next DB Migration / v2)**: `1` (`GF-H-004` DB throttling; ops CAPTCHA noted)
- **Rejected**: `0`
