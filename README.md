# midou-ui

**简约、多主题、物理动效的通用 React 19 + Tailwind v4 组件库。**

- **聚焦通用组件**：提供 7 大分类、48 组独立文档与可自由组合的通用原子，覆盖纯文字 / 图标+文字 / 纯图标 / 分段标题分组 / 可搜索 / 半选态 / 刻度标记等高频变体参数。
- **7 套 WCAG 校准主题色**：内置 `ember` / `cobalt` / `emerald` / `violet` / `rose` / `cyan` / `graphite`，支持日间 / 夜间 / 跟随系统、`data-accent` 局部嵌套作用域与自定义品牌色覆盖。
- **统一物理弹簧动效**：基于 `motion/react` 封装 6 条弹簧曲线（`tactile` / `snappy` / `smooth` / `popover` / `gentle` / `bouncy`），完整尊重 `prefers-reduced-motion`。
- **零额外图表依赖**：自带纯 SVG 物理动效 `AreaChart`、`BarChart`、`DonutChart`、`RadialGauge`、`MiniRing`、`Sparkline`、`HeatmapChart`。
- **开箱即用样式与 AI 文档**：`midou-ui/style.css` 包含全部设计令牌与组件类，无需额外配置 Tailwind；随 npm 包分发 `llms.txt`、`llms-full.txt`、`registry.json`、`SKILL.md` 与 Cursor Rules。

## 安装与快速开始

```bash
npm install midou-ui motion
```

```tsx
import "midou-ui/style.css";
import { MidouProvider, AccentPicker, Toaster, toast, Button, Pill } from "midou-ui";

export function App() {
  return (
    <MidouProvider defaultAccent="cobalt" defaultMode="light">
      <AccentPicker showLabels />
      <Pill tone="good" dot pulse>运行中</Pill>
      <Button
        variant="primary"
        icon="sparkles"
        onClick={() => toast.success("保存成功", "配置已同步")}
      >
        保存配置
      </Button>
      <Toaster />
    </MidouProvider>
  );
}
```

## 给 AI 编码助手的接入方式

`midou-ui` 在 npm 包内直接导出全套 AI 指导资产：

| 资源 | 包内路径 | 适用场景 |
| --- | --- | --- |
| 精炼索引 | `midou-ui/llms.txt` | AI 快速建立组件库心智模型 |
| 完整知识库 | `midou-ui/llms-full.txt` | 单文件包含全量 Props、81 枚自研图标、选型决策树与通用配方 |
| 结构化元数据 | `midou-ui/registry.json` | RAG、MCP 工具与自动化校验 |
| Agent Skill | `midou-ui/skill` | 直接挂载到 Antigravity / Claude Code / Codex |
| Cursor Rules | `node_modules/midou-ui/ai/cursor-rules.mdc` | 复制到下游项目 `.cursor/rules/` |

在本仓库内协作开发组件请先阅读 [AGENTS.md](./AGENTS.md)。

## 通用组件总览

| 分类 | 核心导出 |
| --- | --- |
| 基础原子 | `Button` `IconButton` `CopyButton` `Icon` `ICON_NAMES` `Kbd` `Divider` `Skeleton` |
| 表单输入 | `Input` `SearchInput` `Field` `Textarea` `Select` `Switch` `Checkbox` `Slider` `Segmented` |
| 布局与导航 | `Card` `CardHeader` `CardContent` `CardFooter` `StatCard` `SettingsGroup` `Tabs` `TabPanel` `SidebarNav` `Toolbar` `Breadcrumb` `AppShell` `SplitPane` `Grid` `GridItem` `ScrollArea` |
| 数据展示 | `Pill` `Tag` `PulseDot` `Metric` `Progress` `ResourceMeter` `Row` `SectionHeader` `SwitcherList` `MarqueeText` `Table` `CodeBlock` `Empty` |
| 浮层与反馈 | `Modal` `Drawer` `CommandPalette` `Popover` `MenuItem` `MenuLabel` `MenuDivider` `Tooltip` `Collapsible` `Callout` `Toaster` `toast` `useToast` `Spinner` `ThinkingIndicator` |
| 数据图表 | `AreaChart` `BarChart` `DonutChart` `RadialGauge` `MiniRing` `Sparkline` `HeatmapChart` |
| 主题与动效 | `MidouProvider` `ThemeProvider` `useTheme` `AccentPicker` `ACCENT_PRESETS` `Reveal` `StaggerList` `StaggerItem` `AnimatedNumber` `SpotlightCard` `Magnetic` `MorphPill` `GlowFrame` `StreamingText` `springs` `easings` `durations` `useReducedMotionPreference` `usePresence` `useClickOutside` `useOverlayEscape` `cx` `copyText` |

> **0.5.0 破坏性移除**：历史业务复合导出（Composer / ChatSidebar 对话套件与 MenuBar / Tray 菜单栏套件）已从包入口移除、不再向下兼容保留；需要这些界面的应用请用上述通用组件自由组合自建（下游参考实现：bowfin 已完成自持迁移 —— ChatComposerParts / ChatSidebarParts / PanelTrayParts）。

## 开发与构建

```bash
npm install
npm run dev          # 启动组件文档与交互预览站（http://127.0.0.1:5174）
npm run gen:ai       # 从 metadata/ 重新生成 ai/* 与 site/public/*
npm run typecheck    # 全量 TypeScript 严格检查
npm run build        # 生成 AI 文档 + 构建库（dist/）
npm run build:site   # 生成 AI 文档 + 构建官网静态产物（dist-site/）
```

## 许可

MIT，见 [LICENSE](LICENSE)。
