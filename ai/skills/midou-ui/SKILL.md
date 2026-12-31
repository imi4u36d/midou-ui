---
name: midou-ui
description: Use midou-ui (v0.6.2) generic React 19 + Tailwind v4 components correctly with multi-theme tokens, physics springs, and full variant props without inventing props, colors, or icon names.
---

# midou-ui Skill

当用户项目中安装了 `midou-ui` 或要求使用 Midou UI 构建界面时，严格遵守以下规则。

## 必须执行的启动步骤

1. 确认已引入样式表：`import "midou-ui/style.css";`
2. 确认根组件已包裹 `<MidouProvider defaultAccent="ember" defaultMode="dark">` 并渲染一次 `<Toaster />`
3. 仅从 `"midou-ui"` 导入组件与类型（包名不是 `midou`）
4. 优先用通用组件自由组合页面，不要依赖历史成套业务组件

## 颜色与样式铁律

- **严禁硬编码色值**（如 `bg-white`, `text-gray-900`, `#333`）。
- 仅使用语义类：
  - 表面：`bg-canvas` / `bg-surface` / `bg-raised` / `bg-well`
  - 文字：`text-ink` / `text-ink2` / `text-ink3`
  - 边框：`border-line` / `border-line-strong`
  - 强调：`bg-accent-fill` / `bg-accent-soft` / `text-accent` / `border-accent-line` / `ring-accent-ring` / `text-on-accent`
  - 状态：`text-good` / `text-warn` / `text-bad` / `text-info`

## 视觉一致性

- 同一操作栏保持控件高度、圆角与图标字重一致，辅助控件优先 Ghost-first，主实色留给唯一主操作。
- 按钮支持纯文字、左图标、右图标、纯图标（`IconButton` 或无 children 的 `Button`）、6 种变体（含 `outline`）及 `loadingText`。
- `Select` 支持扁平 `options`、分段标题 `groups`（含图标/徽标/分隔线）、`searchable`、`clearable`、`ghost` 与弹出方向。

## 选型决策树

- **操作按钮（纯文字 / 图文 / 纯图标 / 危险 / 复制）** → 使用 `Button / IconButton / CopyButton`（避免：手写裸 <button> 或在按钮外再套图标容器）
- **下拉选择（基础单选 / 分段标题分组 / 可搜索 / 可清空 / 无框 ghost）** → 使用 `Select（options 或 groups）`（避免：原生 <select> 或自建绝对定位列表）
- **少量互斥选项切换（纯文字 / 图标+文字 / 纯图标 / 带徽标）** → 使用 `Segmented（2–5 项） / Tabs（页面视图切换）`（避免：用一组 Button 手写激活态背景）
- **表单输入、搜索与校验说明** → 使用 `Field + Input / SearchInput / Textarea`（避免：裸 <input> + 零散 span 拼错误提示）
- **布尔开关、多选与连续数值调节** → 使用 `Switch / Checkbox / Slider`（避免：混用 Switch 表达提交前勾选清单，或原生 range input）
- **应用骨架、侧栏、工具栏与双栏拖拽** → 使用 `AppShell + SidebarNav + Toolbar + SplitPane + Grid`（避免：多层 flex div 硬编码固定侧栏宽度）
- **确认弹窗、侧滑详情面板与操作菜单** → 使用 `Modal / Drawer / Popover + MenuLabel + MenuItem + MenuDivider`（避免：window.confirm 或手写 fixed 遮罩与全局 Escape 监听）
- **状态标签、进度指标与设置列表** → 使用 `Pill / Tag / Progress / ResourceMeter / Row / SettingsGroup`（避免：把 Pill 当主按钮，或手写多层 Card 边框嵌套）
- **趋势、对比、占比与分布可视化** → 使用 `AreaChart / BarChart / DonutChart / RadialGauge / MiniRing / Sparkline / HeatmapChart`（避免：额外引入重型图表库或手写静态 SVG）

## 合法图标清单（共 81 枚）

`overview`, `chat`, `models`, `engines`, `logs`, `settings`, `sidebar`, `terminal`, `bolt`, `pulse`, `book`, `chip`, `spark`, `sparkles`, `cpu`, `gauge`, `thermometer`, `brain`, `database`, `layers`, `fan`, `chevronDown`, `chevronRight`, `chevronLeft`, `arrowUp`, `arrowDown`, `arrowLeft`, `transfer`, `plus`, `close`, `check`, `more`, `dots`, `search`, `filter`, `external`, `play`, `pause`, `stop`, `power`, `refresh`, `restore`, `speaker`, `microphone`, `waveform`, `image`, `film`, `camera`, `copy`, `compose`, `send`, `download`, `trash`, `pin`, `folder`, `fileText`, `paperclip`, `code`, `sliders`, `tool`, `link`, `globe`, `clock`, `command`, `slash`, `info`, `warning`, `alertCircle`, `checkCircle`, `circleDashed`, `shield`, `eye`, `key`, `lock`, `heart`, `sun`, `moon`, `palette`, `yen`, `maximize`, `minimize`

## 严禁反模式

- **硬编码色值破坏多主题与夜间模式**：用 `<div className="bg-surface text-ink border-line" />`，不要用 `<div className="bg-white text-gray-900 border-gray-200" />`
- **忘记引入 midou-ui/style.css**：用 `import "midou-ui/style.css"; import { Button, MidouProvider } from "midou-ui";`，不要用 `import { Button, MidouProvider } from "midou-ui";`
- **未在应用根部包裹 MidouProvider**：用 `export default function App() {   return <MidouProvider defaultAccent="ember"><Button>OK</Button><Toaster /></MidouProvider>; }`，不要用 `export default function App() { return <Button>OK</Button>; }`
- **编造不存在的图标名称**：用 `<Icon name="sparkles" /> // 仅使用 81 个合法 IconName`，不要用 `<Icon name="rocket" />`
- **沿用旧包名 midou**：用 `import { Button } from "midou-ui";`，不要用 `import { Button } from "midou";`
- **手写全局 Escape 监听掀翻多层浮层**：用 `useOverlayEscape(open, onClose); // 或直接使用 Modal / Drawer / Select`，不要用 `window.addEventListener("keydown", e => e.key === "Escape" && closeAll())`
- **同一工具栏混拼多套按钮材质导致风格割裂**：用 `<div className="flex gap-2"><IconButton icon="filter" label="筛选" variant="ghost" size="iconMd" /><Select ghost size="sm" value={sort} onChange={setSort} options={opts} /></div>`，不要用 `<div className="flex gap-2"><button className="p-1"><Icon name="filter" /></button><Button variant="secondary" size="sm">排序</Button></div>`

## 深入查阅

- 完整 Props 与示例：读取 `node_modules/midou-ui/ai/llms-full.txt`
- 机器可读元数据：读取 `node_modules/midou-ui/ai/registry.json`
- 页面配方：读取 `node_modules/midou-ui/ai/recipes.md`
