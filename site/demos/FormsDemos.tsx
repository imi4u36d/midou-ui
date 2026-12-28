// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import {
  Button,
  Checkbox,
  Field,
  Input,
  SearchInput,
  Segmented,
  Select,
  Slider,
  Switch,
  Textarea,
  type SelectGroup,
  type SelectOption,
} from "../../src";
import { DemoSection } from "./DemoSection";

export function InputDemo() {
  const [val, setVal] = useState("demo-workspace");
  const [search, setSearch] = useState("");
  const [hasError, setHasError] = useState(false);

  return (
    <div className="space-y-4">
      <DemoSection
        title="4 档尺寸与幽灵态"
        description="xs (28px) / sm (30px) / md (34px) / lg (40px)，以及无边框 ghost 变体。"
        code={`<Input size="xs" placeholder="xs (28px)" />
<Input size="sm" placeholder="sm (30px)" />
<Input size="md" placeholder="md (34px)" />
<Input size="lg" placeholder="lg (40px)" />
<Input variant="ghost" placeholder="无边框 ghost 输入框" />`}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input size="xs" placeholder="xs (28px)" />
          <Input size="sm" placeholder="sm (30px)" />
          <Input size="md" placeholder="md (34px)" />
          <Input size="lg" placeholder="lg (40px)" />
          <Input variant="ghost" placeholder="无边框 ghost 输入框（悬停/聚焦显示轮廓）" className="sm:col-span-2" />
        </div>
      </DemoSection>

      <DemoSection
        title="图标、前后缀饰件与可清空"
        description="支持 icon、leading、trailing 与 clearable / onClear。"
        code={`<Input icon="globe" value={val} onChange={(e) => setVal(e.target.value)} clearable onClear={() => setVal("")} />
<Input leading={<span className="text-[12px]">https://</span>} trailing={<span className="text-[12px]">.dev</span>} placeholder="domain" />
<Input icon="lock" trailing={<Button size="xs" variant="ghost">校验</Button>} placeholder="输入密钥" />`}
      >
        <div className="space-y-3">
          <Input
            icon="globe"
            value={val}
            onChange={(e) => setVal(e.target.value)}
            clearable
            onClear={() => setVal("")}
            placeholder="输入工作区标识…"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              leading={<span className="font-mono text-[12px]">https://</span>}
              trailing={<span className="font-mono text-[12px]">.dev</span>}
              placeholder="my-app"
            />
            <Input
              icon="key"
              type="password"
              placeholder="输入访问令牌"
              trailing={<Button size="xs" variant="ghost">校验</Button>}
            />
          </div>
        </div>
      </DemoSection>

      <DemoSection
        title="SearchInput 快捷键与加载态"
        description="空值时右侧显示快捷键提示，loading 时图标切换为旋转环。"
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <SearchInput
            value={search}
            onChange={setSearch}
            size="sm"
            shortcut={["⌘", "K"]}
            placeholder="搜索组件或配置…"
          />
          <SearchInput
            value={search}
            onChange={setSearch}
            size="sm"
            loading
            placeholder="检索中…"
          />
        </div>
      </DemoSection>

      <DemoSection
        title="Field 垂直与水平布局"
        description="支持 required 必填星号、hint 右侧提示、description 底部说明与 error 错误状态。"
      >
        <div className="space-y-4">
          <Checkbox checked={hasError} onChange={setHasError} label="预览错误态" size="sm" />
          <Field
            label="项目名称"
            required
            hint="必填"
            description="仅支持小写字母、数字与连字符"
            error={hasError ? "名称不能为空且不能包含空格" : undefined}
          >
            <Input placeholder="my-project" error={hasError} />
          </Field>
          <Field
            layout="horizontal"
            label="API 地址"
            hint="水平排版"
            description="桌面设置面板常用双栏表单结构"
          >
            <Input placeholder="https://api.example.com" />
          </Field>
        </div>
      </DemoSection>
    </div>
  );
}

export function TextareaDemo() {
  const [text, setText] = useState("支持自动按内容增高，并在右下角实时显示字符计数。");
  return (
    <div className="space-y-4">
      <DemoSection
        title="自动增高与字数统计"
        description="autoResize + maxRows 自动调整高度，showCount + maxLength 显示计数。"
        code={`<Textarea rows={2} autoResize maxRows={6} showCount maxLength={160} value={text} onChange={(e) => setText(e.target.value)} />`}
      >
        <Textarea
          rows={2}
          autoResize
          maxRows={6}
          showCount
          maxLength={160}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入多行内容试试自动增高…"
        />
      </DemoSection>

      <DemoSection title="可拉伸、错误态与禁用态">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Textarea rows={3} resizable placeholder="resizable 可纵向拖拽" />
          <Textarea rows={3} error defaultValue="校验失败内容" />
          <Textarea rows={3} disabled defaultValue="禁用态只读文本" />
        </div>
      </DemoSection>
    </div>
  );
}

const GROUPED_REGIONS: SelectGroup<string>[] = [
  {
    key: "asia",
    label: "亚太区域",
    icon: "globe",
    badge: 3,
    options: [
      { value: "hk", label: "香港", description: "低延迟接入点", meta: "18ms", keywords: "hong kong" },
      { value: "tyo", label: "东京", description: "亚太主集群", meta: "32ms", keywords: "tokyo japan" },
      { value: "sgp", label: "新加坡", description: "东南亚枢纽", meta: "44ms", keywords: "singapore" },
    ],
  },
  {
    key: "americas",
    label: "美洲区域",
    icon: "chip",
    badge: 2,
    options: [
      { value: "sfo", label: "旧金山", description: "北美西岸", meta: "128ms", keywords: "san francisco" },
      { value: "nyc", label: "纽约", description: "维护中", meta: "—", disabled: true },
    ],
  },
];

const RICH_OPTIONS: SelectOption<string>[] = [
  { value: "fast", label: "极速模式", icon: "bolt", description: "优先最低响应延迟", meta: "P95 < 40ms" },
  { value: "balanced", label: "均衡模式", icon: "sliders", description: "兼顾吞吐量与稳定性", meta: "推荐" },
  { value: "strict", label: "安全模式", icon: "shield", description: "启用完整校验与审计", meta: "合规" },
];

export function SelectDemo() {
  const [sizeVal, setSizeVal] = useState("opt1");
  const [region, setRegion] = useState("hk");
  const [mode, setMode] = useState("balanced");
  const [searchVal, setSearchVal] = useState("hk");
  const [ghostVal, setGhostVal] = useState("recent");

  const basicOpts = [
    { value: "opt1", label: "选项一" },
    { value: "opt2", label: "选项二" },
    { value: "opt3", label: "选项三（禁用）", disabled: true },
  ];

  return (
    <div className="space-y-4">
      <DemoSection
        title="基础单选与 3 档尺寸"
        description="xs (28px) / sm (30px) / md (34px)，支持禁用项。"
        code={`<Select size="xs" value={v} onChange={setV} options={opts} />
<Select size="sm" value={v} onChange={setV} options={opts} />
<Select size="md" value={v} onChange={setV} options={opts} />`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select size="xs" value={sizeVal} onChange={setSizeVal} options={basicOpts} />
          <Select size="sm" value={sizeVal} onChange={setSizeVal} options={basicOpts} />
          <Select size="md" value={sizeVal} onChange={setSizeVal} options={basicOpts} />
        </div>
      </DemoSection>

      <DemoSection
        title="分段标题与分组（groups）"
        description="带组头标题、组图标、数量徽标、组间分隔线与选项描述。"
        code={`<Select
  value={region}
  onChange={setRegion}
  menuWidth={260}
  groups={[
    {
      key: "asia",
      label: "亚太区域",
      icon: "globe",
      badge: 3,
      options: [
        { value: "hk", label: "香港", description: "低延迟接入点", meta: "18ms" },
        { value: "tyo", label: "东京", description: "亚太主集群", meta: "32ms" },
      ],
    },
    { key: "us", label: "美洲区域", options: [...] },
  ]}
/>`}
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select
            value={region}
            onChange={setRegion}
            groups={GROUPED_REGIONS}
            menuWidth={268}
            placeholder="选择区域…"
          />
          <span className="text-[12px] text-ink3">当前值：{region || "未选择"}</span>
        </div>
      </DemoSection>

      <DemoSection
        title="富选项（图标 + 描述 + 右侧 meta）"
        description="showSelectedIcon 默认开启，未显式传 icon 时自动把选中项图标同步到触发器。"
      >
        <Select value={mode} onChange={setMode} options={RICH_OPTIONS} menuWidth={260} />
      </DemoSection>

      <DemoSection
        title="可搜索与可清空"
        description="searchable 支持跨组实时关键字过滤与键盘上下回车选择；clearable 独立清空钮不嵌套在触发器 button 内。"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select
            searchable
            clearable
            value={searchVal}
            onChange={setSearchVal}
            onClear={() => setSearchVal("")}
            groups={GROUPED_REGIONS}
            searchPlaceholder="搜索城市或英文名…"
            emptyText="没有匹配节点"
            placeholder="请选择节点…"
            menuWidth={268}
          />
          <Select
            fullWidth
            value={mode}
            onChange={setMode}
            options={RICH_OPTIONS}
            className="max-w-[260px]"
          />
        </div>
      </DemoSection>

      <DemoSection
        title="无边框 ghost、弹出方向与校验态"
        description='ghost 适配工具栏辅助筛选；支持 direction="up" / align="right"、error 与 disabled。'
      >
        <div className="flex flex-wrap items-center gap-3">
          <Select
            ghost
            size="sm"
            value={ghostVal}
            onChange={setGhostVal}
            options={[
              { value: "recent", label: "最近更新" },
              { value: "name", label: "按名称" },
              { value: "size", label: "按体积" },
            ]}
          />
          <Select
            direction="up"
            align="right"
            size="sm"
            value={ghostVal}
            onChange={setGhostVal}
            options={[
              { value: "recent", label: "向上弹出" },
              { value: "name", label: "右对齐" },
            ]}
          />
          <Select error size="sm" value="" placeholder="校验错误态" onChange={() => {}} options={basicOpts} />
          <Select disabled size="sm" value="opt1" onChange={() => {}} options={basicOpts} />
        </div>
      </DemoSection>
    </div>
  );
}

export function SwitchDemo() {
  const [a, setA] = useState(true);
  const [b, setB] = useState(false);
  const [c, setC] = useState(true);

  return (
    <div className="space-y-4">
      <DemoSection
        title="尺寸与状态"
        description="sm (32×18) / md (40×22)，支持 loading 内嵌加载环与 disabled。"
      >
        <div className="flex flex-wrap items-center gap-6">
          <Switch checked={a} onChange={setA} size="sm" label="小开关" />
          <Switch checked={a} onChange={setA} size="md" label="默认开关" />
          <Switch checked={true} onChange={() => {}} loading label="加载中" />
          <Switch checked={false} onChange={() => {}} disabled label="禁用关" />
          <Switch checked={true} onChange={() => {}} disabled label="禁用开" />
        </div>
      </DemoSection>

      <DemoSection title="带文字与描述（左右排布）">
        <div className="max-w-[380px] space-y-4">
          <Switch
            checked={b}
            onChange={setB}
            text="实时同步"
            description="配置变更后自动推送到已连接客户端"
          />
          <Switch
            checked={c}
            onChange={setC}
            labelPosition="left"
            text="精简视图"
            description="标签位于开关左侧（labelPosition='left'）"
            className="w-full justify-between"
          />
        </div>
      </DemoSection>
    </div>
  );
}

export function CheckboxDemo() {
  const [items, setItems] = useState([true, false, true]);
  const allChecked = items.every(Boolean);
  const someChecked = items.some(Boolean) && !allChecked;

  return (
    <div className="space-y-4">
      <DemoSection
        title="半选态与全选联动"
        description="indeterminate 自动同步 DOM 属性并设置 aria-checked='mixed'。"
      >
        <div className="space-y-3">
          <Checkbox
            checked={allChecked}
            indeterminate={someChecked}
            onChange={(next) => setItems([next, next, next])}
            label="全选模块"
            description="点击切换全部子项选中状态"
          />
          <div className="ml-6 flex flex-col gap-2">
            {["核心样式", "表单控件", "数据图表"].map((name, idx) => (
              <Checkbox
                key={name}
                size="sm"
                checked={items[idx]}
                onChange={(next) =>
                  setItems((prev) => prev.map((v, i) => (i === idx ? next : v)))
                }
                label={name}
              />
            ))}
          </div>
        </div>
      </DemoSection>

      <DemoSection title="尺寸与禁用">
        <div className="flex flex-wrap items-center gap-6">
          <Checkbox checked onChange={() => {}} size="sm" label="sm 尺寸" />
          <Checkbox checked onChange={() => {}} size="md" label="md 尺寸" />
          <Checkbox checked={false} onChange={() => {}} disabled label="禁用未选" />
          <Checkbox checked onChange={() => {}} disabled label="禁用已选" />
        </div>
      </DemoSection>
    </div>
  );
}

export function SliderDemo() {
  const [a, setA] = useState(40);
  const [b, setB] = useState(60);
  const [c, setC] = useState(0.7);

  return (
    <div className="space-y-4">
      <DemoSection
        title="基础、极值与读数浮窗"
        description="悬停或拖拽时上方浮现数值胶囊，showMinMax 显示两端范围。"
      >
        <div className="max-w-[380px] space-y-5">
          <Slider value={a} min={0} max={100} step={1} onChange={setA} showValue showMinMax />
          <Slider
            value={c}
            min={0}
            max={2}
            step={0.05}
            size="sm"
            onChange={setC}
            showValue
            formatValue={(v) => v.toFixed(2)}
          />
        </div>
      </DemoSection>

      <DemoSection title="刻度标记（marks）与禁用态">
        <div className="max-w-[400px] space-y-6">
          <Slider
            value={b}
            min={0}
            max={100}
            step={10}
            onChange={setB}
            showValue
            marks={[
              { value: 0, label: "低" },
              { value: 30, label: "30%" },
              { value: 60, label: "均衡" },
              { value: 100, label: "高" },
            ]}
          />
          <Slider value={45} min={0} max={100} step={1} disabled onChange={() => {}} />
        </div>
      </DemoSection>
    </div>
  );
}

export function SegmentedDemo() {
  const [textVal, setTextVal] = useState("day");
  const [iconText, setIconText] = useState("edit");
  const [iconOnly, setIconOnly] = useState("grid");
  const [badgeVal, setBadgeVal] = useState("all");

  return (
    <div className="space-y-4">
      <DemoSection
        title="4 种选项形态"
        description="纯文字、图标+文字、纯图标与带数量徽标。"
        code={`<Segmented value={v} onChange={setV} options={[{ value: "day", label: "日" }, { value: "week", label: "周" }]} />
<Segmented value={v} onChange={setV} options={[{ value: "grid", icon: "overview", ariaLabel: "网格" }, { value: "list", icon: "logs", ariaLabel: "列表" }]} />`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <Segmented
            value={textVal}
            onChange={setTextVal}
            options={[
              { value: "day", label: "日" },
              { value: "week", label: "周" },
              { value: "month", label: "月" },
            ]}
          />
          <Segmented
            value={iconText}
            onChange={setIconText}
            options={[
              { value: "edit", label: "编辑", icon: "compose" },
              { value: "preview", label: "预览", icon: "eye" },
            ]}
          />
          <Segmented
            value={iconOnly}
            onChange={setIconOnly}
            options={[
              { value: "grid", icon: "overview", ariaLabel: "网格" },
              { value: "list", icon: "logs", ariaLabel: "列表" },
              { value: "code", icon: "code", ariaLabel: "代码" },
            ]}
          />
          <Segmented
            value={badgeVal}
            onChange={setBadgeVal}
            options={[
              { value: "all", label: "全部", badge: 24 },
              { value: "open", label: "待办", badge: 6 },
            ]}
          />
        </div>
      </DemoSection>

      <DemoSection title="尺寸、accent 变体与通栏">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {(["xs", "sm", "md"] as const).map((s) => (
              <Segmented
                key={s}
                size={s}
                variant="accent"
                value={textVal}
                onChange={setTextVal}
                options={[
                  { value: "day", label: s },
                  { value: "week", label: "周" },
                ]}
              />
            ))}
          </div>
          <div className="max-w-[360px]">
            <Segmented
              fullWidth
              size="sm"
              value={textVal}
              onChange={setTextVal}
              options={[
                { value: "day", label: "按日" },
                { value: "week", label: "按周" },
                { value: "month", label: "按月" },
              ]}
            />
          </div>
        </div>
      </DemoSection>
    </div>
  );
}
