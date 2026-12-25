# ADR-004: Standalone About Page, Canonical Domain Alignment & Dead-Code Cleanup

- **Status**: `Proposed`
- **Date**: 2026-12-25
- **Linked Requirements**: `REQ-FUNC-007`, `REQ-FUNC-008`, `REQ-FUNC-009`, `REQ-NFR-007` (`OQ-001`~`OQ-004`, `OQ-006`)

## Context
Phase 0 audit uncovered four low-risk cleanliness/drift issues:
1. `astro.config.mjs` `site` points to `.vercel.app` instead of custom domain `https://personalblogproject.dgbjbnz.com.cv`.
2. `src/pages/about.astro` uses `BlogPost.astro` without `entry`, emitting a build warning and showing English Lorem Ipsum + inappropriate article comments.
3. `app/` Deno drafts, `GoBackButton.astro`, and the hardcoded 6-point mock `HeatmapDisplay.jsx` add dead code / fake UI noise.
4. Four historical `PROJECT_AUDIT_*.md` files clutter the repository root.

## Decision
1. Update `astro.config.mjs` `site` to `https://personalblogproject.dgbjbnz.com.cv`.
2. Convert `src/pages/about.astro` to a standalone Chinese page reusing `BaseHead` + `Header` + `Footer` + `.article-card`.
3. Remove `app/`, `src/components/GoBackButton.astro`, and `HeatmapDisplay.jsx` (and its mount in `BlogPost.astro`).
4. Move root `PROJECT_AUDIT_*.md` files into `docs/audits/archive/`.

## Consequences
- **Positive**: Zero build warnings, accurate SEO canonical/RSS/sitemap URLs, clean repo root, and zero fake UI widgets.
- **Negative**: None; all removed legacy drafts remain recoverable in Git history.
