# CLAUDE.md

请先完整阅读根目录 [AGENTS.md](./AGENTS.md)，该文件包含仓库目录规范、设计令牌铁律、新增组件 6 步清单与 `metadata/` 约束。

## 常用命令

- `npm run dev` — 启动官网与 MIMI Studio 模拟 App（`http://127.0.0.1:5174`）
- `npm run gen:ai` — 从 `metadata/` 生成 `ai/*` 与 `site/public/*`
- `npm run typecheck` — 运行全量严格 TypeScript 检查（`src` + `metadata` + `site`）
- `npm run build` — 生成 AI 产物 + 构建 npm 库（`dist/midou-ui.js` / `dist/midou-ui.css` / `dist/index.d.ts`）
- `npm run build:site` — 生成 AI 产物 + 构建静态官网（`dist-site/`）
