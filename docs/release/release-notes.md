# Release Notes — `v2026.12` (UI/UX Overhaul, Security Hardening & Vercel Supabase)

> **Branch**: `feat/interactive-blog-enhancements`
> **Production Domain**: `https://personalblogproject.dgbjbnz.com.cv`

---

## Highlights
- **Complete Minimalist Editorial UI/UX Overhaul (Light & Dark Mode)**:
  - Token-driven pure CSS design system (`src/styles/global.css`, `src/styles/components.css`) with WCAG AA contrast (`>= 4.5:1`), Chinese typography hierarchy, FOUC-free `<head>` theme initialization, and `ClientRouter` transition persistence.
  - Responsive mobile navigation drawer, unified article cards across Home/Blog/Archive, standalone Chinese About page, and SVG icons replacing structural emojis.
  - Refactored React comment & auth components with CSS classes, inline delete confirmation, accessible buttons, and preserved page 2+ pagination on edit/delete.
- **Vercel Marketplace Supabase Integration**:
  - Added dual client-safe env prefix support (`PUBLIC_*` + `NEXT_PUBLIC_*`) with fail-closed guest read-only mock writes and URL syntax validation.
- **Security & Reliability Hardening (`M0` + Phase 10 Patch)**:
  - Fixed `Header.astro` `ClientRouter` double-binding bug on mobile menu & logout.
  - Eliminated DOM XSS `innerHTML` sink in `/auth/callback` and configured `detectSessionInUrl: false` for single-consumer fail-closed PKCE/hash auth handling with URL credential scrubbing.
  - Added `Strict-Transport-Security`, `Permissions-Policy`, and `Content-Security-Policy` headers in `vercel.json`.
  - Validated user avatar URLs (`https:` / `/`) with `referrerPolicy="no-referrer"` and added `try/catch/finally` loading-state recovery across all auth forms.
- **Cleanliness, SEO & Testing (`M1`–`M2`)**:
  - Aligned canonical `site` to `https://personalblogproject.dgbjbnz.com.cv`, excluded `/auth/` from `sitemap-0.xml`, removed 3 soft-404 debug routes, unused `app/` drafts, `GoBackButton.astro`, and mock `HeatmapDisplay.jsx`.
  - Expanded offline test suite from `9` to `16` passing tests (`tests/auth-and-client.test.mjs`, `tests/comment-form.test.mjs`) and reduced `npm audit` advisories from `17` to `8` (remaining 8 are upstream build-only deps).

## Known Issues
- See [docs/qa/known-issues.md](../qa/known-issues.md) (`KI-001`~`KI-004`).
