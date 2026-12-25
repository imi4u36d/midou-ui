// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useState } from "react";
import { motion } from "motion/react";

import {
  AccentPicker,
  Button,
  Callout,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Collapsible,
  CopyButton,
  Drawer,
  Empty,
  Field,
  Grid,
  Icon,
  IconButton,
  Input,
  Kbd,
  MenuDivider,
  MenuItem,
  MenuLabel,
  Metric,
  Modal,
  Pill,
  Popover,
  Progress,
  PulseDot,
  Row,
  SearchInput,
  Segmented,
  Select,
  SettingsGroup,
  Skeleton,
  Slider,
  Spinner,
  StatCard,
  Switch,
  TabPanel,
  Tabs,
  Tag,
  Textarea,
  Tooltip,
  springs,
  toast,
  useClickOutside,
  useTheme,
  type ButtonSize,
  type ButtonVariant,
  type IconWeight,
} from "../../src";

export function ProviderThemeDemo() {
  const { iconWeight, setIconWeight } = useTheme();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-line bg-well/55 p-4">
        <div>
          <div className="text-[12.5px] font-semibold text-ink">全局强调色（7 套 WCAG 预设）</div>
          <div className="mt-1.5">
            <AccentPicker showLabels />
          </div>
        </div>
        <Select<IconWeight>
          size="sm"
          value={iconWeight}
          onChange={setIconWeight}
          options={[
            { value: "duotone", label: "duotone" },
            { value: "regular", label: "regular" },
            { value: "bold", label: "bold" },
            { value: "light", label: "light" },
            { value: "fill", label: "fill" },
          ]}
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {(["cobalt", "emerald", "violet"] as const).map((a) => (
          <div
            key={a}
            data-accent={a}
            className="rounded-[13px] border border-accent-line/60 bg-accent-soft p-3.5"
          >
            <div className="font-mono text-[11px] font-semibold text-accent">data-accent="{a}"</div>
            <div className="mt-2">
              <Button variant="primary" size="xs" icon="sparkles">局部作用域</Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function IconDemo() {
  const sample = ["sparkles", "cpu", "brain", "database", "gauge", "shield", "terminal", "waveform", "layers", "palette", "bolt", "microphone"] as const;
  return (
    <div className="flex flex-wrap items-center gap-3">
      {sample.map((name) => (
        <div
          key={name}
          className="flex flex-col items-center gap-1.5 rounded-[12px] border border-line bg-well/55 px-3.5 py-2.5"
        >
          <Icon name={name} size={20} className="text-ink" />
          <span className="font-mono text-[10px] text-ink3">{name}</span>
        </div>
      ))}
    </div>
  );
}

export function MotionCoreDemo() {
  const [nudge, setNudge] = useState(false);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[12.5px] text-ink2">点击对比 6 条弹簧曲线的回弹手感</span>
        <Button size="xs" variant="soft" icon="refresh" onClick={() => setNudge((v) => !v)}>
          {nudge ? "复位" : "发射"}
        </Button>
      </div>
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {(["tactile", "snappy", "smooth", "popover", "gentle", "bouncy"] as const).map((key) => (
          <div key={key} className="rounded-[11px] border border-line bg-well/55 p-3">
            <div className="mb-2 font-mono text-[11px] text-ink2">springs.{key}</div>
            <div className="h-3 overflow-hidden rounded-full bg-surface p-0.5">
              <motion.div
                animate={{ x: nudge ? "190%" : "0%" }}
                transition={springs[key]}
                className="h-2 w-8 rounded-full bg-accent-fill"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ButtonDemo() {
  const [variant, setVariant] = useState<ButtonVariant>("primary");
  const [size, setSize] = useState<ButtonSize>("md");
  const [loading, setLoading] = useState(false);
  const [pill, setPill] = useState(false);

  return (
    <div className="space-y-5">
      <div className="flex min-h-[96px] flex-wrap items-center justify-center gap-3 rounded-[14px] border border-line bg-well/55 p-5">
        <Button variant={variant} size={size} loading={loading} pill={pill} icon="sparkles">
          Midou Action
        </Button>
        <IconButton icon="settings" label="设置" variant={variant} size="iconSm" />
        <CopyButton text="npm install midou-ui motion" />
        <Spinner size={18} className="text-accent" />
      </div>

      <div className="flex flex-wrap items-center gap-4 text-[12px]">
        <Segmented<ButtonVariant>
          size="sm"
          value={variant}
          onChange={setVariant}
          options={[
            { value: "primary", label: "primary" },
            { value: "secondary", label: "secondary" },
            { value: "soft", label: "soft" },
            { value: "ghost", label: "ghost" },
            { value: "danger", label: "danger" },
          ]}
        />
        <Segmented<"xs" | "sm" | "md">
          size="sm"
          value={size === "xs" || size === "sm" || size === "md" ? size : "md"}
          onChange={(v) => setSize(v)}
          options={[
            { value: "xs", label: "xs" },
            { value: "sm", label: "sm" },
            { value: "md", label: "md" },
          ]}
        />
        <Checkbox checked={loading} onChange={setLoading} label="loading" />
        <Checkbox checked={pill} onChange={setPill} label="pill" />
      </div>
    </div>
  );
}

export function KbdSkeletonDemo() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
      <div className="flex flex-wrap items-center gap-3 rounded-[13px] border border-line bg-well/55 p-4">
        <Kbd keys={["⌘", "K"]} />
        <Kbd keys={["⌘", "⇧", "Space"]} />
        <Kbd keys={["↵"]} size="xs" />
      </div>
      <div className="space-y-2.5 rounded-[13px] border border-line bg-well/55 p-4">
        <div className="flex items-center gap-3">
          <Skeleton variant="circle" width={36} height={36} />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" width="55%" />
            <Skeleton variant="text" width="85%" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function InputDemo() {
  const [search, setSearch] = useState("");
  const [err, setErr] = useState(false);
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="模型仓库" hint="支持 HuggingFace 路径" error={err ? "路径格式不正确" : undefined}>
          <Input placeholder="Qwen/Qwen3-32B" error={err} />
        </Field>
        <Field label="实时搜索">
          <SearchInput value={search} onChange={setSearch} placeholder="搜索组件…" />
        </Field>
      </div>
      <Field label="系统提示词">
        <Textarea rows={2} placeholder="你是运行在本地设备上的专业助手…" error={err} />
      </Field>
      <Checkbox checked={err} onChange={setErr} label="预览 error 校验态" />
    </div>
  );
}

export function SelectionDemo() {
  const [range, setRange] = useState<"24h" | "7d" | "30d">("24h");
  const [engine, setEngine] = useState("metal");
  return (
    <div className="flex flex-wrap items-center gap-5">
      <Segmented
        value={range}
        onChange={setRange}
        options={[
          { value: "24h", label: "24 小时" },
          { value: "7d", label: "7 天" },
          { value: "30d", label: "30 天" },
        ]}
      />
      <Select
        value={engine}
        onChange={setEngine}
        options={[
          { value: "metal", label: "Apple Metal 3" },
          { value: "cuda", label: "NVIDIA CUDA 12" },
          { value: "vulkan", label: "Vulkan Compute" },
          { value: "cpu", label: "CPU Fallback" },
        ]}
      />
    </div>
  );
}

export function TogglesDemo() {
  const [sw, setSw] = useState(true);
  const [ck, setCk] = useState(true);
  const [val, setVal] = useState(0.7);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-6">
        <Switch checked={sw} onChange={setSw} label="GPU 加速" />
        <Checkbox checked={ck} onChange={setCk} label="自动加载最近模型" />
      </div>
      <div className="max-w-[320px]">
        <div className="mb-1 flex justify-between text-[12px]">
          <span className="text-ink2">Temperature</span>
          <span className="font-mono text-accent">{val.toFixed(2)}</span>
        </div>
        <Slider value={val} min={0} max={2} step={0.05} onChange={setVal} showValue />
      </div>
    </div>
  );
}

export function CardDemo() {
  return (
    <div className="space-y-4">
      <Callout tone="info" title="组合建议" description="外层用 Card / SettingsGroup，内层辅区使用 variant='well' 避免边框嵌套噪音。" />
      <Grid cols={2} gap="sm">
        <StatCard label="解码速率" value="48.6" unit="tok/s" delta="+12.4%" deltaTone="good" icon="bolt" />
        <Card variant="accent">
          <CardHeader title="accent 卡片" description="自动适配当前强调色" />
          <CardContent className="text-[12.5px] text-ink2">适合高亮升级引导或选中态配置项。</CardContent>
        </Card>
      </Grid>
      <SettingsGroup title="偏好示例">
        <Row title="硬件加速" detail="启用 Metal 后端">
          <Switch checked onChange={() => {}} />
        </Row>
      </SettingsGroup>
    </div>
  );
}

export function TabsDemo() {
  const [tab, setTab] = useState<"overview" | "api" | "changelog">("overview");
  return (
    <div className="space-y-3">
      <Tabs
        value={tab}
        onChange={setTab}
        options={[
          { value: "overview", label: "概览", icon: "overview" },
          { value: "api", label: "API", icon: "code", badge: 6 },
          { value: "changelog", label: "更新日志", icon: "clock" },
        ]}
      />
      <TabPanel activeKey={tab} className="rounded-[12px] border border-line bg-well/55 p-4 text-[13px] text-ink2">
        当前激活标签：<strong className="text-ink">{tab}</strong>（切换时共享 layoutId 弹性滑块平滑移动）。
      </TabPanel>
    </div>
  );
}

export function OverlaysDemo() {
  const [modalOpen, setModalOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [popOpen, setPopOpen] = useState(false);
  const [collOpen, setCollOpen] = useState(false);
  const popRef = useClickOutside<HTMLDivElement>(() => setPopOpen(false));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <Button size="sm" variant="primary" onClick={() => setModalOpen(true)}>打开 Modal</Button>
        <Button size="sm" variant="secondary" onClick={() => setDrawerOpen(true)}>打开 Drawer</Button>
        <div ref={popRef} className="relative">
          <Button size="sm" variant="soft" onClick={() => setPopOpen((v) => !v)}>打开 Popover</Button>
          {popOpen ? (
            <div className="absolute left-0 top-full z-30 mt-2">
              <Popover open={popOpen} className="w-[180px] p-1.5">
                <MenuLabel>快捷操作</MenuLabel>
                <MenuItem icon="copy" label="复制配置" onClick={() => { setPopOpen(false); toast.success("已复制"); }} />
                <MenuItem icon="download" label="导出 JSON" onClick={() => setPopOpen(false)} />
                <MenuDivider />
                <MenuItem icon="trash" label="清空缓存" danger onClick={() => setPopOpen(false)} />
              </Popover>
            </div>
          ) : null}
        </div>
        <Tooltip content="提示气泡支持四向定位与弹簧动画" side="top">
          <Button size="sm" variant="ghost" icon="info">悬停 Tooltip</Button>
        </Tooltip>
        <Button size="sm" variant="ghost" onClick={() => setCollOpen((v) => !v)}>
          {collOpen ? "收起折叠" : "展开折叠"}
        </Button>
        <Button size="sm" variant="ghost" onClick={() => toast.success("任务完成", "Qwen3-32B 已成功预热")}>
          触发 Toast
        </Button>
      </div>

      <Collapsible open={collOpen}>
        <div className="rounded-[12px] border border-line bg-well/55 p-3.5 text-[12.5px] text-ink2">
          Collapsible 会基于真实内容高度平滑展开与收起，非常适合 AI 思考过程与高级参数面板。
        </div>
      </Collapsible>

      <Empty
        icon="sparkles"
        title="优雅的空状态占位"
        detail="列表无结果或首次引导时使用 Empty"
        className="rounded-[14px] border border-dashed border-line-strong py-6"
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="确认操作" footer={<Button size="sm" variant="primary" onClick={() => setModalOpen(false)}>确定</Button>}>
        <p className="text-[13px] text-ink2">内置焦点陷阱、背景毛玻璃与 IME 安全的 Escape 叠层管理。</p>
      </Modal>
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="参数抽屉" description="不打断主视线的侧滑容器" side="right" size="sm">
        <p className="text-[13px] text-ink2">支持 right / left / bottom 三个方向弹出。</p>
      </Drawer>
    </div>
  );
}

export function StatusBadgesDemo() {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2.5">
        <Pill tone="good" dot pulse>运行中</Pill>
        <Pill tone="info" dot>流式生成</Pill>
        <Pill tone="warn" dot>高负载</Pill>
        <Pill tone="bad" dot>离线</Pill>
        <Pill tone="accent" dot>Beta</Pill>
        <Tag>Q4_K_M</Tag>
        <Tag>128K CTX</Tag>
        <PulseDot color="var(--good)" active />
      </div>
      <div className="flex flex-wrap items-end gap-8">
        <Metric label="平均吞吐" value="48.6" unit="tok/s" deltaTone="good" />
        <div className="w-[220px] space-y-1.5">
          <div className="flex justify-between text-[11.5px] text-ink2">
            <span>权重下载进度</span>
            <span className="font-mono text-accent">68%</span>
          </div>
          <Progress value={68} />
        </div>
      </div>
    </div>
  );
}
