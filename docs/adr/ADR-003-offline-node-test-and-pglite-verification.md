# ADR-003: Expand Offline Verification Using Existing Node Test + esbuild + PGlite Harness

- **Status**: `Proposed`
- **Date**: 2026-12-25
- **Linked Requirements**: `REQ-NFR-004`, `REQ-NFR-006`

## Context
Phase 0/2 identified zero automated test coverage for `CommentForm.jsx`, `UserLogin.jsx`, `UserRegistration.jsx`, `supabaseClient.ts`, `authHandler.ts`, and `archiveHelpers.ts`, while `tests/comments.test.mjs` and `tests/database.test.mjs` already run fast offline via `node --test`, `esbuild`, `jsdom`, `@testing-library/react`, and `@electric-sql/pglite`.

## Decision
Add new unit test files under `tests/*.test.mjs` using the existing `node --test` + `esbuild` + `jsdom` harness rather than introducing Vitest or Playwright.

## Consequences
- **Positive**: Zero new test-framework dependencies, sub-15-second offline CI execution, consistent mocking pattern across all frontend tests.
- **Negative**: Real browser visual/layout and live Supabase SMTP flows remain manual Phase 9 smoke checks.
