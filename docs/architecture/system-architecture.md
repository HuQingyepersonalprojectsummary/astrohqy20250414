# System Architecture (EGM Phase 3)

> **Governance Mode**: EGM Mode B — **Phase 3 (Formal Technical Architecture)**
> **Baseline**: Commit `7fbe154` | [docs/SITEMAP.md](../SITEMAP.md) | [docs/requirements/requirements-analysis.md](../requirements/requirements-analysis.md)
> **Read-Only Guarantee**: Zero source code, config, or dependency edits performed in Phase 3.

---

## 1. High-Level Architecture

The system follows a **Static-First Islands + Managed BaaS (RLS)** architecture:

```mermaid
flowchart LR
    Author["Author (Git Push)"] -->|"PR / Push"| CI["GitHub Actions (npm run verify)"]
    Author -->|"Push to branch"| Vercel["Vercel Static Build & CDN (dist/)"]
    Reader["Browser (Desktop / Mobile)"] -->|"HTTPS Static HTML/CSS/JS"| Vercel
    Reader -->|"Client Auth & Comments (Anon/JWT)"| Supabase["Vercel Marketplace Supabase (GoTrue Auth + PostgREST + Postgres RLS)"]
    Vercel -.->|"Auto-injected PUBLIC_*/NEXT_PUBLIC_* env"| Supabase
```

### Key Architectural Invariants
1. **Static Site Generation (`output: "static"`)**: All blog posts, archive pages, RSS (`/rss.xml`), and sitemap (`/sitemap-index.xml`) are compiled at build time into `dist/`. Zero custom Node server runtime is deployed.
2. **Selective Hydration (Astro Islands)**: Only interactive auth forms (`UserLogin`, `UserRegistration`), article comments (`CommentsContainer`), and the legacy mock `HeatmapDisplay` (scheduled for complete deletion under `OQ-004` / `GF-M-009`) hydrate React 19 on the client.
3. **Cross-Island State (`authStore`)**: `src/lib/authHandler.ts` registers a singleton `supabase.auth.onAuthStateChange` listener and updates the NanoStores atom (`src/stores/authStore.ts`), consumed by both Astro `<script>` (`Header.astro`) and React islands (`Comment*.jsx`).
4. **Database-Enforced Security (RLS + Triggers)**: Because the frontend talks directly to PostgREST with the public anon key + user JWT, all authorization, column isolation, floor allocation, edit-history archiving, and like-count maintenance are enforced inside PostgreSQL (`database/migrations/2026090801_comments.sql`).

---

## 2. Data & Trust Boundaries

| Boundary | Enforcement Mechanism | Guaranteed Property |
| :--- | :--- | :--- |
| **Build-Time Env Exposure** | `astro.config.mjs` `vite.envPrefix: ['PUBLIC_', 'NEXT_PUBLIC_']` | Only client-safe Supabase URL & anon/publishable keys enter client bundles; `SUPABASE_SERVICE_ROLE_KEY` and `POSTGRES_URL` are never exposed. |
| **Unconfigured / Guest Mode** | `src/lib/supabaseClient.ts` (`isSupabaseConfigured`) | Missing or placeholder env vars activate a read-only Mock client; zero broken network requests. |
| **Comment Read Isolation** | Column-level `GRANT SELECT (...)` on `public.comments` | `anon` and `authenticated` cannot read `ip_address` or `original_content`. |
| **Comment Write Integrity** | `BEFORE INSERT` & `BEFORE UPDATE` `SECURITY DEFINER` triggers | Clients cannot forge `floor_number`, `likes_count`, `is_edited`, `user_id`, or `created_at`. Concurrent edits guarded by `updated_at` optimistic lock. |
| **Private Likes & Edit History** | RLS policies on `comment_likes` and `comment_edit_history` | Users can only read their own like rows and their own edit history; public like totals come solely from `comments.likes_count`. |
| **Debug Route Isolation** | Static 404 output on `debug-env`, `test-supabase`, `auth/debug` | Verified post-build by `scripts/check-build.mjs`. |

---

## 3. Target Remediation Architecture (Approved `OQ-001`–`OQ-006`)

No architectural paradigm changes are introduced; all Phase 1/2 approved items fit cleanly into the existing architecture:
1. **Canonical Domain Alignment (`OQ-001`)**: Set `astro.config.mjs` `site` to `https://personalblogproject.dgbjbnz.com.cv`.
2. **About Page Separation (`OQ-002`)**: Convert `src/pages/about.astro` to a standalone page using `BaseHead` + `Header` + `Footer` + `.article-card` / `.prose` (removes `BlogPost.astro` missing `entry.id` warning and inappropriate comment/nav chrome).
3. **Dead Code & Mock Removal (`OQ-003`, `OQ-004`, `OQ-006`)**: Remove unused `app/` Deno drafts, unreferenced `GoBackButton.astro`, and `HeatmapDisplay.jsx` mount; archive root `PROJECT_AUDIT_*.md` into `docs/audits/archive/`.
4. **Supply-Chain & Test Hardening (`OQ-005`, `REQ-NFR-006`)**: Apply non-breaking `npm audit fix` (zero SemVer major upgrades) and expand offline `node --test` coverage to `CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`, `supabaseClient.ts`, `authHandler.ts`, and `archiveHelpers.ts`.

---

## 4. Operations, Backup & Rollback Notes

- **Database Migrations**: Authoritative SQL (`database/migrations/2026090801_comments.sql`) runs inside an explicit `BEGIN ... COMMIT` transaction; any error rolls back atomically. Before executing any future migration on production Supabase, back up via Supabase Dashboard (or `pg_dump`) and test against a staging project (not only PGlite, due to `auth.users` ownership parity — see `GF-M-006`).
- **Frontend Rollback**: Vercel retains immutable static deployments (`dist/`); instant rollback is available via Vercel Dashboard → Deployments → Instant Rollback.

---

## 5. Sections Explicitly Marked N/A

| Standard Architecture Section | Status | Rationale |
| :--- | :---: | :--- |
| **Containerization (Docker / Kubernetes)** | **N/A** | Static Astro SSG deployed directly to Vercel CDN; no container runtime exists or is needed. |
| **Custom Backend API / Microservices / Message Queues** | **N/A** | All dynamic persistence and auth are handled directly by managed Supabase (GoTrue + PostgREST + Postgres RLS). |
| **Multi-Region Active-Active Replication** | **N/A** | Personal technical blog hosted on Vercel Edge CDN + single-region Supabase (`Singapore (Southeast)`). |
