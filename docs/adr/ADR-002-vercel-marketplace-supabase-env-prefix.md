# ADR-002: Dual Client-Safe Env Prefix for Vercel Marketplace Supabase

- **Status**: `Proposed`
- **Date**: 2026-12-25
- **Linked Requirements**: `REQ-FUNC-006`, `REQ-NFR-002`

## Context
Manual Supabase setup requires copying project URLs and anon keys into Vercel manually. Connecting Supabase through **Vercel Storage Marketplace** automatically injects `NEXT_PUBLIC_SUPABASE_*` (or custom-prefixed `PUBLIC_SUPABASE_*`) alongside server-only secrets (`SUPABASE_SERVICE_ROLE_KEY`, `POSTGRES_URL`).

## Decision
Configure `vite.envPrefix: ['PUBLIC_', 'NEXT_PUBLIC_']` in `astro.config.mjs` and resolve `PUBLIC_SUPABASE_*` with fallback to `NEXT_PUBLIC_SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `src/lib/supabaseClient.ts`.

## Consequences
- **Positive**: Seamless one-click Vercel Marketplace Supabase integration with zero manual key copying while preserving backwards compatibility with `PUBLIC_*`.
- **Negative / Guardrail**: Only `PUBLIC_` and `NEXT_PUBLIC_` prefixes are ever allowed in `vite.envPrefix`; server-only secrets remain strictly excluded from client bundles.
