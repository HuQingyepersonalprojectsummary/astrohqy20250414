# Technology Comparison & Decision Options (EGM Phase 2)

> **Governance Mode**: EGM Mode B — **Phase 2**
> Each key technical decision evaluates **≥ 2 concrete options** against maintainability, risk, and zero-disruption constraints.

---

## Decision 1: Dependency Security Remediation (`REQ-NFR-004` / `OQ-005`)

| Option | Approach | Pros | Cons / Risks | Recommendation |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Run non-breaking `npm audit fix` (no `--force`) in Phase 8 + full `npm run verify` regression | Resolves all 17 advisories (all `isSemVerMajor: false`), unblocks CI (`verify.yml`), zero breaking API migrations | Updates `package-lock.json`; requires full build + test verification | **Recommended** |
| **Option B** | Add `npm audit --omit=dev` or suppress CI audit failure | Quick CI bypass | Leaves `astro` (moderate) and `sharp` (high) unpatched and weakens security governance | Reject |
| **Option C** | `npm audit fix --force` / major framework upgrades | Latest majors | Unnecessary breaking-change risk when non-breaking fixes exist | Reject |

---

## Decision 2: Frontend Unit Testing for Auth & Form Modules (`REQ-NFR-006`)

| Option | Approach | Pros | Cons / Risks | Recommendation |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Extend existing `node --test` + `esbuild` + `jsdom` + `@testing-library/react` harness (`tests/*.test.mjs`) | Zero new dependencies, matches `tests/comments.test.mjs` conventions, runs offline in seconds, works in CI with `CI=true` | Requires light `esbuild` virtual mock plugin for `@/lib/supabaseClient` (already proven in `comments.test.mjs`) | **Recommended** |
| **Option B** | Introduce Vitest + Playwright E2E suite | Richer browser DOM & runner features | Adds heavy dev dependencies, browser binaries, and extra config maintenance for a small static blog | Defer to v2 if needed |

---

## Decision 3: About Page Layout (`REQ-FUNC-008` / `OQ-002`)

| Option | Approach | Pros | Cons / Risks | Recommendation |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Standalone Astro page using `BaseHead` + `Header` + `Footer` + `.article-card` / `.prose` classes (without `BlogPost.astro`) | Eliminates `BlogPost.astro: entry.id is missing` build warning, no fake comments/heatmap on About page, matches Phase 3 editorial UI | None | **Recommended** |
| **Option B** | Keep `BlogPost.astro` and pass a synthetic `entry` object | Reuses article layout | Mounts article prev/next nav and comment section inappropriately on an About page | Reject |

---

## Decision 4: Legacy Code & Mock Widget Cleanup (`REQ-FUNC-009`, `REQ-NFR-007` / `OQ-003`, `OQ-004`, `OQ-006`)

| Option | Approach | Pros | Cons / Risks | Recommendation |
| :--- | :--- | :--- | :--- | :---: |
| **Option A** | Remove `app/` drafts, unreferenced `GoBackButton.astro`, and `HeatmapDisplay.jsx` mount from `BlogPost.astro`; move root `PROJECT_AUDIT_*.md` into `docs/audits/archive/` | Clean repository root, zero dead code, zero fake UI clutter below comments, Git history preserves all deleted files | Minor doc link updates if any root docs reference old paths | **Recommended** |
| **Option B** | Keep all unused files in place and only comment them out | Zero file deletions | Retains dead code and ongoing audit noise | Reject |
