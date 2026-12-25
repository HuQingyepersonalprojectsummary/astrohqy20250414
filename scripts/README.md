# `scripts/` — Build & Database Verification Scripts Contract

## Purpose
Non-destructive verification and synchronization utilities executed locally and in CI (`npm run verify`).

## Scripts
| File | npm Script | Responsibility |
| :--- | :--- | :--- |
| `sync-database.mjs` | `npm run db:check` / `npm run db:sync` | Ensures root `supabase-setup-complete.sql` and `supabase-migration-upgrade.sql` stay byte-identical (LF-normalized) to authoritative `database/migrations/2026090801_comments.sql`. |
| `check-build.mjs` | Part of `npm run verify` | Inspects built `dist/` artifacts via JSDOM: verifies `rss.xml`, baseline legacy article slugs, `postSlug` island props, `.prose` content length, internal `/blog/` links, auth callback/reset-password pages, `sitemap-index.xml`, and 404 isolation of debug pages. |

## Constraints
- Scripts must remain pure Node ESM (`.mjs`) compatible with Node `>= 22.12.0`.
- `check-build.mjs` is read-only against `dist/` and must fail fast with clear assertions on any contract drift.
