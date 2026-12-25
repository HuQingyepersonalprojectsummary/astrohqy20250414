# AGENTS.md — Engineering Governance & Agent Operating Standard

> Authoritative repository standard for `astrohqy20250414` (`海岚的个人博客`).
> Governs all human and AI agent contributions across code, UI/UX, database migrations, tests, and documentation.

---

## 1. Project Identity & Scope
- **Repository**: `astrohqy20250414` (Personal Technical Blog & Knowledge Base)
- **Stack**: Astro `7.x` (`output: "static"`), React `19.x` Islands, MDX, NanoStores, Supabase JS (`@supabase/supabase-js`), TypeScript `5.x`, Pure CSS (no Tailwind CSS).
- **Hosting & Backend**: Vercel Static Hosting (`https://personalblogproject.dgbjbnz.com.cv`) + Vercel Marketplace Supabase (`Singapore (Southeast)`).

## 2. Primary Coding Agent Role
- Owns scoped implementation of approved `TASK-*` items, unit/regression tests, build verification, and handoff reporting.
- Must strictly preserve existing business logic, canonical article slugs (`/blog/<slug>/`), and RLS security invariants.

## 3. Helper & Independent Review Agents
- **Independent Fresh-Context Reviewers** (`egm-design`, `egm-codebase-details`, `egm-zoom-out`): Read-only, isolated context; required for Phase 4 (Architecture Review) and Phase 10 (Code Quality Review).
- **Research Subagent** (`research`): Read-only codebase/doc discovery when broad exploration is needed.

## 4. EGM Governance Lifecycle
- Follows EGM Mode B (Phase 0–13) tracked in [PROJECT-STATUS.md](./PROJECT-STATUS.md), [docs/SITEMAP.md](./docs/SITEMAP.md), [docs/architecture/system-architecture.md](./docs/architecture/system-architecture.md), and [docs/development/task-breakdown.md](./docs/development/task-breakdown.md).
- Every phase ends at a mandatory stop gate requiring explicit owner approval before advancing.

## 5. Hard Red Lines (Non-Negotiable)
1. **No Unapproved Scope Expansion**: Execute ONLY approved `TASK-ID`s / milestones (`M0` → stop → `M1` → stop → `M2`). Never execute `TASK-OPT-*` without separate approval.
2. **Zero Fabricated Results**: Report every command strictly as `Passed`, `Failed`, `Blocked`, or `Not Run` with real command output. Never invent test coverage percentages.
3. **Protect Production Data**: Never run destructive tests or migrations against live Supabase data; use in-memory PGlite or an isolated staging project.
4. **No Silent Secret Exposure**: Only `PUBLIC_` and `NEXT_PUBLIC_` prefixes may be exposed in `vite.envPrefix`. Never log, commit, or expose `SUPABASE_SERVICE_ROLE_KEY` or `POSTGRES_URL`.
5. **Honest Status Discipline**: Never mark planned code fixes as `Resolved`; use `Accepted` (pending) vs. `Resolved` (verified fixed).

## 6. Mandatory Approval Gates
Explicit owner approval is required before:
- Advancing between EGM phases or milestones (`M0` → `M1` → `M2`).
- Executing major dependency upgrades (`isSemVerMajor: true`) or `npm audit fix --force`.
- Modifying `database/migrations/2026090801_comments.sql` or creating a new SQL migration.
- Running `git commit`, `git push`, tagging, or publishing releases.

## 7. Architecture & Module Boundaries
- **Static SSG First**: Keep `output: "static"`; do not convert to SSR without an approved ADR.
- **Island Styling Rule**: React islands in `src/components/*.jsx` MUST NOT import `.css` files directly (breaks `esbuild` bundling in `tests/comments.test.mjs`). Place shared styles in `src/styles/components.css` (imported by `src/styles/global.css`).
- **Env Resolution**: Route all Supabase client access through `src/lib/supabaseClient.ts` with fail-closed guest Mock fallback.

## 8. UI/UX Design Requirements
For all UI/UX-related tasks:
1. MUST use the `ui-ux-pro-max` skill when available.
2. Generate or inspect the design system before implementing UI.
3. Follow the project's existing technology stack (Astro + React + Pure CSS).
4. Reuse existing design tokens (`src/styles/global.css`, `src/styles/components.css`) and components.
5. Avoid generic AI-generated UI patterns and never use emojis as structural UI icons (use consistent inline SVGs).
6. Ensure responsive layouts (`375px`+), WCAG AA contrast (`>= 4.5:1`) in both light and dark modes, visible `:focus-visible`, and `prefers-reduced-motion` support.
7. Verify visual consistency and FOUC prevention across `ClientRouter` transitions before completing UI tasks.

## 9. Security & Privacy Standards
- Never interpolate untrusted or upstream strings (`error.message`, URL params, user content) into `innerHTML`; use `document.createElement` + `textContent`.
- Scrub auth credentials/codes from URLs via `history.replaceState` after handling auth callbacks/resets.
- Validate user-supplied external image URLs (`https:` or relative `/`) and set `referrerPolicy="no-referrer"`.
- Maintain strict security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `HSTS`, `CSP`, `Permissions-Policy`) in `vercel.json`.

## 10. Database & Migration Governance
- Authoritative SQL source: `database/migrations/2026090801_comments.sql`.
- Never edit root `supabase-setup-complete.sql` or `supabase-migration-upgrade.sql` directly; run `npm run db:sync` and verify with `npm run db:check`.
- All migrations must be idempotent, transactional (`BEGIN ... COMMIT`), and verified against both fresh and legacy fixtures in `tests/database.test.mjs`.

## 11. Coding Conventions & Error Handling
- Wrap all client async network/auth calls in `try/catch/finally` so loading states never lock permanently.
- Guard `ClientRouter` (`astro:page-load`) DOM bindings against duplicate listeners (never bind both directly and on `astro:page-load` without a bound guard).
- Track `setTimeout` / `AbortController` handles in `useRef` and clean up on unmount.
- Guard diagnostic `console.log` statements with `import.meta.env.DEV`.

## 12. Testing Standards
- Offline test runner: `node --test tests/*.test.mjs` with `CI=true` (zero live network calls).
- Every `Critical` / `High` bug fix must include or update an automated regression test covering the failure path.
- Clean up any temporary test bundle files (e.g., `.astro/tests/*.mjs`) in `after()` hooks.

## 13. Build & Verification Protocol
Before any milestone handoff, run with `CI=true`:
```powershell
npm run db:check && npm test && npm run check && npm run build && node scripts/check-build.mjs && npm audit
```
And inspect `git diff --stat` to confirm zero unintended edits to `package.json`, `package-lock.json`, or unrelated files.

## 14. Dependency & Supply-Chain Policy
- Prefer zero new dependencies when existing tools suffice.
- Keep direct dependencies under permissive licenses (`MIT` / `Apache-2.0`).
- Resolve `npm audit` advisories via non-breaking `npm audit fix` when `isSemVerMajor: false`; escalate any SemVer major upgrade via an approval gate.

## 15. Documentation & Drift Control
- Keep `docs/SITEMAP.md`, `PROJECT-STATUS.md`, `README.md`, `DEVELOPMENT.md`, and `VERCEL_DEPLOYMENT.md` synchronized with actual code and build output.
- Verify real code and emitted `dist/` artifacts rather than trusting existing documentation claims.

## 16. Git & Branching Discipline
- Perform milestone work on a feature branch (currently `feat/interactive-blog-enhancements`).
- Never force-push, rewrite shared history, or auto-commit/push without explicit owner instruction.

## 17. Deployment & Environment Contract
- Static output directory: `dist/`; Node engine: `>= 22.12.0` (Vercel Node 24.x).
- Production canonical domain: `https://personalblogproject.dgbjbnz.com.cv`.
- Supabase Auth `Site URL` and `Redirect URLs` must include the production domain's `/auth/callback` and `/auth/reset-password`.

## 18. Incident & Rollback Readiness
- Frontend rollback: Vercel Dashboard → Deployments → Instant Rollback.
- Database rollback: Transactional migration rollback on error; take a backup/snapshot before applying any new production migration.

## 19. Communication & Language Style
- Communicate concisely in the owner's language (Chinese), citing exact clickable file links (`file://`) and line numbers.
- Surface blockers, trade-offs, and `Unverified` runtime dependencies honestly.

## 20. Standard Milestone Handoff Template
Every execution milestone (`M0`, `M1`, `M2`) must conclude with:
1. **Completed `TASK-ID`s & Modified Files** (`git diff --stat`).
2. **Real Verification Table** (`Passed` / `Failed` / `Blocked` / `Not Run` with actual counts/output).
3. **Unresolved / Deferred Items & Remaining Risks**.
4. **Explicit Stop Gate Prompt** asking approval for the next milestone.
