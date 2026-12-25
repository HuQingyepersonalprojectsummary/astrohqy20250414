# Next-Version Requirements (EGM Phase 13 — v2 Backlog)

> **Governance Mode**: EGM Mode B — **Phase 13 (Next-Version Iteration Planning)**
> Strictly separates **Bug Fixes**, **Enhancements**, and **RFC Architecture Change Proposals**. All items require fresh approval before any v2 implementation begins.

---

## 1. Bug Fixes (Carry-Over from Phase 10 Medium/Low)
- **`V2-BUG-001`** (`CQ-M-001`): Remove duplicate direct `setupBlogPostInteractions()` call in `src/layouts/BlogPost.astro`, early-return on non-blog routes (stopping scroll listener leaks), and debounce/track the `#back-to-top` hide timer.
- **`V2-BUG-002`** (`CQ-M-003`): Chain `.select('id')` on `CommentItem.jsx` delete to detect 0-row RLS denials; preserve edit-conflict alert visibility instead of unmounting it immediately during list refresh.
- **`V2-BUG-003`** (`CQ-M-005`, `CQ-M-006`, `CQ-L-002`): Guard `ThemeToggleButton.astro` inline `astro:page-load` listener with a window flag; add non-empty `postSlug` and post-await `actionUserId` guards in `CommentForm.jsx`; clear `resetTimerRef` inside `UserLogin.jsx` `backToLogin()`.
- **`V2-BUG-004`** (`CQ-L-003`, `CQ-L-004`, `CQ-L-005`, `CQ-L-006`, `CQ-L-007`): Reject `\\` after leading `/` in `getSafeAvatarUrl`; remove dead `refreshing` JSX branch in `CommentList.jsx`; append `; form-action 'self'` to `vercel.json` CSP; add `assert.ok(island, ...)` in `scripts/check-build.mjs`; guard `authHandler.ts` post-unsubscribe `getSession()`.

---

## 2. Enhancements
- **`V2-ENH-001`** (`KI-001`): Re-run non-breaking `npm audit fix` once Astro 7 ships patched `svgo`/`devalue` transitive dependencies to restore `0` audit advisories and green `verify.yml` CI.
- **`V2-ENH-002`**: Expand offline unit test coverage to `CommentItem.jsx` (like/edit/delete/avatar validation) and `UserLogin.jsx` password-reset flow.
- **`V2-ENH-003`**: Add optional article search (e.g., build-time static Pagefind index — zero backend runtime) and reading time / Table of Contents (TOC) in `BlogPost.astro`.

---

## 3. RFC Architecture Change Proposals (Require Formal ADR & Approval)
- **`V2-RFC-001`** (`TASK-OPT-001` / `GF-H-004` / `GF-M-003` DB): Author transactional migration `2026090802_hardening.sql` adding DB-level comment write rate limiting, `post_slug` regex `CHECK`, `profiles` column length/`CHECK` constraints, bounded `comment_edit_history`, and hosted Supabase `LOCK TABLE auth.users` parity validation on a staging project.
- **`V2-RFC-002`** (`TASK-OPT-002` / `GF-H-006` SQL): Consolidate triplicated root SQL copies (`supabase-setup-complete.sql`, `supabase-migration-upgrade.sql`, `scripts/sync-database.mjs`) into a single canonical migration entrypoint and update `tests/database.test.mjs`.
- **`V2-RFC-003`** (`GF-M-007`): Decouple `npm audit` in `.github/workflows/verify.yml` into a scheduled weekly security job (or `npm audit --omit=dev --audit-level=high` on PRs) so build-only transitive advisories do not block static blog content pushes.
