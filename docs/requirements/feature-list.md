# Feature List & Scope Matrix (EGM Phase 1)

> **Governance Mode**: EGM Mode B — **Phase 1**
> Maps every user-facing and engineering capability to its `REQ-*` ID, current state, and target governance action.

| Feature | Linked `REQ-*` | Current State | Classification | Planned Action |
| :--- | :--- | :--- | :---: | :--- |
| Home Page (Hero + Latest Posts Grid) | `REQ-FUNC-001`, `REQ-NFR-005` | Implemented (Phase 3 UI) | **Confirmed** | Maintain |
| Blog Index & Featured Card + Archive Sidebar | `REQ-FUNC-001`, `REQ-NFR-005` | Implemented (Phase 3 UI) | **Confirmed** | Maintain |
| Year / Month Archive Pages | `REQ-FUNC-001` | Implemented (Phase 3 UI) | **Confirmed** | Maintain |
| Article Detail (`BlogPost.astro`) + Progress Bar + Prev/Next | `REQ-FUNC-001`, `REQ-FUNC-002` | Implemented (Phase 3 UI) | **Confirmed** | Maintain; fix `about.astro` `entry` warning (`REQ-FUNC-008`) |
| Light / Dark Theme Toggle (No FOUC + `ClientRouter` Safe) | `REQ-NFR-005` | Implemented (Phase 3 UI) | **Confirmed** | Maintain |
| Responsive Header + Mobile Drawer + Session Controls | `REQ-FUNC-003`, `REQ-NFR-005` | Implemented (Phase 3 UI) | **Confirmed** | Maintain |
| User Registration / Login / Password Reset / Callback | `REQ-FUNC-003`, `REQ-FUNC-006` | Implemented (Vercel Supabase connected) | **Confirmed** | Add unit tests (`REQ-NFR-006`) + live smoke verification |
| Comments List, Create, Edit (Optimistic Lock), Delete, Like | `REQ-FUNC-004`, `REQ-NFR-001` | Implemented & partially tested | **Confirmed** | Add `CommentForm.jsx` unit tests (`REQ-NFR-006`) |
| Guest Read-Only Safe Fallback | `REQ-FUNC-005` | Implemented | **Confirmed** | Add `supabaseClient.ts` unit tests (`REQ-NFR-006`) |
| Canonical Domain (`astro.config.mjs` `site`) | `REQ-FUNC-007` | Points to `.vercel.app` | **Proposed** | Switch to `https://personalblogproject.dgbjbnz.com.cv` (`OQ-001`) |
| About Page (`src/pages/about.astro`) | `REQ-FUNC-008` | English Lorem Ipsum | **Proposed** | Replace with Chinese intro + clean layout (`OQ-002`) |
| Dependency Security Remediation (`npm audit`) | `REQ-NFR-004` | 17 advisories (CI blocker) | **Proposed** | Audit & apply safe non-breaking fixes; gate any SemVer major (`OQ-005`) |
| Page Activity Heatmap (`HeatmapDisplay.jsx`) | `REQ-FUNC-009` | Hardcoded 6-point mock | **Proposed** | Confirm keep / hide / remove (`OQ-004`) |
| Legacy Edge Functions (`app/`) & `GoBackButton.astro` | `REQ-NFR-007` | Unused in active build | **Proposed** | Confirm archive or remove (`OQ-003`) |
