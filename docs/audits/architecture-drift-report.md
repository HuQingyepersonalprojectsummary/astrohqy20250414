# Architecture & Documentation Drift Report (EGM Phase 12)

> **Governance Mode**: EGM Mode B — **Phase 12 (Architecture & Doc Drift Check)**
> **Baseline Compared**: Phase 3 Architecture (`docs/architecture/system-architecture.md`, `ADR-001`~`004`) vs. Final Post-Phase-10 Codebase & Emitted `dist/`
> **Read-Only Guarantee**: Zero code modifications performed during Phase 12.

---

## Drift Classification Table

| Area | Classification | Details & Evidence |
| :--- | :---: | :--- |
| **Astro Static SSG + Direct Supabase RLS (`ADR-001`)** | **Approved Change (Aligned)** | `astro.config.mjs` retains static output (`21` built pages); `2026090801_comments.sql` unchanged and verified by PGlite (`4/4`). |
| **Dual Env Prefix (`ADR-002`) & `detectSessionInUrl: false`** | **Approved Change** | `vite.envPrefix: ['PUBLIC_', 'NEXT_PUBLIC_']` preserved; `detectSessionInUrl: false` + `isValidHttpUrl` added via owner-approved Phase 10 micro-patch (`CQ-H-001/002`). |
| **Offline Test Harness Expansion (`ADR-003`)** | **Approved Change (Aligned)** | Added `tests/auth-and-client.test.mjs` & `tests/comment-form.test.mjs` (`16/16` passing, zero new test frameworks, zero leftover temp bundles). |
| **Canonical Domain, Standalone About & Dead-Code Cleanup (`ADR-004`)** | **Approved Change (Aligned)** | `site` set to `https://personalblogproject.dgbjbnz.com.cv`; `about.astro` standalone; `app/`, `GoBackButton.astro`, `HeatmapDisplay.jsx`, and 3 debug routes removed; root `PROJECT_AUDIT_*.md` archived. |
| **`docs/SITEMAP.md` Snapshot Counts** | **Documentation Drift (Minor)** | `docs/SITEMAP.md` reflects the Phase 0 pre-cleanup snapshot (`app/`, `GoBackButton`, `HeatmapDisplay`, 3 debug pages, 2 test files); kept as historical Phase 0 baseline while `README.md`, `DEVELOPMENT.md`, `VERCEL_DEPLOYMENT.md`, and `PROJECT-STATUS.md` reflect final post-M2 state. |
| **Phase 10 Medium/Low Polish Items (`CQ-M-001`~`007`, `CQ-L-001`~`007`)** | **Implementation Gap (Deferred to v2)** | Low-risk polish items (`BlogPost.astro` non-blog scroll listener, `CommentItem` delete `.select('id')`, `form-action 'self'` in CSP, etc.) intentionally deferred to Phase 13 / v2 to avoid unapproved scope creep. |
| **DB-Level Spam Throttling & SQL Consolidation (`TASK-OPT-001/002`)** | **Implementation Gap (Deferred to v2)** | Explicitly isolated as unapproved `TASK-OPT-*` items; scheduled for Phase 13 / v2. |
| **Live Production Runtime (`https://personalblogproject.dgbjbnz.com.cv`)** | **Unverified** | Live Supabase SMTP email delivery, real mobile browser touch, and CSP runtime check pending post-push smoke test (`KI-003`). |
| **Unapproved Drift** | **None (`0`)** | Zero unapproved architectural changes, zero SSR conversion, zero major dependency upgrades, zero live DB schema mutations. |
