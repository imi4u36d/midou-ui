// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  CopyButton,
  SearchInput,
  Segmented,
  Select,
  Tag,
  copyText,
  cx,
  toast,
  type AccentTheme,
  type ThemeMode,
} from "../../src";
import {
  ACCENT_PRESET_DOCS,
  ANTI_PATTERNS,
  DECISION_MATRIX,
  RECIPES,
} from "../../metadata";
import { CodeBlock } from "../components/CodeBlock";

type AgentTool = "skill" | "claude" | "cursor" | "registry";

const AGENT_SETUP: Record<AgentTool, { file: string; note: string; snippet: string }> = {
  skill: {
    file: "SKILL.md",
    note: "将随包 Skill 复制到下游项目规则目录。",
    snippet: `mkdir -p .agent/skills/midou-ui
cp node_modules/midou-ui/ai/skills/midou-ui/SKILL.md .agent/skills/midou-ui/`,
  },
  claude: {
    file: "CLAUDE.md",
    note: "在仓库根目录引用 llms-full.txt 规范。",
    snippet: `## UI 组件库规范
本项目使用 \`midou-ui\` (React 19 + Tailwind v4)。
- 开始编写 UI 前读取 \`node_modules/midou-ui/ai/llms-full.txt\`
- 入口引入 \`midou-ui/style.css\`，根部包裹 \`<MidouProvider>\`
- 严禁硬编码颜色，图标仅限 77 枚合法 IconName`,
  },
  cursor: {
    file: ".cursor/rules/midou-ui.mdc",
    note: "放入 Cursor Project Rules。",
    snippet: `---
description: midou-ui generic component conventions
globs: ["src/**/*.tsx", "src/**/*.css"]
---
Use midou-ui semantic tokens and consult @node_modules/midou-ui/ai/llms-full.txt.`,
  },
  registry: {
    file: "registry.json",
    note: "直接读取 JSON 元数据用于 RAG / MCP / 脚本检索。",
    snippet: `import registry from "midou-ui/registry.json" with { type: "json" };

export function findComponent(q: string) {
  return registry.components.filter(
    (c) => c.id.includes(q) || c.exports.some((e) => e.includes(q))
  );
}`,
  },
};

export function AiGuidePage() {
  const [agentTool, setAgentTool] = useState<AgentTool>("skill");
  const [decisionQuery, setDecisionQuery] = useState("");
  const [selectedRecipe, setSelectedRecipe] = useState(RECIPES[0].id);
  const [accentChoice, setAccentChoice] = useState<AccentTheme>("cobalt");
  const [modeChoice, setModeChoice] = useState<ThemeMode>("light");
  const [opts, setOpts] = useState({
    forms: true,
    layout: true,
    overlays: true,
    charts: false,
  });

  const builtPrompt = useMemo(() => {
    const modules = [
      opts.forms ? "Field / Input / SearchInput / Textarea / Select(groups, searchable, clearable) / Switch / Checkbox / Slider / Segmented" : "",
      opts.layout ? "AppShell / SidebarNav / Toolbar / SplitPane / Grid / Card / Tabs / ScrollArea" : "",
      opts.overlays ? "Modal / Drawer / Popover(MenuLabel, MenuItem, MenuDivider) / Tooltip / Callout / Empty / toast" : "",
      opts.charts ? "AreaChart / BarChart / DonutChart / RadialGauge / MiniRing / Sparkline / HeatmapChart" : "",
    ].filter(Boolean);

    return `请使用 midou-ui 通用组件库构建界面：

【基础约束】
1. 入口引入：import "midou-ui/style.css";
2. 根部包裹：<MidouProvider defaultAccent="${accentChoice}" defaultMode="${modeChoice}"> ... <Toaster /> </MidouProvider>
3. 严禁硬编码颜色，只使用 bg-canvas / bg-surface / bg-well / text-ink / text-ink2 / border-line / accent-* 等语义 Token。
4. 图标仅允许使用内置 77 枚 IconName，详情见 node_modules/midou-ui/ai/llms-full.txt。

【选用通用组件】
${modules.map((m) => `- ${m}`).join("\n")}`;
  }, [accentChoice, modeChoice, opts]);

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
      toast.success(`已复制 ${label}`, `${(text.length / 1024).toFixed(1)} KB`);
    } catch {
      toast.error("读取失败", url);
    }
  };

  return (
    <div className="space-y-12">
      <header className="space-y-1.5 border-b border-line pb-5">
        <h1 className="text-[26px] font-bold tracking-[-0.02em] text-ink">AI 接入指南</h1>
        <p className="text-[13.5px] text-ink2">
          所有 AI 指导文件由 <code className="font-mono text-accent">metadata/</code> 自动生成，随 npm 包分发。
        </p>
      </header>

      {/* 随包文件 + 接入命令 */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="divide-y divide-line overflow-hidden rounded-[12px] border border-line bg-surface lg:col-span-5">
          {[
            { title: "llms.txt", url: "./llms.txt", desc: "精炼组件目录与约束" },
            { title: "llms-full.txt", url: "./llms-full.txt", desc: "全量 Props、77 图标与配方" },
            { title: "registry.json", url: "./registry.json", desc: "结构化 JSON 元数据" },
          ].map((item) => (
            <div key={item.title} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <div className="font-mono text-[13px] font-semibold text-ink">{item.title}</div>
                <div className="text-[11.5px] text-ink3">{item.desc}</div>
              </div>
              <div className="flex gap-1.5">
                <Button size="xs" variant="primary" onClick={() => void handleCopyFile(item.url, item.title)}>
                  复制
                </Button>
                <a href={item.url} target="_blank" rel="noreferrer">
                  <Button size="xs" variant="outline">打开</Button>
                </a>
              </div>
            </div>
          ))}
        </div>

        <div className="rounded-[12px] border border-line bg-surface p-4 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-ink">快速接入</span>
            <Segmented<AgentTool>
              size="xs"
              value={agentTool}
              onChange={setAgentTool}
              options={[
                { value: "skill", label: "Skill" },
                { value: "claude", label: "Claude" },
                { value: "cursor", label: "Cursor" },
                { value: "registry", label: "MCP" },
              ]}
            />
          </div>
          <p className="mb-2.5 text-[12px] text-ink3">{currentAgent.note}</p>
          <CodeBlock code={currentAgent.snippet} title={currentAgent.file} maxHeight={200} />
        </div>
      </section>

      {/* Prompt 组装器 */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-ink">Prompt 组装器</h2>
        <div className="grid grid-cols-1 gap-5 rounded-[12px] border border-line bg-surface p-4 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <div className="text-[11.5px] font-medium text-ink2">主题色</div>
                <Select<AccentTheme>
                  fullWidth
                  size="sm"
                  value={accentChoice}
                  onChange={setAccentChoice}
                  options={ACCENT_PRESET_DOCS.map((a) => ({ value: a.id, label: `${a.label} (${a.id})` }))}
                />
              </div>
              <div className="space-y-1">
                <div className="text-[11.5px] font-medium text-ink2">模式</div>
                <Select<ThemeMode>
                  fullWidth
                  size="sm"
                  value={modeChoice}
                  onChange={setModeChoice}
                  options={[
                    { value: "light", label: "light" },
                    { value: "dark", label: "dark" },
                    { value: "system", label: "system" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { key: "forms", label: "表单与选择" },
                  { key: "layout", label: "布局与导航" },
                  { key: "overlays", label: "浮层与反馈" },
                  { key: "charts", label: "数据图表" },
                ] as const
              ).map((item) => {
                const checked = opts[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setOpts((p) => ({ ...p, [item.key]: !p[item.key] }))}
                    className={cx(
                      "cursor-pointer rounded-[8px] border px-3 py-2 text-left text-[12px] font-medium transition-colors",
                      checked
                        ? "border-accent-line bg-accent-soft text-accent"
                        : "border-line bg-canvas text-ink2 hover:border-line-strong",
                    )}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <Button
              size="sm"
              variant="primary"
              fullWidth
              icon="copy"
              onClick={() => {
                void copyText(builtPrompt);
                toast.success("已复制 Prompt");
              }}
            >
              复制定制 Prompt
            </Button>
          </div>
          <div className="lg:col-span-7">
            <CodeBlock code={builtPrompt} language="markdown" title="Prompt" maxHeight={260} />
          </div>
        </div>
      </section>

      {/* 4 套通用配方 */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-ink">通用页面组合配方</h2>
        <div className="grid grid-cols-1 overflow-hidden rounded-[12px] border border-line bg-surface lg:grid-cols-12">
          <div className="space-y-1 border-b border-line p-3 lg:col-span-4 lg:border-b-0 lg:border-r">
            {RECIPES.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setSelectedRecipe(r.id)}
                className={cx(
                  "block w-full cursor-pointer rounded-[8px] px-3 py-2.5 text-left transition-colors",
                  recipe.id === r.id ? "bg-accent-soft text-ink" : "text-ink2 hover:bg-well/60",
                )}
              >
                <div className="text-[13px] font-semibold">{r.title}</div>
                <div className="mt-0.5 text-[11.5px] text-ink3">{r.subtitle}</div>
              </button>
            ))}
          </div>
          <div className="space-y-3 p-4 lg:col-span-8">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex flex-wrap gap-1">
                {recipe.components.map((c) => (
                  <Tag key={c}>{c}</Tag>
                ))}
              </div>
              <CopyButton text={recipe.aiPrompt} size="xs" variant="outline" label="复制 Prompt" copiedLabel="已复制" />
            </div>
            <CodeBlock code={recipe.code} title={`${recipe.id}.tsx`} maxHeight={340} />
          </div>
        </div>
      </section>

      {/* 选型决策表 */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[16px] font-semibold text-ink">选型决策表</h2>
          <SearchInput
            value={decisionQuery}
            onChange={setDecisionQuery}
            size="sm"
            placeholder="筛选场景…"
            containerClassName="w-[220px]"
          />
        </div>
        <div className="overflow-hidden rounded-[12px] border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-well/35 text-[11px] font-medium text-ink3">
                  <th className="px-4 py-2.5">场景</th>
                  <th className="px-4 py-2.5">推荐</th>
                  <th className="px-4 py-2.5">避免</th>
                  <th className="px-4 py-2.5">理由</th>
                </tr>
              </thead>
              <tbody>
                {filteredDecisions.map((row) => (
                  <tr key={row.scenario} className="border-b border-line/60 last:border-b-0">
                    <td className="px-4 py-3 font-medium text-ink">{row.scenario}</td>
                    <td className="px-4 py-3">
                      <code className="rounded-[5px] bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] text-accent">
                        {row.recommended}
                      </code>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-bad/90">{row.avoid}</td>
                    <td className="px-4 py-3 text-ink2">{row.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 反模式 */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-semibold text-ink">常见反模式</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {ANTI_PATTERNS.map((ap) => (
            <div key={ap.id} className="space-y-2 rounded-[12px] border border-line bg-surface p-4">
              <div className="text-[13px] font-semibold text-ink">{ap.title}</div>
              <div className="space-y-1.5 font-mono text-[11px]">
                <div className="craft-diff-bad rounded-[7px] px-2.5 py-1.5 break-words">− {ap.bad}</div>
                <div className="craft-diff-good rounded-[7px] px-2.5 py-1.5 break-words">+ {ap.good}</div>
              </div>
              <p className="text-[12px] text-ink3">{ap.why}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
