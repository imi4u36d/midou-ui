// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import type { AntiPatternDoc, DecisionRow, RecipeDoc } from "./types.ts";

export const DECISION_MATRIX: readonly DecisionRow[] = [
  {
    scenario: "需要桌面级应用三段式框架（侧栏 + 工具栏 + 主内容）",
    recommended: "AppShell + SidebarNav + Toolbar",
    avoid: "手写 div flex h-screen + 固定宽度 aside",
    reason: "内置响应式侧栏折叠、共享 layoutId 活跃指示器与一致的边框语义。",
  },
  {
    scenario: "AI 对话/Agent 左侧会话侧边栏（默认收起沉浸推开、工作区/时间分组、运行态感知）",
    recommended: "ChatSidebarLayout + ChatSidebarFloatingTrigger + ChatSidebar + ChatSessionGroup + ChatSessionItem",
    avoid: "强行复用 SidebarNav 或手写 AnimatePresence 抽屉与裸 button 列表",
    reason: "原生提供横向悬浮双键聚合状态徽点、220–340px 拖拽调宽、窄容器抽屉降级、5 态实时反馈、IME 安全原地重命名与二次确认防误删菜单。",
  },
  {
    scenario: "AI 对话输入框（多模态附件 + 模型切换 + 思考深度 + 流式停止）",
    recommended: "Composer + AttachButton + PermissionPicker + ComposerAction + ComposerToggle + VoiceButton + ModelTrigger + ReasoningPicker + SendButton",
    avoid: "原生 textarea + 自己拼按钮与 loading 状态",
    reason: "完整覆盖 idle/ready/streaming/loading 状态机、拖拽上传蒙层与流光边框。",
  },
  {
    scenario: "设置页分组选项（开关、下拉、滑块、快捷键）",
    recommended: "SettingsGroup + Row + Switch / Select / Slider / AccentPicker",
    avoid: "零散多个 Card 堆叠或裸 ul/li",
    reason: "自动处理行间分割线、左右对齐、hover 态与 macOS 系统偏好设置质感。",
  },
  {
    scenario: "确认操作或短表单弹窗",
    recommended: "Modal（居中） / Drawer（侧滑详情或参数面板）",
    avoid: "window.confirm 或手写 fixed inset-0 遮罩",
    reason: "内置焦点陷阱、IME 安全的 Escape 栈（useOverlayEscape）与物理进出场动效。",
  },
  {
    scenario: "macOS / Tauri 菜单栏托盘状态面板",
    recommended: "MenuBarPanel + TrayHeader + TrayActionGrid + TrayTrendCard + TrayMetricTile + TraySessionList",
    avoid: "普通 Card 强行凑紧凑托盘布局",
    reason: "针对 320–400px 窄宽浮窗调优，自带尖角、玻璃材质、可选流光与滚动条收敛。",
  },
  {
    scenario: "算力与吞吐趋势数据可视化",
    recommended: "AreaChart / BarChart / DonutChart / RadialGauge / MiniRing / HeatmapChart",
    avoid: "额外引入重型 ECharts / Chart.js 或静态手写死 SVG",
    reason: "零额外图表依赖、纯 SVG + 统一弹簧曲线、自动适配 7 套主题色与日/夜模式。",
  },
  {
    scenario: "按钮旁即时反馈 / 异步任务结果通知",
    recommended: "toast.success / toast.error / toast.info + <Toaster />",
    avoid: "window.alert 或页面顶部常驻大段错误 Banner",
    reason: "支持撤销/重试 action、队列堆叠、悬停暂停自动消失。",
  },
  {
    scenario: "带指针跟随光晕的高级展示卡片",
    recommended: "SpotlightCard（内容区） / GlowFrame（激活态边框流光）",
    avoid: "自行写 mousemove CSS 变量和重型 blur 滤镜",
    reason: "内置 GPU 合成友好的径向光晕与自动尊重 reduce-motion 偏好。",
  },
] as const;

export const RECIPES: readonly RecipeDoc[] = [
  {
    id: "ai-workspace",
    title: "本地 AI 对话工作台",
    subtitle: "类似 MIMI / LM Studio / Chatbox 的三栏桌面对话应用",
    icon: "chat",
    tags: ["AI", "Desktop", "Streaming"],
    components: ["AppShell", "SidebarNav", "Toolbar", "ModelTrigger", "Composer", "ReasoningPicker", "ThinkingIndicator", "StreamingText", "Drawer"],
    summary: "左侧会话与导航、顶部模型与操作栏、中间流式思考与回答、底部多态流光 Composer，右侧按需抽屉调整推理参数。",
    code: `import {
  AppShell, SidebarNav, Toolbar, ModelTrigger,
  ThinkingIndicator, StreamingText, Composer,
  ReasoningPicker, AttachButton, VoiceButton, SendButton,
  AttachmentChip, Pill, IconButton,
} from "midou-ui";

export function ChatWorkspace() {
  return (
    <AppShell
      sidebar={
        <SidebarNav
          header={<strong>MIMI Studio</strong>}
          value="chat"
          onChange={() => {}}
          groups={[
            {
              key: "workspace",
              title: "工作区",
              items: [
                { key: "chat", label: "智能对话", icon: "chat", badge: 3 },
                { key: "models", label: "模型库", icon: "models" },
                { key: "telemetry", label: "算力遥测", icon: "gauge" },
              ],
            },
          ]}
        />
      }
      header={
        <Toolbar
          left={<ModelTrigger name="Qwen3-32B" badge="Q4_K_M · 48.6 t/s" />}
          right={
            <>
              <Pill tone="good" dot pulse>运行中</Pill>
              <IconButton icon="sliders" label="推理参数" />
            </>
          }
        />
      }
    >
      <div className="flex h-full flex-col justify-between p-6">
        <div className="space-y-4">
          <ThinkingIndicator variant="orbital" label="正在深度推理…" />
          <StreamingText
            text="已完成代码分析，建议将状态更新拆分为受控与非受控两条路径。"
            active
          />
        </div>
        <Composer
          glow="active"
          attachments={<AttachmentChip name="architecture.md" kind="file" />}
          left={
            <>
              <AttachButton onClick={() => {}} />
              <ReasoningPicker
                value="medium"
                onChange={() => {}}
                options={[
                  { value: "low", label: "快速" },
                  { value: "medium", label: "均衡" },
                  { value: "high", label: "深度" },
                ]}
              />
            </>
          }
          right={
            <>
              <VoiceButton state="idle" onClick={() => {}} />
              <SendButton state="ready" onClick={() => {}} />
            </>
          }
        >
          <textarea
            rows={2}
            placeholder="向本地模型提问…"
            className="w-full resize-none bg-transparent text-[13.5px] text-ink placeholder:text-ink3 focus:outline-none"
          />
        </Composer>
      </div>
    </AppShell>
  );
}`,
    aiPrompt: "请使用 midou-ui 构建一个本地 AI 对话工作台：外层用 AppShell + SidebarNav + Toolbar，顶部用 ModelTrigger 展示当前模型，消息区使用 ThinkingIndicator 与 StreamingText 呈现推理和流式输出，底部使用 Composer 组合 AttachButton、ReasoningPicker、VoiceButton、SendButton 与 AttachmentChip。严禁硬编码颜色，只使用 bg-canvas / bg-surface / text-ink / accent-fill 等语义 token。",
  },
  {
    id: "telemetry-dashboard",
    title: "算力与模型监控仪表盘",
    subtitle: "零额外图表依赖的实时推理吞吐与显存观测面板",
    icon: "gauge",
    tags: ["Charts", "Telemetry", "KPI"],
    components: ["Grid", "StatCard", "AreaChart", "BarChart", "DonutChart", "RadialGauge", "ResourceMeter", "HeatmapChart", "Segmented"],
    summary: "顶部 4 张 StatCard 搭配 AnimatedNumber 与 Sparkline，中部面积图 + 显存环形图，底部模型对比柱状图与热力图。",
    code: `import {
  Grid, Card, CardHeader, StatCard, AreaChart, DonutChart,
  RadialGauge, ResourceMeter, AnimatedNumber,
} from "midou-ui";

export function TelemetryDashboard() {
  return (
    <div className="space-y-4">
      <Grid cols={4} gap="md">
        <StatCard
          label="平均解码速率"
          value={<AnimatedNumber value={48.6} decimals={1} />}
          unit="tok/s"
          delta="+12.4%"
          deltaTone="good"
          icon="bolt"
        />
        <StatCard
          label="首字延迟 TTFT"
          value={<AnimatedNumber value={118} />}
          unit="ms"
          delta="-18 ms"
          deltaTone="good"
          icon="clock"
        />
        <StatCard label="活跃会话" value={6} icon="chat" />
        <StatCard label="显存占用" value="22.4" unit="GB" icon="chip" />
      </Grid>

      <Grid cols={3} gap="md">
        <Card className="col-span-2">
          <CardHeader title="吞吐趋势" description="最近 24 小时解码速率" />
          <AreaChart
            labels={["00:00", "06:00", "12:00", "18:00", "22:00"]}
            series={[{ key: "tps", label: "tok/s", data: [32, 45, 118, 186, 142] }]}
            height={210}
          />
        </Card>
        <Card>
          <CardHeader title="统一内存分布" />
          <DonutChart
            centerValue="64"
            centerLabel="GB 总量"
            data={[
              { key: "weights", label: "模型权重", value: 22 },
              { key: "kv", label: "KV Cache", value: 9 },
              { key: "free", label: "可用", value: 33 },
            ]}
          />
          <div className="mt-4 flex justify-around">
            <RadialGauge value={72} label="GPU" size={108} />
            <RadialGauge value={58} label="温度" unit="°C" size={108} />
          </div>
        </Card>
      </Grid>

      <Card>
        <ResourceMeter
          label="KV Cache 分段占用"
          total={32}
          unit="GB"
          segments={[
            { key: "sys", label: "系统提示", value: 3.2, color: "var(--accent-fill)" },
            { key: "ctx", label: "对话上下文", value: 14.8, color: "var(--info)" },
            { key: "tool", label: "工具返回", value: 4.4, color: "var(--warn)" },
          ]}
        />
      </Card>
    </div>
  );
}`,
    aiPrompt: "请使用 midou-ui 构建算力监控仪表盘：使用 Grid + StatCard + AnimatedNumber 展示核心指标，AreaChart 展示趋势，DonutChart 与 RadialGauge 展示显存与温度，ResourceMeter 展示分段占用。不要安装 ECharts 或 Chart.js。",
  },
  {
    id: "macos-settings",
    title: "macOS 风格偏好设置页",
    subtitle: "高完成度分组表单与实时主题切换体验",
    icon: "settings",
    tags: ["Settings", "Forms", "Theme"],
    components: ["SettingsGroup", "Row", "Switch", "Select", "Slider", "AccentPicker", "Callout", "Kbd"],
    summary: "用 SettingsGroup 组织语义分组，Row 承载标题与说明，右侧接入 Switch / Select / Slider / AccentPicker 与快捷键徽章。",
    code: `import {
  SettingsGroup, Row, Switch, Select, Slider,
  AccentPicker, Callout, Kbd, useTheme,
} from "midou-ui";

export function PreferencesPage() {
  const { mode, setMode } = useTheme();

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Callout
        tone="info"
        title="实时生效"
        description="所有主题与物理动效偏好均会即时同步到当前应用根节点。"
      />

      <SettingsGroup title="外观与主题">
        <Row title="强调色" detail="内置 7 套 WCAG 校准主题色">
          <AccentPicker showLabels={false} />
        </Row>
        <Row title="显示模式" detail="跟随系统或手动锁定亮/暗色">
          <Select
            value={mode}
            onChange={setMode}
            options={[
              { value: "light", label: "浅色" },
              { value: "dark", label: "深色" },
              { value: "system", label: "跟随系统" },
            ]}
          />
        </Row>
      </SettingsGroup>

      <SettingsGroup title="推理引擎">
        <Row title="硬件加速" detail="启用 Metal / GPU 推理后端">
          <Switch checked onChange={() => {}} />
        </Row>
        <Row title="上下文上限" detail="影响 KV Cache 显存占用">
          <Slider value={32} min={4} max={128} step={4} onChange={() => {}} showValue formatValue={(v) => \`\${v}K\`} />
        </Row>
        <Row title="全局唤醒" detail="随时呼出菜单栏浮窗">
          <Kbd keys={["⌘", "⇧", "Space"]} />
        </Row>
      </SettingsGroup>
    </div>
  );
}`,
    aiPrompt: "请使用 midou-ui 搭建 macOS 风格偏好设置页：分组用 SettingsGroup，行项目用 Row，控件分别用 AccentPicker、Select、Switch、Slider、Kbd，顶部用 Callout 做简要提示。",
  },
  {
    id: "menubar-tray",
    title: "macOS 菜单栏托盘浮窗",
    subtitle: "专为菜单栏常驻 AI 助手设计的紧凑玻璃控制面板",
    icon: "chip",
    tags: ["macOS", "Tauri", "Compact"],
    components: ["MenuBarPanel", "TrayHeader", "TrayActionGrid", "TrayActionButton", "TrayTrendCard", "TrayMetricTile", "TraySessionList", "TraySessionRow"],
    summary: "372px 黄金宽度内高度集成引擎启停、快捷操作宫格、实时趋势图、三环系统遥测与可展开活跃会话列表。",
    code: `import {
  MenuBarPanel, TrayHeader, TrayActionGrid, TrayActionButton,
  TrayTrendCard, TrayMetricTile, TraySessionList, TraySessionRow,
} from "midou-ui";

export function TrayPopover() {
  return (
    <MenuBarPanel width={372} glow>
      <TrayHeader
        title="MIMI Engine"
        status="运行中"
        statusTone="good"
        subtitle="Apple M4 Max · 64 GB"
      />
      <TrayActionGrid cols={3}>
        <TrayActionButton icon="chat" label="新对话" variant="accent" />
        <TrayActionButton icon="refresh" label="重启引擎" />
        <TrayActionButton icon="settings" label="偏好设置" />
      </TrayActionGrid>
      <TrayTrendCard
        icon="bolt"
        title="实时吞吐"
        value={48.6}
        unit="tok/s"
        data={[22, 34, 28, 46, 52, 49, 48.6]}
      />
      <div className="grid grid-cols-2 gap-2">
        <TrayMetricTile
          icon="chip"
          title="显存"
          value="22.4"
          unit="GB"
          ring={{ value: 62 }}
        />
        <TrayMetricTile
          icon="thermometer"
          title="温度"
          value="58"
          unit="°C"
          ring={{ value: 58, tone: "auto" }}
        />
      </div>
      <TraySessionList countLabel="2 个活跃">
        <TraySessionRow phase="解码中" phaseTone="info" model="Qwen3-32B" metaLeft="48 t/s" metaRight="2.1K tok" />
        <TraySessionRow phase="待机" phaseTone="neutral" model="DeepSeek-R1" metaLeft="已驻留" metaRight="64K" />
      </TraySessionList>
    </MenuBarPanel>
  );
}`,
    aiPrompt: "请使用 midou-ui 的 MenuBar 托盘组件族构建一个 macOS 菜单栏状态面板，包含 MenuBarPanel、TrayHeader、TrayActionGrid/TrayActionButton、TrayTrendCard、TrayMetricTile + MiniRing、TraySessionList/TraySessionRow。",
  },
  {
    id: "motion-showcase",
    title: "物理动效产品展示区",
    subtitle: "克制优雅、自动尊重系统 reduce-motion 的微交互陈列",
    icon: "sparkles",
    tags: ["Motion", "Landing", "Polish"],
    components: ["Reveal", "StaggerList", "StaggerItem", "SpotlightCard", "GlowFrame", "AnimatedNumber", "Magnetic", "MorphPill"],
    summary: "通过统一弹簧曲线让页面具有真实物理重量感：入场渐显、错峰排列、光标聚光卡片、磁性主按钮与实时数字滚动。",
    code: `import {
  Reveal, StaggerList, StaggerItem, SpotlightCard,
  GlowFrame, AnimatedNumber, Magnetic, Button, MorphPill,
} from "midou-ui";

export function MotionShowcase() {
  return (
    <div className="space-y-6">
      <Reveal direction="up">
        <GlowFrame active radius={18} innerClassName="rounded-[17px] bg-surface p-6">
          <MorphPill stateKey="v2" tone="accent" icon="sparkles" label="物理弹簧引擎 v0.2" />
          <h2 className="mt-3 text-2xl font-bold text-ink">真实重量感，而非塑料过渡</h2>
          <div className="mt-4">
            <Magnetic>
              <Button variant="primary" icon="sparkles">立即体验</Button>
            </Magnetic>
          </div>
        </GlowFrame>
      </Reveal>

      <StaggerList className="grid grid-cols-3 gap-4">
        {[
          { label: "内置语义图标", val: 77 },
          { label: "校准主题色", val: 7 },
          { label: "统一弹簧曲线", val: 6 },
        ].map((item) => (
          <StaggerItem key={item.label}>
            <SpotlightCard className="p-5">
              <div className="text-3xl font-bold text-ink">
                <AnimatedNumber value={item.val} />
              </div>
              <div className="mt-1 text-[13px] text-ink2">{item.label}</div>
            </SpotlightCard>
          </StaggerItem>
        ))}
      </StaggerList>
    </div>
  );
}`,
    aiPrompt: "请使用 midou-ui 的 Motion 组件族（Reveal / StaggerList / StaggerItem / SpotlightCard / GlowFrame / AnimatedNumber / Magnetic / MorphPill）制作精致的展示区块，不要自行引入 GSAP 或手写复杂 keyframes。",
  },
] as const;

export const ANTI_PATTERNS: readonly AntiPatternDoc[] = [
  {
    id: "hardcoded-colors",
    title: "硬编码色值破坏多主题与夜间模式",
    bad: `<div className="bg-white text-gray-900 border-gray-200" />`,
    good: `<div className="bg-surface text-ink border-line" />`,
    why: "midou-ui 内置 7 套强调色和亮/暗双模，硬编码 Tailwind 默认色阶会导致夜间刺眼或主题切换失效。",
  },
  {
    id: "missing-stylesheet",
    title: "忘记引入 midou-ui/style.css",
    bad: `import { Button, MidouProvider } from "midou-ui";`,
    good: `import "midou-ui/style.css";\nimport { Button, MidouProvider } from "midou-ui";`,
    why: "主题 CSS 变量、glass-panel、surface-card、btn-primary 与全部 Tailwind 组件类都编译在 midou-ui/style.css 中。",
  },
  {
    id: "missing-provider",
    title: "未在应用根部包裹 MidouProvider",
    bad: `export default function App() { return <Button>OK</Button>; }`,
    good: `export default function App() {\n  return <MidouProvider defaultAccent="ember"><Button>OK</Button><Toaster /></MidouProvider>;\n}`,
    why: "MidouProvider 管理 data-accent、.dark、.reduce-motion、全局 IconWeight 以及 motion/react MotionConfig。",
  },
  {
    id: "invented-icon-names",
    title: "编造不存在的图标名称",
    bad: `<Icon name="rocket" /> // 类型报错且运行时无图标`,
    good: `<Icon name="sparkles" /> // 仅使用 77 个合法 IconName`,
    why: "请务必从 registry.json 或 llms-full.txt 中的 77 枚合法 IconName 列表中选择，切勿臆造 Phosphor/Lucide 原名。",
  },
  {
    id: "wrong-package-name",
    title: "沿用旧包名 midou",
    bad: `import { Button } from "midou";`,
    good: `import { Button } from "midou-ui";`,
    why: "正式 npm 包名已统一为 midou-ui，所有导入与样式路径均为 midou-ui / midou-ui/style.css。",
  },
  {
    id: "raw-overlay-escape",
    title: "手写全局 Escape 监听掀翻多层浮层",
    bad: `window.addEventListener("keydown", e => e.key === "Escape" && closeAll())`,
    good: `useOverlayEscape(open, onClose); // 或直接使用 Modal / Drawer / Select`,
    why: "useOverlayEscape 维护浮层栈并自动忽略输入法组词态（IME composition），保证一次 Esc 只关闭最顶层。",
  },
  {
    id: "toolbar-style-fragmentation",
    title: "同一工具栏混拼多套按钮样式导致风格割裂",
    bad: `<Composer left={<><button className="p-1"><Icon name="shield" /></button><Button variant="secondary" size="sm">目录</Button></>} />`,
    good: `<Composer left={<><AttachButton /><PermissionPicker value={perm} options={opts} onChange={setPerm} /><ComposerAction icon="folder" label="目录" chevron active /></>} />`,
    why: "同一操作栏严禁混用裸按钮、描边胶囊与重阴影按钮；Composer 内部必须统一组合同族 Ghost-first 原子组件，保证高度、同心圆角、图标字重与克制着墨激活态完全一致。",
  },
] as const;
