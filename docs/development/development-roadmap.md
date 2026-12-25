# Development Roadmap (EGM Phase 6)

> **Governance Mode**: EGM Mode B — **Phase 6**
> **Strategy**: Risk-first incremental delivery — stabilize live user security & mobile navigation (`M0`), eliminate CI blockers & dead code (`M1`), then lock in regression tests & truthful docs (`M2`).

---

## Dependency & Execution Sequence

```mermaid
flowchart TD
    M0A["M0: TASK-001 Header Double-Bind & Logout"] --> M0Gate["M0 Verification Gate"]
    M0B["M0: TASK-002 Supabase Client & AuthHandler Race"] --> M0C["M0: TASK-003 Callback & Reset-Password PKCE/XSS"]
    M0B --> M0D["M0: TASK-004 Auth Forms & CommentItem Guards"]
    M0C --> M0E["M0: TASK-005 Security Headers (vercel.json)"]
    M0D --> M0Gate
    M0E --> M0Gate

    M0Gate -->|"Owner Approval"| M1A["M1: TASK-006 Canonical Domain & Windows Alias"]
    M0Gate -->|"Owner Approval"| M1B["M1: TASK-007 Standalone About Page & Remove Mock Heatmap"]
    M0Gate -->|"Owner Approval"| M1C["M1: TASK-008 Remove Debug Routes, app/, GoBackButton & Archive Old Audits"]
    M0Gate -->|"Owner Approval"| M1D["M1: TASK-009 Non-Breaking npm audit fix"]
    M1A --> M1Gate["M1 Verification Gate (npm run verify = 0)"]
    M1B --> M1Gate
    M1C --> M1Gate
    M1D --> M1Gate

    M1Gate -->|"Owner Approval"| M2A["M2: TASK-010 Client Auth/Env/Form Unit Tests"]
    M1Gate -->|"Owner Approval"| M2B["M2: TASK-011 CommentList Local State & Cleanup"]
    M1Gate -->|"Owner Approval"| M2C["M2: TASK-012 Harden check-build.mjs"]
    M1Gate -->|"Owner Approval"| M2D["M2: TASK-013 Sync README / DEVELOPMENT / VERCEL_DEPLOYMENT"]
    M2A --> M2Gate["M2 Verification Gate → Phase 9 QA"]
    M2B --> M2Gate
    M2C --> M2Gate
    M2D --> M2Gate
```

---

## Verification Protocol per Milestone
Every milestone MUST run in non-interactive mode (`CI=true`):
1. `npm run db:check`
2. `npm test`
3. `npm run check` (`astro check`)
4. `npm run build`
5. `node scripts/check-build.mjs`
6. `npm audit` (expected to turn green upon `M1` completion)
7. `git diff --stat` review confirming only scoped files changed.
