# Production Deployment & Rollback Guide (EGM Phase 11)

> Authoritative operational runbook for `https://personalblogproject.dgbjbnz.com.cv`.

---

## 1. Deployment Flow
1. Push verified commits to `feat/interactive-blog-enhancements` (configured as Vercel Production branch).
2. Vercel runs `npm run build` on Node.js 24.x (`engines.node >= 22.12.0`) and publishes static `dist/`.
3. Vercel Marketplace Supabase automatically injects `PUBLIC_SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_*` into Production & Preview builds.

## 2. Supabase Configuration Checklist
- **Database Schema**: `supabase-setup-complete.sql` (version `2026090801`) executed in Supabase SQL Editor via **Run without RLS** (script enables RLS & policies internally).
- **Auth URL Configuration**:
  - `Site URL`: `https://personalblogproject.dgbjbnz.com.cv`
  - `Redirect URLs`: includes `/auth/callback` and `/auth/reset-password` for `personalblogproject.dgbjbnz.com.cv`, `astrohqy20250414.vercel.app`, and `localhost:8110`.
- **Optional Hardening**: Enable Cloudflare Turnstile CAPTCHA & Auth rate limits in Supabase Dashboard → Authentication → Attack Protection (`RISK-008`).

## 3. Post-Deploy Smoke Test
Run the 5-item live checklist in [docs/qa/test-plan.md](../qa/test-plan.md) §2 (mobile nav, dark mode persistence, DevTools CSP/HSTS headers, auth callback/reset, comments CRUD & likes).

## 4. Rollback Procedure
- **Frontend**: Vercel Dashboard → `astrohqy20250414` → **Deployments** → select previous Ready deployment → **Instant Rollback**.
- **Database**: No schema changes were introduced in this release (`2026090801` unchanged). Future migrations run inside `BEGIN ... COMMIT` and must be preceded by a Supabase backup/snapshot.
