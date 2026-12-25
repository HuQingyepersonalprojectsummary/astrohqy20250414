# 开发指南 (`DEVELOPMENT.md`)

> 本文档面向本地开发者与 AI 协作者，与当前代码实现（Astro 7 + React 19 + Supabase RLS）保持同步。工程红线见 [AGENTS.md](AGENTS.md)。

## 1. 环境要求与启动

- **Node.js**：`>= 22.12.0`（CI 与 Vercel 均使用 Node 24.x）
- **开发端口**：`http://localhost:8110`

```bash
npm ci
npm run dev
```

## 2. 环境变量配置

项目同时兼容手配 `PUBLIC_*` 与 Vercel Marketplace Supabase 自动注入的 `NEXT_PUBLIC_*` 公开变量（见 `astro.config.mjs` 与 `src/lib/supabaseClient.ts`）：

```env
PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
PUBLIC_SUPABASE_ANON_KEY=<your-anon-or-publishable-key>
```

> **安全边界**：切勿在客户端暴露 `SUPABASE_SERVICE_ROLE_KEY` 或 `POSTGRES_URL`。未配置环境变量时，站点自动进入访客只读模式，写操作安全失败（fail-closed）。

## 3. 目录结构约定

- `src/pages/`：静态页面与认证回调页（`/auth/callback`、`/auth/reset-password`）
- `src/layouts/BlogPost.astro`：文章详情两栏布局（正文 + 归档侧边栏 + 评论区）
- `src/components/`：Astro 组件与 React 交互孤岛（`Comment*.jsx`、`User*.jsx`）
  - **注意**：React 孤岛禁止直接 `import '*.css'`，所有共享样式统一维护在 `src/styles/components.css`（由 `src/styles/global.css` 引入），确保 `tests/*.test.mjs` 的 `esbuild` 离线打包正常。
- `src/lib/`：`supabaseClient.ts`（环境解析与访客 Mock）、`authHandler.ts`（单例认证状态同步）
- `src/stores/authStore.ts`：NanoStores 全局认证状态
- `database/migrations/2026090801_comments.sql`：唯一权威数据库迁移源（修改后运行 `npm run db:sync`）
- `tests/`：离线自动化测试（`comments.test.mjs`、`comment-form.test.mjs`、`auth-and-client.test.mjs`、`database.test.mjs`）

## 4. 新增博客文章

在 `src/content/blog/` 下新增 `.md` 或 `.mdx` 文件，需符合 `src/content.config.ts` 的 Zod frontmatter 校验：

```yaml
---
title: '文章标题'
description: '文章摘要'
pubDate: '2026-12-25'
heroImage: '/blog-placeholder-1.jpg'
---
```

## 5. 验证命令

```bash
npm run db:check && npm test && npm run check && npm run build && node scripts/check-build.mjs
```
