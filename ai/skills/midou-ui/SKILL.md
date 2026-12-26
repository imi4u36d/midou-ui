---
name: midou-ui
description: Use midou-ui (v0.4.5) correctly to build multi-theme, physics-animated React 19 + Tailwind v4 interfaces, local AI workspaces, telemetry dashboards, macOS settings pages, and MenuBar tray popovers without inventing props, colors, or icon names.
---

# midou-ui Skill

当用户项目中安装了 `midou-ui` 或要求使用 Midou UI 构建界面时，严格遵守以下规则。

## 必须执行的启动步骤

1. 确认已引入样式表：`import "midou-ui/style.css";`
2. 确认根组件已包裹 `<MidouProvider defaultAccent="ember" defaultMode="dark">` 并渲染一次 `<Toaster />`
3. 仅从 `"midou-ui"` 导入组件与类型（包名不是 `midou`）

## 颜色与样式铁律

- **严禁硬编码色值**（如 `bg-white`, `text-gray-900`, `#333`）。
- 仅使用语义类：
  - 表面：`bg-canvas` / `bg-surface` / `bg-raised` / `bg-well`
  - 文字：`text-ink` / `text-ink2` / `text-ink3`
  - 边框：`border-line` / `border-line-strong`
  - 强调：`bg-accent-fill` / `bg-accent-soft` / `text-accent` / `border-accent-line` / `ring-accent-ring` / `text-on-accent`
  - 状态：`text-good` / `text-warn` / `text-bad` / `text-info`

## 视觉一致性与防风格割裂

- **同一操作栏/工具栏严禁混用多种按钮材质**：不要将重灰底带投影按钮、无底裸 `<button>` 图标、白底描边空壳胶囊、高饱和彩色描边药丸混排在同一行。
- **Ghost-first + 克制着墨**：辅助控件默认透明无边框、Hover 显轻底；多激活项共存时采用无硬描边的极淡语义底 + 图标着色 + 清晰正文，仅主操作锚点（如 `SendButton`）保留强实色对比。
- **尺寸、圆角与图标字重统一**：同组控件严格对齐高度与同心圆角（如 `Composer` 工具栏统一 `sm=28px rounded-[8px]`、`md=30px rounded-[9px]`），小图标常态统一 `weight="regular"`。
- **优先组合同族原子组件**：在 `Composer` 内使用 `AttachButton` / `PermissionPicker` / `ComposerAction` / `ComposerToggle` / `VoiceButton` / `ModelTrigger` / `ReasoningPicker` / `SendButton`，不要散拼跨体系按钮或裸 `<button>`。

## 选型决策树

- **需要桌面级应用三段式框架（侧栏 + 工具栏 + 主内容）** → 使用 `AppShell + SidebarNav + Toolbar`（避免：手写 div flex h-screen + 固定宽度 aside）
- **AI 对话/Agent 左侧会话侧边栏（默认收起沉浸推开、工作区/时间分组、运行态感知）** → 使用 `ChatSidebarLayout + ChatSidebarFloatingTrigger + ChatSidebar + ChatSessionGroup + ChatSessionItem`（避免：强行复用 SidebarNav 或手写 AnimatePresence 抽屉与裸 button 列表）
- **AI 对话输入框（多模态附件 + 模型切换 + 思考深度 + 流式停止）** → 使用 `Composer + AttachButton + PermissionPicker + ComposerAction + ComposerToggle + VoiceButton + ModelTrigger + ReasoningPicker + SendButton`（避免：原生 textarea + 自己拼按钮与 loading 状态）
- **设置页分组选项（开关、下拉、滑块、快捷键）** → 使用 `SettingsGroup + Row + Switch / Select / Slider / AccentPicker`（避免：零散多个 Card 堆叠或裸 ul/li）
- **确认操作或短表单弹窗** → 使用 `Modal（居中） / Drawer（侧滑详情或参数面板）`（避免：window.confirm 或手写 fixed inset-0 遮罩）
- **macOS / Tauri 菜单栏托盘状态面板** → 使用 `MenuBarPanel + TrayHeader + TrayActionGrid + TrayTrendCard + TrayMetricTile + TraySessionList`（避免：普通 Card 强行凑紧凑托盘布局）
- **算力与吞吐趋势数据可视化** → 使用 `AreaChart / BarChart / DonutChart / RadialGauge / MiniRing / HeatmapChart`（避免：额外引入重型 ECharts / Chart.js 或静态手写死 SVG）
- **按钮旁即时反馈 / 异步任务结果通知** → 使用 `toast.success / toast.error / toast.info + <Toaster />`（避免：window.alert 或页面顶部常驻大段错误 Banner）
- **带指针跟随光晕的高级展示卡片** → 使用 `SpotlightCard（内容区） / GlowFrame（激活态边框流光）`（避免：自行写 mousemove CSS 变量和重型 blur 滤镜）

## 合法图标清单（共 77 枚）

`overview`, `chat`, `models`, `engines`, `logs`, `settings`, `search`, `plus`, `close`, `chevronDown`, `chevronRight`, `chevronLeft`, `arrowUp`, `arrowDown`, `arrowLeft`, `play`, `speaker`, `stop`, `power`, `refresh`, `copy`, `check`, `warning`, `info`, `trash`, `pin`, `download`, `pause`, `folder`, `external`, `more`, `send`, `image`, `clock`, `bolt`, `shield`, `tool`, `eye`, `link`, `spark`, `compose`, `film`, `chip`, `globe`, `terminal`, `book`, `sliders`, `restore`, `thermometer`, `transfer`, `pulse`, `circleDashed`, `dots`, `filter`, `slash`, `heart`, `sun`, `moon`, `palette`, `cpu`, `layers`, `command`, `sidebar`, `checkCircle`, `alertCircle`, `sparkles`, `brain`, `database`, `gauge`, `microphone`, `waveform`, `code`, `key`, `lock`, `paperclip`, `fileText`, `camera`

## 严禁反模式

- **硬编码色值破坏多主题与夜间模式**：用 `<div className="bg-surface text-ink border-line" />`，不要用 `<div className="bg-white text-gray-900 border-gray-200" />`
- **忘记引入 midou-ui/style.css**：用 `import "midou-ui/style.css"; import { Button, MidouProvider } from "midou-ui";`，不要用 `import { Button, MidouProvider } from "midou-ui";`
- **未在应用根部包裹 MidouProvider**：用 `export default function App() {   return <MidouProvider defaultAccent="ember"><Button>OK</Button><Toaster /></MidouProvider>; }`，不要用 `export default function App() { return <Button>OK</Button>; }`
- **编造不存在的图标名称**：用 `<Icon name="sparkles" /> // 仅使用 77 个合法 IconName`，不要用 `<Icon name="rocket" /> // 类型报错且运行时无图标`
- **沿用旧包名 midou**：用 `import { Button } from "midou-ui";`，不要用 `import { Button } from "midou";`
- **手写全局 Escape 监听掀翻多层浮层**：用 `useOverlayEscape(open, onClose); // 或直接使用 Modal / Drawer / Select`，不要用 `window.addEventListener("keydown", e => e.key === "Escape" && closeAll())`
- **同一工具栏混拼多套按钮样式导致风格割裂**：用 `<Composer left={<><AttachButton /><PermissionPicker value={perm} options={opts} onChange={setPerm} /><ComposerAction icon="folder" label="目录" chevron active /></>} />`，不要用 `<Composer left={<><button className="p-1"><Icon name="shield" /></button><Button variant="secondary" size="sm">目录</Button></>} />`

## 深入查阅

- 完整 Props 与示例：读取 `node_modules/midou-ui/ai/llms-full.txt`
- 机器可读元数据：读取 `node_modules/midou-ui/ai/registry.json`
- 页面配方：读取 `node_modules/midou-ui/ai/recipes.md`
