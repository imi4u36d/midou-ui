// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useEffect, useState } from "react";

import {
  AccentPicker,
  AnimatedNumber,
  AreaChart,
  AttachButton,
  Button,
  Composer,
  GlowFrame,
  Icon,
  Kbd,
  Magnetic,
  MenuBarPanel,
  MiniRing,
  MorphPill,
  Pill,
  Reveal,
  Segmented,
  SendButton,
  Slider,
  SpotlightCard,
  StaggerItem,
  StaggerList,
  StreamingText,
  Switch,
  Tag,
  ThinkingIndicator,
  TrayActionButton,
  TrayActionGrid,
  TrayHeader,
  TrayMetricTile,
  copyText,
  toast,
  useTheme,
  type IconName,
} from "../../src";
import { CATEGORIES, COMPONENTS } from "../../metadata";
import type { RoutePage } from "../router";
import { ModelThinkingBar } from "../studio/ModelThinkingBar";
import { INITIAL_MODELS, type ThinkingLevel } from "../studio/studioData";

const MINI_ANSWERS: Record<ThinkingLevel, string> = {
  off: "已直接作答：推荐 AppShell + Composer + AreaChart，导入 midou-ui/style.css 即可启用 7 套主题。",
  low: "快速建议：根部包裹 MidouProvider，输入框右侧组合 ModelTrigger + ReasoningPicker + SendButton。",
  medium: "均衡规划：① 用 AppShell 或 MIMI 极简顶栏承载主视图；② 流式对话复用 Composer + ThinkingIndicator + StreamingText；③ 零依赖图表族自动响应当前主题色。",
  high: "深度分析：先读取 midou-ui/llms-full.txt 锁定 102 个合法导出与 77 枚 IconName；再按 Overview / Chat / Settings 三段式组装，浮层全部交由 useOverlayEscape 管理栈式关闭。",
  xhigh: "极致推演完毕：以 metadata/ 作为 Single Source of Truth，将 MIMI Studio 1:1 复刻为「概览 / 对话 / 设置」三大视图与 2×2 菜单栏托盘浮窗，所有动效统一走 springs.* 并兼容 reduce-motion。",
};

const TELEMETRY_DATA: Record<"24h" | "7d", { labels: string[]; values: number[]; tps: number; gpu: number }> = {
  "24h": {
    labels: ["00:00", "04:00", "08:00", "12:00", "16:00", "20:00"],
    values: [42, 68, 112, 168, 204, 156],
    tps: 48.6,
    gpu: 72,
  },
  "7d": {
    labels: ["周一", "周二", "周三", "周四", "周五", "周六"],
    values: [118, 146, 164, 192, 218, 134],
    tps: 54.2,
    gpu: 64,
  },
};

export function HomePage({ onNavigate }: { onNavigate: (page: RoutePage, param?: string) => void }) {
  const { accent, resolvedMode, setMode } = useTheme();

  // Bento 1: 迷你可发送流式对话（真实 MIMI 模型 + 5 档思考选择器）
  const [miniPrompt, setMiniPrompt] = useState("帮我设计一个本地 AI 控制台");
  const [miniModel, setMiniModel] = useState(INITIAL_MODELS[0].id);
  const [miniReason, setMiniReason] = useState<ThinkingLevel>("medium");
  const [miniState, setMiniState] = useState<"ready" | "thinking" | "streaming" | "done">("done");
  const [miniOutput, setMiniOutput] = useState(MINI_ANSWERS.medium);

  // Bento 2: 实时图表切换
  const [range, setRange] = useState<"24h" | "7d">("24h");
  const chart = TELEMETRY_DATA[range];

  // Bento 3: 菜单栏引擎开关
  const [engineOn, setEngineOn] = useState(true);

  // Bento 4: 物理调音台
  const [glowOn, setGlowOn] = useState(true);
  const [stiffnessPreview, setStiffnessPreview] = useState(48);

  useEffect(() => {
    if (miniState === "thinking") {
      const t = window.setTimeout(() => {
        setMiniOutput(MINI_ANSWERS[miniReason]);
        setMiniState("streaming");
      }, 900);
      return () => window.clearTimeout(t);
    }
    if (miniState === "streaming") {
      const t = window.setTimeout(() => setMiniState("done"), 1800);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [miniState, miniReason]);

  const handleMiniSend = () => {
    if (miniState === "thinking" || miniState === "streaming") {
      setMiniState("ready");
      return;
    }
    if (!miniPrompt.trim()) return;
    setMiniState("thinking");
  };

  const handleCopyLlms = async () => {
    try {
      const res = await fetch("./llms.txt");
      const text = await res.text();
      await copyText(text);
      toast.success("已复制 llms.txt 索引", "可直接粘贴给 Claude / Cursor / Antigravity");
    } catch {
      await copyText('import "midou-ui/style.css";\nimport { MidouProvider, Toaster } from "midou-ui";');
      toast.info("已复制启动片段", "部署后可一键拉取完整 llms.txt");
    }
  };

  const exportCount = COMPONENTS.reduce((sum, c) => sum + c.exports.length, 0);

  return (
    <div className="space-y-20">
      {/* ——— Hero ——— */}
      <section className="relative pt-6 text-center sm:pt-12">
        <Reveal direction="down" delay={0.02}>
          <div className="mb-6 flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate("ai")}
              className="cursor-pointer transition-transform hover:scale-[1.02]"
            >
              <MorphPill
                stateKey="ai-first-badge"
                tone="accent"
                icon="sparkles"
                label="AI-First 正式发布 · 内置 llms.txt / SKILL.md / registry.json"
              />
            </button>
          </div>
        </Reveal>

        <Reveal direction="up" delay={0.08}>
          <h1 className="hero-headline mx-auto max-w-[920px] text-[clamp(2.45rem,5.6vw,4.55rem)] font-bold text-ink">
            为本地 AI 打造的
            <br />
            <span className="hero-accent-text">精密光感</span> 组件工坊
          </h1>
        </Reveal>

        <Reveal direction="up" delay={0.16}>
          <p className="mx-auto mt-6 max-w-[660px] text-[clamp(0.96rem,1.45vw,1.15rem)] leading-relaxed text-ink2">
            不只是好看的 React 19 + Tailwind v4 组件库——它内置完整的
            <strong className="font-semibold text-ink"> AI 选型知识图谱与组件元数据</strong>
            ，让你的 AI 编码助手零幻觉搭建桌面级产品。
          </p>
        </Reveal>

        <Reveal direction="up" delay={0.22}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Magnetic>
              <Button
                variant="primary"
                size="md"
                pill
                icon="sparkles"
                onClick={() => onNavigate("studio")}
                className="!h-[42px] !px-6 !text-[14px]"
              >
                体验真实模拟 App
              </Button>
            </Magnetic>
            <Button
              variant="secondary"
              size="md"
              pill
              icon="brain"
              onClick={() => void handleCopyLlms()}
              className="!h-[42px] !px-5 !text-[13.5px]"
            >
              复制 llms.txt 给 AI
            </Button>
            <Button
              variant="ghost"
              size="md"
              pill
              icon="layers"
              onClick={() => onNavigate("components")}
              className="!h-[42px] !px-5 !text-[13.5px]"
            >
              浏览全部组件
            </Button>
          </div>
        </Reveal>

        {/* 快速指标条 */}
        <Reveal direction="up" delay={0.28}>
          <div className="mx-auto mt-10 flex max-w-[740px] flex-wrap items-center justify-center gap-x-8 gap-y-3 rounded-full border border-line bg-surface/65 px-6 py-3 backdrop-blur-md">
            {[
              { val: exportCount, label: "公开导出符号" },
              { val: 77, label: "双色语义图标" },
              { val: 7, label: "WCAG 主题色" },
              { val: 6, label: "物理弹簧曲线" },
            ].map((stat) => (
              <div key={stat.label} className="flex items-baseline gap-2">
                <span className="font-mono text-[18px] font-bold text-ink">
                  <AnimatedNumber value={stat.val} />
                </span>
                <span className="text-[12px] text-ink3">{stat.label}</span>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ——— Live Interactive Bento Stage ——— */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <Tag>LIVE PLAYGROUND</Tag>
            <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">
              活体交互 Bento 舞台 —— 每一块都能直接把玩
            </h2>
          </div>
          <Button
            variant="soft"
            size="sm"
            icon="external"
            onClick={() => onNavigate("studio")}
          >
            打开完整 MIMI Studio 模拟 App
          </Button>
        </div>

        <StaggerList className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Bento 1：流式 AI 对话框（7列，提升层级确保模型/思考弹窗不被邻居遮挡） */}
          <StaggerItem className="relative z-20 lg:col-span-7">
            <GlowFrame
              active={glowOn}
              radius={20}
              className="h-full"
              innerClassName="h-full rounded-[19px] bg-surface p-5 flex flex-col justify-between gap-4 border border-line/70"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-accent-soft text-accent">
                    <Icon name="chat" size={14} />
                  </span>
                  <span className="text-[13.5px] font-semibold text-ink">流式 AI 对话 Composer</span>
                </div>
                <Pill tone={miniState === "thinking" || miniState === "streaming" ? "info" : "good"} dot pulse={miniState === "thinking" || miniState === "streaming"}>
                  {miniState === "thinking" ? "思考中" : miniState === "streaming" ? "流式输出" : miniModel}
                </Pill>
              </div>

              <div className="min-h-[88px] rounded-[13px] border border-line bg-well/65 p-3.5 text-[13px] leading-relaxed text-ink">
                {miniState === "thinking" ? (
                  <ThinkingIndicator variant="orbital" label="正在规划组件组合与主题令牌…" />
                ) : (
                  <StreamingText
                    key={miniOutput}
                    text={miniOutput}
                    active={miniState === "streaming"}
                    speedMs={24}
                  />
                )}
              </div>

              <Composer
                glow={glowOn ? "active" : "off"}
                streaming={miniState === "streaming"}
                left={
                  <AttachButton
                    size="sm"
                    onClick={() => toast.info("已就绪", "在完整 MIMI Studio 中支持真实附件芯片")}
                  />
                }
                right={
                  <>
                    <ModelThinkingBar
                      size="sm"
                      models={INITIAL_MODELS}
                      selectedModel={miniModel}
                      onSelectModel={(m) => {
                        setMiniModel(m.id);
                        toast.success("已切换模型", m.name);
                      }}
                      thinking={miniReason}
                      onThinkingChange={setMiniReason}
                      onGoModels={() => onNavigate("studio", "settings")}
                    />
                    <SendButton
                      size="sm"
                      state={miniState === "thinking" || miniState === "streaming" ? "streaming" : miniPrompt.trim() ? "ready" : "idle"}
                      onClick={handleMiniSend}
                    />
                  </>
                }
              >
                <input
                  value={miniPrompt}
                  onChange={(e) => setMiniPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleMiniSend();
                  }}
                  placeholder="试着回车发送给模拟模型…"
                  className="w-full bg-transparent text-[13px] text-ink placeholder:text-ink3 focus:outline-none"
                />
              </Composer>
            </GlowFrame>
          </StaggerItem>

          {/* Bento 2：零依赖算力面积图 + 仪表盘（5列） */}
          <StaggerItem className="lg:col-span-5">
            <SpotlightCard className="flex h-full flex-col justify-between gap-4 rounded-[20px] border border-line bg-surface p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-[12px] text-ink3">实时推理吞吐</div>
                  <div className="mt-0.5 flex items-baseline gap-1.5">
                    <span className="font-mono text-[28px] font-bold tracking-tight text-ink">
                      <AnimatedNumber value={chart.tps} decimals={1} />
                    </span>
                    <span className="text-[12px] text-ink3">tok/s</span>
                  </div>
                </div>
                <Segmented
                  size="sm"
                  value={range}
                  onChange={setRange}
                  options={[
                    { value: "24h", label: "24h" },
                    { value: "7d", label: "7d" },
                  ]}
                />
              </div>

              <AreaChart
                labels={chart.labels}
                series={[{ key: "tps", label: "吞吐速率", data: chart.values }]}
                height={148}
                showLegend={false}
              />

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-line bg-well/60 px-3.5 py-2.5">
                <div className="flex items-center gap-3">
                  <MiniRing value={chart.gpu} size={38} />
                  <div>
                    <div className="text-[12px] font-semibold text-ink">GPU 核心负载</div>
                    <div className="text-[11px] text-ink3">Apple M4 Max · Metal 3</div>
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <div className="text-right">
                    <div className="font-mono text-[13px] font-bold text-ink">58°C</div>
                    <div className="text-[10.5px] text-ink3">核心温度</div>
                  </div>
                  <MiniRing value={58} size={38} showValue={false} tone="auto" />
                </div>
              </div>
            </SpotlightCard>
          </StaggerItem>

          {/* Bento 3：macOS 菜单栏微件（5列） */}
          <StaggerItem className="lg:col-span-5">
            <div className="desktop-stage flex h-full items-center justify-center p-5">
              <MenuBarPanel width="100%" caret={false} glow={glowOn}>
                <TrayHeader
                  title="MIMI Engine"
                  status={engineOn ? "运行中" : "已休眠"}
                  statusTone={engineOn ? "good" : "neutral"}
                  pulse={engineOn}
                  subtitle="Apple M4 Max · 64 GB"
                />
                <TrayActionGrid cols={3}>
                  <TrayActionButton
                    icon="power"
                    label={engineOn ? "休眠" : "唤醒"}
                    variant={engineOn ? "accent" : "default"}
                    active={engineOn}
                    onClick={() => setEngineOn((v) => !v)}
                  />
                  <TrayActionButton
                    icon="chat"
                    label="开对话"
                    onClick={() => onNavigate("studio", "chat")}
                  />
                  <TrayActionButton
                    icon="gauge"
                    label="看概览"
                    onClick={() => onNavigate("studio", "overview")}
                  />
                </TrayActionGrid>
                <div className="grid grid-cols-2 gap-2">
                  <TrayMetricTile
                    compact
                    icon="chip"
                    title="显存"
                    value={engineOn ? "22.4" : "0.8"}
                    unit="GB"
                    ring={{ value: engineOn ? 62 : 4, muted: !engineOn }}
                  />
                  <TrayMetricTile
                    compact
                    icon="bolt"
                    title="速率"
                    value={engineOn ? "48.6" : "0.0"}
                    unit="t/s"
                    ring={{ value: engineOn ? 76 : 0, muted: !engineOn }}
                  />
                </div>
              </MenuBarPanel>
            </div>
          </StaggerItem>

          {/* Bento 4：7 色光感 & 物理动效实时调音台（7列） */}
          <StaggerItem className="lg:col-span-7">
            <SpotlightCard className="flex h-full flex-col justify-between gap-5 rounded-[20px] border border-line bg-surface p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Icon name="palette" size={16} className="text-accent" />
                    <h3 className="text-[15px] font-semibold text-ink">
                      全域主题光感 & 物理调音台
                    </h3>
                  </div>
                  <p className="mt-1 text-[12.5px] text-ink2">
                    点击任意色点，整座网站与模拟 App 的光场、阴影、按钮、图表同步重算。
                  </p>
                </div>
                <Pill tone="accent" dot>
                  {accent} · {resolvedMode}
                </Pill>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[14px] border border-line bg-well/60 p-4">
                <AccentPicker showLabels />
                <Button
                  size="sm"
                  variant="secondary"
                  icon={resolvedMode === "dark" ? "sun" : "moon"}
                  onClick={() => setMode(resolvedMode === "dark" ? "light" : "dark")}
                >
                  {resolvedMode === "dark" ? "切至日间" : "切至夜间"}
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-[12px] border border-line bg-well/45 px-4 py-3">
                  <div>
                    <div className="text-[12.5px] font-medium text-ink">流光边框增强</div>
                    <div className="text-[11px] text-ink3">实时控制 GlowFrame 激活态</div>
                  </div>
                  <Switch checked={glowOn} onChange={setGlowOn} />
                </div>
                <div className="rounded-[12px] border border-line bg-well/45 px-4 py-3">
                  <div className="mb-1.5 flex items-center justify-between text-[12px]">
                    <span className="font-medium text-ink">上下文预算</span>
                    <span className="font-mono text-accent">{stiffnessPreview}K tokens</span>
                  </div>
                  <Slider
                    value={stiffnessPreview}
                    min={8}
                    max={128}
                    step={8}
                    onChange={setStiffnessPreview}
                    showValue
                    formatValue={(v) => `${v}K`}
                  />
                </div>
              </div>
            </SpotlightCard>
          </StaggerItem>
        </StaggerList>
      </section>

      {/* ——— AI-First 核心流程 ——— */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Tag>AI-FIRST ARCHITECTURE</Tag>
            <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">
              为什么 AI 写 Midou UI 几乎零幻觉？
            </h2>
            <p className="mt-1.5 max-w-[620px] text-[13.5px] text-ink2">
              每份文档、Props 表、图标清单、决策树与反模式均源自同一份{" "}
              <code className="font-mono text-[12.5px] text-accent">metadata/</code> 单一数据源，自动构建并随 npm 包分发。
            </p>
          </div>
          <Button variant="primary" size="sm" icon="brain" onClick={() => onNavigate("ai")}>
            打开 AI 指导中心
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: "book" as IconName,
              title: "llms.txt / llms-full.txt",
              desc: "符合 llmstxt.org 规范的单文件完整知识库，涵盖 102 个导出符号、77 枚合法图标与 5 套完整配方。",
              cmd: "midou-ui/llms-full.txt",
            },
            {
              step: "02",
              icon: "tool" as IconName,
              title: "SKILL.md & Cursor Rules",
              desc: "标准 Agent Skill 与 .cursor/rules 模板，直接挂载到 Antigravity、Claude Code、Codex 与 Cursor。",
              cmd: "midou-ui/skill",
            },
            {
              step: "03",
              icon: "database" as IconName,
              title: "registry.json 元数据",
              desc: "强类型 JSON Schema，方便 RAG 向量索引、MCP Server 查询与自动化 CI 校验零漂移。",
              cmd: "midou-ui/registry.json",
            },
          ].map((card) => (
            <SpotlightCard
              key={card.step}
              className="flex flex-col justify-between gap-4 rounded-[18px] border border-line bg-surface p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[11px] bg-accent-soft text-accent">
                    <Icon name={card.icon} size={18} />
                  </span>
                  <span className="font-mono text-[12px] font-bold text-ink3/70">
                    {card.step}
                  </span>
                </div>
                <h3 className="mt-4 text-[15.5px] font-semibold text-ink">{card.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink2">{card.desc}</p>
              </div>
              <div className="flex items-center justify-between rounded-[10px] border border-line bg-well/65 px-3 py-2 font-mono text-[11.5px] text-ink2">
                <span className="truncate">{card.cmd}</span>
                <button
                  type="button"
                  onClick={() => {
                    void copyText(card.cmd);
                    toast.success("已复制导出路径", card.cmd);
                  }}
                  className="ml-2 shrink-0 cursor-pointer text-accent hover:underline"
                >
                  复制
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* ——— 10 大组件域矩阵 ——— */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Tag>SYSTEM MAP</Tag>
            <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink sm:text-[26px]">
              全领域组件矩阵
            </h2>
          </div>
          <div className="flex items-center gap-2 text-[12.5px] text-ink3">
            随时按 <Kbd keys={["⌘", "K"]} size="xs" /> 秒搜任意组件与图标
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((cat) => {
            const first = COMPONENTS.find((c) => c.category === cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate("components", first?.id)}
                className="group cursor-pointer rounded-[16px] border border-line bg-surface p-4 text-left transition-[border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-accent-line hover:shadow-[var(--shadow-card)]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-well text-ink2 transition-colors group-hover:bg-accent-soft group-hover:text-accent">
                  <Icon name={cat.icon as IconName} size={16} />
                </span>
                <div className="mt-3 text-[13.5px] font-semibold text-ink">{cat.label}</div>
                <div className="mt-0.5 font-mono text-[10px] text-ink3 uppercase">{cat.enLabel}</div>
                <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-ink2">
                  {cat.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
