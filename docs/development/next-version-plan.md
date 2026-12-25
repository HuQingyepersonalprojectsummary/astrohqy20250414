# Next-Version Iteration Plan (EGM Phase 13 — v2 Roadmap)

> **Governance Mode**: EGM Mode B — **Phase 13**
> Sequenced, low-risk plan for the next governance cycle once v1 (`v2026.12`) has been smoke-tested in production.

---

## Iteration v2.1: Client Polish & Test Hardening (Zero Schema Changes)
- **Items**: `V2-BUG-001` ~ `V2-BUG-004`, `V2-ENH-001`, `V2-ENH-002`
- **Effort**: Small (1 milestone)
- **Exit Criteria**: All Phase 10 Medium/Low items closed, `CommentItem` & `UserLogin` reset tests added, `npm run verify` green when Astro upstream patches land.

## Iteration v2.2: Database & Anti-Abuse Hardening (RFC Gate Required)
- **Items**: `V2-RFC-001` (Migration `2026090802_hardening.sql` + Supabase Turnstile CAPTCHA), `V2-RFC-002` (SQL consolidation), `V2-RFC-003` (CI audit policy)
- **Prerequisite**: Staging Supabase project validation + production DB backup/snapshot before applying any SQL migration.

## Iteration v2.3: Reader Experience Features (Optional)
- **Items**: `V2-ENH-003` (static Pagefind search + article TOC + reading time estimate).
