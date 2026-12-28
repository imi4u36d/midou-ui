// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { AccentPresetMeta, CategoryMeta, SpringDoc, TokenDoc } from "./types.ts";

export const CATEGORIES: readonly CategoryMeta[] = [
  {
    id: "foundations",
    label: "基础原子",
    enLabel: "Foundations",
    icon: "spark",
    description: "按钮、图标、快捷键键帽、分隔线与骨架屏等高频基础组件。",
  },
  {
    id: "forms",
    label: "表单输入",
    enLabel: "Forms",
    icon: "sliders",
    description: "输入框、多行文本、下拉选择、开关、复选框、滑块与分段控制。",
  },
  {
    id: "layout",
    label: "布局与导航",
    enLabel: "Layout & Nav",
    icon: "layers",
    description: "卡片、标签页、侧栏导航、工具栏、应用骨架、分栏、网格与滚动容器。",
  },
  {
    id: "data-display",
    label: "数据展示",
    enLabel: "Data Display",
    icon: "gauge",
    description: "状态胶囊、标签、指标读数、进度条、设置行、切换列表与空状态。",
  },
  {
    id: "overlays",
    label: "浮层与反馈",
    enLabel: "Overlays & Feedback",
    icon: "command",
    description: "弹窗、抽屉、浮层菜单、提示气泡、折叠面板、横幅、通知与加载态。",
  },
  {
    id: "charts",
    label: "数据图表",
    enLabel: "Charts",
    icon: "pulse",
    description: "零依赖纯 SVG 面积图、柱状图、环形图、仪表盘、微折线与热力矩阵。",
  },
  {
    id: "theme-motion",
    label: "主题与动效",
    enLabel: "Theme & Motion",
    icon: "palette",
    description: "Provider、7 套强调色、物理弹簧常量、动效容器与通用交互 Hooks。",
  },
] as const;

export const ACCENT_PRESET_DOCS: readonly AccentPresetMeta[] = [
  { id: "ember", label: "琥珀", enLabel: "Ember", swatchLight: "#ea580c", swatchDark: "#fb923c", mood: "默认暖琥珀，清晰克制且具辨识度" },
  { id: "cobalt", label: "钴蓝", enLabel: "Cobalt", swatchLight: "#2563eb", swatchDark: "#60a5fa", mood: "冷静理性，适合控制台、表单与文档站" },
  { id: "emerald", label: "翡翠", enLabel: "Emerald", swatchLight: "#059669", swatchDark: "#34d399", mood: "稳定清爽，适合监控大盘与状态面板" },
  { id: "violet", label: "靛紫", enLabel: "Violet", swatchLight: "#7c3aed", swatchDark: "#a78bfa", mood: "富有创造力，适合效率与创作类工具" },
  { id: "rose", label: "玫瑰", enLabel: "Rose", swatchLight: "#e11d48", swatchDark: "#fb7185", mood: "鲜明活力，适合高辨识度品牌主题" },
  { id: "cyan", label: "冰青", enLabel: "Cyan", swatchLight: "#0891b2", swatchDark: "#22d3ee", mood: "通透利落，适合遥测分析与数据界面" },
  { id: "graphite", label: "石墨", enLabel: "Graphite", swatchLight: "#27272a", swatchDark: "#e4e4e7", mood: "极简中性黑白灰，突出内容与排版" },
] as const;

export const TOKEN_DOCS: readonly TokenDoc[] = [
  { name: "--canvas", tailwindClass: "bg-canvas", group: "surface", lightValue: "#f7f7f8", darkValue: "#101012", usage: "页面最底层画布背景" },
  { name: "--surface", tailwindClass: "bg-surface", group: "surface", lightValue: "#ffffff", darkValue: "#17171a", usage: "主卡片、侧栏、面板标准表面" },
  { name: "--raised", tailwindClass: "bg-raised", group: "surface", lightValue: "#ffffff", darkValue: "#202024", usage: "抬升浮层、Popover、悬停卡片表面" },
  { name: "--well", tailwindClass: "bg-well", group: "surface", lightValue: "#f0f0f2", darkValue: "#131316", usage: "内凹凹槽、输入框底色、分段槽底色" },
  { name: "--ink", tailwindClass: "text-ink", group: "ink", lightValue: "#141416", darkValue: "#f4f4f6", usage: "一级主文字、标题、高对比数值" },
  { name: "--ink2", tailwindClass: "text-ink2", group: "ink", lightValue: "#52525b", darkValue: "#a8a8b3", usage: "二级正文、标签说明、默认图标色" },
  { name: "--ink3", tailwindClass: "text-ink3", group: "ink", lightValue: "#8a8a94", darkValue: "#72727e", usage: "三级辅助信息、占位符、时间戳" },
  { name: "--line", tailwindClass: "border-line", group: "border", lightValue: "rgba(0,0,0,0.075)", darkValue: "rgba(255,255,255,0.08)", usage: "常规微边框与分割线" },
  { name: "--line-strong", tailwindClass: "border-line-strong", group: "border", lightValue: "rgba(0,0,0,0.14)", darkValue: "rgba(255,255,255,0.15)", usage: "强边框、次按钮与输入框默认描边" },
  { name: "--accent", tailwindClass: "text-accent", group: "accent", lightValue: "#c2410c", darkValue: "#fb923c", usage: "强调文字与图标色（随 data-accent 变化）" },
  { name: "--accent-fill", tailwindClass: "bg-accent-fill", group: "accent", lightValue: "#f97316", darkValue: "#f97316", usage: "强调色填充主面（开关、进度条、主按钮）" },
  { name: "--accent-soft", tailwindClass: "bg-accent-soft", group: "accent", lightValue: "color-mix(14%)", darkValue: "color-mix(18%)", usage: "柔和强调底色（选中项、soft 按钮）" },
  { name: "--accent-line", tailwindClass: "border-accent-line", group: "accent", lightValue: "color-mix(34%)", darkValue: "color-mix(42%)", usage: "柔和强调描边" },
  { name: "--accent-ring", tailwindClass: "ring-accent-ring", group: "accent", lightValue: "color-mix(28%)", darkValue: "color-mix(34%)", usage: "键盘聚焦光环" },
  { name: "--on-accent", tailwindClass: "text-on-accent", group: "accent", lightValue: "#ffffff", darkValue: "#1a0f08", usage: "主强调色按钮上的前景色（自动 WCAG 校准）" },
  { name: "--good", tailwindClass: "text-good", group: "semantic", lightValue: "#16a34a", darkValue: "#4ade80", usage: "成功、在线、健康状态" },
  { name: "--warn", tailwindClass: "text-warn", group: "semantic", lightValue: "#d97706", darkValue: "#fbbf24", usage: "警告、高负载、降级状态" },
  { name: "--bad", tailwindClass: "text-bad", group: "semantic", lightValue: "#dc2626", darkValue: "#f87171", usage: "错误、离线、危险操作" },
  { name: "--info", tailwindClass: "text-info", group: "semantic", lightValue: "#2563eb", darkValue: "#60a5fa", usage: "提示信息、进行中状态" },
  { name: "--shadow-card", group: "shadow", lightValue: "无（平面边框）", darkValue: "顶部内高光", usage: "卡片层次（边框 + 内高光）" },
  { name: "--shadow-control", group: "shadow", lightValue: "无（平面控件）", darkValue: "顶部内高光", usage: "次按钮与滑块手柄内高光" },
  { name: "--shadow-float", group: "shadow", lightValue: "无（边框分层）", darkValue: "顶部内高光", usage: "Modal、Popover、Drawer 内高光" },
  { name: "--radius-card", tailwindClass: "rounded-card", group: "radius", lightValue: "14px", darkValue: "14px", usage: "卡片级统一圆角口径" },
] as const;

export const SPRING_DOCS: readonly SpringDoc[] = [
  {
    name: "tactile",
    stiffness: 560,
    damping: 34,
    mass: 0.7,
    usage: "按钮与微交互按压回弹，干脆利落不拖沓",
    components: ["Button", "IconButton", "MenuItem", "Segmented"],
  },
  {
    name: "snappy",
    stiffness: 520,
    damping: 32,
    mass: 0.8,
    usage: "开关、勾选、徽章与图标状态瞬时切换",
    components: ["Switch", "Checkbox", "Slider", "SearchInput"],
  },
  {
    name: "smooth",
    stiffness: 420,
    damping: 34,
    mass: 0.9,
    usage: "共享 layoutId 滑动指示器与胶囊切换",
    components: ["Tabs", "Segmented", "SidebarNav", "AccentPicker", "SwitcherList"],
  },
  {
    name: "popover",
    stiffness: 480,
    damping: 32,
    mass: 0.75,
    usage: "下拉菜单、Tooltip、上下文浮层进出场",
    components: ["Popover", "Tooltip", "Select", "Toast"],
  },
  {
    name: "gentle",
    stiffness: 320,
    damping: 30,
    mass: 0.95,
    usage: "模态框、抽屉、高度折叠与卡片展开过渡",
    components: ["Modal", "Drawer", "Collapsible", "Reveal", "Empty"],
  },
  {
    name: "bouncy",
    stiffness: 460,
    damping: 22,
    mass: 0.7,
    usage: "复制成功、完成确认等少量点缀性回弹",
    components: ["CopyButton", "MorphPill"],
  },
] as const;
