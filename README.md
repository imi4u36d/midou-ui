# midou-ui

Midou UI v0.2 —— 面向本地 AI 引擎的高质量、多主题、物理动效 React + Tailwind v4 组件库。

- **多主题强调色**：内置 7 套经 WCAG 校准的主题色（`ember` / `cobalt` / `emerald` / `violet` / `rose` / `cyan` / `graphite`），支持日间 / 夜间 / 跟随系统，并支持局部 `data-accent` 容器嵌套作用域与自定义品牌色覆盖。
- **真实物理动效**：基于 `motion/react` 统一弹簧曲线（`snappy` / `smooth` / `gentle` / `popover` / `tactile` / `bouncy`），涵盖共享元素滑动指示器、弹簧开关、SVG 路径绘制勾选、平滑高度折叠与浮层进出场，完整尊重 `.reduce-motion` 与系统 `prefers-reduced-motion`。
- **向下兼容**：完整保留 v0.1 所有组件 API，升级基于 Phosphor Icons 的 77 枚精美图标（默认 `duotone` 双色风格，支持全局切换 `regular` / `light` / `bold` / `fill` / `thin`）。
- **自带编译样式**：`midou-ui/style.css` 包含全部令牌与组件类，使用方无需额外配置 Tailwind。

## 安装与使用

```bash
npm install midou-ui motion
```

```tsx
import "midou-ui/style.css";
import { MidouProvider, AccentPicker, Toaster, toast, Button, Pill } from "midou-ui";

function App() {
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

## 组件清单

| 分组 | 组件 |
| --- | --- |
| 主题与动效 | `MidouProvider` `ThemeProvider` `useTheme` `AccentPicker` `ACCENT_PRESETS` `springs` |
| 按钮 | `Button` `IconButton` `Spinner` `CopyButton` |
| 表单 | `Input` `SearchInput` `Textarea` `Select` `Slider` `Switch` `Checkbox` `Segmented` `Field` |
| 卡片与布局 | `Card` `CardHeader` `CardContent` `CardFooter` `StatCard` `SettingsGroup` `Callout` `AppShell` `SidebarNav` `Toolbar` `SplitPane` `Grid` `GridItem` `Divider` `Tabs` `TabPanel` |
| 浮层与反馈 | `Modal` `Drawer` `Popover` `Tooltip` `MenuItem` `MenuDivider` `MenuLabel` `Collapsible` `Toaster` `toast` `useToast` `Empty` |
| 菜单栏弹窗（MIMI / Splash） | `MenuBarPanel` `TrayHeader` `TrayActionGrid` `TrayActionButton` `TrayTrendCard` `TrayMetricTile` `TraySessionList` `TraySessionRow` |
| 数据图表 | `AreaChart` `BarChart` `DonutChart` `RadialGauge` `MiniRing` `HeatmapChart` |
| 对话输入（MIMI / MINA） | `Composer` `SendButton` `AttachButton` `VoiceButton` `ComposerToggle` `ReasoningPicker` `ModelTrigger` `AttachmentChip` |
| 动画交互 | `Reveal` `StaggerList` `StaggerItem` `AnimatedNumber` `SpotlightCard` `Magnetic` `MorphPill` `GlowFrame` `StreamingText` |
| 数据与 AI | `Pill` `Tag` `Metric` `Sparkline` `ResourceMeter` `ThinkingIndicator` `Progress` `PulseDot` `Skeleton` `Kbd` `SectionHeader` `Row` `MarqueeText` `SwitcherList` |
| 图标 | `Icon`（77 枚 Phosphor 图标，默认 `duotone` 双色，支持 `IconWeight` 全局切换） |
| Hooks | `usePresence` `useClickOutside` `useOverlayEscape` `useReducedMotionPreference` |
| 工具 | `cx` `copyText` |

## 多主题定制

- 通过 `<MidouProvider defaultAccent="emerald" defaultMode="system">` 管理全局主题；传 `applyToDocument={false}` 可对局部区域应用独立主题。
- 也可直接在任意 DOM 节点上设置 `data-accent="violet"` 或覆盖 `--accent` / `--accent-fill` CSS 变量，所有派生色（`--accent-soft` / `--accent-line` / `--accent-ring` / `--shadow-accent`）自动重算。

## 开发

```bash
npm install
npm run dev        # demo 预览页（http://127.0.0.1:5174）
npm run typecheck  # tsc --noEmit（src + demo）
npm run build      # vite 库构建 + d.ts → dist/
```

## 发布

包名为 `midou-ui`，通过 GitHub Actions 自动发布：

```bash
npm version patch   # 或 minor / major，同步更新 package.json 版本
git push && git push --tags
```

推送 `v*` tag 会触发 `.github/workflows/publish.yml` 自动构建并发布到 npm。
前置条件：在 GitHub 仓库 Settings → Secrets 配置 `NPM_TOKEN`（npm → Access Tokens → 创建 **Automation** token）。

## 许可

MIT，见 [LICENSE](LICENSE)。
