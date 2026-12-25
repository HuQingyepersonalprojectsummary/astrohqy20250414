# Technical Risk Register (EGM Phase 2)

> **Governance Mode**: EGM Mode B — **Phase 2**
> Tracks verified and `Unverified` technical risks with severity, likelihood, and concrete mitigations.

| Risk ID | Category | Description | Severity | Verification Status | Mitigation |
| :--- | :--- | :--- | :---: | :---: | :--- |
| `RISK-001` | Supply Chain / CI | 17 `npm audit` advisories (including `vite` critical and `astro`/`sharp` high/moderate) currently cause `npm run verify` and GitHub Actions CI to exit non-zero | **High** | **Verified** (`one-shot-verify.ps1`) | Apply non-breaking `npm audit fix` in Phase 8 and confirm `npm run verify` exits 0 |
| `RISK-002` | Live Auth Runtime | Live Supabase email delivery (signup confirmation & password reset) on `https://personalblogproject.dgbjbnz.com.cv` depends on Supabase Auth rate limits / SMTP and configured Redirect URLs | **Medium** | **Unverified** (live runtime not automated) | Manual smoke test in Phase 9 QA on production domain (signup, callback, login, comment, like, reset password) |
| `RISK-003` | SEO / Canonical Drift | `astro.config.mjs` `site` currently points to `https://astrohqy20250414.vercel.app`, diverging from custom domain `https://personalblogproject.dgbjbnz.com.cv` | **Medium** | **Verified** (`astro.config.mjs:21`) | Update `site` in Phase 8 and verify `dist/rss.xml` and `dist/sitemap-index.xml` |
| `RISK-004` | Test Coverage Blind Spot | `CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`, `supabaseClient.ts`, `authHandler.ts`, and `archiveHelpers.ts` have zero automated tests | **Medium** | **Verified** (`tests/` inspection) | Add offline unit tests using existing `node --test` + `esbuild` + `jsdom` harness in Phase 8 |
| `RISK-005` | Typecheck Blind Spot | `tests/*.test.mjs` are plain JS ESM files not checked by `tsc` (`checkJs` disabled) | **Low** | **Verified** (`tsconfig.json`) | Keep test helpers minimal and validate every run via `npm test` in CI |
| `RISK-006` | Build Warning / Dead Code | `about.astro` emits a `BlogPost.astro` missing `entry.id` warning; `app/` and `GoBackButton.astro` are dead code; `HeatmapDisplay.jsx` renders mock data | **Low** | **Verified** (`astro build` & grep) | Resolve in Phase 8 per approved `OQ-002`, `OQ-003`, `OQ-004` |
| `RISK-007` | PGlite vs. Hosted Supabase Parity | In-memory PGlite tests do not cover real PostgREST HTTP nesting or multi-connection concurrency | **Low** | **Unverified** (noted in `database/README.md`) | Documented in `database/README.md`; supplement with manual two-account smoke test on live Supabase |
| `RISK-008` | Spam / Free-Tier Quota Exhaustion | Open email signup + direct PostgREST comment/edit writes with no CAPTCHA or DB write throttle could exhaust Supabase 500MB free-tier storage (`GF-H-004`) | **High** | **Verified** (schema & architecture review) | Enable Supabase Auth CAPTCHA (Cloudflare Turnstile) & rate limits in Dashboard; evaluate DB-level `post_slug` check & rate throttle in next migration |
