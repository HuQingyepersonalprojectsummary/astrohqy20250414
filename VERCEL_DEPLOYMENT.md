# Vercel 部署与 Supabase 集成指南

- **生产规范域名**：`https://personalblogproject.dgbjbnz.com.cv`
- **备用 Vercel 域名**：`https://astrohqy20250414.vercel.app`
- **托管区域**：Vercel Static CDN + Vercel Marketplace Supabase（`Singapore (Southeast)`）

## 1. 在 Vercel 一键连接 Supabase（推荐）

1. 打开 [Vercel Dashboard](https://vercel.com/dashboard) → 进入项目 `astrohqy20250414`。
2. 进入 **Storage** → **Create Database** → 选择 **Marketplace Database Providers → Supabase**（Free Plan, `Singapore (Southeast)`）。
3. 将数据库关联到 `astrohqy20250414` 的 **Production** 与 **Preview** 环境。
4. 本项目已同时兼容 `PUBLIC_SUPABASE_*` 与 Vercel 自动注入的 `NEXT_PUBLIC_SUPABASE_*` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`（无需手动暴露私密服务端密钥）。

## 2. 初始化 / 升级数据库

1. 在 Vercel 的 Supabase 存储卡片点击 **Open in Supabase** → 左侧 **SQL Editor** → **New query**。
2. 全选粘贴仓库根目录的 [supabase-setup-complete.sql](supabase-setup-complete.sql)（空库）或 [supabase-migration-upgrade.sql](supabase-migration-upgrade.sql)（已有旧库）。
3. 若编辑器弹出 `Run without RLS` / `Run and enable RLS` 提示，请选择 **`Run without RLS`**（脚本内部已完整启用所有公开表的 RLS 与策略，避免编辑器对临时表追加多余语句）。
4. 底部输出 `数据库迁移 2026090801 执行成功` 即完成。详见 [database/README.md](database/README.md)。

## 3. 配置 Supabase Authentication 回调白名单

在 Supabase 控制台进入 **Authentication → URL Configuration**：

- **Site URL**：
  ```text
  https://personalblogproject.dgbjbnz.com.cv
  ```
- **Redirect URLs**：
  ```text
  https://personalblogproject.dgbjbnz.com.cv/auth/callback
  https://personalblogproject.dgbjbnz.com.cv/auth/reset-password
  https://personalblogproject.dgbjbnz.com.cv
  https://astrohqy20250414.vercel.app/auth/callback
  https://astrohqy20250414.vercel.app/auth/reset-password
  https://astrohqy20250414.vercel.app
  http://localhost:8110/auth/callback
  http://localhost:8110/auth/reset-password
  ```

## 4. 构建与安全头说明

- Node.js 版本：建议在 Vercel 项目设置中固定 **Node.js 24.x**（最低 `>= 22.12.0`）。
- 安全响应头（`X-Frame-Options`、`X-Content-Type-Options`、`Referrer-Policy`、`Strict-Transport-Security`、`Permissions-Policy`、`Content-Security-Policy`）已在 [vercel.json](vercel.json) 中统一配置。
- 如需回滚前端版本，可直接在 Vercel **Deployments** 页面使用 **Instant Rollback**。
