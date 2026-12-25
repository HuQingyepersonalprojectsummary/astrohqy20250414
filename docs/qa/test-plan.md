# QA Test Plan (EGM Phase 9)

> **Governance Mode**: EGM Mode B — **Phase 9 (Quality Assurance)**
> **Scope**: Milestone `M0` (`TASK-001..005`), `M1` (`TASK-006..009`), `M2` (`TASK-010..013`)
> **Safety Rule**: Non-destructive offline verification first (`CI=true`, in-memory PGlite & JSDOM); zero destructive operations against live Supabase data.

---

## 1. Automated Offline Test Matrix

| Suite | Command | Scope | Environment |
| :--- | :--- | :--- | :--- |
| **DB Migration Sync** | `npm run db:check` | Verifies root SQL entrypoints match `database/migrations/2026090801_comments.sql` | Node ESM (offline) |
| **Client & Auth Unit Tests** | `node --test tests/auth-and-client.test.mjs` | `supabaseClient.ts` (placeholder rejection, `NEXT_PUBLIC_*` fallback, fail-closed mock writes + `abortSignal`), `authHandler.ts` (`onAuthStateChange` priority, `PASSWORD_RECOVERY`, `SIGNED_OUT`), `UserLogin.jsx` & `UserRegistration.jsx` network error recovery | `esbuild` + `jsdom` + `@testing-library/react` (offline) |
| **Comment Form Unit Tests** | `node --test tests/comment-form.test.mjs` | `CommentForm.jsx` unauthenticated prompt, valid submit + callback + reset, DB error recovery | `esbuild` + `jsdom` + `@testing-library/react` (offline) |
| **Comment List Concurrency Tests** | `node --test tests/comments.test.mjs` | `CommentList.jsx` + `CommentItem.jsx` + `authStore.ts`: article switch abort, account switch like isolation, anonymous-to-auth transition, floor pagination + bounded likes batching, error retry | `esbuild` + `jsdom` + `@testing-library/react` (offline) |
| **Database & RLS Security Tests** | `node --test tests/database.test.mjs` | Fresh & legacy migrations, RLS field isolation, private likes/edit history, persistent floor counters, idempotent reruns, username collision retry, retired SQL guardrails | `@electric-sql/pglite` (in-memory Postgres) |
| **Type & Astro Diagnostics** | `npm run check` | Full TypeScript + Astro compiler check across all `.astro`, `.ts`, `.jsx`, `.mjs` files | `@astrojs/check` |
| **Static Build & Artifact Audit** | `npm run build && node scripts/check-build.mjs` | 21 static routes, canonical domain (`personalblogproject.dgbjbnz.com.cv`) in RSS & sitemap, legacy slug/postSlug stability, `/auth/` sitemap exclusion, absence of deleted debug routes | Astro SSG + JSDOM |
| **Supply-Chain Audit** | `npm audit` | Direct & transitive npm advisory scan | npm registry metadata |

---

## 2. Live Production Smoke Checklist (Post-Deploy Manual Verification)

Because live Supabase SMTP delivery, real browser mobile touch, and Vercel HTTP response headers cannot be verified offline, execute the following read/write smoke checks on `https://personalblogproject.dgbjbnz.com.cv` after deployment:

1. **Mobile Navigation (`375px` viewport)**: Open home/article page on mobile, tap hamburger toggle once → menu opens cleanly; tap again → closes cleanly (`GF-H-001`).
2. **Dark/Light Theme & `ClientRouter`**: Toggle dark mode, reload page (verify zero white flash), navigate between Home → Blog → Article → About (verify dark mode persists).
3. **Security Headers**: Inspect response headers in DevTools Network tab for `Content-Security-Policy`, `Strict-Transport-Security`, `Permissions-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` (`GF-H-002`) and verify zero CSP violations blocking Supabase requests or theme scripts.
4. **Auth Flow**: Register/login, verify `/auth/callback` & `/auth/reset-password` scrub URL query/hash credentials (`GF-H-003`), verify logout works cleanly.
5. **Comments Flow**: Post comment, edit comment, like/unlike, delete comment with inline confirmation.
