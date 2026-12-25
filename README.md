# 海岚的个人博客 (`astrohqy20250414`)

基于 **Astro 7（静态 SSG）+ React 19 Islands + Pure CSS + Vercel Marketplace Supabase** 构建的个人技术博客与知识库。

- **线上地址**：https://personalblogproject.dgbjbnz.com.cv
- **技术架构**：[docs/architecture/system-architecture.md](docs/architecture/system-architecture.md)
- **项目知识地图**：[docs/SITEMAP.md](docs/SITEMAP.md)
- **治理进度**：[PROJECT-STATUS.md](PROJECT-STATUS.md)

## 核心特性

- **静态博客与内容管理**：Markdown / MDX 文章（`src/content/blog/`）、Zod frontmatter 校验、年月归档、RSS（`/rss.xml`）与站点地图（`/sitemap-index.xml`）。
- **浅色/深色极简阅读主题**：基于 `src/styles/global.css` 与 `src/styles/components.css` 的语义化设计 Token，满足 WCAG AA 对比度（≥ 4.5:1），支持 `<head>` 防闪烁（FOUC）与 `ClientRouter` 视图过渡。
- **用户认证与评论系统**：通过 Supabase Auth 提供邮箱注册、登录、邮箱验证回调（`/auth/callback`）与密码重置（`/auth/reset-password`）；通过 PostgreSQL RLS 与触发器提供持久楼层号、分页、乐观并发锁编辑、编辑历史归档与私有关系点赞。
- **安全访客降级**：缺少或使用占位符 Supabase 环境变量时，自动切换为 fail-closed 访客只读模式，不向占位域名发送请求。

## 本地开发与验证

需要 **Node.js `>= 22.12.0`**（推荐 Node 24.x）：

```bash
npm ci
npm run dev       # 启动本地开发服务器 http://localhost:8110
```

运行离线测试、类型检查与构建验证（推荐设置 `CI=true`）：

```bash
npm run db:check                  # 校验根目录 SQL 副本与权威迁移一致
npm test                          # 运行离线评论/认证/数据库 PGlite 回归测试
npm run check                     # Astro & TypeScript 严格检查
npm run build                     # 生成静态产物 dist/
node scripts/check-build.mjs      # 校验 dist/ 规范域名、文章 URL、RSS 与 sitemap
```

## 部署与数据库配置

- **Vercel + Supabase 一键部署指南**：见 [VERCEL_DEPLOYMENT.md](VERCEL_DEPLOYMENT.md)
- **数据库迁移与权限验收**：见 [database/README.md](database/README.md)
- **详细开发指南**：见 [DEVELOPMENT.md](DEVELOPMENT.md)
