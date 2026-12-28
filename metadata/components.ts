// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ComponentDoc } from "./types.ts";

export const COMPONENTS: readonly ComponentDoc[] = [
  // ——— 1. Core & Theme ———
  {
    id: "provider-theme",
    name: "MidouProvider & Theme",
    title: "主题上下文与强调色选择器",
    category: "core",
    exports: ["MidouProvider", "ThemeProvider", "useTheme", "AccentPicker", "ACCENT_PRESETS"],
    summary: "管理全局或局部容器的 7 套强调色、日/夜/跟随系统模式、减少动效偏好以及 Phosphor 全局图标字重。",
    whenToUse: [
      "应用根组件必须包裹 MidouProvider（ThemeProvider 为其别名）",
      "需要在局部预览卡片内独立展示另一套主题色时，传 applyToDocument={false}",
      "偏好设置页或顶栏快速切换 7 套强调色时直接使用 AccentPicker",
    ],
    whenNotToUse: [
      "不要在没有 Provider 的情况下强行手写 document.documentElement.classList 逻辑",
      "不要自行硬编码 7 套色值，直接读取 ACCENT_PRESETS",
    ],
    pitfalls: [
      "使用前必须在入口文件引入 import \"midou-ui/style.css\"",
      "自定义品牌色只需在任意容器上覆写 --accent 与 --accent-fill，所有派生色自动重算",
    ],
    props: [
      { name: "defaultAccent", type: "AccentTheme", defaultValue: "\"ember\"", description: "非受控默认强调色（ember / cobalt / emerald / violet / rose / cyan / graphite）" },
      { name: "accent / onAccentChange", type: "AccentTheme / fn", description: "受控强调色" },
      { name: "defaultMode", type: "\"light\" | \"dark\" | \"system\"", defaultValue: "\"light\"", description: "非受控明暗模式" },
      { name: "defaultIconWeight", type: "IconWeight", defaultValue: "\"duotone\"", description: "全局 Phosphor 图标字重" },
      { name: "defaultReducedMotion", type: "boolean", defaultValue: "false", description: "强制开启减少动效模式" },
      { name: "applyToDocument", type: "boolean", defaultValue: "true", description: "false 时仅作用于局部容器 DOM" },
    ],
    example: `import "midou-ui/style.css";
import { MidouProvider, AccentPicker, Toaster } from "midou-ui";

export function App() {
  return (
    <MidouProvider defaultAccent="cobalt" defaultMode="dark">
      <AccentPicker showLabels />
      <Toaster />
    </MidouProvider>
  );
}`,
    aiSnippet: "根部包裹 <MidouProvider defaultAccent=\"ember\" defaultMode=\"dark\">，导入 \"midou-ui/style.css\"；使用 useTheme() 读写 accent/mode/reducedMotion/iconWeight。",
    featured: true,
  },
  {
    id: "icon",
    name: "Icon",
    title: "语义化双色图标",
    category: "core",
    exports: ["Icon", "ICON_NAMES"],
    summary: "封装 77 枚 Phosphor Icons 语义图标，默认 duotone 双色质感，并对加减乘除/箭头等极简线条自动回落 regular 以避免脏色块。",
    whenToUse: [
      "界面中一切图标均优先使用 <Icon name=\"...\" />",
      "构建图标选择器或文档时直接遍历导出的 ICON_NAMES 数组",
    ],
    whenNotToUse: [
      "严禁编造不在 77 枚 IconName 列表内的字符串",
      "不要重复安装 lucide-react / heroicons 造成视觉割裂",
    ],
    props: [
      { name: "name", type: "IconName", required: true, description: "77 枚内置语义图标名之一" },
      { name: "size", type: "number", defaultValue: "16", description: "图标像素尺寸" },
      { name: "weight", type: "IconWeight", description: "覆盖全局字重（thin / light / regular / bold / fill / duotone）" },
      { name: "className", type: "string", description: "颜色与布局类，默认继承 currentColor" },
    ],
    example: `<div className="flex items-center gap-3 text-ink2">
  <Icon name="sparkles" size={18} className="text-accent" />
  <Icon name="cpu" size={18} />
  <Icon name="shield" size={18} weight="fill" />
</div>`,
    aiSnippet: "<Icon name=\"sparkles\" size={16} /> — 仅使用 ICON_NAMES 中的 77 个合法名称。",
  },
  {
    id: "motion-core",
    name: "springs & Hooks",
    title: "物理弹簧与交互 Hooks",
    category: "core",
    exports: ["springs", "easings", "durations", "useReducedMotionPreference", "usePresence", "useClickOutside", "useOverlayEscape", "cx", "copyText"],
    summary: "统一物理弹簧参数（tactile / snappy / smooth / popover / gentle / bouncy）以及 IME 安全的浮层 Escape 栈、外部点击检测等工具。",
    whenToUse: [
      "自定义 motion/react 动画时复用 springs.* 保证全局手感一致",
      "自建浮层组件时用 useOverlayEscape(active, onClose) 防止一次 Esc 掀翻整叠浮层",
    ],
    whenNotToUse: [
      "不要手写 duration: 0.3, ease: \"linear\" 的塑料动画",
      "不要直接 window.addEventListener(\"keydown\", ...) 处理 Escape",
    ],
    props: [
      { name: "springs.tactile", type: "Transition", defaultValue: "560 / 34 / 0.7", description: "按压微交互" },
      { name: "springs.snappy", type: "Transition", defaultValue: "520 / 32 / 0.8", description: "开关、勾选与状态切换" },
      { name: "springs.smooth", type: "Transition", defaultValue: "420 / 34 / 0.9", description: "layoutId 滑动指示器" },
      { name: "springs.popover", type: "Transition", defaultValue: "480 / 32 / 0.75", description: "弹层进出场" },
      { name: "springs.gentle", type: "Transition", defaultValue: "320 / 30 / 0.95", description: "Modal / Drawer / 展开" },
      { name: "springs.bouncy", type: "Transition", defaultValue: "460 / 22 / 0.7", description: "成功确认点缀回弹" },
    ],
    example: `import { motion } from "motion/react";
import { springs, useOverlayEscape } from "midou-ui";

useOverlayEscape(open, () => setOpen(false));
<motion.div transition={springs.gentle} />`,
    aiSnippet: "复用 springs.tactile / snappy / smooth / popover / gentle / bouncy；浮层关闭必用 useOverlayEscape。",
  },

  // ——— 2. Primitives ———
  {
    id: "button",
    name: "Button",
    title: "按钮与动作原语",
    category: "primitives",
    exports: ["Button", "IconButton", "CopyButton", "Spinner"],
    summary: "内置触感按压回弹、加载态无缝旋转过渡与 5 种语义变体的按钮家族，含方形图标按钮与一键复制按钮。",
    whenToUse: [
      "主操作使用 variant=\"primary\"（单屏建议不超过 1–2 个）",
      "纯图标动作必须使用 IconButton 并提供无障碍 label",
      "代码/命令/Prompt 复制使用 CopyButton，自带成功对勾回弹",
    ],
    whenNotToUse: [
      "不要在表单/工具栏里手写裸 <button>",
      "AI 对话发送/停止按钮请使用 Composer 专属的 SendButton",
    ],
    props: [
      { name: "variant", type: "\"primary\" | \"secondary\" | \"ghost\" | \"soft\" | \"danger\"", defaultValue: "\"secondary\"", description: "视觉语义层级" },
      { name: "size", type: "\"xs\" | \"sm\" | \"md\" | \"icon\" | \"iconMd\" | \"iconSm\" | \"iconXs\"", defaultValue: "\"md\"", description: "尺寸档位（iconMd 为 30px 与 sm 等高）" },
      { name: "icon", type: "IconName", description: "前置语义图标" },
      { name: "loading", type: "boolean", defaultValue: "false", description: "切换为 Spinner 并自动禁用" },
      { name: "pill", type: "boolean", defaultValue: "false", description: "胶囊圆角外观" },
    ],
    example: `<div className="flex items-center gap-2">
  <Button variant="primary" icon="sparkles">运行推理</Button>
  <Button variant="soft" icon="download">拉取权重</Button>
  <Button variant="secondary" loading>加载中</Button>
  <IconButton icon="settings" label="设置" />
  <CopyButton text="npm i midou-ui" />
</div>`,
    aiSnippet: "<Button variant=\"primary|secondary|ghost|soft|danger\" size=\"xs|sm|md\" icon=\"...\" loading pill />；纯图标用 <IconButton icon=\"...\" label=\"...\" />。",
    featured: true,
  },
  {
    id: "kbd-skeleton",
    name: "Kbd & Skeleton",
    title: "快捷键键帽与骨架屏",
    category: "primitives",
    exports: ["Kbd", "Skeleton"],
    summary: "Kbd 用于呈现清晰的 macOS 风格组合快捷键；Skeleton 为异步加载提供柔和呼吸占位。",
    whenToUse: [
      "菜单项、命令面板、设置行尾部标注快捷键",
      "首屏列表/卡片数据尚未返回时用 Skeleton 保持布局稳定",
    ],
    whenNotToUse: [
      "不要用文字 \"[Cmd+K]\" 代替 Kbd",
      "短时按钮提交状态用 Button loading 而非 Skeleton",
    ],
    props: [
      { name: "keys", type: "string[]", description: "Kbd 组合键数组，如 [\"⌘\", \"K\"]" },
      { name: "size", type: "\"xs\" | \"sm\"", defaultValue: "\"sm\"", description: "Kbd 尺寸" },
      { name: "variant", type: "\"text\" | \"rect\" | \"circle\"", defaultValue: "\"rect\"", description: "Skeleton 形状" },
      { name: "lines", type: "number", defaultValue: "1", description: "text 模式下渲染行数" },
    ],
    example: `<div className="flex items-center gap-4">
  <Kbd keys={["⌘", "K"]} />
  <Skeleton variant="text" lines={2} width={200} />
</div>`,
    aiSnippet: "<Kbd keys={[\"⌘\", \"K\"]} />；<Skeleton variant=\"text|rect|circle\" lines={3} />。",
  },

  // ——— 3. Forms ———
  {
    id: "input-textarea",
    name: "Input / SearchInput / Textarea",
    title: "文本与搜索输入",
    category: "forms",
    exports: ["Input", "SearchInput", "Textarea", "Field"],
    summary: "带内凹阴影、主题色焦点光环与错误态描边的表单输入原语，SearchInput 内置放大镜与动画清空按钮。",
    whenToUse: [
      "常规表单配合 Field 包装 label / hint / error",
      "实时过滤列表使用受控 SearchInput",
    ],
    whenNotToUse: [
      "AI 聊天主输入框请使用 Composer，不要只堆一个 Textarea",
    ],
    props: [
      { name: "error", type: "boolean", defaultValue: "false", description: "激活错误红框与 aria-invalid" },
      { name: "value / onChange", type: "string / (v: string) => void", description: "SearchInput 为受控字符串回调" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "SearchInput 高度（sm=30px, md=34px）" },
      { name: "label / hint / error", type: "ReactNode", description: "Field 标签、提示与错误信息" },
    ],
    example: `<Field label="模型名称" hint="支持 HuggingFace 仓库路径">
  <Input placeholder="Qwen/Qwen3-32B" />
</Field>
<SearchInput value={q} onChange={setQ} size="sm" placeholder="搜索组件…" />`,
    aiSnippet: "<Field label=\"...\" hint=\"...\" error=\"...\"><Input /></Field>；搜索用 <SearchInput value={q} onChange={setQ} />。",
  },
  {
    id: "selection-controls",
    name: "Select & Segmented",
    title: "下拉选择器与分段控制",
    category: "forms",
    exports: ["Select", "Segmented"],
    summary: "Select 使用 Popover 物理弹层与 keyboard 支持替代生硬的原生 select，支持 groups 分组选项；Segmented 内置共享 layoutId 弹性滑块。",
    whenToUse: [
      "2–5 个互斥选项且需要一眼可见时用 Segmented",
      "超过 5 项或空间紧凑时用 Select",
      "选项需要按引擎 / 类别分组（如模型切换）时用 Select 的 groups",
      "工具栏内与 Ghost 原子（AttachButton / ComposerToggle）同排的辅助下拉用 Select 的 ghost，保持无框一致",
    ],
    whenNotToUse: [
      "页面级多模块内容切换优先使用 Tabs",
      "避免使用原生 <select>",
    ],
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", required: true, description: "泛型受控值" },
      { name: "options", type: "SelectOption<T>[]", required: false, description: "Select 扁平选项列表（选项含 value / label / meta / disabled）；传入 groups 时以 groups 为准" },
      { name: "groups", type: "SelectGroup<T>[]", required: false, description: "Select 分组选项：弹层渲染组头，键盘导航跨组连续流动" },
      { name: "size", type: "\"xs\" | \"sm\" | \"md\"", defaultValue: "\"md\"", description: "控件高度；Select xs=28px / sm=30px / md=34px，xs、sm 与 Composer 工具栏档位严格等高" },
      { name: "direction", type: "\"down\" | \"up\"", defaultValue: "\"down\"", description: "Select 弹层垂直方向，控件贴近视口底部（如 Composer）时用 \"up\"" },
      { name: "align", type: "\"left\" | \"right\"", defaultValue: "\"left\"", description: "Select 弹层水平对齐，控件贴近容器右缘时用 \"right\"" },
      { name: "ghost", type: "boolean", defaultValue: "false", description: "Select Ghost-first 无边框触发器：透明描边与底、悬停浮现轻中性底、展开克制着墨，与 Composer 工具栏 Ghost 原子（AttachButton / ComposerToggle）同构；工具栏内的辅助下拉用 true" },
      { name: "hideMenuScrollbar", type: "boolean", defaultValue: "false", description: "Select 隐藏弹层列表的可见滚动条；overflow-y 保留，滚轮 / 触控板仍可滚动。WKWebView 下内容未溢出也会因入场动画画出滚动条，用 true 压掉" },
      { name: "variant", type: "\"surface\" | \"well\"", defaultValue: "\"surface\"", description: "Segmented 槽位质感" },
    ],
    example: `<Segmented
  value={range}
  onChange={setRange}
  options={[
    { value: "24h", label: "24 小时" },
    { value: "7d", label: "7 天" },
    { value: "30d", label: "30 天" },
  ]}
/>`,
    aiSnippet: "互斥小集合用 <Segmented value={v} onChange={setV} options={[...]} />；扁平长列表用 <Select options={[...]} />；按引擎 / 类别分组用 <Select groups={[{ key, label, options }]} direction=\"up\" align=\"right\" />。",
    featured: true,
  },
  {
    id: "toggles-slider",
    name: "Switch / Checkbox / Slider",
    title: "开关、复选框与精密滑块",
    category: "forms",
    exports: ["Switch", "Checkbox", "Slider"],
    summary: "弹簧位移 Switch、SVG 路径绘制勾选动画 Checkbox，以及悬停/拖动浮现数值气泡的精密 Slider。",
    whenToUse: [
      "立即生效的布尔设置使用 Switch",
      "多选清单或表单提交前确认使用 Checkbox",
      "Temperature、Top-P、上下文长度等连续数值使用 Slider",
    ],
    whenNotToUse: [
      "不要在表单未提交前需要确认的多选场景里滥用 Switch",
    ],
    props: [
      { name: "checked / onChange", type: "boolean / (next: boolean) => void", description: "Switch / Checkbox 受控状态" },
      { name: "value / min / max / step", type: "number", required: true, description: "Slider 范围与步长" },
      { name: "showValue", type: "boolean", defaultValue: "false", description: "Slider 拖动或悬停时显示当前读数气泡" },
      { name: "formatValue", type: "(v: number) => string", description: "格式化读数（如 32K / 0.70）" },
    ],
    example: `<Switch checked={gpu} onChange={setGpu} label="启用 GPU 加速" />
<Checkbox checked={agree} onChange={setAgree} label="记住当前模型偏好" />
<Slider value={0.7} min={0} max={2} step={0.05} onChange={setTemp} showValue />`,
    aiSnippet: "即时开关用 <Switch />，多选用 <Checkbox />，参数调节用 <Slider min max step showValue />。",
  },

  // ——— 4. Layout & Card ———
  {
    id: "card-system",
    name: "Card / StatCard / SettingsGroup / Callout",
    title: "卡片、指标卡与设置分组",
    category: "layout",
    exports: ["Card", "CardHeader", "CardContent", "CardFooter", "StatCard", "SettingsGroup", "Callout"],
    summary: "构建清晰表面层次的核心容器族：支持 6 种变体（default/well/glass/interactive/accent/dashed）、KPI 指标卡、macOS 分组容器与语义提示条。",
    whenToUse: [
      "常规内容区块用 Card（可搭配 CardHeader/Content/Footer）",
      "核心指标 KPI 展示用 StatCard",
      "偏好设置页用 SettingsGroup 包裹多个 Row",
      "醒目提示、警告或升级说明用 Callout",
    ],
    whenNotToUse: [
      "不要用多层 Card 嵌套造成边框噪音；内层请用 variant=\"well\" 或留白",
    ],
    props: [
      { name: "variant", type: "\"default\" | \"well\" | \"glass\" | \"interactive\" | \"accent\" | \"dashed\"", defaultValue: "\"default\"", description: "Card 材质与交互变体" },
      { name: "padding", type: "\"none\" | \"sm\" | \"md\" | \"lg\"", defaultValue: "\"md\"", description: "内边距档位" },
      { name: "selected", type: "boolean", description: "Card 选中态强调描边" },
      { name: "label / value / unit / delta / deltaTone", type: "StatCardProps", description: "StatCard 指标与涨跌趋势" },
    ],
    example: `<Card variant="default">
  <CardHeader title="推理引擎" description="Apple Metal 后端已就绪" />
  <CardContent>当前常驻模型 Qwen3-32B</CardContent>
</Card>`,
    aiSnippet: "容器用 <Card variant=\"default|well|glass|interactive|accent|dashed\">，指标用 <StatCard />，设置分组用 <SettingsGroup />，提示用 <Callout tone=\"info|good|warn|bad\" />。",
  },
  {
    id: "app-shell",
    name: "AppShell / SidebarNav / Toolbar / SplitPane / Grid",
    title: "桌面应用壳层与布局骨架",
    category: "layout",
    exports: ["AppShell", "SidebarNav", "Toolbar", "SplitPane", "Grid", "GridItem", "Divider"],
    summary: "专为桌面级 AI 应用打磨的三段式壳层：弹性折叠侧栏导航、共享 layoutId 活跃指示器、工具栏、可拖拽分栏与响应式网格。",
    whenToUse: [
      "构建类似 Linear / MIMI Studio 的完整工作台界面",
      "左右双栏代码或对话对照视图使用 SplitPane",
    ],
    whenNotToUse: [
      "营销落地页主容器不要套用 AppShell",
    ],
    props: [
      { name: "sidebar / header / inspector / children", type: "ReactNode", description: "AppShell 桌面壳层核心插槽" },
      { name: "groups", type: "SidebarNavGroup[]", required: true, description: "SidebarNav 分组与菜单项（项用 key 字段）" },
      { name: "value / onChange", type: "string / (key: string) => void", description: "当前激活导航项" },
      { name: "cols / gap", type: "1 | 2 | 3 | 4 | \"auto\" / \"sm\" | \"md\" | \"lg\"", description: "Grid 响应式列数与间距档位" },
    ],
    example: `<AppShell
  sidebar={<SidebarNav groups={groups} value={page} onChange={setPage} />}
  header={<Toolbar left={<strong>工作台</strong>} right={<Button size="sm">新建</Button>} />}
>
  <Grid cols={3} gap="md">...</Grid>
</AppShell>`,
    aiSnippet: "完整桌面应用必用 <AppShell sidebar={<SidebarNav value onChange groups />} header={<Toolbar />} />。",
    featured: true,
  },
  {
    id: "tabs",
    name: "Tabs & TabPanel",
    title: "弹性下划线/胶囊标签页",
    category: "layout",
    exports: ["Tabs", "TabPanel"],
    summary: "支持平滑 layoutId 指示器与图标徽标的页面级标签切换。",
    whenToUse: [
      "在同一页面内切换不同视图模块（例如 概览 / API / 示例）",
    ],
    whenNotToUse: [
      "表单内小型 2–3 项枚举值切换请使用 Segmented",
    ],
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", required: true, description: "当前激活标签 key" },
      { name: "options", type: "TabOption<T>[]", required: true, description: "标签项（支持 icon / badge）" },
    ],
    example: `<Tabs
  value={tab}
  onChange={setTab}
  options={[
    { value: "overview", label: "概览", icon: "overview" },
    { value: "api", label: "API", icon: "code" },
  ]}
/>`,
    aiSnippet: "<Tabs value={tab} onChange={setTab} options={[{ value, label, icon, badge }]} />。",
  },
  {
    id: "scroll-area",
    name: "ScrollArea",
    title: "悬浮滚动容器",
    category: "layout",
    exports: ["ScrollArea"],
    summary: "保留 100% 原生滚轮/触控板惯性物理的悬浮自定义滚动容器，内置主题联动拖拽式细长胶囊滚动条、轨道点击跳转与动态边缘渐隐遮罩，零布局抖动。",
    whenToUse: [
      "侧栏目录、长日志面板、代码区、横向标签带等需要精致滚动条与边缘渐隐遮罩的容器",
      "需要在深浅色与 7 套主题色下保持统一滚动条视觉与拖拽手感时使用 ScrollArea",
    ],
    whenNotToUse: [
      "整页主文档滚动直接使用浏览器默认窗口滚动（已由 theme.css 全局美化）",
      "菜单栏窄托盘等超轻量容器可直接沿用 .tray-scroll 工具类",
    ],
    props: [
      { name: "orientation", type: "\"vertical\" | \"horizontal\" | \"both\"", defaultValue: "\"vertical\"", description: "允许滚动的方向" },
      { name: "scrollbarVisibility", type: "\"auto\" | \"always\" | \"hover\" | \"never\"", defaultValue: "\"auto\"", description: "滚动条显隐策略（滚动/悬停/拖拽自动显现）" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "悬浮胶囊滚动条粗细档位" },
      { name: "fade", type: "boolean | ScrollAreaOrientation", defaultValue: "false", description: "仅在存在隐藏内容的方向启用动态边缘渐隐遮罩" },
      { name: "fadeSize", type: "number", defaultValue: "24", description: "边缘渐隐遮罩宽度/高度（px）" },
      { name: "hideDelay", type: "number", defaultValue: "900", description: "auto 模式下停止滚动后的延迟隐藏毫秒数" },
      { name: "maxHeight / maxWidth", type: "number | string", description: "滚动容器最大高度/宽度" },
      { name: "viewportRef", type: "Ref<HTMLDivElement>", description: "获取内部原生滚动视口元素引用" },
      { name: "onScrollPositionChange", type: "(pos) => void", description: "返回 scrollTop / scrollLeft / maxScrollTop / maxScrollLeft" },
    ],
    example: `<ScrollArea maxHeight={260} fade scrollbarVisibility="auto">
  <div className="space-y-2 pr-2">
    {items.map((item) => (
      <div key={item.id} className="rounded-[10px] border border-line bg-surface p-3">
        {item.label}
      </div>
    ))}
  </div>
</ScrollArea>`,
    aiSnippet: "需要精致悬浮滚动条、拖拽跳转与动态边缘渐隐时使用 <ScrollArea maxHeight={...} fade scrollbarVisibility=\"auto|always|hover\" />。",
  },

  // ——— 5. Overlays & Toast ———
  {
    id: "modal-drawer",
    name: "Modal & Drawer",
    title: "模态对话框与侧滑抽屉",
    category: "overlays",
    exports: ["Modal", "Drawer"],
    summary: "内置焦点陷阱、背景模糊遮罩、IME 安全 Escape 叠层管理与柔和弹簧进出场的对话框和抽屉。",
    whenToUse: [
      "高优先级确认、新建表单用 Modal",
      "不中断主视线的参数调整、详情查看用 Drawer",
    ],
    whenNotToUse: [
      "轻量化快捷菜单请使用 Popover",
      "禁止使用 window.alert / window.confirm",
    ],
    props: [
      { name: "open / onClose", type: "boolean / () => void", required: true, description: "控制开合" },
      { name: "title / description", type: "ReactNode", description: "标题与副标题" },
      { name: "footer", type: "ReactNode", description: "底部操作按钮区" },
      { name: "side / size", type: "DrawerSide / DrawerSize", description: "Drawer 滑出方向与宽度" },
    ],
    example: `<Modal open={open} onClose={() => setOpen(false)} title="卸载模型" footer={<Button variant="danger">确认卸载</Button>}>
  卸载将立即释放 18.4 GB 统一内存。
</Modal>`,
    aiSnippet: "居中弹窗用 <Modal open onClose title footer />；侧滑面板用 <Drawer side=\"right\" size=\"md\" />。",
  },
  {
    id: "popover-tooltip-collapsible",
    name: "Popover / Tooltip / Collapsible / Empty",
    title: "浮层菜单、提示气泡、折叠与空状态",
    category: "overlays",
    exports: ["Popover", "MenuItem", "MenuDivider", "MenuLabel", "Tooltip", "Collapsible", "Empty"],
    summary: "完整的轻交互浮层原语、高度平滑动画折叠容器与优雅的空数据占位组件。",
    whenToUse: [
      "下拉操作菜单组合 Popover + MenuItem + MenuDivider + MenuLabel",
      "AI 思考过程展开/收起非常适合使用 Collapsible",
      "列表无结果时使用 Empty 给出引导动作",
    ],
    whenNotToUse: [
      "长段重要说明不要藏在 Tooltip 里",
    ],
    props: [
      { name: "content / side", type: "ReactNode / TooltipSide", description: "Tooltip 提示内容与方位" },
      { name: "open / children", type: "boolean / ReactNode", description: "Collapsible 与 Popover 控制开关（Popover 必传 open）" },
      { name: "label (MenuItem)", type: "ReactNode", required: true, description: "菜单项显示文案（使用 label prop 而非 children）" },
      { name: "role (MenuItem)", type: "\"menuitem\" | ...", description: "位于 role=\"menu\" 菜单容器内时传 \"menuitem\" 补齐 ARIA 结构" },
      { name: "icon / title / detail / action", type: "Empty props", description: "空状态视觉、说明与主操作" },
    ],
    example: `<Tooltip content="导出诊断包" side="bottom">
  <IconButton icon="download" label="导出" />
</Tooltip>
<Popover open={open}>
  <MenuItem icon="copy" label="复制" onClick={handleCopy} />
</Popover>
<Collapsible open={showTrace}>...</Collapsible>`,
    aiSnippet: "菜单用 <Popover open><MenuItem label=\"...\" onClick /></Popover>，提示用 <Tooltip content=\"...\" />，折叠用 <Collapsible open />，空列表用 <Empty detail />。",
  },
  {
    id: "toast",
    name: "Toaster & toast",
    title: "轻量级全局通知",
    category: "overlays",
    exports: ["Toaster", "toast", "useToast"],
    summary: "支持 success / info / warning / error、附带操作按钮、悬停暂停与弹性堆叠的全局 Toast 通知系统。",
    whenToUse: [
      "保存成功、模型下载完成、复制成功等瞬时异步反馈",
    ],
    whenNotToUse: [
      "需要用户阻塞确认的危险操作请用 Modal",
    ],
    props: [
      { name: "position", type: "ToasterPosition", defaultValue: "\"bottom-right\"", description: "Toaster 停靠方位" },
      { name: "toast.success / info / warning / error / accent", type: "(title, description?) => string", description: "快捷语义通知；需附带 action 时直接调用 toast({ title, description, tone, action })" },
    ],
    example: `toast({
  title: "模型已就绪",
  description: "Qwen3-32B · 48.6 tok/s",
  tone: "good",
  action: { label: "立即对话", onClick: () => {} },
});`,
    aiSnippet: "在根组件渲染一次 <Toaster />，业务代码中调用 toast.success(title, description)。",
  },

  // ——— 6. Data Display ———
  {
    id: "status-badges",
    name: "Pill / Tag / PulseDot / Metric / Progress",
    title: "状态胶囊、标签、指标与进度条",
    category: "data-display",
    exports: ["Pill", "Tag", "PulseDot", "Metric", "Progress", "SectionHeader", "Row", "MarqueeText", "SwitcherList"],
    summary: "精确传递系统运行状态的视觉语言：语义色 Pill、呼吸脉动 PulseDot、等宽数字 Metric、流畅 Progress 以及带分组搜索的模型切换列表 SwitcherList。",
    whenToUse: [
      "引擎在线/推理中/异常状态使用 Pill tone + dot + pulse",
      "设置项单行结构使用 Row",
      "模型/工作区快速切换列表使用 SwitcherList",
    ],
    whenNotToUse: [
      "不要把 Pill 当成可点击主按钮使用",
    ],
    props: [
      { name: "tone", type: "\"neutral\" | \"accent\" | \"good\" | \"warn\" | \"bad\" | \"info\"", defaultValue: "\"neutral\"", description: "Pill 语义色调（PulseDot 用 color / active；Metric 用 deltaTone）" },
      { name: "dot / pulse", type: "boolean", description: "Pill 前置圆点与呼吸动画" },
      { name: "value / max", type: "number", description: "Progress 当前进度" },
      { name: "groups", type: "SwitcherGroup[]", description: "SwitcherList 分组数据" },
    ],
    example: `<div className="flex items-center gap-3">
  <Pill tone="good" dot pulse>运行中</Pill>
  <Tag>Q4_K_M</Tag>
  <Progress value={68} />
</div>`,
    aiSnippet: "状态用 <Pill tone=\"good|warn|bad|info|accent|neutral\" dot pulse />；设置行用 <Row title detail />；切换列表用 <SwitcherList groups />。",
  },

  // ——— 7. Motion ———
  {
    id: "motion-primitives",
    name: "Motion 组件族",
    title: "物理动效与光感交互组件",
    category: "motion",
    exports: ["Reveal", "StaggerList", "StaggerItem", "AnimatedNumber", "SpotlightCard", "Magnetic", "MorphPill", "GlowFrame", "StreamingText"],
    summary: "9 个即插即用的精致动效组件：入场渐显、错峰列表、滚动数字、鼠标聚光卡片、磁性吸附按钮、形态胶囊、旋转流光边框与打字机流式文本。",
    whenToUse: [
      "Hero/展示区块使用 Reveal + StaggerList + Magnetic",
      "KPI 数值变化使用 AnimatedNumber 营造真实读数质感",
      "AI 回答逐字渲染使用 StreamingText",
      "需要极高辨识度的激活容器使用 GlowFrame",
    ],
    whenNotToUse: [
      "高频数据表格每行不要包裹 SpotlightCard 或 GlowFrame，保持克制高级",
    ],
    props: [
      { name: "direction", type: "\"up\" | \"down\" | \"left\" | \"right\" | \"none\"", defaultValue: "\"up\"", description: "Reveal 入场方向" },
      { name: "value / decimals", type: "number", description: "AnimatedNumber 目标值与小数位" },
      { name: "active / radius", type: "boolean / number", description: "GlowFrame 是否启用旋转流光及圆角" },
      { name: "active / speedMs", type: "boolean / number", description: "StreamingText 是否启用流式打字机及速率" },
    ],
    example: `<GlowFrame active radius={18} innerClassName="rounded-[17px] bg-surface p-5">
  <SpotlightCard className="p-4">
    <AnimatedNumber value={48.6} decimals={1} /> tok/s
  </SpotlightCard>
</GlowFrame>`,
    aiSnippet: "动效展示优先使用 <Reveal> / <StaggerList> / <SpotlightCard> / <GlowFrame> / <AnimatedNumber> / <Magnetic> / <StreamingText>。",
    featured: true,
  },

  // ——— 8. AI & Composer ———
  {
    id: "composer",
    name: "Composer 对话输入组件族",
    title: "多态流光 AI 对话输入框",
    category: "ai",
    exports: ["Composer", "SendButton", "AttachButton", "VoiceButton", "ComposerToggle", "ComposerAction", "PermissionPicker", "ReasoningPicker", "ModelTrigger", "AttachmentChip"],
    summary: "专为现代本地 AI 产品打造的旗舰输入系统：采用 Ghost-first 无框幽灵工具栏与克制着墨激活态，内置 4 种流光模式、拖拽上传蒙层、附件缩略/预览芯片、多态发送停止按钮、统一工具栏动作触发器、会话权限级别选择器、语音波纹态、思考深度选择器与模型触发器。",
    whenToUse: [
      "任何 AI 对话、Agent 指令或 Prompt 输入界面",
      "AttachmentChip 支持 thumbnail 图片URL 或自定义 preview 节点",
      "工具栏图标按钮（工具/操作）与上下文下拉触发器（工作区/角色）使用 ComposerAction",
      "会话权限级别切换（只读规划 / 默认确认 / 自动编辑 / 完全放行）使用 PermissionPicker",
    ],
    whenNotToUse: [
      "普通搜索框请用 SearchInput，不要用 Composer",
    ],
    props: [
      { name: "glow", type: "\"always\" | \"active\" | \"streaming\" | \"off\"", defaultValue: "\"always\"", description: "边框流光模式" },
      { name: "streaming", type: "boolean", defaultValue: "false", description: "流式生成中加强边框流光提示" },
      { name: "attachments / left / right", type: "ReactNode", description: "附件条与工具栏左右插槽" },
      { name: "size (Composer 子控件)", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "统一高度口径：sm=28px、md=30px（SendButton 另支持 lg=34px），AttachButton / VoiceButton / ComposerToggle / ComposerAction / PermissionPicker / ModelTrigger / ReasoningPicker / SendButton 同档严格等高" },
      { name: "ComposerAction", type: "{ icon?, leading?, label?, chevron?, open?, active?, badge?, tooltip?, hasPopup? }", description: "统一幽灵工具栏图标按钮或上下文下拉触发器（如工作目录选择、角色切换）；icon-only 可访问名回落 tooltip，chevron 弹层角色可用 hasPopup 定制（默认 \"listbox\"）" },
      { name: "PermissionPicker", type: "{ value, options, onChange, showLabel?, chevron?, title?, direction?, align?, size? }", description: "会话权限级别选择器（默认图标态 + 上弹 Popover），选项支持 icon / tone (\"neutral\" | \"info\" | \"good\" | \"accent\" | \"warn\" | \"bad\") / badge / description；弹层支持 ↑/↓/Home/End 键盘导航，选择或 Esc 关闭后焦点还焦触发器" },
      { name: "state (SendButton)", type: "\"idle\" | \"ready\" | \"streaming\" | \"loading\"", defaultValue: "\"ready\"", description: "发送/停止按钮四态状态机" },
      { name: "state (VoiceButton)", type: "\"idle\" | \"listening\" | \"processing\"", defaultValue: "\"idle\"", description: "语音输入三态" },
      { name: "icon (ReasoningPicker)", type: "IconName", defaultValue: "\"spark\"", description: "思考强度图标名称，默认使用 spark 星芒图标，随档位 0–4 从轮廓星芒渐进点亮至极高多星芒（sparkles）" },
      { name: "align (ReasoningPicker)", type: "\"left\" | \"right\"", defaultValue: "\"right\"", description: "弹层水平对齐方向；放入 Composer.left 时推荐传 \"left\" 避免溢出容器左边缘" },
      { name: "options (ReasoningPicker)", type: "ReasoningOption<T>[]", description: "支持 value / label / description / level (0–4 思考图标点亮等级，level=4 叠加微星)" },
    ],
    example: `<Composer
  glow="streaming"
  streaming={busy}
  attachments={<AttachmentChip name="spec.pdf" kind="file" onRemove={() => {}} />}
  left={
    <>
      <AttachButton />
      <PermissionPicker value={perm} onChange={setPerm} options={permOpts} title="会话权限级别" />
      <ComposerAction icon="folder" label="workspace" chevron open={wsOpen} active onClick={() => setWsOpen((v) => !v)} />
      <ComposerToggle icon="speaker" label="语音" active={voice} onChange={setVoice} />
    </>
  }
  right={
    <>
      <ModelTrigger name="Qwen3.6-35B-A3B" badge="4bit" onClick={() => setPickerOpen(true)} />
      <ReasoningPicker value={r} onChange={setR} options={opts} />
      <SendButton state={busy ? "streaming" : "ready"} />
    </>
  }
>
  <textarea rows={2} placeholder="输入指令…" className="w-full resize-none bg-transparent outline-none" />
</Composer>`,
    aiSnippet: "AI 输入区必用 <Composer attachments left right>：工具栏遵循 Ghost-first 极简幽灵风（sm=28px / md=30px，仅 SendButton 保持圆形主锚点）；left 放 AttachButton / PermissionPicker（会话权限级别选择器）/ ComposerAction（目录·角色下拉触发器）/ ComposerToggle / VoiceButton；right 放 ModelTrigger + ReasoningPicker（spark 星芒图标 5 档，align 默认 right）+ SendButton。",
    featured: true,
  },
  {
    id: "chat-sidebar",
    name: "ChatSidebar 对话侧边栏组件族",
    title: "沉浸推开式会话与工作区侧边栏",
    category: "ai",
    exports: [
      "ChatSidebarLayout",
      "ChatSidebarFloatingTrigger",
      "ChatSidebar",
      "ChatSessionGroup",
      "ChatSessionItem",
      "getHighestSessionStatus",
    ],
    summary: "面向 AI 对话与 Agent 工作台的左侧会话侧边栏组件族：默认收起沉浸优先，展开时平滑推开对话区（窄容器自动降级 Overlay 抽屉），支持拖拽调宽、收起态聚合状态徽点、时间/工作区双分组、内联搜索筛选、5 态实时状态反馈、行内原地重命名及 Portal 玻璃操作菜单（含二次点击防误删）。",
    whenToUse: [
      "AI 对话页或 Agent 编码工作台的左侧会话历史与工作区列表",
      "希望默认收起保持画布沉浸，并能在收起态感知后台运行中/待确认/未读任务",
      "需要单行紧凑会话项、原地重命名（双击 / F2 / 菜单）、置顶、搜索筛选与拖拽调宽",
    ],
    whenNotToUse: [
      "应用级静态页面导航（如概览/模型/设置）请使用 AppShell + SidebarNav",
      "设置页左侧多分区菜单请使用 SidebarNav",
    ],
    pitfalls: [
      "Portal 操作菜单自动挂载到 document.body，避免被 ScrollArea 裁剪",
      "行内原地重命名与搜索框 Escape 均已内置 IME 组词保护，严禁外层强行抢占 Esc",
      "容器宽度判定依赖 ResizeObserver 而非 window.innerWidth，确保在模拟窗/分栏中也能正确降级为 Overlay 抽屉",
    ],
    props: [
      { name: "open / onOpenChange", type: "boolean / (open: boolean) => void", required: true, description: "ChatSidebarLayout 控制展开/收起状态（推荐默认 false 沉浸优先）" },
      { name: "resizable / defaultWidth / minWidth / maxWidth", type: "boolean / number", defaultValue: "true / 264 / 220 / 340", description: "默认开启右缘拖拽调宽，双击分隔条重置" },
      { name: "overlayBreakpoint", type: "number", defaultValue: "640", description: "容器宽度小于该值时自动降级为带遮罩的 Overlay 左抽屉" },
      { name: "orientation (ChatSidebarFloatingTrigger)", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: "收起态左上角悬浮双键排布方向（默认横向）" },
      { name: "statusSummary (ChatSidebarFloatingTrigger)", type: "ChatSidebarStatusSummary", description: "聚合后台会话状态（needsApproval / running / error / unread）并透出徽点与提示" },
      { name: "variant (ChatSessionGroup)", type: "\"section\" | \"workspace\"", defaultValue: "\"section\"", description: "时间/置顶分组或带文件夹与快捷新建的工作区折叠分组" },
      { name: "collapsedStatus / collapsedCount", type: "ChatSessionStatus / number", description: "分组折叠后在分组头右侧透出的最高优先级状态微点与数量" },
      { name: "status (ChatSessionItem)", type: "\"idle\" | \"running\" | \"needsApproval\" | \"unread\" | \"error\"", defaultValue: "\"idle\"", description: "单行 32px 会话项的 5 态实时状态反馈" },
      { name: "onRename / confirmDelete", type: "(nextTitle: string) => void / boolean", defaultValue: "— / true", description: "传入 onRename 即启用双击/F2/菜单原地重命名；confirmDelete 默认开启菜单内二次点击防误删" },
    ],
    example: `<ChatSidebarLayout
  open={open}
  onOpenChange={setOpen}
  floatingTrigger={
    <ChatSidebarFloatingTrigger
      onOpen={() => setOpen(true)}
      onNewChat={handleNew}
      statusSummary={{ needsApproval: 1, running: 1 }}
    />
  }
  sidebar={
    <ChatSidebar
      onClose={() => setOpen(false)}
      onNewChat={handleNew}
      searchValue={query}
      onSearchChange={setQuery}
      filter={filter}
      onFilterChange={setFilter}
      filterCounts={counts}
    >
      <ChatSessionGroup id="ws-midou" title="midou-ui" variant="workspace" onNewInGroup={() => handleNew("midou-ui")}>
        <ChatSessionItem id="s1" title="侧边栏组件设计" active status="running" meta="刚刚" onSelect={...} onRename={...} onTogglePin={...} onDelete={...} />
      </ChatSessionGroup>
    </ChatSidebar>
  }
>
  {/* 主对话画布 */}
</ChatSidebarLayout>`,
    aiSnippet: "对话页左侧会话栏必用 <ChatSidebarLayout open onOpenChange floatingTrigger={<ChatSidebarFloatingTrigger />} sidebar={<ChatSidebar>...</ChatSidebar>}> 组合 ChatSessionGroup（variant=\"section|workspace\"）与 ChatSessionItem（status 5 态 + onRename 原地重命名 + Portal 菜单二次确认删除）。默认横向双键悬浮锚点与可拖拽调宽（220–340px）。",
    featured: true,
  },
  {
    id: "ai-indicators",
    name: "ThinkingIndicator / ResourceMeter / Sparkline",
    title: "AI 推理指示与资源条",
    category: "ai",
    exports: ["ThinkingIndicator", "ResourceMeter", "Sparkline"],
    summary: "orbital / wave / shimmer 三种精致思考动画、多段显存/上下文占用条 ResourceMeter 与迷你趋势折线 Sparkline。",
    whenToUse: [
      "模型首字输出前（TTFT 期间）展示 ThinkingIndicator",
      "显存/上下文窗口多段拆分占用使用 ResourceMeter",
      "卡片内紧凑趋势用 Sparkline",
    ],
    whenNotToUse: [
      "带坐标轴与交互 tooltip 的完整图表请使用 AreaChart",
    ],
    props: [
      { name: "variant", type: "\"orbital\" | \"wave\" | \"shimmer\"", defaultValue: "\"orbital\"", description: "ThinkingIndicator 动效风格" },
      { name: "segments / total / unit", type: "ResourceSegment[] / number / string", description: "ResourceMeter 分段占用（每段需含 key / label / value / color?）" },
      { name: "data / color", type: "number[] / string", description: "Sparkline 数值序列与颜色" },
    ],
    example: `<ThinkingIndicator variant="orbital" label="正在思考…" />
<ResourceMeter total={64} unit="GB" segments={[{ key: "weights", label: "权重", value: 22 }, { key: "kv", label: "KV", value: 8 }]} />`,
    aiSnippet: "思考态用 <ThinkingIndicator variant=\"orbital|wave|shimmer\" />；显存分段用 <ResourceMeter />；迷你曲线用 <Sparkline />。",
  },

  // ——— 9. Charts ———
  {
    id: "charts",
    name: "Charts 数据图表族",
    title: "零依赖 SVG 物理动效图表",
    category: "charts",
    exports: ["AreaChart", "BarChart", "DonutChart", "RadialGauge", "MiniRing", "HeatmapChart"],
    summary: "纯 SVG + 统一弹簧曲线渲染的 6 种核心图表，内置悬停交互游标、图例与主题色自动同步，支持 height=\"auto\" 弹性填充容器。",
    whenToUse: [
      "时间序列趋势使用 AreaChart",
      "多模型/分类对比使用 BarChart（支持堆叠）",
      "显存/存储构成占比使用 DonutChart",
      "GPU 利用率/温度使用 RadialGauge 或紧凑 MiniRing",
      "活跃度/请求分布使用 HeatmapChart",
    ],
    whenNotToUse: [
      "不要为了基础仪表盘再额外引入几十上百 KB 的第三方图表库",
    ],
    props: [
      { name: "labels / series", type: "string[] / ChartSeries[]", required: true, description: "AreaChart / BarChart 核心数据" },
      { name: "height", type: "number | \"auto\"", defaultValue: "210", description: "传 \"auto\" 可弹性撑满卡片剩余高度" },
      { name: "data (DonutChart)", type: "DonutSlice[]", required: true, description: "扇区列表" },
      { name: "arc (RadialGauge)", type: "\"ring\" | \"semi\"", defaultValue: "\"ring\"", description: "完整圆环或半圆仪表" },
      { name: "tone (Gauge)", type: "\"accent\" | \"good\" | \"warn\" | \"bad\" | \"auto\"", defaultValue: "\"auto\"", description: "auto 根据阈值自动着色" },
    ],
    example: `<AreaChart
  labels={["08:00", "12:00", "16:00", "20:00"]}
  series={[{ key: "tps", label: "tok/s", data: [64, 152, 204, 138] }]}
  height={200}
/>`,
    aiSnippet: "图表直接使用 AreaChart / BarChart / DonutChart / RadialGauge / MiniRing / HeatmapChart，零额外依赖。",
    featured: true,
  },

  // ——— 10. MenuBar Tray ———
  {
    id: "menubar-tray",
    name: "MenuBar 托盘浮窗族",
    title: "macOS / Tauri 菜单栏状态面板",
    category: "menubar",
    exports: ["MenuBarPanel", "TrayHeader", "TrayActionGrid", "TrayActionButton", "TrayTrendCard", "TrayMetricTile", "TraySessionList", "TraySessionRow"],
    summary: "针对桌面常驻菜单栏浮窗深度打磨的 8 组件体系，支持可选流光边框、动态宽度、实时趋势卡、紧凑微环指标砖与可展开活跃会话列表。",
    whenToUse: [
      "macOS / Tauri / Electron 菜单栏点击弹出的系统状态面板",
    ],
    whenNotToUse: [
      "主应用整页布局请使用 AppShell，不要使用 MenuBarPanel",
    ],
    props: [
      { name: "width / maxHeight", type: "number | string", defaultValue: "372", description: "浮窗宽度与最大滚动高度" },
      { name: "caret / glow / open", type: "boolean", description: "顶部三角尖角、流光边框、开合动画" },
      { name: "cols (TrayActionGrid)", type: "2 | 3", defaultValue: "2", description: "快捷动作网格列数" },
      { name: "ring (TrayMetricTile)", type: "{ value: number; max?: number; tone?: GaugeTone; label?: ReactNode; muted?: boolean }", description: "指标砖内置迷你圆环配置对象" },
      { name: "maxVisible / fill (TraySessionList)", type: "number / boolean", description: "超过阈值自动折叠并显示展开按钮" },
    ],
    example: `<MenuBarPanel width={372} glow>
  <TrayHeader title="MIMI Engine" status="运行中" statusTone="good" />
  <TrayActionGrid cols={3}>
    <TrayActionButton icon="chat" label="新对话" variant="accent" />
    <TrayActionButton icon="refresh" label="重启" />
    <TrayActionButton icon="settings" label="设置" />
  </TrayActionGrid>
  <TrayTrendCard title="实时吞吐" value={48.6} unit="tok/s" data={[22, 34, 48, 42, 49]} />
</MenuBarPanel>`,
    aiSnippet: "菜单栏托盘弹窗必用 MenuBarPanel + TrayHeader + TrayActionGrid + TrayTrendCard + TrayMetricTile + TraySessionList。",
    featured: true,
  },
] as const;
