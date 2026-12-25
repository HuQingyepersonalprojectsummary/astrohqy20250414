# Open Questions & Decision Register (EGM Phase 1)

> **Governance Mode**: EGM Mode B — **Phase 1 Approval Gate**
> Please confirm your preference for each `OQ-*` item below before we advance to **Phase 2 (Technology Research & Risk Analysis)**.

| ID | Question | Context / Impact | Recommended Default | Status |
| :--- | :--- | :--- | :--- | :---: |
| `OQ-001` | Should `astro.config.mjs` `site` be updated to `https://personalblogproject.dgbjbnz.com.cv`? | Currently set to `https://astrohqy20250414.vercel.app`, causing canonical `<link>`, RSS feed links, and `sitemap-index.xml` to point to the `.vercel.app` domain instead of your custom domain. | **Yes** — update `site` to `https://personalblogproject.dgbjbnz.com.cv`. | Approved |
| `OQ-002` | What content should replace the English Lorem Ipsum in `src/pages/about.astro`? | Currently displays default template Lorem Ipsum and triggers a `BlogPost.astro` missing `entry.id` warning during `astro build`. | Replace with a concise Chinese bio for `海岚的个人博客` using a clean standalone page layout (removing the `BlogPost` warning). | Approved |
| `OQ-003` | Should unused legacy code (`app/` Deno Edge Function drafts and unreferenced `src/components/GoBackButton.astro`) be removed? | `app/` is excluded from `tsconfig.json` and unused (comments write directly via Supabase RLS); `GoBackButton.astro` has zero imports. | **Remove** both to eliminate dead code and maintenance confusion. | Approved |
| `OQ-004` | How should `src/components/HeatmapDisplay.jsx` (6-point hardcoded mock) be handled? | It renders static fake dots below every article's comment section and has no real analytics backend. | **Hide / remove** from `BlogPost.astro` until real analytics are desired. | Approved |
| `OQ-005` | Are you ready to allow non-breaking `npm audit fix` updates (while strictly gating any SemVer major upgrades) in a later execution phase? | `npm audit` currently reports 17 advisories (7 moderate, 9 high, 1 critical in `vite`), which causes `npm run verify` and GitHub Actions CI to fail. | **Yes** — research exact fix versions and runtime vs. build-time impact in Phase 2, and only apply after Phase 8 approval. | Approved |
| `OQ-006` | Should historical root audit files (`PROJECT_AUDIT_*.md`) be moved into `docs/audits/archive/` or left at the repo root? | 4 historical audit markdown files sit at the repository root alongside active configs. | **Move** into `docs/audits/archive/` to keep the root clean while preserving history. | Approved |
