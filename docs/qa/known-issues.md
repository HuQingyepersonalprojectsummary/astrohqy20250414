# Known Issues & Open Risks (EGM Phase 9)

> **Governance Mode**: EGM Mode B — **Phase 9 (Quality Assurance)**
> Honest disclosure of all unresolved, upstream-blocked, or live-unverified items as of `M2` completion.

| Issue ID | Severity | Status | Description & Impact | Mitigation / Next Action |
| :--- | :---: | :---: | :--- | :--- |
| `KI-001` | Medium | **Blocked (Upstream)** | `npm audit` reports **8 remaining build-time advisories** (`5 moderate, 3 high`: `svgo`/`css-what`/`css-select`/`domutils`, `devalue`, `semver`) inside `astro@7.x` dependency tree. Causes `npm run verify` / GitHub Actions CI (`verify.yml`) to exit non-zero on the final `npm audit` step. None of these packages run on a public Node server (`output: "static"`). | Do NOT run `npm audit fix --force` (would break-downgrade `astro` to `5.15.9`). Monitor Astro 7 patch releases or evaluate separating `npm audit` into a non-blocking CI job in v2. |
| `KI-002` | High (Ops) | **Deferred (`TASK-OPT-001`)** | Direct PostgREST comment/edit writes lack DB-level per-user rate throttling and `post_slug` format constraints (`GF-H-004` / `RISK-008`), posing a theoretical 500MB free-tier storage exhaustion risk under abusive scripting. | Owner can enable Supabase Auth CAPTCHA (Cloudflare Turnstile) & rate limits in Supabase Dashboard immediately; DB-level migration `2026090802` planned for Phase 13 / v2. |
| `KI-003` | Medium | **Unverified (Live Runtime)** | Live Supabase SMTP email delivery (signup confirmation & password reset), production `CSP` header compatibility, and mobile browser touch navigation have not yet been smoke-tested on `https://personalblogproject.dgbjbnz.com.cv` after this release. | Run the 5-item live smoke checklist in [docs/qa/test-plan.md](./test-plan.md) once Vercel finishes deploying this push. |
| `KI-004` | Low | **Deferred (`TASK-OPT-002`)** | Root SQL files (`supabase-setup-complete.sql`, `supabase-migration-upgrade.sql`) remain synced copies of `database/migrations/2026090801_comments.sql` via `scripts/sync-database.mjs`. | Verified identical by `npm run db:check`; evaluate consolidation in v2. |
