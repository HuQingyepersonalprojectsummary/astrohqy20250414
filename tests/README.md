# `tests/` — Automated Test Suite Contract

## Purpose
Node native test runner (`node --test tests/*.test.mjs`) verifying frontend comment concurrency invariants and PostgreSQL/RLS database security invariants without external network calls.

## Test Suites
| File | Runtime / Harness | Verified Scope |
| :--- | :--- | :--- |
| `comments.test.mjs` | `esbuild` + `jsdom` + `@testing-library/react` | `CommentList.jsx` / `CommentItem.jsx` / `authStore.ts`: article switch abort, account switch like isolation, anonymous-to-logged-in transition, floor-based pagination + bounded likes batching, likes error retry. |
| `database.test.mjs` | `@electric-sql/pglite` (in-memory Postgres) | `database/migrations/2026090801_comments.sql` + legacy fixtures + retired SQL stubs: RLS field isolation, private likes, edit history, persistent floor counters, idempotent re-runs, username collision retry, retired SQL guardrails. |

## Constraints
- Tests must run offline with zero dependency on live Supabase instances.
- Always run with `CI=true` (non-interactive).
- `tests/comments.test.mjs` bundles `CommentList.jsx` via `esbuild` in Node; React components tested here must not use bundler-specific CSS imports.
