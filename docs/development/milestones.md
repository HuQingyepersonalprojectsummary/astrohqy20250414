# Milestones & Exit Gates (EGM Phase 6)

> **Governance Mode**: EGM Mode B — **Phase 6 (Development Roadmap & Task Breakdown)**
> **Execution Rule**: Execute **one milestone at a time** in Phase 8 (`M0` → full verify → stop & approval → `M1` → full verify → stop & approval → `M2`).

---

## Milestone M0: Runtime Bugs, Auth Flows & Client Security Hardening
- **Goal**: Fix all live user-facing runtime bugs and client-side security flaws discovered in Phase 4 (`GF-H-001`, `GF-H-002`, `GF-H-003`, `GF-M-001`~`005`, `GF-L-003`).
- **Included Tasks**: `TASK-001`, `TASK-002`, `TASK-003`, `TASK-004`, `TASK-005`
- **Exit Criteria**:
  1. Mobile hamburger menu toggles cleanly on initial load (`ClientRouter` single-bind verified).
  2. `callback.astro` has zero `innerHTML` sinks; `reset-password.astro` and `callback.astro` eliminate PKCE double-consumption and scrub URLs.
  3. `vercel.json` includes baseline `CSP`, `HSTS`, and `Permissions-Policy`.
  4. `npm run db:check && npm test && npm run check && npm run build && node scripts/check-build.mjs` all **Passed**.
- **Mandatory Stop Gate**: Pause after `M0` verification for owner review before starting `M1`.

---

## Milestone M1: Canonical Domain, Dead-Code Cleanup & Supply-Chain Remediation
- **Goal**: Align canonical domain to `https://personalblogproject.dgbjbnz.com.cv`, remove dev debug soft-404s and dead/mock code, resolve all 17 `npm audit` advisories (`OQ-001`~`006`, `GF-H-005`, `GF-M-007`, `GF-M-009`, `GF-L-002`).
- **Included Tasks**: `TASK-006`, `TASK-007`, `TASK-008`, `TASK-009`
- **Exit Criteria**:
  1. `astro build` emits zero `BlogPost.astro` warnings; `about.astro` renders clean Chinese bio.
  2. Debug routes (`debug-env`, `test-supabase`, `auth/debug`), `app/`, `GoBackButton.astro`, and `HeatmapDisplay.jsx` are completely removed and excluded from `dist/` and `sitemap-index.xml`.
  3. `npm run verify` (including `npm audit`) exits **0** with zero SemVer major upgrades.
- **Mandatory Stop Gate**: Pause after `M1` verification for owner review before starting `M2`.

---

## Milestone M2: Automated Test Expansion, Pagination UX & Primary Docs Sync
- **Goal**: Close high-value frontend test blind spots, harden `check-build.mjs`, preserve page 2+ comment pagination on edit/delete, clean temp test artifacts/prod logs, and update drifted root documentation (`GF-H-006`, `GF-M-008`, `GF-M-010`, `GF-L-001`, `GF-L-004`).
- **Included Tasks**: `TASK-010`, `TASK-011`, `TASK-012`, `TASK-013`
- **Exit Criteria**:
  1. Offline unit tests cover `supabaseClient.ts`, `authHandler.ts`, `CommentForm.jsx`, `UserLogin.jsx`, and `UserRegistration.jsx` (all passing under `CI=true`).
  2. `scripts/check-build.mjs` verifies canonical domain in `rss.xml`, core routes, and absence of deleted debug routes.
  3. `README.md`, `DEVELOPMENT.md`, and `VERCEL_DEPLOYMENT.md` accurately reflect current architecture and custom domain.
  4. Full `npm run verify` exits **0** and `git diff --stat` shows zero unintended manifest changes.

---

## Optional / Deferred Pool (Out of Current Execution Scope)
- Isolated as `TASK-OPT-*` in [task-breakdown.md](./task-breakdown.md) — **must NOT be executed** without explicit separate approval (targeted for Phase 13 / v2).
