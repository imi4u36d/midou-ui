# AGENTS.md — Midou UI 仓库 AI 贡献者指南

本文件面向**在 `midou-ui` 仓库内部开发、重构或新增组件**的 AI 编码助手。
（如果是下游项目使用 `midou-ui`，请查阅 `ai/llms.txt`、`ai/llms-full.txt` 或 `ai/skills/midou-ui/SKILL.md`。）

## 1. 目录结构规范

```
src/
├── index.ts                      # 唯一公开入口，必须 100% 向下兼容
├── styles/theme.css              # Tailwind v4 入口 + @source "../" + 令牌定义
├── core/                         # 主题、物理动效常量、77 枚图标、Hooks、工具函数
└── components/
    ├── primitives/               # Button, IconButton, CopyButton, Spinner, Kbd, Skeleton
    ├── forms/                    # Input, SearchInput, Textarea, Select, Slider, Switch, Checkbox, Segmented, Field
    ├── layout/                   # Card, StatCard, SettingsGroup, Callout, AppShell, SidebarNav, Toolbar, SplitPane, Grid, Tabs
    ├── overlays/                 # Modal, Drawer, Popover, MenuItem, Tooltip, Collapsible, Empty, Toaster, toast
    ├── data-display/             # Pill, Tag, Metric, Progress, PulseDot, SectionHeader, Row, MarqueeText, SwitcherList
    ├── motion/                   # Reveal, StaggerList, AnimatedNumber, SpotlightCard, Magnetic, MorphPill, GlowFrame, StreamingText
    ├── ai/                       # ThinkingIndicator, ResourceMeter, Sparkline, Composer 家族
    ├── charts/                   # AreaChart, BarChart, DonutChart, RadialGauge, MiniRing, HeatmapChart
    └── menubar/                  # MenuBarPanel 与 Tray* 组件家族
metadata/                         # Single Source of Truth（文档、AI 产物、官网搜索共享数据源）
scripts/generate-ai-docs.mjs      # 从 metadata/ 与 src/core/icon.tsx 自动生成 ai/ 与 site/public/
ai/                               # 随 npm 包分发的 AI 指导文件（自动生成，勿手改）
site/                             # 官方文档站
```

## 2. 铁律与红线

1. **Tailwind v4 `@source` 路径**：`src/styles/theme.css` 顶部的 `@source "../";` 必须覆盖整个 `src/`。移动 CSS 文件时务必检查 `dist/midou-ui.css` 体积（正常约 70–90 kB）。
2. **禁止硬编码颜色**：所有组件必须使用 `bg-canvas` / `bg-surface` / `bg-raised` / `bg-well` / `text-ink` / `text-ink2` / `text-ink3` / `border-line` / `border-line-strong` / `accent-*` / `good` / `warn` / `bad` / `info` 等语义 Token，确保 7 套主题色与日/夜双模 100% 联动。
3. **统一物理动效**：使用 `src/core/motion.ts` 中的 `springs.*`，并通过 `omitMotionConflicts()` 过滤与 `motion/react` 冲突的原生 HTML 事件属性；尊重 `.reduce-motion` 与系统 `prefers-reduced-motion`。
4. **浮层无障碍**：自建任何可 Escape 关闭的浮层必须使用 `useOverlayEscape`，保证栈式关闭并忽略 IME 组词态。
5. **不绑定 i18n**：所有文案必须通过 props 传入（可提供合理默认值）。
6. **向下兼容**：默认严禁删除或破坏性修改 `src/index.ts` 已导出的任何组件名、Props 名称或类型。确需移除业务复合组件时（如 0.5.0 移除 Composer / ChatSidebar / MenuBar 家族），必须经维护者批准、升版本，并在 PR 正文与 release 说明中明示破坏性变更与下游迁移路径。
7. **不要手改 `ai/` 下自动生成文件**：一切文档/选型/Props 变更先修改 `metadata/`，再运行 `npm run gen:ai`。
8. **零硬形变（P0 级布局稳定红线）**：按钮点击或状态切换严禁引起卡片/容器突然形变、跳动或子树重挂载。装饰性外框（如 `GlowFrame`）必须常驻挂载并仅过渡 `opacity` 等合成属性；多模式切换优先锁定统一尺寸；若确实必须改变尺寸，必须配备流畅的动画过渡（`AnimatePresence` / `height` / `max-width` / `springs.*`）。
9. **禁止同区风格割裂（P0 级视觉一致性红线）**：同一工具栏、操作栏或容器分组内，严禁混用多种按钮材质（例如将重灰底带投影按钮、无底裸图标、白底描边空壳胶囊、高饱和彩色描边药丸混排在同一行）。必须满足：
   - **表面与层级统一**：辅助控件默认采用 Ghost-first（无边框透明底，Hover 浮现轻中性底）；多激活项共存时采用「克制着墨」（无硬描边极淡语义底 + 图标着色 + 清晰正文），把强实色/高对比造型留给唯一主操作锚点（如 `SendButton`）。
   - **尺寸、圆角与光学对齐**：同组控件严格共享高度与同心圆角口径（例如 `Composer` 工具栏统一 `sm=28px rounded-[8px]`、`md=30px rounded-[9px]`）；工具栏小图标（14–16px）常态统一 `weight="regular"`，禁止个别图标单独加粗（`bold`）或在灰色常态下滥用易发糊的 `duotone`。
   - **补齐同族原子而非散拼**：当业务出现新的工具栏控件需求（如权限分级、目录/角色下拉触发）时，优先沉淀或复用同组件族原子（如 `ComposerAction`、`PermissionPicker`），避免下游用裸 `<button>` 或跨体系组件混拼。

## 3. 新增组件 6 步准入清单

1. 将组件放入对应领域目录 `src/components/<domain>/`，遵守语义 Token 与 `springs.*`。
2. 在该领域目录的 `index.ts` 中导出组件与关键 Props 类型。
3. 确认 `src/index.ts` 自动通过 `export * from "./components"` 暴露该导出。
4. 在 `metadata/components.ts` 中补齐完整元数据（`summary`、`whenToUse`、`whenNotToUse`、`props`、`example`、`aiSnippet`）。
5. 在 `site/demos/` 中补充交互演示。
6. 执行完整校验：
   ```bash
   npm run gen:ai && npm run typecheck && npm run build && npm run build:site
   ```
   确保四条命令全部零错误通过。

## 4. `metadata/` 语法要求

`scripts/generate-ai-docs.mjs` 使用 Node 24 原生 TS type-stripping 直接 import `metadata/index.ts`，因此 `metadata/` 内只使用纯类型 + `const` 数据对象（禁止 `enum` / `namespace` / 参数属性）。
