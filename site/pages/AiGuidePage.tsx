// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  CopyButton,
  Icon,
  Pill,
  SearchInput,
  Segmented,
  Select,
  Tag,
  copyText,
  cx,
  toast,
  type AccentTheme,
  type IconName,
  type ThemeMode,
} from "../../src";
import {
  ACCENT_PRESET_DOCS,
  ANTI_PATTERNS,
  DECISION_MATRIX,
  RECIPES,
} from "../../metadata";
import { CodeBlock } from "../components/CodeBlock";
import { ScrollReveal } from "../components/MotionChoreography";

type AgentTool = "antigravity" | "claude" | "cursor" | "mcp";

const AGENT_SETUP: Record<AgentTool, { file: string; note: string; snippet: string }> = {
  antigravity: {
    file: "SKILL.md",
    note: "将 midou-ui 随包 Skill 挂载至项目规则或 Antigravity 自定义技能目录。",
    snippet: `# 安装依赖后，将随包 Skill 复制到工作区
mkdir -p .agent/skills/midou-ui
cp node_modules/midou-ui/ai/skills/midou-ui/SKILL.md .agent/skills/midou-ui/

# 提示词首句示例
"先阅读 midou-ui SKILL.md，再用 midou-ui 搭建本地模型监控台。"`,
  },
  claude: {
    file: "CLAUDE.md",
    note: "在仓库根目录 CLAUDE.md 引用 llms-full.txt，确保跨会话一致遵守设计规范。",
    snippet: `## UI 组件库规范
本项目使用 \`midou-ui\` (React 19 + Tailwind v4)。
- 开始编写 UI 前读取 \`node_modules/midou-ui/ai/llms-full.txt\`
- 根部必须包裹 \`<MidouProvider>\` 并引入 \`midou-ui/style.css\`
- 严禁硬编码色值，图标仅限 built-in 77 枚 IconName`,
  },
  cursor: {
    file: ".cursor/rules/midou-ui.mdc",
    note: "放入 Cursor Project Rules，让 Tab 补全与 Composer 自动遵循令牌口径。",
    snippet: `---
description: Midou UI component & token rules
globs: ["src/**/*.tsx", "src/**/*.css"]
alwaysApply: false
---
Use midou-ui semantic tokens (bg-canvas, bg-surface, text-ink, border-line, accent-*).
Consult @node_modules/midou-ui/ai/llms-full.txt for exact props & recipes.`,
  },
  mcp: {
    file: "registry.json",
    note: "直接读取结构化 JSON Schema，构建 RAG 索引或定制 MCP 查询工具。",
    snippet: `// Node / MCP 查询示例
import registry from "midou-ui/registry.json" with { type: "json" };

export function findComponent(query: string) {
  return registry.components.filter(
    (c) => c.id.includes(query) || c.exports.some((e) => e.includes(query))
  );
}`,
  },
};

const SCENARIO_PRESETS = [
  {
    label: "AI 对话工作台",
    pageType: "本地 AI 对话工作台",
    opts: { composer: true, charts: false, menubar: false, motion: true },
  },
  {
    label: "算力监控大盘",
    pageType: "算力与模型监控仪表盘",
    opts: { composer: false, charts: true, menubar: false, motion: true },
  },
  {
    label: "macOS 偏好设置",
    pageType: "macOS 风格偏好设置中心",
    opts: { composer: false, charts: false, menubar: false, motion: true },
  },
  {
    label: "菜单栏常驻托盘",
    pageType: "菜单栏常驻托盘控制面板",
    opts: { composer: false, charts: true, menubar: true, motion: true },
  },
] as const;

export function AiGuidePage() {
  const [agentTool, setAgentTool] = useState<AgentTool>("antigravity");
  const [decisionQuery, setDecisionQuery] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(RECIPES[0].id);

  // Interactive AI Prompt Builder 状态
  const [pageType, setPageType] = useState("本地 AI 对话工作台");
  const [accentChoice, setAccentChoice] = useState<AccentTheme>("cobalt");
  const [modeChoice, setModeChoice] = useState<ThemeMode>("dark");
  const [opts, setOpts] = useState({
    charts: true,
    composer: true,
    menubar: false,
    motion: true,
  });

  const builtPrompt = useMemo(() => {
    const modules = [
      "AppShell + SidebarNav + Toolbar（桌面框架）",
      opts.composer
        ? "Composer + ModelTrigger + ReasoningPicker + AttachButton + VoiceButton + SendButton + ThinkingIndicator + StreamingText"
        : "",
      opts.charts
        ? "AreaChart + BarChart + DonutChart + RadialGauge + ResourceMeter + StatCard（零额外图表依赖）"
        : "",
      opts.menubar
        ? "MenuBarPanel + TrayHeader + TrayActionGrid + TrayTrendCard + TrayMetricTile + TraySessionList"
        : "",
      opts.motion
        ? "Reveal + StaggerList + SpotlightCard + GlowFrame + AnimatedNumber + springs.*"
        : "",
    ].filter(Boolean);

    return `请使用 midou-ui 组件库为我构建一个「${pageType}」。

【铁律】
1. 入口必须引入：import "midou-ui/style.css";
2. 根组件必须包裹：<MidouProvider defaultAccent="${accentChoice}" defaultMode="${modeChoice}"> ... <Toaster /> </MidouProvider>
3. 包名是 midou-ui（不是 midou），严禁硬编码颜色（禁止 bg-white / text-gray-900 / #xxx），只使用 bg-canvas / bg-surface / bg-well / text-ink / text-ink2 / border-line / bg-accent-fill / text-accent / text-good / text-warn / text-bad 等语义 Token。
4. 图标仅允许从 midou-ui 内置 77 枚合法 IconName 中选择，不要引入 lucide-react。
5. 需要详细 Props API 时请查阅 node_modules/midou-ui/ai/llms-full.txt 或 registry.json。

【推荐组件组合】
${modules.map((m) => `- ${m}`).join("\n")}

【交互与质感要求】
- 保持克制的 Apple / Linear 级留白与微边框层次
- 所有浮层关闭使用 useOverlayEscape，保证 IME 安全与栈式关闭
- 所有数值指标使用 AnimatedNumber，异步状态使用 toast.success / Pill(dot pulse)`;
  }, [pageType, accentChoice, modeChoice, opts]);

  const estTokens = Math.ceil(builtPrompt.length / 2.2);

  const filteredDecisions = useMemo(() => {
    const q = decisionQuery.trim().toLowerCase();
    if (!q) return DECISION_MATRIX;
    return DECISION_MATRIX.filter(
      (d) =>
        d.scenario.toLowerCase().includes(q) ||
        d.recommended.toLowerCase().includes(q) ||
        d.reason.toLowerCase().includes(q),
    );
  }, [decisionQuery]);

  const recipe = RECIPES.find((r) => r.id === selectedRecipe) ?? RECIPES[0];
  const currentAgent = AGENT_SETUP[agentTool];

  const handleCopyFile = async (url: string, label: string) => {
    try {
      const res = await fetch(url);
      const text = await res.text();
      await copyText(text);
      toast.success(`已复制 ${label}`, `大小 ${(text.length / 1024).toFixed(1)} KB，可直接投喂给 AI`);
    } catch {
      toast.error("读取失败", url);
    }
  };

  return (
    <div className="space-y-14 overflow-x-clip">
      {/* Band 1: 分栏 Hero + Agent 快速接入终端 */}
      <ScrollReveal distance={16}>
      <section className="grid grid-cols-1 gap-6 pt-2 lg:grid-cols-12 lg:items-start">
        <div className="space-y-5 lg:col-span-6">
          <div className="space-y-2.5">
            <span className="craft-eyebrow">AI-FIRST GUIDANCE HUB</span>
            <h1 className="text-[32px] font-bold tracking-tight text-ink sm:text-[40px] sm:leading-[1.12]">
              给 AI 的正式
              <span className="hero-accent-text">使用说明书</span>
            </h1>
            <p className="max-w-[540px] text-[14.5px] leading-[1.7] text-ink2">
              把组件库从「给人看的 Demo」升级为「AI 可精确执行的系统」。所有资源源自{" "}
              <code className="font-mono text-accent">metadata/</code> 单一数据源，随 npm 包自动分发。
            </p>
          </div>

          {/* 3 行紧凑可操作随包产物清单 */}
          <div className="craft-frame divide-y divide-line overflow-hidden rounded-[18px]">
            {[
              {
                title: "llms.txt",
                badge: "精炼索引",
                path: "midou-ui/llms.txt",
                url: "./llms.txt",
                desc: "数千 Token 内掌握组件族边界与铁律",
              },
              {
                title: "llms-full.txt",
                badge: "推荐投喂",
                path: "midou-ui/llms-full.txt",
                url: "./llms-full.txt",
                desc: "单文件涵盖全部 Props、77 图标与 5 套配方",
              },
              {
                title: "registry.json",
                badge: "JSON Schema",
                path: "midou-ui/registry.json",
                url: "./registry.json",
                desc: "机器可读元数据，适配 MCP / RAG / CI",
              },
            ].map((item) => (
              <div
                key={item.path}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-well/40"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[13px] font-bold text-ink">{item.title}</span>
                    <Pill tone="accent" className="!py-0.5 !text-[10px]">
                      {item.badge}
                    </Pill>
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink2">{item.desc}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Button
                    size="xs"
                    variant="primary"
                    icon="copy"
                    onClick={() => void handleCopyFile(item.url, item.title)}
                  >
                    复制
                  </Button>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    <Button size="xs" variant="secondary" icon="external">
                      打开
                    </Button>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右侧：Agent / IDE 一键接入终端 */}
        <div className="craft-frame overflow-hidden rounded-[20px] lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-well/45 px-4 py-3">
            <div className="flex items-center gap-2">
              <Icon name="terminal" size={14} className="text-accent" />
              <span className="text-[12.5px] font-semibold text-ink">Agent 快速接入</span>
            </div>
            <Segmented<AgentTool>
              size="sm"
              value={agentTool}
              onChange={setAgentTool}
              options={[
                { value: "antigravity", label: "Antigravity" },
                { value: "claude", label: "Claude" },
                { value: "cursor", label: "Cursor" },
                { value: "mcp", label: "MCP" },
              ]}
            />
          </div>
          <div className="space-y-3 p-4">
            <p className="min-h-[38px] text-[12.5px] text-ink2">{currentAgent.note}</p>
            <div className="min-h-[192px]">
              <CodeBlock
                code={currentAgent.snippet}
                title={currentAgent.file}
                maxHeight={260}
              />
            </div>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* Band 2: 交互式 Prompt 组装工作台 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <span className="craft-eyebrow">01 / PROMPT WORKBENCH</span>
            <h2 className="text-[24px] font-bold tracking-tight text-ink">
              交互式 AI Prompt 组装器
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SCENARIO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setPageType(preset.pageType);
                  setOpts({ ...preset.opts });
                  toast.info("已载入预设", preset.label);
                }}
                className={cx(
                  "cursor-pointer rounded-full border px-3 py-1 text-[11.5px] font-medium transition-colors",
                  pageType === preset.pageType
                    ? "border-accent-line bg-accent-soft text-accent"
                    : "border-line bg-surface text-ink2 hover:border-line-strong hover:text-ink",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="craft-frame grid grid-cols-1 overflow-hidden rounded-[22px] lg:grid-cols-12">
          <div className="space-y-5 border-b border-line p-5 lg:col-span-5 lg:border-b-0 lg:border-r">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-ink">目标页面类型</label>
              <Select
                value={pageType}
                onChange={setPageType}
                options={SCENARIO_PRESETS.map((p) => ({
                  value: p.pageType,
                  label: p.pageType,
                }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-ink">默认主题色</label>
                <Select<AccentTheme>
                  value={accentChoice}
                  onChange={setAccentChoice}
                  options={ACCENT_PRESET_DOCS.map((a) => ({
                    value: a.id,
                    label: `${a.label} (${a.id})`,
                  }))}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-ink">明暗模式</label>
                <Select<ThemeMode>
                  value={modeChoice}
                  onChange={setModeChoice}
                  options={[
                    { value: "dark", label: "dark" },
                    { value: "light", label: "light" },
                    { value: "system", label: "system" },
                  ]}
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="text-[12px] font-semibold text-ink">包含组件领域</div>
              <div className="grid grid-cols-2 gap-2.5">
                {(
                  [
                    { key: "composer", label: "对话输入", icon: "chat", desc: "Composer + 流式" },
                    { key: "charts", label: "数据图表", icon: "pulse", desc: "纯 SVG 图表族" },
                    { key: "menubar", label: "托盘浮窗", icon: "chip", desc: "MenuBar 面板" },
                    { key: "motion", label: "物理动效", icon: "waveform", desc: "聚光与弹簧" },
                  ] as const
                ).map((item) => {
                  const checked = opts[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() =>
                        setOpts((prev) => ({ ...prev, [item.key]: !prev[item.key] }))
                      }
                      className={cx(
                        "flex cursor-pointer flex-col items-start gap-1 rounded-[12px] border p-3 text-left transition-all",
                        checked
                          ? "border-accent-line bg-accent-soft/65 shadow-[var(--shadow-control)]"
                          : "border-line bg-well/45 hover:border-line-strong",
                      )}
                    >
                      <div className="flex w-full items-center justify-between">
                        <Icon
                          name={item.icon}
                          size={14}
                          className={checked ? "text-accent" : "text-ink3"}
                        />
                        <span
                          className={cx(
                            "flex h-4 w-4 items-center justify-center rounded-full border",
                            checked
                              ? "border-accent-fill bg-accent-fill text-on-accent-fill"
                              : "border-line-strong bg-surface",
                          )}
                        >
                          {checked ? <Icon name="check" size={10} weight="bold" /> : null}
                        </span>
                      </div>
                      <span className="text-[12.5px] font-semibold text-ink">{item.label}</span>
                      <span className="text-[10.5px] text-ink3">{item.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <Button
              variant="primary"
              icon="copy"
              className="w-full"
              onClick={() => {
                void copyText(builtPrompt);
                toast.success("已复制定制 Prompt", "直接粘贴给你的 AI 编码助手即可");
              }}
            >
              一键复制定制 Prompt
            </Button>
          </div>

          <div className="flex flex-col gap-3 bg-well/30 p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11.5px] font-semibold text-ink2">
                实时生成的零幻觉提示词
              </span>
              <span className="rounded-full border border-line bg-surface px-2.5 py-0.5 font-mono text-[10.5px] text-ink3 tabular-nums">
                约 ~{estTokens} tokens
              </span>
            </div>
            <CodeBlock
              code={builtPrompt}
              language="markdown"
              title="AI System Prompt"
              maxHeight={395}
              className="flex-1"
            />
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* Band 3: 分栏页面配方蓝图画廊 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="space-y-2">
          <span className="craft-eyebrow">02 / CANONICAL RECIPES</span>
          <h2 className="text-[24px] font-bold tracking-tight text-ink">
            5 套标准页面配方（开箱可复制）
          </h2>
        </div>

        <div className="craft-frame grid grid-cols-1 overflow-hidden rounded-[22px] lg:grid-cols-12">
          <div className="border-b border-line p-3.5 lg:col-span-4 lg:border-b-0 lg:border-r">
            <div className="space-y-1.5">
              {RECIPES.map((r) => {
                const active = recipe.id === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRecipe(r.id)}
                    className={cx(
                      "flex w-full cursor-pointer items-start gap-3 rounded-[13px] border p-3 text-left transition-all",
                      active
                        ? "border-accent-line bg-accent-soft/65 shadow-[var(--shadow-control)]"
                        : "border-transparent hover:border-line hover:bg-well/50",
                    )}
                  >
                    <span
                      className={cx(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] border",
                        active
                          ? "border-accent-line bg-surface text-accent"
                          : "border-line bg-well text-ink2",
                      )}
                    >
                      <Icon name={r.icon as IconName} size={15} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-ink">
                          {r.title}
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-ink3">
                          {r.components.length} 组件
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-[11.5px] text-ink2">
                        {r.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4 bg-well/25 p-5 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-[18px] font-bold text-ink">{recipe.title}</h3>
                <p className="mt-1 text-[13px] text-ink2">{recipe.subtitle}</p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {recipe.components.map((c) => (
                    <Tag key={c}>{c}</Tag>
                  ))}
                </div>
              </div>
              <CopyButton text={recipe.aiPrompt} size="sm" label="复制 Prompt" copiedLabel="已复制" />
            </div>
            <CodeBlock code={recipe.code} title={`${recipe.id}.tsx`} maxHeight={420} />
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* Band 4: 组件选型决策树 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="space-y-2">
            <span className="craft-eyebrow">03 / DECISION MATRIX</span>
            <h2 className="text-[24px] font-bold tracking-tight text-ink">
              AI 组件选型决策树
            </h2>
          </div>
          <SearchInput
            value={decisionQuery}
            onChange={setDecisionQuery}
            size="sm"
            placeholder="搜索场景或组件…"
            containerClassName="w-full sm:w-[240px]"
          />
        </div>

        <div className="craft-frame overflow-hidden rounded-[18px]">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-well/55 text-[11px] font-semibold text-ink3 uppercase">
                  <th className="px-5 py-3">需求场景</th>
                  <th className="px-5 py-3">推荐组合</th>
                  <th className="px-5 py-3">避免做法</th>
                  <th className="px-5 py-3">选型理由</th>
                </tr>
              </thead>
              <tbody>
                {filteredDecisions.map((row) => (
                  <tr
                    key={row.scenario}
                    className="border-b border-line/60 transition-colors last:border-b-0 hover:bg-well/35"
                  >
                    <td className="px-5 py-3.5 font-medium text-ink">{row.scenario}</td>
                    <td className="px-5 py-3.5">
                      <span className="inline-block rounded-[7px] border border-accent-line/35 bg-accent-soft px-2 py-0.5 font-mono text-[11px] text-accent">
                        {row.recommended}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[12px] text-bad/90">{row.avoid}</td>
                    <td className="px-5 py-3.5 text-ink2">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
      </ScrollReveal>

      {/* Band 5: Code-Diff 风格反模式警示 */}
      <ScrollReveal>
      <section className="space-y-4">
        <div className="space-y-2">
          <span className="craft-eyebrow">04 / ANTI-PATTERNS</span>
          <h2 className="text-[24px] font-bold tracking-tight text-ink">
            AI 严禁反模式清单
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ANTI_PATTERNS.map((ap) => (
            <div key={ap.id} className="craft-frame space-y-3 rounded-[18px] p-5">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                <Icon name="warning" size={16} className="text-warn" />
                {ap.title}
              </div>
              <div className="space-y-2 font-mono text-[11.5px]">
                <div className="craft-diff-bad flex items-start gap-2.5 rounded-[10px] px-3 py-2">
                  <span className="select-none font-bold">−</span>
                  <span className="min-w-0 break-words">{ap.bad}</span>
                </div>
                <div className="craft-diff-good flex items-start gap-2.5 rounded-[10px] px-3 py-2">
                  <span className="select-none font-bold">+</span>
                  <span className="min-w-0 break-words">{ap.good}</span>
                </div>
              </div>
              <p className="text-[12.5px] leading-relaxed text-ink2">{ap.why}</p>
            </div>
          ))}
        </div>
      </section>
      </ScrollReveal>
    </div>
  );
}
