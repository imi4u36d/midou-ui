// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { ComponentDoc } from "./types.ts";

export const COMPONENTS: readonly ComponentDoc[] = [
  // ——— 1. Foundations 基础原子 ———
  {
    id: "button",
    name: "Button",
    title: "按钮与复制动作",
    category: "foundations",
    exports: ["Button", "IconButton", "CopyButton"],
    tags: ["纯文字", "图标+文字", "纯图标", "右图标", "outline", "加载态", "胶囊", "通栏", "复制"],
    summary: "支持纯文字、左图标+文字、右图标+文字、纯图标（自动方形）、6 种语义变体、4 档尺寸及加载态的通用按钮族。",
    whenToUse: [
      "页面主操作使用 variant=\"primary\"，次操作使用 secondary / outline / soft",
      "工具栏轻量操作使用 ghost；删除等高危操作使用 danger",
      "纯图标操作优先使用 IconButton 并提供无障碍 label（直接传无 children 的 Button 也会自动变方形）",
      "复制文本/命令/代码使用 CopyButton，支持纯图标与带文案两种形态",
    ],
    whenNotToUse: [
      "不要在表单或工具栏内手写裸 <button>",
      "页面视图切换不要用 Button 模拟激活态，请使用 Segmented 或 Tabs",
    ],
    props: [
      { name: "variant", type: "\"primary\" | \"secondary\" | \"soft\" | \"outline\" | \"ghost\" | \"danger\"", defaultValue: "\"secondary\"", description: "视觉语义层级" },
      { name: "size", type: "\"xs\" | \"sm\" | \"md\" | \"lg\" | \"iconXs\" | \"iconSm\" | \"iconMd\" | \"icon\" | \"iconLg\"", defaultValue: "\"md\"", description: "高度档位（xs=26 / sm=30 / md=34 / lg=40px）；icon* 为对应方形尺寸" },
      { name: "icon", type: "IconName", description: "前置语义图标（无 children 时自动转为方形纯图标按钮）" },
      { name: "iconRight", type: "IconName", description: "后置语义图标（如箭头、外链、下拉箭头）" },
      { name: "iconWeight", type: "IconWeight", description: "覆盖按钮内图标字重（例如工具栏统一 regular）" },
      { name: "loading / loadingText", type: "boolean / ReactNode", defaultValue: "false", description: "显示旋转 Spinner 并自动禁用；loadingText 可选替换加载中文案" },
      { name: "pill", type: "boolean", defaultValue: "false", description: "胶囊圆角外观" },
      { name: "fullWidth", type: "boolean", defaultValue: "false", description: "撑满父容器宽度" },
      { name: "active", type: "boolean", defaultValue: "false", description: "导航/筛选激活态（ghost→浅底、outline/secondary→强调浅底描边、soft→加深强调底）" },
      { name: "badge", type: "ReactNode", description: "紧随文案后的计数或角标（如分类数量）" },
      { name: "href / target / rel", type: "string", description: "传入 href 时渲染为语义 <a> 标签并自动过滤 button 专属属性" },
      { name: "label (IconButton)", type: "string", required: true, description: "纯图标按钮无障碍名称与 title 提示" },
      { name: "text / label / copiedLabel / variant (CopyButton)", type: "string / string / string / ButtonVariant", defaultValue: "\"ghost\"", description: "待复制文本、按钮文案、成功文案与按钮变体" },
    ],
    example: `<div className="flex flex-wrap items-center gap-2">
  <Button variant="primary">纯文字</Button>
  <Button variant="soft" icon="plus">左图标</Button>
  <Button variant="outline" iconRight="chevronRight">右图标</Button>
  <Button variant="secondary" icon="search" aria-label="搜索" />
  <IconButton icon="settings" label="设置" />
  <Button variant="primary" loading loadingText="保存中…" />
  <CopyButton text="npm i midou-ui" size="sm" label="复制" copiedLabel="已复制" />
</div>`,
    aiSnippet: "<Button variant=\"primary|secondary|soft|outline|ghost|danger\" size=\"xs|sm|md|lg\" icon iconRight iconWeight loading loadingText pill fullWidth />；纯图标用 <IconButton icon label />；复制用 <CopyButton text variant size />。",
    featured: true,
  },
  {
    id: "icon",
    name: "Icon",
    title: "语义图标",
    category: "foundations",
    exports: ["Icon", "ICON_NAMES"],
    tags: ["81 枚", "自研图标集", "字重切换", "fill 实心"],
    summary: "内置 81 枚自研精工几何线性图标（20×20 光学网格、currentColor 描边），全局响应 MidouProvider 的 iconWeight，并为播放、心形、星芒等提供 fill 实心字形。",
    whenToUse: [
      "界面中所有图标统一使用 <Icon name=\"...\" />",
      "构建图标列表时遍历导出的 ICON_NAMES 数组",
    ],
    whenNotToUse: [
      "不要编造不在 ICON_NAMES 内的图标名",
      "避免混装其他图标库造成笔画粗细不统一",
    ],
    props: [
      { name: "name", type: "IconName", required: true, description: "81 枚合法语义图标名之一" },
      { name: "size", type: "number", defaultValue: "16", description: "图标像素尺寸" },
      { name: "weight", type: "IconWeight", description: "覆盖全局字重（thin / light / regular / bold / fill / duotone）" },
      { name: "className", type: "string", description: "颜色与布局类，继承 currentColor" },
    ],
    example: `<div className="flex items-center gap-3 text-ink2">
  <Icon name="sparkles" size={18} className="text-accent" />
  <Icon name="settings" size={18} weight="regular" />
  <Icon name="checkCircle" size={18} weight="fill" />
</div>`,
    aiSnippet: "<Icon name=\"...\" size={16} weight=\"regular|duotone|bold|fill\" /> — 仅使用 ICON_NAMES 中的 81 个合法名称。",
  },
  {
    id: "kbd",
    name: "Kbd",
    title: "快捷键键帽",
    category: "foundations",
    exports: ["Kbd"],
    tags: ["组合键", "键帽", "xs", "sm"],
    summary: "清晰呈现 macOS / 桌面风格快捷键与组合键提示。",
    whenToUse: [
      "搜索框右侧、菜单项、Tooltip 或设置行标注快捷键",
    ],
    whenNotToUse: [
      "不要用普通方括号文本 \"[Cmd+K]\" 代替 Kbd",
    ],
    props: [
      { name: "keys", type: "string[]", description: "组合键数组，如 [\"⌘\", \"K\"]" },
      { name: "size", type: "\"xs\" | \"sm\"", defaultValue: "\"sm\"", description: "键帽尺寸" },
      { name: "children", type: "ReactNode", description: "单个按键文本" },
    ],
    example: `<div className="flex items-center gap-3">
  <Kbd keys={["⌘", "K"]} />
  <Kbd keys={["⌘", "⇧", "P"]} size="xs" />
  <Kbd>ESC</Kbd>
</div>`,
    aiSnippet: "<Kbd keys={[\"⌘\", \"K\"]} size=\"xs|sm\" />。",
  },
  {
    id: "divider",
    name: "Divider",
    title: "分隔线",
    category: "foundations",
    exports: ["Divider"],
    tags: ["水平", "垂直", "虚线", "分段标签"],
    summary: "支持水平/垂直方向、实线/虚线样式，以及左/中/右对齐说明标签的轻量分隔原语。",
    whenToUse: [
      "分隔表单区块、工具栏按钮组或菜单内容",
      "用 label 在分隔线上标注简洁的分组词（如“或者”）",
    ],
    whenNotToUse: [
      "不要在多层 Card 内部堆叠过密分隔线，优先使用留白",
    ],
    props: [
      { name: "orientation", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: "分隔线方向" },
      { name: "variant", type: "\"solid\" | \"dashed\"", defaultValue: "\"solid\"", description: "实线或虚线" },
      { name: "label", type: "ReactNode", description: "水平分隔线上的说明文案" },
      { name: "labelAlign", type: "\"left\" | \"center\" | \"right\"", defaultValue: "\"center\"", description: "说明文案水平对齐方式" },
    ],
    example: `<div className="space-y-4">
  <Divider />
  <Divider variant="dashed" label="高级选项" labelAlign="left" />
  <div className="flex items-center gap-3">
    <span>左</span><Divider orientation="vertical" /><span>右</span>
  </div>
</div>`,
    aiSnippet: "<Divider orientation=\"horizontal|vertical\" variant=\"solid|dashed\" label=\"...\" labelAlign=\"left|center|right\" />。",
  },
  {
    id: "skeleton",
    name: "Skeleton",
    title: "骨架屏",
    category: "foundations",
    exports: ["Skeleton"],
    tags: ["文本", "矩形", "圆形", "多行", "静态"],
    summary: "用于数据加载阶段的占位轮廓，支持文本多行、矩形、圆形以及扫光动画开关。",
    whenToUse: [
      "列表、卡片或详情首屏数据返回前维持布局稳定",
    ],
    whenNotToUse: [
      "按钮点击提交的短时等待请使用 Button loading",
    ],
    props: [
      { name: "variant", type: "\"text\" | \"rect\" | \"circle\"", defaultValue: "\"rect\"", description: "骨架形状" },
      { name: "lines", type: "number", defaultValue: "1", description: "text 模式下渲染行数" },
      { name: "width / height", type: "number | string", description: "自定义尺寸" },
      { name: "animated", type: "boolean", defaultValue: "true", description: "是否启用扫光动画" },
    ],
    example: `<div className="flex items-start gap-3">
  <Skeleton variant="circle" width={36} height={36} />
  <Skeleton variant="text" lines={3} className="flex-1" />
</div>`,
    aiSnippet: "<Skeleton variant=\"text|rect|circle\" lines={3} animated={true} />。",
  },

  // ——— 2. Forms 表单输入 ———
  {
    id: "input",
    name: "Input & SearchInput",
    title: "单行输入、搜索框与字段容器",
    category: "forms",
    exports: ["Input", "SearchInput", "Field"],
    tags: ["4 尺寸", "前置图标", "前后缀", "可清空", "幽灵态", "快捷键", "水平表单"],
    summary: "覆盖基础文本输入、前后置饰件、一键清空、无框 ghost 模式、带快捷键搜索框与支持必填/说明/横向布局的 Field 容器。",
    whenToUse: [
      "常规表单用 Field 包裹 Input，统一处理 label、required、hint、description 与 error",
      "工具栏过滤或全局搜索用 SearchInput，支持快捷键提示与 loading 指示",
    ],
    whenNotToUse: [
      "多行文本输入请使用 Textarea",
    ],
    props: [
      { name: "size (Input)", type: "\"xs\" | \"sm\" | \"md\" | \"lg\" | number", defaultValue: "\"md\"", description: "视觉高度档位（28/30/34/40px）；数字透传原生 size" },
      { name: "variant (Input)", type: "\"default\" | \"ghost\"", defaultValue: "\"default\"", description: "常规内凹输入框或无边框幽灵输入框" },
      { name: "icon / leading / trailing", type: "IconName / ReactNode / ReactNode", description: "前置图标或自定义前后缀内容（如域名、单位、按钮）" },
      { name: "clearable / onClear", type: "boolean / () => void", defaultValue: "false", description: "有值时显示清空按钮（非受控模式清空会派发 input 事件）" },
      { name: "className / containerClassName / inputClassName", type: "string", description: "className 与 containerClassName 作用于根节点；inputClassName 作用于内部 <input>" },
      { name: "shortcut / loading (SearchInput)", type: "string[] / boolean", description: "空值时右侧显示 Kbd 快捷键；loading 时替换为 Spinner" },
      { name: "required / description / layout (Field)", type: "boolean / ReactNode / \"vertical\" | \"horizontal\"", defaultValue: "\"vertical\"", description: "必填星号、底部辅助说明与标签排版方向" },
    ],
    example: `<Field label="仓库地址" required description="支持 HTTPS 地址">
  <Input icon="globe" placeholder="example.com" clearable onClear={() => {}} />
</Field>
<SearchInput value={q} onChange={setQ} size="sm" shortcut={["⌘", "K"]} />`,
    aiSnippet: "<Field label required hint description error layout=\"vertical|horizontal\"><Input size=\"xs|sm|md|lg\" variant=\"default|ghost\" icon leading trailing clearable onClear /></Field>；搜索用 <SearchInput value onChange size shortcut loading />。",
    featured: true,
  },
  {
    id: "textarea",
    name: "Textarea",
    title: "多行文本域",
    category: "forms",
    exports: ["Textarea"],
    tags: ["自动增高", "字数统计", "可拉伸", "错误态"],
    summary: "支持自动按内容增高、最大行数限制、字数计数、可选纵向拉伸与错误描边的多行文本域。",
    whenToUse: [
      "备注、描述、系统提示词等需要多行编辑的场景",
    ],
    whenNotToUse: [
      "单行字段请使用 Input",
    ],
    props: [
      { name: "autoResize", type: "boolean", defaultValue: "false", description: "随内容自动调整高度" },
      { name: "maxRows", type: "number", description: "autoResize 时的最大显示行数，超出后内部滚动" },
      { name: "showCount", type: "boolean", defaultValue: "false", description: "右下角显示当前字数（配合 maxLength 显示 x/y）" },
      { name: "resizable", type: "boolean", defaultValue: "false", description: "允许用户手动纵向拖拽缩放高度" },
      { name: "error", type: "boolean", defaultValue: "false", description: "错误红框与 aria-invalid" },
      { name: "className / containerClassName / textareaClassName", type: "string", description: "className 与 containerClassName 作用于根节点；textareaClassName 作用于内部 <textarea>" },
    ],
    example: `<Textarea
  rows={2}
  autoResize
  maxRows={6}
  showCount
  maxLength={200}
  placeholder="请输入内容…"
/>`,
    aiSnippet: "<Textarea autoResize maxRows={6} showCount maxLength={200} resizable error />。",
  },
  {
    id: "select",
    name: "Select",
    title: "下拉选择",
    category: "forms",
    exports: ["Select"],
    tags: ["分段标题", "分组图标", "富选项", "可搜索", "可清空", "无框 ghost", "弹出方向"],
    summary: "功能完整的下拉选择器：支持扁平列表、分段标题与分隔线分组（groups）、选项图标/描述/右侧 meta、实时搜索过滤、一键清空、无框 ghost 模式与完整键盘导航。",
    whenToUse: [
      "选项超过 5 项、空间紧凑，或需要分段标题分组时",
      "长列表需要关键字筛选时开启 searchable",
      "工具栏内与无框图标按钮并排时使用 ghost",
    ],
    whenNotToUse: [
      "2–4 个需要一眼全部看到的互斥项优先使用 Segmented",
      "不要使用原生 <select>",
    ],
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", required: true, description: "泛型受控选中值" },
      { name: "options", type: "SelectOption<T>[]", description: "扁平选项（含 value / label / icon / description / meta / keywords / disabled）" },
      { name: "groups", type: "SelectGroup<T>[]", description: "分组选项（含 key / label / icon / badge / options），弹层渲染分段标题与组间分隔线" },
      { name: "size", type: "\"xs\" | \"sm\" | \"md\"", defaultValue: "\"md\"", description: "高度档位（xs=28 / sm=30 / md=34px）" },
      { name: "searchable / searchPlaceholder / emptyText", type: "boolean / string / ReactNode", description: "弹层顶部实时搜索过滤与空结果提示" },
      { name: "clearable / onClear", type: "boolean / () => void", defaultValue: "false", description: "独立清空按钮（不嵌套在触发器 button 内）" },
      { name: "ghost", type: "boolean", defaultValue: "false", description: "无边框透明触发器，悬停浮现轻底色" },
      { name: "direction / align", type: "\"down\" | \"up\" / \"left\" | \"right\"", defaultValue: "\"down\" / \"left\"", description: "弹层展开方向与水平对齐" },
      { name: "fullWidth / disabled / error / showSelectedIcon", type: "boolean", description: "撑满宽度、禁用态、错误描边、自动显示选中项图标" },
      { name: "hideMenuScrollbar / menuWidth / ariaLabel", type: "boolean / number|string / string", description: "隐藏可见滚动条、指定弹层宽度与无障碍名称" },
    ],
    example: `<Select
  searchable
  clearable
  value={model}
  onChange={setModel}
  groups={[
    {
      key: "asia",
      label: "亚太区域",
      icon: "globe",
      badge: 2,
      options: [
        { value: "hk", label: "香港", description: "低延迟节点", meta: "18ms" },
        { value: "tyo", label: "东京", description: "高吞吐节点", meta: "32ms" },
      ],
    },
    {
      key: "us",
      label: "北美区域",
      options: [{ value: "sfo", label: "旧金山", meta: "128ms" }],
    },
  ]}
/>`,
    aiSnippet: "<Select value onChange options/groups size=\"xs|sm|md\" searchable clearable ghost direction=\"down|up\" align=\"left|right\" fullWidth error disabled />；groups 支持分段标题、图标、badge 与分隔线。",
    featured: true,
  },
  {
    id: "switch",
    name: "Switch",
    title: "开关",
    category: "forms",
    exports: ["Switch"],
    tags: ["sm/md", "文字说明", "左右标签", "加载态", "禁用"],
    summary: "带弹簧位移与按压拉伸手感的布尔开关，支持两种尺寸、内联文字与描述、标签左右排布及异步加载态。",
    whenToUse: [
      "切换后立即生效的系统/偏好开关",
    ],
    whenNotToUse: [
      "需要随表单提交一起生效的多选项请使用 Checkbox",
    ],
    props: [
      { name: "checked / onChange", type: "boolean / (next: boolean) => void", required: true, description: "受控开关状态" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "开关尺寸（sm=32×18 / md=40×22px）" },
      { name: "text / description", type: "ReactNode", description: "可见标题与辅助描述" },
      { name: "labelPosition", type: "\"left\" | \"right\"", defaultValue: "\"right\"", description: "文字相对开关的位置" },
      { name: "label", type: "string", description: "无障碍 aria-label（不渲染可见文本）" },
      { name: "loading / disabled", type: "boolean", defaultValue: "false", description: "滑块内嵌 Spinner 加载态或禁用态" },
    ],
    example: `<Switch checked={on} onChange={setOn} text="自动同步" description="变更后立即推送到云端" />`,
    aiSnippet: "<Switch checked onChange size=\"sm|md\" text description labelPosition=\"left|right\" loading disabled label=\"aria-label\" />。",
  },
  {
    id: "checkbox",
    name: "Checkbox",
    title: "复选框",
    category: "forms",
    exports: ["Checkbox"],
    tags: ["半选态", "描述文案", "sm/md", "禁用"],
    summary: "带 SVG 路径绘制勾选动画的复选框，支持半选态 indeterminate（全选联动）、辅助描述与两种尺寸。",
    whenToUse: [
      "多选清单、表格批量选择（配合 indeterminate）、协议确认",
    ],
    whenNotToUse: [
      "即时生效的独立配置开关优先使用 Switch",
    ],
    props: [
      { name: "checked / onChange", type: "boolean / (next: boolean) => void", required: true, description: "受控选中状态" },
      { name: "indeterminate", type: "boolean", defaultValue: "false", description: "半选横线态并设置 aria-checked=\"mixed\"" },
      { name: "label / description", type: "ReactNode", description: "主标签与次级说明" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "勾选框尺寸（15px / 17px）" },
      { name: "disabled", type: "boolean", defaultValue: "false", description: "禁用态" },
    ],
    example: `<Checkbox checked={all} indeterminate={partial} onChange={toggleAll} label="全选" description="包含子目录条目" />`,
    aiSnippet: "<Checkbox checked indeterminate onChange label description size=\"sm|md\" disabled />。",
  },
  {
    id: "slider",
    name: "Slider",
    title: "滑块",
    category: "forms",
    exports: ["Slider"],
    tags: ["读数浮窗", "刻度 marks", "极值", "sm/md", "禁用"],
    summary: "精密数值滑块，支持悬停/拖拽读数气泡、自定义刻度点与文案、极值显示及尺寸切换。",
    whenToUse: [
      "阈值、透明度、比例、音量等连续或步进数值调节",
    ],
    whenNotToUse: [
      "需要精确输入多位数字时请配合 Input 或提供直接输入",
    ],
    props: [
      { name: "value / min / max / step", type: "number", required: true, description: "当前值、区间与步长" },
      { name: "onChange", type: "(v: number) => void", required: true, description: "数值变更回调" },
      { name: "showValue / formatValue", type: "boolean / (v: number) => string", description: "拖拽或悬停浮现读数胶囊与格式化函数" },
      { name: "marks", type: "SliderMark[]", description: "刻度标记（{ value, label? }）" },
      { name: "showMinMax", type: "boolean", defaultValue: "false", description: "无 marks 标签时在底部左右显示极值" },
      { name: "size / disabled", type: "\"sm\" | \"md\" / boolean", defaultValue: "\"md\" / false", description: "轨道粗细与禁用态" },
    ],
    example: `<Slider
  value={val}
  min={0}
  max={100}
  step={10}
  onChange={setVal}
  showValue
  marks={[{ value: 0, label: "0%" }, { value: 50, label: "50%" }, { value: 100, label: "100%" }]}
/>`,
    aiSnippet: "<Slider value min max step onChange showValue formatValue marks showMinMax size=\"sm|md\" disabled />。",
  },
  {
    id: "segmented",
    name: "Segmented",
    title: "分段控制",
    category: "forms",
    exports: ["Segmented"],
    tags: ["纯文字", "图标+文字", "纯图标", "带徽标", "通栏", "surface/accent"],
    summary: "内置共享 layoutId 弹性滑块的分段切换器，原生支持纯文字、图标+文字、纯图标与带徽标 4 种选项形态。",
    whenToUse: [
      "2–5 个互斥选项且需要一眼可见时（视图切换、时间范围、排序方式）",
    ],
    whenNotToUse: [
      "超过 5 项或需要长文案时改用 Select",
      "页面大区块切换优先使用 Tabs",
    ],
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", required: true, description: "泛型受控选中值" },
      { name: "options", type: "SegmentedOption<T>[]", required: true, description: "含 value / label? / icon? / badge? / ariaLabel? / disabled?" },
      { name: "size", type: "\"xs\" | \"sm\" | \"md\"", defaultValue: "\"md\"", description: "高度档位（22 / 24 / 28px 内部键帽）" },
      { name: "variant", type: "\"surface\" | \"accent\"", defaultValue: "\"surface\"", description: "滑块为白底键帽或主题强调色" },
      { name: "fullWidth / disabled", type: "boolean", defaultValue: "false", description: "等宽通栏分布或整体禁用" },
    ],
    example: `<Segmented
  value={view}
  onChange={setView}
  options={[
    { value: "grid", icon: "overview", ariaLabel: "网格" },
    { value: "list", icon: "logs", ariaLabel: "列表" },
  ]}
/>`,
    aiSnippet: "<Segmented value onChange size=\"xs|sm|md\" variant=\"surface|accent\" fullWidth disabled options={[{ value, label?, icon?, badge?, ariaLabel?, disabled? }]} />。",
    featured: true,
  },

  // ——— 3. Layout & Nav 布局与导航 ———
  {
    id: "card",
    name: "Card & StatCard",
    title: "卡片、指标卡与设置分组",
    category: "layout",
    exports: ["Card", "CardHeader", "CardContent", "CardFooter", "StatCard", "SettingsGroup"],
    tags: ["6 变体", "选中态", "Header/Footer", "KPI 卡", "设置分组"],
    summary: "核心表面容器族：提供 6 种材质变体、标准头/体/脚结构、KPI 指标卡 StatCard 及 macOS 风格 SettingsGroup。",
    whenToUse: [
      "内容分组使用 Card（搭配 CardHeader / CardContent / CardFooter）",
      "核心数值展示使用 StatCard",
      "设置项列表使用 SettingsGroup 包裹 Row",
    ],
    whenNotToUse: [
      "避免多层 Card 边框嵌套，内层请改用 variant=\"well\" 或留白",
    ],
    props: [
      { name: "variant", type: "\"default\" | \"well\" | \"glass\" | \"interactive\" | \"accent\" | \"dashed\"", defaultValue: "\"default\"", description: "卡片表面材质与交互态" },
      { name: "padding", type: "\"none\" | \"sm\" | \"md\" | \"lg\"", defaultValue: "\"md\"", description: "内边距档位" },
      { name: "selected", type: "boolean", description: "选中态强调描边" },
      { name: "label / value / unit / delta / deltaTone / icon", type: "StatCardProps", description: "StatCard 指标卡读数与趋势" },
    ],
    example: `<Card padding="none">
  <CardHeader title="概览" description="基础信息" />
  <CardContent>卡片正文</CardContent>
  <CardFooter><Button size="sm">操作</Button></CardFooter>
</Card>`,
    aiSnippet: "<Card variant=\"default|well|glass|interactive|accent|dashed\" padding selected />；KPI 用 <StatCard />；设置分组用 <SettingsGroup />。",
  },
  {
    id: "tabs",
    name: "Tabs & TabPanel",
    title: "标签页",
    category: "layout",
    exports: ["Tabs", "TabPanel"],
    tags: ["underline", "pill", "图标", "徽标", "通栏", "面板切换"],
    summary: "页面级标签切换器，提供下划线与胶囊两种样式、共享 layoutId 滑块、图标徽标、通栏布局及平滑 TabPanel。",
    whenToUse: [
      "在同一容器内切换不同视图模块（如概览 / 配置 / 日志）",
    ],
    whenNotToUse: [
      "表单内小型枚举值切换优先使用 Segmented",
    ],
    props: [
      { name: "value / onChange", type: "T / (v: T) => void", required: true, description: "当前激活标签 key" },
      { name: "options", type: "TabOption<T>[]", required: true, description: "含 value / label / icon? / badge? / disabled?" },
      { name: "variant", type: "\"underline\" | \"pill\"", defaultValue: "\"underline\"", description: "下划线或胶囊风格" },
      { name: "size / fullWidth", type: "\"sm\" | \"md\" / boolean", defaultValue: "\"md\" / false", description: "尺寸档位与等宽通栏" },
    ],
    example: `<Tabs
  value={tab}
  onChange={setTab}
  options={[
    { value: "overview", label: "概览", icon: "overview" },
    { value: "logs", label: "日志", badge: 12 },
  ]}
/>`,
    aiSnippet: "<Tabs value onChange variant=\"underline|pill\" size=\"sm|md\" fullWidth options={[{ value, label, icon?, badge?, disabled? }]} /> + <TabPanel activeKey={tab} />。",
  },
  {
    id: "sidebar-nav",
    name: "SidebarNav",
    title: "侧栏导航",
    category: "layout",
    exports: ["SidebarNav"],
    tags: ["分组标题", "图标", "徽标", "状态点", "折叠态"],
    summary: "支持多级分组、共享 layoutId 活跃指示器、状态圆点、徽标与折叠态自动 Tooltip 的桌面侧栏导航。",
    whenToUse: [
      "多页面应用或设置中心左侧导航菜单",
    ],
    whenNotToUse: [
      "页面内 2–4 个子视图切换请使用 Tabs",
    ],
    props: [
      { name: "groups", type: "SidebarNavGroup[]", required: true, description: "导航分组（item 含 key / label / meta? / icon? / badge? / dotTone? / disabled?）" },
      { name: "value / onChange", type: "string / (key: string) => void", required: true, description: "受控当前项 key" },
      { name: "collapsed", type: "boolean", defaultValue: "false", description: "折叠为居中图标栏并自动附带 Tooltip" },
      { name: "variant", type: "\"well\" | \"transparent\"", defaultValue: "\"well\"", description: "内凹底色或透明融入背景（适合文档左侧栏）" },
      { name: "compact", type: "boolean", defaultValue: "false", description: "紧凑行高（30px），适配高密度目录导航" },
      { name: "header / footer", type: "ReactNode", description: "顶部与底部插槽" },
    ],
    example: `<SidebarNav
  value={active}
  onChange={setActive}
  groups={[{ key: "main", title: "导航", items: [{ key: "home", label: "总览", icon: "overview" }] }]}
/>`,
    aiSnippet: "<SidebarNav groups={[{ key, title?, items: [{ key, label, icon?, badge?, dotTone? }] }]} value onChange collapsed header footer />。",
  },
  {
    id: "toolbar",
    name: "Toolbar",
    title: "工具栏",
    category: "layout",
    exports: ["Toolbar"],
    tags: ["三段对齐", "吸顶", "毛玻璃"],
    summary: "left / center / right 三段对齐的 48px 标准工具栏，支持吸顶与半透明毛玻璃背景。",
    whenToUse: [
      "工作台顶部标题栏、筛选栏或表格操作栏",
    ],
    whenNotToUse: [
      "复杂多行表单筛选请使用弹性 Grid 或 wrap 容器",
    ],
    props: [
      { name: "left / center / right", type: "ReactNode", description: "三段对齐插槽（无 center 时 right 自动贴合内容宽）" },
      { name: "sticky / glass", type: "boolean", defaultValue: "false", description: "吸顶定位与毛玻璃材质" },
      { name: "maxWidth / height", type: "number | string / number", defaultValue: "— / 48", description: "全宽外壳下居中限宽内容容器与自定义工具栏高度" },
      { name: "surface", type: "\"surface\" | \"canvas\"", defaultValue: "\"surface\"", description: "非毛玻璃模式下的表面背景层级" },
    ],
    example: `<Toolbar left={<strong>工作区</strong>} right={<Button size="sm" variant="primary">新建</Button>} />`,
    aiSnippet: "<Toolbar left center right sticky glass />。",
  },
  {
    id: "app-shell",
    name: "AppShell",
    title: "应用骨架",
    category: "layout",
    exports: ["AppShell"],
    tags: ["三栏", "可折叠侧栏", "检查器"],
    summary: "经典桌面应用三栏骨架：弹性折叠侧栏、顶部工具栏、主滚动区域与按需展开的右侧检查器。",
    whenToUse: [
      "构建多模块后台、编辑器或控制台主窗口框架",
    ],
    whenNotToUse: [
      "简单的单栏文章页无需包裹 AppShell",
    ],
    props: [
      { name: "sidebar / header / inspector / children", type: "ReactNode", description: "布局核心插槽" },
      { name: "sidebarCollapsed / inspectorOpen", type: "boolean", defaultValue: "false", description: "控制侧栏折叠与右侧检查器显隐" },
      { name: "sidebarWidth / collapsedSidebarWidth / inspectorWidth", type: "number", defaultValue: "220 / 60 / 270", description: "各栏像素宽度" },
    ],
    example: `<AppShell sidebar={nav} header={bar} inspector={panel} inspectorOpen={open}>
  {content}
</AppShell>`,
    aiSnippet: "<AppShell sidebar header inspector inspectorOpen sidebarCollapsed>{children}</AppShell>。",
  },
  {
    id: "split-pane",
    name: "SplitPane",
    title: "拖拽分栏",
    category: "layout",
    exports: ["SplitPane"],
    tags: ["水平", "垂直", "双击重置"],
    summary: "可拖拽调整比例的双栏分割容器，支持水平/垂直方向与双击分隔条恢复默认比例。",
    whenToUse: [
      "代码与预览对照、主从列表与详情双栏联动视图",
    ],
    whenNotToUse: [
      "固定比例且无需用户拖拽调节时直接用 Grid",
    ],
    props: [
      { name: "direction", type: "\"horizontal\" | \"vertical\"", defaultValue: "\"horizontal\"", description: "分栏方向" },
      { name: "defaultRatio / minRatio / maxRatio", type: "number", defaultValue: "0.56 / 0.25 / 0.78", description: "默认比例与拖拽边界" },
      { name: "primary / secondary", type: "ReactNode", required: true, description: "主副两栏内容" },
    ],
    example: `<SplitPane defaultRatio={0.45} primary={left} secondary={right} />`,
    aiSnippet: "<SplitPane direction=\"horizontal|vertical\" defaultRatio minRatio maxRatio primary secondary />。",
  },
  {
    id: "grid",
    name: "Grid & GridItem",
    title: "响应式网格",
    category: "layout",
    exports: ["Grid", "GridItem"],
    tags: ["固定列", "自适应", "跨列"],
    summary: "基于内联 gridTemplateColumns 的轻量网格容器，支持固定列数、auto-fill 自适应列宽与 GridItem 跨列。",
    whenToUse: [
      "卡片矩阵、表单多列布局与仪表盘面板排布",
    ],
    whenNotToUse: [
      "一维按钮或标签列表直接用 flex + gap 即可",
    ],
    props: [
      { name: "cols", type: "1 | 2 | 3 | 4 | \"auto\"", defaultValue: "2", description: "列数或自适应填充" },
      { name: "minItemWidth", type: "number", defaultValue: "220", description: "cols=\"auto\" 时的最小列宽（px）" },
      { name: "gap", type: "\"sm\" | \"md\" | \"lg\"", defaultValue: "\"md\"", description: "网格间距档位" },
      { name: "colSpan (GridItem)", type: "1 | 2 | 3 | 4 | \"full\"", defaultValue: "1", description: "子项跨列数" },
    ],
    example: `<Grid cols={3} gap="md">
  <GridItem colSpan={2}>主卡片</GridItem>
  <GridItem>侧卡片</GridItem>
</Grid>`,
    aiSnippet: "<Grid cols={1|2|3|4|\"auto\"} minItemWidth gap=\"sm|md|lg\"><GridItem colSpan={2} /></Grid>。",
  },
  {
    id: "scroll-area",
    name: "ScrollArea",
    title: "滚动容器",
    category: "layout",
    exports: ["ScrollArea"],
    tags: ["垂直/水平", "显隐策略", "边缘渐隐", "拖拽滚动条"],
    summary: "保留原生惯性滚动物理的悬浮自定义滚动条容器，支持主题色联动、轨道跳转与动态边缘渐隐遮罩。",
    whenToUse: [
      "侧栏目录、长日志区、代码块或横向滚动带",
    ],
    whenNotToUse: [
      "整页主文档滚动直接使用浏览器窗口滚动",
    ],
    props: [
      { name: "orientation", type: "\"vertical\" | \"horizontal\" | \"both\"", defaultValue: "\"vertical\"", description: "滚动方向" },
      { name: "scrollbarVisibility", type: "\"auto\" | \"always\" | \"hover\" | \"never\"", defaultValue: "\"auto\"", description: "滚动条显隐策略" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "滚动条粗细" },
      { name: "fade / fadeSize", type: "boolean | ScrollAreaOrientation / number", defaultValue: "false / 24", description: "边缘渐隐遮罩" },
      { name: "maxHeight / maxWidth", type: "number | string", description: "容器最大尺寸" },
    ],
    example: `<ScrollArea maxHeight={220} fade scrollbarVisibility="auto">{items}</ScrollArea>`,
    aiSnippet: "<ScrollArea orientation scrollbarVisibility=\"auto|always|hover|never\" size=\"sm|md\" fade maxHeight />。",
  },
  {
    id: "breadcrumb",
    name: "Breadcrumb",
    title: "面包屑导航",
    category: "layout",
    exports: ["Breadcrumb"],
    tags: ["层级路径", "语义化 nav/ol", "aria-current", "图标", "自定义分隔符"],
    summary: "使用语义化 <nav><ol><li> 构建的层级路径导航，末项或 active 项自动标注 aria-current=\"page\"。",
    whenToUse: [
      "文档详情页、多层设置页或文件目录顶部路径指示",
    ],
    whenNotToUse: [
      "同级视图切换请使用 Tabs 或 Segmented",
    ],
    props: [
      { name: "items", type: "BreadcrumbItem[]", required: true, description: "路径节点（label / icon? / onClick? / href? / active?）" },
      { name: "separator", type: "ReactNode", defaultValue: "\"/\"", description: "层级分隔符（字符串或 Icon）" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "字号与间距档位" },
      { name: "ariaLabel", type: "string", defaultValue: "\"Breadcrumb\"", description: "导航容器无障碍标签" },
    ],
    example: `<Breadcrumb items={[{ label: "组件", onClick: () => {} }, { label: "布局与导航" }, { label: "Breadcrumb" }]} />`,
    aiSnippet: "<Breadcrumb items={[{ label, icon?, onClick?, href?, active? }]} separator size=\"sm|md\" />。",
  },

  // ——— 4. Data Display 数据展示 ———
  {
    id: "pill-tag",
    name: "Pill / Tag / PulseDot",
    title: "状态胶囊、标签与脉动点",
    category: "data-display",
    exports: ["Pill", "Tag", "PulseDot"],
    tags: ["6 色调", "图标", "圆点/呼吸", "可移除", "sm/md"],
    summary: "用于状态、分类与属性标注的轻量徽标家族：Pill 为圆角状态胶囊，Tag 为等宽属性标签，PulseDot 为呼吸状态点。",
    whenToUse: [
      "在线/进行中/告警等状态使用 Pill（可带 dot / pulse / icon / onRemove）",
      "版本、格式、关键字标签使用 Tag（支持 tone / size / icon / onRemove）",
    ],
    whenNotToUse: [
      "不要把 Pill 当成主要操作按钮使用",
    ],
    props: [
      { name: "tone", type: "\"neutral\" | \"accent\" | \"good\" | \"warn\" | \"bad\" | \"info\"", defaultValue: "\"neutral\"", description: "Pill 与 Tag 的语义色调" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "Pill: \"md\" / Tag: \"sm\"", description: "尺寸档位" },
      { name: "icon", type: "IconName", description: "前置语义图标" },
      { name: "dot / pulse (Pill)", type: "boolean", description: "前置圆点与呼吸动画" },
      { name: "onClick (Tag)", type: "() => void", description: "点击标签动作；与 onRemove 同传时拆分为两个同级按钮避免嵌套" },
      { name: "onRemove / removeLabel", type: "() => void / string", description: "传入即渲染可点击移除按钮" },
      { name: "color / size / active (PulseDot)", type: "string / number / boolean", description: "脉动点颜色、直径与启停" },
    ],
    example: `<div className="flex flex-wrap items-center gap-2">
  <Pill tone="good" dot pulse>在线</Pill>
  <Pill tone="accent" icon="spark" onRemove={() => {}}>筛选条件</Pill>
  <Tag tone="info" icon="code">v0.4.7</Tag>
  <PulseDot color="var(--good)" active />
</div>`,
    aiSnippet: "<Pill tone size=\"sm|md\" icon dot pulse onRemove />；<Tag tone size=\"sm|md\" icon onRemove />；<PulseDot color size active />。",
  },
  {
    id: "metric",
    name: "Metric",
    title: "指标读数",
    category: "data-display",
    exports: ["Metric"],
    tags: ["等宽数字", "单位", "涨跌徽标", "实时点", "趋势槽"],
    summary: "紧凑清晰的等宽数值指标单元，支持标签、单位、涨跌徽标、实时脉动点与右侧 Sparkline 插槽。",
    whenToUse: [
      "在卡片或统计栏内直接呈现关键读数（需外层卡片壳时可用 StatCard）",
    ],
    whenNotToUse: [
      "纯普通段落数字无需包裹 Metric",
    ],
    props: [
      { name: "label / value / unit", type: "ReactNode", description: "标题、主数值与单位" },
      { name: "delta / deltaTone", type: "ReactNode / \"good\" | \"bad\" | \"neutral\"", defaultValue: "\"good\"", description: "右侧变化率与色调" },
      { name: "live / sparkline", type: "boolean / ReactNode", description: "实时状态点与内嵌趋势图" },
    ],
    example: `<Metric label="请求吞吐" value="1,284" unit="req/s" delta="+12%" deltaTone="good" live />`,
    aiSnippet: "<Metric label value unit delta deltaTone live sparkline />。",
  },
  {
    id: "progress",
    name: "Progress & ResourceMeter",
    title: "进度条与分段用量条",
    category: "data-display",
    exports: ["Progress", "ResourceMeter"],
    tags: ["确定/不确定", "3 尺寸", "标签+百分比", "4 色调", "多段占比"],
    summary: "Progress 兼容 0–1 小数、0–100 数值与自定义 max；ResourceMeter 用于展示多分类构成占比与图例。",
    whenToUse: [
      "单任务完成度或容量占比使用 Progress",
      "多段分类占比（存储/配额/内存）使用 ResourceMeter",
    ],
    whenNotToUse: [
      "无具体比例的页面加载请用 Spinner 或 Skeleton",
    ],
    props: [
      { name: "value / max", type: "number / number", description: "传入 max 时按 value/max 计算；否则自动兼容 0–1 或 >1 百分比" },
      { name: "size", type: "\"sm\" | \"md\" | \"lg\"", defaultValue: "\"md\"", description: "轨道高度（4 / 6 / 10px）" },
      { name: "tone", type: "\"accent\" | \"good\" | \"warn\" | \"bad\"", defaultValue: "\"accent\"", description: "进度语义色" },
      { name: "label / showValue", type: "ReactNode / boolean", description: "顶部标题与百分比读数" },
      { name: "indeterminate / animated", type: "boolean", description: "不确定滚动条态 / 扫光开关" },
      { name: "segments / total / unit / showLegend (ResourceMeter)", type: "ResourceSegment[] / number / string / boolean", description: "分段数据、总量、单位与图例显隐" },
    ],
    example: `<Progress value={68} label="同步进度" showValue size="md" />
<ResourceMeter total={100} unit="GB" segments={[{ key: "a", label: "数据", value: 42 }, { key: "b", label: "缓存", value: 18 }]} />`,
    aiSnippet: "<Progress value max size=\"sm|md|lg\" tone=\"accent|good|warn|bad\" label showValue indeterminate />；多段用 <ResourceMeter total unit segments showLegend />。",
  },
  {
    id: "row",
    name: "Row & SectionHeader",
    title: "设置行与区块标题",
    category: "data-display",
    exports: ["Row", "SectionHeader"],
    tags: ["前置图标", "可点击行", "禁用态", "区块标题", "徽标"],
    summary: "Row 用于构成清晰对齐的偏好设置或详情列表行；SectionHeader 提供带图标、徽标、说明与动作槽的区块头。",
    whenToUse: [
      "SettingsGroup 内部每一行设置项使用 Row",
      "模块或列表顶部标题使用 SectionHeader",
    ],
    whenNotToUse: [
      "复杂多列数据对齐表格直接使用 <table>",
    ],
    props: [
      { name: "title / detail", type: "ReactNode", description: "主标题与次级说明" },
      { name: "icon / leading (Row)", type: "IconName / ReactNode", description: "左侧图标徽章或自定义节点" },
      { name: "interactive / onClick / disabled (Row)", type: "boolean / () => void / boolean", description: "悬停高亮、整行可点击键盘触发与禁用态" },
      { name: "icon / badge / size / actions (SectionHeader)", type: "IconName / ReactNode / \"sm\" | \"md\" / ReactNode", description: "标题图标、数量徽标、字号与右侧操作区" },
    ],
    example: `<SectionHeader icon="settings" title="常规" badge={2} />
<Row icon="info" title="通知提醒" detail="接收关键状态更新">
  <Switch checked onChange={() => {}} />
</Row>`,
    aiSnippet: "<SectionHeader icon title detail badge size=\"sm|md\" actions />；<Row icon leading title detail interactive onClick disabled>{control}</Row>。",
  },
  {
    id: "switcher-list",
    name: "SwitcherList",
    title: "分组切换列表",
    category: "data-display",
    exports: ["SwitcherList"],
    tags: ["分组头", "徽标", "弹性选中", "操作槽"],
    summary: "内置分组头、图标、右侧元信息与共享 layoutId 弹簧选中背景的可切换列表组件。",
    whenToUse: [
      "在弹窗、侧栏或面板内快速在多组候选项之间切换",
    ],
    whenNotToUse: [
      "简单表单单选下拉优先使用 Select",
    ],
    props: [
      { name: "label", type: "ReactNode", description: "列表顶部标题" },
      { name: "groups", type: "SwitcherGroup[]", required: true, description: "含 key / icon? / name? / badge? / rows" },
      { name: "empty / listClassName", type: "ReactNode / string", description: "空状态与滚动容器类名" },
    ],
    example: `<SwitcherList label="切换工作区" groups={groups} />`,
    aiSnippet: "<SwitcherList label groups={[{ key, name?, icon?, badge?, rows: [{ key, label, meta?, selected?, onSelect }] }]} empty />。",
  },
  {
    id: "marquee-text",
    name: "MarqueeText",
    title: "溢出滚动文本",
    category: "data-display",
    exports: ["MarqueeText"],
    tags: ["单行截断", "悬浮滚动", "边缘渐隐"],
    summary: "平时以省略号截断，仅在文本确实溢出且用户悬浮时平滑往返滚动展示全文。",
    whenToUse: [
      "窄宽容器内的长文件名、路径或标题",
    ],
    whenNotToUse: [
      "允许换行的正文不要使用 MarqueeText",
    ],
    props: [
      { name: "text", type: "string", required: true, description: "单行文本内容" },
      { name: "className", type: "string", description: "字体与颜色样式类" },
    ],
    example: `<div className="w-[160px]"><MarqueeText text="very-long-workspace-configuration-file.json" /></div>`,
    aiSnippet: "<MarqueeText text=\"...\" />。",
  },
  {
    id: "empty",
    name: "Empty",
    title: "空状态占位",
    category: "data-display",
    exports: ["Empty"],
    tags: ["sm/md", "图标", "引导动作"],
    summary: "列表无数据、搜索无结果或首次引导时的克制空状态占位，支持常规与紧凑尺寸。",
    whenToUse: [
      "卡片、面板或列表内容为空时",
    ],
    whenNotToUse: [
      "加载中状态请用 Skeleton 或 Spinner",
    ],
    props: [
      { name: "icon", type: "IconName", defaultValue: "\"spark\"", description: "中心图标" },
      { name: "title / detail / action", type: "ReactNode", description: "标题、说明文字与引导按钮" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "紧凑或标准留白" },
    ],
    example: `<Empty size="sm" icon="search" title="未找到结果" detail="换个关键词试试" action={<Button size="xs">重置</Button>} />`,
    aiSnippet: "<Empty size=\"sm|md\" icon title detail action />。",
  },
  {
    id: "table",
    name: "Table",
    title: "数据表格",
    category: "data-display",
    exports: ["Table", "TableHeader", "TableBody", "TableRow", "TableHead", "TableCell", "TableEmpty"],
    tags: ["紧凑密度", "斑马纹", "吸顶表头", "可点击行", "选中态", "空状态", "嵌入 Card"],
    summary: "轻量语义化表格家族，支持 sm/md 密度、斑马纹、吸顶表头、横向滚动、嵌套控件安全的可点击行与无外框嵌入 Card。",
    whenToUse: [
      "API 参数表、令牌表、决策矩阵或结构化列表展示",
      "嵌入 <Card padding=\"none\"> 时传入 bordered={false} 避免双层边框",
    ],
    whenNotToUse: [
      "单行键值对配置列表优先使用 SettingsGroup + Row",
    ],
    props: [
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "单元格密度与字号" },
      { name: "bordered", type: "boolean", defaultValue: "true", description: "是否自带圆角边框与表面背景" },
      { name: "striped / stickyHeader", type: "boolean", defaultValue: "false", description: "偶数行斑马纹 / 纵向滚动吸顶表头" },
      { name: "maxHeight / caption", type: "number | string / ReactNode", description: "最大高度与表格说明" },
      { name: "interactive / selected / onClick (TableRow)", type: "boolean / boolean / fn", description: "悬停高亮、选中态与过滤嵌套控件的安全点击/键盘激活" },
      { name: "align / width / mono / nowrap / muted (TableHead/TableCell)", type: "string / number|string / boolean", description: "对齐、列宽、等宽字体、不换行与次要色" },
      { name: "colSpan / icon / title / detail / action (TableEmpty)", type: "number / IconName / ReactNode", description: "内置 Empty sm 占位行" },
    ],
    example: `<Table striped>
  <TableHeader>
    <TableRow>
      <TableHead>名称</TableHead>
      <TableHead align="right">状态</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow interactive onClick={() => {}}>
      <TableCell mono>midou-ui</TableCell>
      <TableCell align="right"><Pill tone="good" size="sm">稳定</Pill></TableCell>
    </TableRow>
  </TableBody>
</Table>`,
    aiSnippet: "<Table size=\"sm|md\" bordered striped stickyHeader maxHeight><TableHeader><TableRow><TableHead align mono /></TableRow></TableHeader><TableBody><TableRow interactive selected onClick><TableCell /></TableRow><TableEmpty colSpan title /></TableBody></Table>。",
  },
  {
    id: "code-block",
    name: "CodeBlock",
    title: "代码块与命令条",
    category: "data-display",
    exports: ["CodeBlock"],
    tags: ["语法高亮", "行号", "一键复制", "单行命令", "compact", "暗色适配"],
    summary: "零依赖语义 Token 语法高亮代码块，同时支持多行代码展示（含标题、行号、滚动限高、复制）与 compact 单行命令模式。",
    whenToUse: [
      "展示安装命令、import 语句或单行 shell 指令（compact + prefix=\"$\"）",
      "展示组件示例代码、配置文件或 Prompt 文本",
    ],
    whenNotToUse: [
      "需要实时编辑代码的场景请使用专业代码编辑器",
    ],
    props: [
      { name: "code", type: "string", required: true, description: "源码或单行命令字符串" },
      { name: "language / title", type: "string", defaultValue: "\"tsx\" / —", description: "语言标识与头部标题" },
      { name: "showLineNumbers", type: "boolean", defaultValue: "true", description: "是否显示行号" },
      { name: "copyable / copyLabel / copiedLabel", type: "boolean / string", defaultValue: "true", description: "内置 CopyButton 与复制文案" },
      { name: "compact / prefix", type: "boolean / ReactNode", defaultValue: "false", description: "单行命令条模式与可选前缀（如 \"$\"）" },
      { name: "maxHeight", type: "number | string", defaultValue: "420", description: "多行模式最大滚动高度" },
    ],
    example: `<div className="space-y-3">
  <CodeBlock compact prefix="$" code="npm install midou-ui motion" />
  <CodeBlock title="App.tsx" code={\`import { Button } from "midou-ui";\`} />
</div>`,
    aiSnippet: "<CodeBlock code language title showLineNumbers copyable compact prefix maxHeight />。",
  },

  // ——— 5. Overlays & Feedback 浮层与反馈 ———
  {
    id: "modal",
    name: "Modal",
    title: "模态对话框",
    category: "overlays",
    exports: ["Modal"],
    tags: ["4 尺寸", "副标题", "页脚", "焦点陷阱", "Escape 栈"],
    summary: "内置焦点陷阱、IME 安全 Escape 层级栈与柔和弹簧动画的居中对话框。",
    whenToUse: [
      "删除确认、新建表单或需要阻塞主流程的交互",
    ],
    whenNotToUse: [
      "轻量快捷操作用 Popover；长参数详情面板用 Drawer",
    ],
    props: [
      { name: "open / onClose", type: "boolean / () => void", required: true, description: "受控开合" },
      { name: "title / description / footer", type: "ReactNode", description: "标题、副标题与底部操作槽" },
      { name: "size / width", type: "\"sm\" | \"md\" | \"lg\" | \"xl\" / number", defaultValue: "\"md\"", description: "预设宽度 400/560/720/880px，传入 width 优先" },
      { name: "hideCloseButton / closeOnOverlayClick", type: "boolean", defaultValue: "false / true", description: "隐藏关闭钮或禁用遮罩点击关闭" },
    ],
    example: `<Modal open={open} onClose={() => setOpen(false)} size="sm" title="确认操作" description="此操作无法撤销" footer={<Button size="sm" variant="primary">确认</Button>}>
  正文内容
</Modal>`,
    aiSnippet: "<Modal open onClose size=\"sm|md|lg|xl\" width title description footer hideCloseButton closeOnOverlayClick />。",
  },
  {
    id: "drawer",
    name: "Drawer",
    title: "侧滑抽屉",
    category: "overlays",
    exports: ["Drawer"],
    tags: ["左/右/下", "3 尺寸", "焦点陷阱", "页脚"],
    summary: "从右、左或底部滑出的无打扰详情面板，复用玻璃遮罩、Escape 栈与焦点管理。",
    whenToUse: [
      "不希望离开当前上下文的详情查看、高级筛选或属性编辑",
    ],
    whenNotToUse: [
      "简短二选一确认优先使用 Modal",
    ],
    props: [
      { name: "open / onClose", type: "boolean / () => void", required: true, description: "受控开合" },
      { name: "side", type: "\"right\" | \"left\" | \"bottom\"", defaultValue: "\"right\"", description: "滑出方位" },
      { name: "size", type: "\"sm\" | \"md\" | \"lg\" | number", defaultValue: "\"md\"", description: "抽屉宽度/高度" },
      { name: "title / description / footer", type: "ReactNode", description: "头部与底部插槽" },
      { name: "hideCloseButton / closeOnOverlayClick", type: "boolean", defaultValue: "false / true", description: "关闭行为控制" },
    ],
    example: `<Drawer open={open} onClose={() => setOpen(false)} side="right" size="md" title="属性详情">
  面板内容
</Drawer>`,
    aiSnippet: "<Drawer open onClose side=\"right|left|bottom\" size=\"sm|md|lg\" title description footer hideCloseButton closeOnOverlayClick />。",
  },
  {
    id: "command-palette",
    name: "CommandPalette",
    title: "命令面板",
    category: "overlays",
    exports: ["CommandPalette"],
    tags: ["⌘K", "键盘导航", "分组检索", "受控搜索", "快捷键", "IME 安全"],
    summary: "通用 ⌘K 全局命令面板：支持受控/非受控搜索词、自定义过滤、分组列表、↑/↓ 自动跳过禁用项与 IME 安全 Escape 关闭。",
    whenToUse: [
      "跨页面快速跳转、检索资源或集中触发全局快捷命令",
    ],
    whenNotToUse: [
      "表单内单字段下拉选择请使用 Select (searchable)",
    ],
    props: [
      { name: "open / onClose", type: "boolean / () => void", required: true, description: "受控开关与关闭回调" },
      { name: "items", type: "CommandItem[]", required: true, description: "命令项（id / group / title / subtitle? / keywords? / icon? / shortcut? / badge? / disabled? / onSelect）" },
      { name: "query / onQueryChange / filter", type: "string / fn / fn", description: "受控搜索词与自定义过滤函数" },
      { name: "placeholder / emptyText / footer / ariaLabel", type: "string / ReactNode", description: "占位符、空状态、自定义底部提示与无障碍名称" },
      { name: "maxWidth", type: "number | string", defaultValue: "560", description: "面板最大宽度" },
    ],
    example: `<CommandPalette open={open} onClose={() => setOpen(false)} items={items} placeholder="搜索命令…" />`,
    aiSnippet: "<CommandPalette open onClose items={[{ id, group, title, subtitle?, icon?, shortcut?, disabled?, onSelect }]} query onQueryChange filter placeholder />。",
  },
  {
    id: "popover",
    name: "Popover & Menu",
    title: "浮层与下拉菜单",
    category: "overlays",
    exports: ["Popover", "MenuItem", "MenuLabel", "MenuDivider"],
    tags: ["分段标题", "描述", "徽标", "快捷键", "危险/激活态", "上下弹出"],
    summary: "轻量级玻璃浮层容器与菜单原语组合：支持分段标题 MenuLabel（含图标与右侧动作）、富菜单项 MenuItem（描述/徽标/快捷键/右图标）与分隔线。",
    whenToUse: [
      "操作菜单、上下文快捷选项、自定义内容弹出卡",
    ],
    whenNotToUse: [
      "表单单选值选择器优先使用 Select",
    ],
    props: [
      { name: "open / direction (Popover)", type: "boolean / \"down\" | \"up\"", required: true, description: "开合态与弹出方向" },
      { name: "label / icon / iconRight / description / badge (MenuItem)", type: "ReactNode / IconName", description: "菜单项主文案、左右图标、次级描述与数量徽标" },
      { name: "active / danger / disabled / shortcut (MenuItem)", type: "boolean / string", description: "选中对勾、危险红色、禁用与快捷键" },
      { name: "icon / action (MenuLabel)", type: "IconName / ReactNode", description: "分段标题左侧图标与右侧操作" },
    ],
    example: `<Popover open={open}>
  <MenuLabel icon="sliders">操作</MenuLabel>
  <MenuItem icon="copy" label="复制" shortcut="⌘C" onClick={handleCopy} />
  <MenuDivider />
  <MenuItem icon="trash" label="删除" danger onClick={handleDelete} />
</Popover>`,
    aiSnippet: "<Popover open direction=\"down|up\"><MenuLabel icon action>分组</MenuLabel><MenuItem icon iconRight label description badge shortcut active danger disabled onClick /><MenuDivider /></Popover>。",
    featured: true,
  },
  {
    id: "tooltip",
    name: "Tooltip",
    title: "文字提示",
    category: "overlays",
    exports: ["Tooltip"],
    tags: ["四方向", "快捷键", "多行 maxWidth", "延迟"],
    summary: "轻量悬浮提示气泡，经 portal 挂到 body 按视口定位、不被 overflow 容器裁切；支持上下左右四方向、快捷键键帽、多行最大宽度与触发延迟。",
    whenToUse: [
      "解释纯图标按钮含义或补充简洁快捷键提示",
    ],
    whenNotToUse: [
      "不要在 Tooltip 中放置重要操作或长段说明",
    ],
    props: [
      { name: "content / shortcut", type: "ReactNode / string", description: "提示内容与快捷键徽标" },
      { name: "side", type: "\"top\" | \"bottom\" | \"left\" | \"right\"", defaultValue: "\"top\"", description: "气泡出现方位" },
      { name: "delay / maxWidth / disabled", type: "number / number / boolean", defaultValue: "180", description: "延迟毫秒、多行换行宽度与禁用" },
    ],
    example: `<Tooltip content="导出当前配置" shortcut="⌘E" side="bottom">
  <IconButton icon="download" label="导出" />
</Tooltip>`,
    aiSnippet: "<Tooltip content shortcut side=\"top|bottom|left|right\" maxWidth delay disabled>{children}</Tooltip>。",
  },
  {
    id: "collapsible",
    name: "Collapsible",
    title: "折叠面板",
    category: "overlays",
    exports: ["Collapsible"],
    tags: ["平滑高度", "展开/收起"],
    summary: "基于真实内容高度平滑展开/收起的折叠容器，常用于高级选项、详情说明或手风琴。",
    whenToUse: [
      "按需展开次级配置、诊断日志或说明内容",
    ],
    whenNotToUse: [
      "全屏多步骤切换请用 Tabs",
    ],
    props: [
      { name: "open", type: "boolean", required: true, description: "展开/收起状态" },
      { name: "className", type: "string", description: "内部内容区类名" },
    ],
    example: `<Collapsible open={open}><div className="p-3">展开内容</div></Collapsible>`,
    aiSnippet: "<Collapsible open={open}>{children}</Collapsible>。",
  },
  {
    id: "callout",
    name: "Callout",
    title: "语义提示横幅",
    category: "overlays",
    exports: ["Callout"],
    tags: ["6 色调", "sm/md", "可关闭", "操作槽"],
    summary: "用于展示提示、成功、告警、错误说明的内联横幅，支持紧凑尺寸、操作按钮与平滑关闭动画。",
    whenToUse: [
      "页面顶部或表单区块内需要常驻展示的关键说明与警示",
    ],
    whenNotToUse: [
      "瞬时异步操作反馈请使用 toast",
    ],
    props: [
      { name: "tone", type: "\"neutral\" | \"accent\" | \"good\" | \"warn\" | \"bad\" | \"info\"", defaultValue: "\"info\"", description: "语义颜色与默认图标" },
      { name: "size", type: "\"sm\" | \"md\"", defaultValue: "\"md\"", description: "紧凑或标准内边距" },
      { name: "title / description / action / icon", type: "ReactNode / IconName", description: "内容与自定义操作" },
      { name: "open / onDismiss", type: "boolean / () => void", defaultValue: "true", description: "显示控制与关闭按钮回调" },
    ],
    example: `<Callout tone="warn" size="sm" title="注意" description="保存后将立即覆盖当前配置。" />`,
    aiSnippet: "<Callout tone=\"neutral|accent|good|warn|bad|info\" size=\"sm|md\" title description action onDismiss open />。",
  },
  {
    id: "toast",
    name: "Toaster & toast",
    title: "全局轻提示",
    category: "overlays",
    exports: ["Toaster", "toast", "useToast"],
    tags: ["5 语义", "操作按钮", "悬停暂停", "四角定位"],
    summary: "非阻塞全局通知系统，支持快捷语义方法、操作回调、悬停暂停倒计时与平滑堆叠。",
    whenToUse: [
      "保存成功、复制完成、请求异常等瞬时异步结果反馈",
    ],
    whenNotToUse: [
      "危险操作确认必须使用 Modal",
    ],
    props: [
      { name: "position (Toaster)", type: "\"bottom-right\" | \"bottom-center\" | \"top-right\" | \"top-center\"", defaultValue: "\"bottom-right\"", description: "通知栈停靠位置" },
      { name: "toast.success / info / warning / error / accent", type: "(title, description?) => string", description: "快捷语义通知；需 action 时调用 toast({ title, tone, action })" },
    ],
    example: `toast.success("已保存", "偏好设置已同步");`,
    aiSnippet: "根部挂载一次 <Toaster position=\"bottom-right\" />，触发使用 toast.success/info/warning/error/accent 或 toast({ title, description, tone, action })。",
  },
  {
    id: "loading",
    name: "Spinner & ThinkingIndicator",
    title: "加载与进行中指示器",
    category: "overlays",
    exports: ["Spinner", "ThinkingIndicator"],
    tags: ["旋转环", "orbital", "wave", "shimmer"],
    summary: "Spinner 用于紧凑内联加载；ThinkingIndicator 提供弧环、声波与流光文字 3 种进行中状态胶囊。",
    whenToUse: [
      "按钮、输入框与小控件加载使用 Spinner",
      "后台任务或流式处理中展示带标签的胶囊态使用 ThinkingIndicator",
    ],
    whenNotToUse: [
      "已知完成百分比的任务优先使用 Progress",
    ],
    props: [
      { name: "size (Spinner)", type: "number", defaultValue: "14", description: "加载环尺寸" },
      { name: "variant (ThinkingIndicator)", type: "\"orbital\" | \"wave\" | \"shimmer\"", defaultValue: "\"orbital\"", description: "动效形态" },
      { name: "label / meta / active", type: "ReactNode / ReactNode / boolean", description: "文案、附加信息与启停" },
    ],
    example: `<ThinkingIndicator variant="wave" label="处理中…" meta="12s" />`,
    aiSnippet: "<Spinner size={16} />；<ThinkingIndicator variant=\"orbital|wave|shimmer\" label meta active />。",
  },

  // ——— 6. Charts 数据图表 ———
  {
    id: "area-chart",
    name: "AreaChart",
    title: "面积与折线图",
    category: "charts",
    exports: ["AreaChart"],
    tags: ["多系列", "曲线/折线", "图例筛选", "悬停游标"],
    summary: "零依赖纯 SVG 平滑面积/折线图，支持多系列图例切换显隐、网格开关与动态悬停提示框。",
    whenToUse: [
      "连续时间序列趋势对比",
    ],
    whenNotToUse: [
      "单值迷你趋势优先使用 Sparkline",
    ],
    props: [
      { name: "labels / series", type: "string[] / ChartSeries[]", required: true, description: "横轴标签与系列数据" },
      { name: "height", type: "number | \"auto\"", defaultValue: "210", description: "像素高度或弹性填满容器" },
      { name: "curved / showArea / showGrid / showLegend", type: "boolean", description: "曲线平滑、面积填充、网格与图例开关" },
      { name: "unit / formatValue", type: "string / (v: number) => string", description: "单位与数值格式化" },
    ],
    example: `<AreaChart labels={["Mon", "Tue", "Wed", "Thu"]} series={[{ key: "v", label: "请求", data: [120, 180, 150, 240] }]} height={180} />`,
    aiSnippet: "<AreaChart labels series height curved showArea showGrid showLegend unit formatValue />。",
  },
  {
    id: "bar-chart",
    name: "BarChart",
    title: "柱状图",
    category: "charts",
    exports: ["BarChart"],
    tags: ["分组", "堆叠", "百分比堆叠", "段级高亮", "图例筛选", "悬停提示"],
    summary: "支持分组对比、连续实心柱身堆叠（绝对值 / 100% 占比）、段级悬停聚焦、图例双向联动与可扩展 Tooltip 的纯 SVG 柱状图。",
    whenToUse: [
      "多类别数量对比、单柱多类型总量构成或 100% 占比构成比较",
    ],
    whenNotToUse: [
      "高频连续时间点趋势优先使用 AreaChart",
    ],
    props: [
      { name: "labels / series", type: "string[] / ChartSeries[]", required: true, description: "分类标签与系列（堆叠模式下按数组顺序自底向上叠放）" },
      { name: "stacked", type: "boolean | \"percent\"", defaultValue: "false", description: "false 分组对比，true 绝对值连续实心堆叠，\"percent\" 为 100% 占比堆叠" },
      { name: "height / showGrid / showLegend / unit", type: "number|\"auto\" / boolean / boolean / string", description: "高度、网格、图例与单位" },
      { name: "formatValue / formatAxisValue", type: "(v: number) => string", description: "Tooltip 数值与 Y 轴刻度自定义格式化" },
      { name: "totalLabel", type: "ReactNode", defaultValue: "\"合计\"", description: "堆叠 Tooltip 合计行文案，传 null 可隐藏（不绑定 i18n）" },
      { name: "showZeroInTooltip / showPercent", type: "boolean", description: "控制 Tooltip 是否显示 0 值段与占比百分比（默认堆叠模式隐藏 0 值并显示占比）" },
      { name: "renderTooltipFooter", type: "(ctx: BarChartTooltipContext) => ReactNode", description: "Tooltip 底部自定义扩展槽（如节省金额、同比或备注指标）" },
    ],
    example: `<BarChart stacked totalLabel="总 token" labels={["12/25", "12/26", "12/27"]} series={[{ key: "miss", label: "输入·未命中", data: [290, 1200, 42] }, { key: "hit", label: "输入·命中", data: [0, 0, 12] }, { key: "out", label: "输出", data: [28, 3.3, 16] }]} height={200} />`,
    aiSnippet: "<BarChart labels series stacked={boolean|\"percent\"} height showGrid showLegend unit formatValue formatAxisValue totalLabel showZeroInTooltip showPercent renderTooltipFooter />。",
  },
  {
    id: "donut-chart",
    name: "DonutChart",
    title: "环形分布图",
    category: "charts",
    exports: ["DonutChart"],
    tags: ["占比", "中心读数", "交互图例"],
    summary: "悬浮扇区或图例自动高亮并更新中心读数与百分比的环形图。",
    whenToUse: [
      "3–6 个分类的占比分布展示",
    ],
    whenNotToUse: [
      "单项完成度优先使用 RadialGauge 或 MiniRing",
    ],
    props: [
      { name: "data", type: "DonutSlice[]", required: true, description: "扇区数据（key / label / value / color?）" },
      { name: "size / thickness", type: "number", defaultValue: "168 / 18", description: "外径与环宽" },
      { name: "centerLabel / centerValue / unit / showLegend", type: "ReactNode / ReactNode / string / boolean", description: "中心文案与图例控制" },
    ],
    example: `<DonutChart data={[{ key: "a", label: "已用", value: 64 }, { key: "b", label: "空闲", value: 36 }]} centerValue="100" centerLabel="GB" />`,
    aiSnippet: "<DonutChart data size thickness centerLabel centerValue unit showLegend />。",
  },
  {
    id: "radial-gauge",
    name: "RadialGauge & MiniRing",
    title: "仪表盘与微进度环",
    category: "charts",
    exports: ["RadialGauge", "MiniRing"],
    tags: ["ring/semi", "阈值变色", "紧凑微环"],
    summary: "RadialGauge 支持 270° 圆环与 180° 半圆仪表；MiniRing 适合在紧凑卡片与列表行内呈现占比。",
    whenToUse: [
      "负载、利用率、评分或温度等带阈值的单值指标",
    ],
    whenNotToUse: [
      "多分类对比请使用 BarChart 或 DonutChart",
    ],
    props: [
      { name: "value / max", type: "number", description: "当前读数与最大值" },
      { name: "arc (RadialGauge)", type: "\"ring\" | \"semi\"", defaultValue: "\"ring\"", description: "270° 圆环或 180° 半圆" },
      { name: "tone", type: "\"accent\" | \"good\" | \"warn\" | \"bad\" | \"auto\"", defaultValue: "\"auto\"", description: "auto 按比例自动变色" },
      { name: "size / thickness / label / unit", type: "number / number / ReactNode / string", description: "尺寸、粗细、标签与单位" },
    ],
    example: `<div className="flex items-center gap-6">
  <RadialGauge value={74} label="CPU" arc="semi" size={110} />
  <MiniRing value={62} size={44} />
</div>`,
    aiSnippet: "<RadialGauge value max label unit size arc=\"ring|semi\" tone=\"auto|accent|good|warn|bad\" />；紧凑用 <MiniRing value size tone label />。",
  },
  {
    id: "sparkline",
    name: "Sparkline",
    title: "迷你趋势线",
    category: "charts",
    exports: ["Sparkline"],
    tags: ["内联趋势", "面积渐变", "尾点高亮"],
    summary: "无坐标轴的超轻量平滑趋势线，适合嵌入 Metric、表格或紧凑卡片。",
    whenToUse: [
      "需要在一行或小卡片内直观表达走势方向时",
    ],
    whenNotToUse: [
      "需要坐标刻度与悬浮读数时改用 AreaChart",
    ],
    props: [
      { name: "data", type: "number[]", required: true, description: "数值序列（至少 2 个点）" },
      { name: "width / height / color / live", type: "number / number / string / boolean", defaultValue: "112 / 30", description: "尺寸、颜色与末尾高亮圆点" },
    ],
    example: `<Sparkline data={[12, 18, 15, 28, 24, 34]} width={120} height={32} />`,
    aiSnippet: "<Sparkline data width height color live />。",
  },
  {
    id: "heatmap-chart",
    name: "HeatmapChart",
    title: "热力矩阵图",
    category: "charts",
    exports: ["HeatmapChart"],
    tags: ["活跃度", "矩阵网格", "悬浮详情"],
    summary: "纯 SVG/DOM 热力格子矩阵，自动按主题色阶映射密度并支持悬浮 tooltip。",
    whenToUse: [
      "日历活跃度、时段分布或矩阵强度可视化",
    ],
    whenNotToUse: [
      "精确数值比较优先使用 BarChart",
    ],
    props: [
      { name: "data", type: "HeatmapCell[]", required: true, description: "格子数组（{ label, value }）" },
      { name: "rows / cellSize / gap / unit / showLegend", type: "number / number / number / string / boolean", defaultValue: "7 / 14 / 4", description: "行数、格子尺寸、间距、单位与图例" },
    ],
    example: `<HeatmapChart data={cells} rows={7} cellSize={12} gap={3} />`,
    aiSnippet: "<HeatmapChart data rows cellSize gap unit showLegend />。",
  },

  // ——— 7. Theme & Motion 主题与动效 ———
  {
    id: "theme",
    name: "MidouProvider & AccentPicker",
    title: "主题上下文与强调色",
    category: "theme-motion",
    exports: ["MidouProvider", "ThemeProvider", "useTheme", "AccentPicker", "ACCENT_PRESETS"],
    tags: ["7 套主题", "日夜双模", "局部作用域", "图标字重"],
    summary: "统一管理 7 套 WCAG 校准强调色、明暗/跟随系统模式、减少动效偏好与全局图标字重。",
    whenToUse: [
      "应用根组件必须包裹 MidouProvider",
      "设置页或工具栏切换主题色使用 AccentPicker",
    ],
    whenNotToUse: [
      "不要硬编码颜色或手动增删 documentElement class",
    ],
    props: [
      { name: "defaultAccent / accent / onAccentChange", type: "AccentTheme", defaultValue: "\"ember\"", description: "ember / cobalt / emerald / violet / rose / cyan / graphite" },
      { name: "defaultMode / mode / onModeChange", type: "\"light\" | \"dark\" | \"system\"", defaultValue: "\"light\"", description: "明暗模式" },
      { name: "defaultIconWeight", type: "IconWeight", defaultValue: "\"duotone\"", description: "全局图标字重" },
      { name: "applyToDocument", type: "boolean", defaultValue: "true", description: "false 时仅作用于局部容器" },
      { name: "value / size / showLabels (AccentPicker)", type: "AccentTheme | null / \"sm\" | \"md\" / boolean", description: "传 null 表示不选中任何色点；省略时自动跟随全局主题" },
    ],
    example: `<MidouProvider defaultAccent="cobalt" defaultMode="dark">
  <AccentPicker showLabels />
</MidouProvider>`,
    aiSnippet: "入口引入 \"midou-ui/style.css\"，根部包裹 <MidouProvider defaultAccent defaultMode />，切换主题用 <AccentPicker size showLabels />。",
  },
  {
    id: "motion",
    name: "Motion 组件族",
    title: "物理动效组件",
    category: "theme-motion",
    exports: ["Reveal", "StaggerList", "StaggerItem", "AnimatedNumber", "SpotlightCard", "Magnetic", "MorphPill", "GlowFrame", "StreamingText"],
    tags: ["数字滚动", "聚光卡", "磁吸", "流光边框", "流式打字"],
    summary: "9 个遵循 reduce-motion 的物理动效原语：入场、错峰列表、弹簧数字滚动、光标聚光、磁性吸附、形态胶囊、流光描边与逐词打字。",
    whenToUse: [
      "按需克制地增强关键数值、状态切换或重点展示区块",
    ],
    whenNotToUse: [
      "高密度表格每一行不要叠加 GlowFrame 或 SpotlightCard",
    ],
    props: [
      { name: "value / decimals / prefix / suffix (AnimatedNumber)", type: "number / number / string / string", description: "零重渲染弹簧数字滚动" },
      { name: "direction / distance / delay / blur (Reveal)", type: "RevealDirection / number / number / boolean", description: "入场渐显方向与参数" },
      { name: "active / radius (GlowFrame)", type: "boolean / number", description: "旋转流光边框启停（始终挂载零形变）" },
      { name: "tilt / radius (SpotlightCard)", type: "boolean / number", description: "光标聚光与可选 3D 微倾" },
      { name: "text / active / speedMs (StreamingText)", type: "string / boolean / number", description: "渐显流式文本" },
    ],
    example: `<AnimatedNumber value={1284} />
<MorphPill stateKey={ok ? "ok" : "wait"} tone={ok ? "good" : "neutral"} label={ok ? "已连接" : "连接中"} />`,
    aiSnippet: "动效优先复用 <AnimatedNumber> / <Reveal> / <StaggerList> / <SpotlightCard> / <Magnetic> / <MorphPill> / <GlowFrame> / <StreamingText>。",
  },
  {
    id: "hooks",
    name: "springs & Hooks",
    title: "弹簧常量与交互工具",
    category: "theme-motion",
    exports: ["springs", "easings", "durations", "useReducedMotionPreference", "usePresence", "useClickOutside", "useOverlayEscape", "cx", "copyText"],
    summary: "提供 6 条物理弹簧预设以及 IME 安全的浮层 Escape 栈、外部点击检测、class 拼接与剪贴板工具函数。",
    whenToUse: [
      "自建浮层必用 useOverlayEscape(open, onClose)",
      "自建动画必用 springs.* 保证手感一致",
    ],
    whenNotToUse: [
      "不要手写全局 Escape 监听掀翻叠层浮层",
    ],
    props: [
      { name: "springs.tactile / snappy / smooth / popover / gentle / bouncy", type: "Transition", description: "统一阻尼弹簧参数" },
      { name: "useOverlayEscape(active, onClose)", type: "() => boolean", description: "栈式关闭最顶层浮层并忽略 IME 组词态" },
      { name: "useClickOutside(onOutside)", type: "RefObject<T>", description: "点击容器外部时触发关闭回调" },
      { name: "cx / copyText", type: "fn", description: "类名拼接与跨环境安全剪贴板写入" },
    ],
    example: `const ref = useClickOutside<HTMLDivElement>(() => setOpen(false));
useOverlayEscape(open, () => setOpen(false));`,
    aiSnippet: "复用 springs.*、useOverlayEscape(open, onClose)、useClickOutside(fn)、cx() 与 copyText()。",
  },
] as const;
