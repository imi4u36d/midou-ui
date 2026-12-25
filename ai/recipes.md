# midou-ui — Canonical Page Recipes

> 面向 AI 编码助手的 5 套高质量标准页面组合配方，开箱即用。

## 本地 AI 对话工作台

> 类似 MIMI / LM Studio / Chatbox 的三栏桌面对话应用

- **标签**：`AI` `Desktop` `Streaming`
- **核心组件**：`AppShell`, `SidebarNav`, `Toolbar`, `ModelTrigger`, `Composer`, `ReasoningPicker`, `ThinkingIndicator`, `StreamingText`, `Drawer`
- **设计说明**：左侧会话与导航、顶部模型与操作栏、中间流式思考与回答、底部多态流光 Composer，右侧按需抽屉调整推理参数。

**推荐 Prompt：**
> 请使用 midou-ui 构建一个本地 AI 对话工作台：外层用 AppShell + SidebarNav + Toolbar，顶部用 ModelTrigger 展示当前模型，消息区使用 ThinkingIndicator 与 StreamingText 呈现推理和流式输出，底部使用 Composer 组合 AttachButton、ReasoningPicker、VoiceButton、SendButton 与 AttachmentChip。严禁硬编码颜色，只使用 bg-canvas / bg-surface / text-ink / accent-fill 等语义 token。

```tsx
import {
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
}
```

---

## 算力与模型监控仪表盘

> 零额外图表依赖的实时推理吞吐与显存观测面板

- **标签**：`Charts` `Telemetry` `KPI`
- **核心组件**：`Grid`, `StatCard`, `AreaChart`, `BarChart`, `DonutChart`, `RadialGauge`, `ResourceMeter`, `HeatmapChart`, `Segmented`
- **设计说明**：顶部 4 张 StatCard 搭配 AnimatedNumber 与 Sparkline，中部面积图 + 显存环形图，底部模型对比柱状图与热力图。

**推荐 Prompt：**
> 请使用 midou-ui 构建算力监控仪表盘：使用 Grid + StatCard + AnimatedNumber 展示核心指标，AreaChart 展示趋势，DonutChart 与 RadialGauge 展示显存与温度，ResourceMeter 展示分段占用。不要安装 ECharts 或 Chart.js。

```tsx
import {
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
}
```

---

## macOS 风格偏好设置页

> 高完成度分组表单与实时主题切换体验

- **标签**：`Settings` `Forms` `Theme`
- **核心组件**：`SettingsGroup`, `Row`, `Switch`, `Select`, `Slider`, `AccentPicker`, `Callout`, `Kbd`
- **设计说明**：用 SettingsGroup 组织语义分组，Row 承载标题与说明，右侧接入 Switch / Select / Slider / AccentPicker 与快捷键徽章。

**推荐 Prompt：**
> 请使用 midou-ui 搭建 macOS 风格偏好设置页：分组用 SettingsGroup，行项目用 Row，控件分别用 AccentPicker、Select、Switch、Slider、Kbd，顶部用 Callout 做简要提示。

```tsx
import {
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
          <Slider value={32} min={4} max={128} step={4} onChange={() => {}} showValue formatValue={(v) => `${v}K`} />
        </Row>
        <Row title="全局唤醒" detail="随时呼出菜单栏浮窗">
          <Kbd keys={["⌘", "⇧", "Space"]} />
        </Row>
      </SettingsGroup>
    </div>
  );
}
```

---

## macOS 菜单栏托盘浮窗

> 专为菜单栏常驻 AI 助手设计的紧凑玻璃控制面板

- **标签**：`macOS` `Tauri` `Compact`
- **核心组件**：`MenuBarPanel`, `TrayHeader`, `TrayActionGrid`, `TrayActionButton`, `TrayTrendCard`, `TrayMetricTile`, `TraySessionList`, `TraySessionRow`
- **设计说明**：372px 黄金宽度内高度集成引擎启停、快捷操作宫格、实时趋势图、三环系统遥测与可展开活跃会话列表。

**推荐 Prompt：**
> 请使用 midou-ui 的 MenuBar 托盘组件族构建一个 macOS 菜单栏状态面板，包含 MenuBarPanel、TrayHeader、TrayActionGrid/TrayActionButton、TrayTrendCard、TrayMetricTile + MiniRing、TraySessionList/TraySessionRow。

```tsx
import {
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
}
```

---

## 物理动效产品展示区

> 克制优雅、自动尊重系统 reduce-motion 的微交互陈列

- **标签**：`Motion` `Landing` `Polish`
- **核心组件**：`Reveal`, `StaggerList`, `StaggerItem`, `SpotlightCard`, `GlowFrame`, `AnimatedNumber`, `Magnetic`, `MorphPill`
- **设计说明**：通过统一弹簧曲线让页面具有真实物理重量感：入场渐显、错峰排列、光标聚光卡片、磁性主按钮与实时数字滚动。

**推荐 Prompt：**
> 请使用 midou-ui 的 Motion 组件族（Reveal / StaggerList / StaggerItem / SpotlightCard / GlowFrame / AnimatedNumber / Magnetic / MorphPill）制作精致的展示区块，不要自行引入 GSAP 或手写复杂 keyframes。

```tsx
import {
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
}
```
