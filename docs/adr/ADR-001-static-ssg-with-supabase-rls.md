# ADR-001: Retain Astro Static SSG + Direct Supabase RLS Architecture

- **Status**: `Proposed`
- **Date**: 2026-12-25
- **Linked Requirements**: `REQ-FUNC-001`~`005`, `REQ-NFR-001`

## Context
The blog is hosted on Vercel with static content (`src/content/blog/*.md`) and interactive authentication/comments backed by Supabase. An alternative was considered to switch to Vercel Neon Postgres, which would require converting Astro to SSR (`@astrojs/vercel`) and building custom auth/API routes.

## Decision
Retain **Astro Static SSG (`output: "static"`) + React Islands + Pure CSS + Direct Supabase Client (RLS + Postgres triggers)**.

## Consequences
- **Positive**: Zero server hosting cost, instant CDN static delivery, zero custom auth/session backend to maintain, and proven database security verified by PGlite RLS tests.
- **Negative**: Client-side auth/comment features depend on Supabase availability and strict RLS/trigger discipline; email delivery relies on Supabase Auth configuration.
