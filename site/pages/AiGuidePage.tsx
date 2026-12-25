// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  Card,
  Checkbox,
  CopyButton,
  Icon,
  Pill,
  SearchInput,
  Select,
  Tag,
  copyText,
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

export function AiGuidePage() {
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
      opts.composer ? "Composer + ModelTrigger + ReasoningPicker + AttachButton + VoiceButton + SendButton + ThinkingIndicator + StreamingText" : "",
      opts.charts ? "AreaChart + BarChart + DonutChart + RadialGauge + ResourceMeter + StatCard（零额外图表依赖）" : "",
      opts.menubar ? "MenuBarPanel + TrayHeader + TrayActionGrid + TrayTrendCard + TrayMetricTile + TraySessionList" : "",
      opts.motion ? "Reveal + StaggerList + SpotlightCard + GlowFrame + AnimatedNumber + springs.*" : "",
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
    <div className="space-y-10">
      {/* 头部 */}
      <section className="space-y-3 pt-2">
        <Tag>AI-FIRST GUIDANCE HUB</Tag>
        <h1 className="text-[32px] font-bold tracking-tight text-ink sm:text-[38px]">
          给 AI 的正式使用说明书
        </h1>
        <p className="max-w-[700px] text-[14.5px] leading-relaxed text-ink2">
          把组件库从「给人看的 Demo」升级为「AI 可精确执行的系统」。所有资源由{" "}
          <code className="font-mono text-accent">metadata/</code> 单一数据源自动生成并随 npm 包分发。
        </p>
      </section>

      {/* 一键接入资产 */}
      <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {[
          {
            title: "llms.txt（精炼索引）",
            path: "midou-ui/llms.txt",
            url: "./llms.txt",
            desc: "让 AI 在几千 Token 内快速掌握组件族边界与铁律。",
            badge: "llmstxt.org",
          },
          {
            title: "llms-full.txt（完整知识库）",
            path: "midou-ui/llms-full.txt",
            url: "./llms-full.txt",
            desc: "单文件涵盖全部 Props API、77 图标清单、决策树与 5 套配方。",
            badge: "推荐投喂",
          },
          {
            title: "registry.json（结构化元数据）",
            path: "midou-ui/registry.json",
            url: "./registry.json",
            desc: "机器可读 JSON Schema，适合 MCP Server / RAG / CI。",
            badge: "JSON Schema",
          },
        ].map((item) => (
          <Card key={item.path} className="flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14.5px] font-semibold text-ink">{item.title}</span>
                <Pill tone="accent">{item.badge}</Pill>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink2">{item.desc}</p>
              <div className="mt-3 rounded-[9px] border border-line bg-well/65 px-2.5 py-1.5 font-mono text-[11px] text-ink2">
                {item.path}
              </div>
            </div>
            <div className="flex gap-2">
              <Button size="xs" variant="primary" icon="copy" onClick={() => void handleCopyFile(item.url, item.title)}>
                复制全文
              </Button>
              <a href={item.url} target="_blank" rel="noreferrer">
                <Button size="xs" variant="secondary" icon="external">
                  打开原文件
                </Button>
              </a>
            </div>
          </Card>
        ))}
      </section>

      {/* 交互式 AI Prompt 组装器 */}
      <section className="space-y-4">
        <div>
          <Tag>PROMPT BUILDER</Tag>
          <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink">
            交互式 AI Prompt 组装器
          </h2>
          <p className="mt-1 text-[13px] text-ink2">
            勾选你的目标页面与模块，一键生成可直接粘贴给 Antigravity / Claude Code / Cursor 的零幻觉提示词。
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <Card className="space-y-4 lg:col-span-5">
            <div className="space-y-1.5">
              <label className="text-[12px] font-semibold text-ink">目标页面类型</label>
              <Select
                value={pageType}
                onChange={setPageType}
                options={[
                  { value: "本地 AI 对话工作台", label: "本地 AI 对话工作台" },
                  { value: "算力与模型监控仪表盘", label: "算力与模型监控仪表盘" },
                  { value: "macOS 风格偏好设置中心", label: "macOS 风格偏好设置中心" },
                  { value: "菜单栏常驻托盘控制面板", label: "菜单栏常驻托盘控制面板" },
                ]}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-[12px] font-semibold text-ink">默认主题色</label>
                <Select<AccentTheme>
                  value={accentChoice}
                  onChange={setAccentChoice}
                  options={ACCENT_PRESET_DOCS.map((a) => ({ value: a.id, label: `${a.label} (${a.id})` }))}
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

            <div className="space-y-2.5 pt-1">
              <div className="text-[12px] font-semibold text-ink">包含组件领域</div>
              <Checkbox checked={opts.composer} onChange={(v) => setOpts((p) => ({ ...p, composer: v }))} label="Composer 对话输入与流式推理" />
              <Checkbox checked={opts.charts} onChange={(v) => setOpts((p) => ({ ...p, charts: v }))} label="纯 SVG 数据图表族" />
              <Checkbox checked={opts.menubar} onChange={(v) => setOpts((p) => ({ ...p, menubar: v }))} label="macOS MenuBar 托盘浮窗" />
              <Checkbox checked={opts.motion} onChange={(v) => setOpts((p) => ({ ...p, motion: v }))} label="物理动效与聚光卡片" />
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
          </Card>

          <div className="lg:col-span-7">
            <CodeBlock code={builtPrompt} language="markdown" title="AI System Prompt" maxHeight={390} />
          </div>
        </div>
      </section>

      {/* 组件选型决策树 */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <Tag>DECISION MATRIX</Tag>
            <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink">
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

        <Card className="overflow-hidden !p-0">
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
                  <tr key={row.scenario} className="border-b border-line/60 last:border-b-0">
                    <td className="px-5 py-3.5 font-medium text-ink">{row.scenario}</td>
                    <td className="px-5 py-3.5 font-mono text-[11.5px] text-accent">{row.recommended}</td>
                    <td className="px-5 py-3.5 text-[12px] text-bad/90">{row.avoid}</td>
                    <td className="px-5 py-3.5 text-ink2">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      {/* 5 套页面配方 */}
      <section className="space-y-4">
        <div>
          <Tag>CANONICAL RECIPES</Tag>
          <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink">
            5 套标准页面配方（开箱可复制）
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {RECIPES.map((r) => (
            <Button
              key={r.id}
              size="sm"
              variant={recipe.id === r.id ? "primary" : "secondary"}
              icon={r.icon as IconName}
              onClick={() => setSelectedRecipe(r.id)}
            >
              {r.title}
            </Button>
          ))}
        </div>

        <Card className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-[17px] font-bold text-ink">{recipe.title}</h3>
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
        </Card>
      </section>

      {/* 反模式警示 */}
      <section className="space-y-4">
        <div>
          <Tag>ANTI-PATTERNS</Tag>
          <h2 className="mt-2 text-[22px] font-bold tracking-tight text-ink">
            AI 严禁反模式清单
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ANTI_PATTERNS.map((ap) => (
            <Card key={ap.id} className="space-y-3">
              <div className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                <Icon name="warning" size={16} className="text-warn" />
                {ap.title}
              </div>
              <div className="space-y-2 font-mono text-[11.5px]">
                <div className="rounded-[9px] border border-bad/25 bg-bad/5 px-3 py-2 text-bad">
                  ✕ {ap.bad}
                </div>
                <div className="rounded-[9px] border border-good/25 bg-good/5 px-3 py-2 text-good">
                  ✓ {ap.good}
                </div>
              </div>
              <p className="text-[12.5px] leading-relaxed text-ink2">{ap.why}</p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
