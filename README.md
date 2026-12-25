# midou-ui

**面向本地 AI 引擎与桌面工具的多主题、物理动效、AI-First React 19 + Tailwind v4 组件库。**

- **AI-First 零幻觉交付**：随 npm 包与官网同步分发 `llms.txt`、`llms-full.txt`、`registry.json`、`SKILL.md` 与 Cursor Rules，让 Claude Code / Cursor / Antigravity / Codex 一次读取即可准确组合组件。
- **7 套 WCAG 校准主题色**：内置 `ember` / `cobalt` / `emerald` / `violet` / `rose` / `cyan` / `graphite`，支持日间 / 夜间 / 跟随系统、`data-accent` 局部嵌套作用域与自定义品牌色覆盖。
- **统一物理弹簧动效**：基于 `motion/react` 封装 6 条弹簧曲线（`tactile` / `snappy` / `smooth` / `popover` / `gentle` / `bouncy`），涵盖共享元素滑动指示器、聚光卡片、流光边框、流式打字与浮层进出场，完整尊重 `prefers-reduced-motion`。
- **零额外图表依赖**：自带纯 SVG 物理动效 `AreaChart`、`BarChart`、`DonutChart`、`RadialGauge`、`MiniRing`、`HeatmapChart`。
- **开箱即用样式**：`midou-ui/style.css` 包含全部设计令牌与组件类，使用方无需额外配置 Tailwind。

## 安装与快速开始

```bash
npm install midou-ui motion
```

```tsx
import "midou-ui/style.css";
import { MidouProvider, AccentPicker, Toaster, toast, Button, Pill } from "midou-ui";

export function App() {
  return (
    <MidouProvider defaultAccent="cobalt" defaultMode="dark">
      <AccentPicker showLabels />
      <Pill tone="good" dot pulse>运行中</Pill>
      <Button
        variant="primary"
        icon="sparkles"
        onClick={() => toast.success("模型已就绪", "Qwen3-32B · 48.6 tok/s")}
      >
        加载模型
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
| 完整知识库 | `midou-ui/llms-full.txt` | 单文件包含全量 Props、77 枚图标、选型决策树与配方 |
| 结构化元数据 | `midou-ui/registry.json` | RAG、MCP 工具与自动化校验 |
| Agent Skill | `midou-ui/skill` | 直接挂载到 Antigravity / Claude Code / Codex |
| Cursor Rules | `node_modules/midou-ui/ai/cursor-rules.mdc` | 复制到下游项目 `.cursor/rules/` |

在本仓库内协作开发组件请先阅读 [AGENTS.md](./AGENTS.md)。

## 组件家族总览

| 领域 | 导出组件 |
| --- | --- |
| 主题与核心 | `MidouProvider` `ThemeProvider` `useTheme` `AccentPicker` `ACCENT_PRESETS` `Icon` `ICON_NAMES` `springs` `easings` `durations` |
| 基础原子 | `Button` `IconButton` `CopyButton` `Spinner` `Kbd` `Skeleton` |
| 表单与控制 | `Input` `SearchInput` `Textarea` `Select` `Slider` `Switch` `Checkbox` `Segmented` `Field` |
| 布局与卡片 | `Card` `CardHeader` `CardContent` `CardFooter` `StatCard` `SettingsGroup` `Callout` `AppShell` `SidebarNav` `Toolbar` `SplitPane` `Grid` `GridItem` `Divider` `Tabs` `TabPanel` |
| 浮层与反馈 | `Modal` `Drawer` `Popover` `Tooltip` `MenuItem` `MenuDivider` `MenuLabel` `Collapsible` `Empty` `Toaster` `toast` `useToast` |
| 数据展示 | `Pill` `Tag` `Metric` `Progress` `PulseDot` `SectionHeader` `Row` `MarqueeText` `SwitcherList` |
| 物理动效 | `Reveal` `StaggerList` `StaggerItem` `AnimatedNumber` `SpotlightCard` `Magnetic` `MorphPill` `GlowFrame` `StreamingText` |
| AI 与对话输入 | `Composer` `SendButton` `AttachButton` `VoiceButton` `ComposerToggle` `ReasoningPicker` `ModelTrigger` `AttachmentChip` `ThinkingIndicator` `ResourceMeter` `Sparkline` |
| 数据图表 | `AreaChart` `BarChart` `DonutChart` `RadialGauge` `MiniRing` `HeatmapChart` |
| 菜单栏浮窗 | `MenuBarPanel` `TrayHeader` `TrayActionGrid` `TrayActionButton` `TrayTrendCard` `TrayMetricTile` `TraySessionList` `TraySessionRow` |

## 开发与构建

```bash
npm install
npm run dev          # 启动官网与 MIMI Studio 模拟 App（http://127.0.0.1:5174）
npm run gen:ai       # 从 metadata/ 重新生成 ai/* 与 site/public/*
npm run typecheck    # 全量 TypeScript 严格检查
npm run build        # 生成 AI 文档 + 构建库（dist/）
npm run build:site   # 生成 AI 文档 + 构建官网静态产物（dist-site/）
```

## 许可

MIT，见 [LICENSE](LICENSE)。
