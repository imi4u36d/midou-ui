// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  Card,
  CopyButton,
  Icon,
  Pill,
  SearchInput,
  SidebarNav,
  Tag,
  copyText,
  toast,
  type IconName,
  type SidebarNavGroup,
} from "../../src";
import { CATEGORIES, COMPONENTS, type ComponentDoc } from "../../metadata";
import { CodeBlock } from "../components/CodeBlock";
import { renderComponentDemo } from "../demos";
import type { RoutePage } from "../router";

function buildComponentAiMarkdown(c: ComponentDoc): string {
  const props = c.props
    .map(
      (p) =>
        `- \`${p.name}\` (${p.type}${p.required ? ", required" : ""}${p.defaultValue ? `, default: ${p.defaultValue}` : ""}): ${p.description}`,
    )
    .join("\n");
  return `# midou-ui · ${c.name} (${c.title})

> ${c.summary}

## 导入
\`\`\`tsx
import { ${c.exports.join(", ")} } from "midou-ui";
\`\`\`

## 适用场景
${c.whenToUse.map((x) => `- ${x}`).join("\n")}

## 避免场景
${c.whenNotToUse.map((x) => `- ${x}`).join("\n")}

## 核心 Props
${props}

## 最小示例
\`\`\`tsx
${c.example}
\`\`\``;
}

export function ComponentsPage({
  selectedId,
  onNavigate,
}: {
  selectedId?: string;
  onNavigate: (page: RoutePage, param?: string) => void;
}) {
  const [query, setQuery] = useState("");

  const active = useMemo(() => {
    return COMPONENTS.find((c) => c.id === selectedId) ?? COMPONENTS[0];
  }, [selectedId]);

  const navGroups = useMemo<SidebarNavGroup[]>(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      const items = COMPONENTS.filter((c) => c.category === cat.id)
        .filter((c) => {
          if (!q) return true;
          return (
            c.name.toLowerCase().includes(q) ||
            c.title.toLowerCase().includes(q) ||
            c.exports.some((e) => e.toLowerCase().includes(q))
          );
        })
        .map((c) => ({
          key: c.id,
          label: c.name,
          icon: cat.icon as IconName,
        }));
      return {
        key: cat.id,
        title: cat.label,
        items,
      };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  const categoryMeta = CATEGORIES.find((cat) => cat.id === active.category);
  const importLine = `import { ${active.exports.join(", ")} } from "midou-ui";`;
  const demoNode = renderComponentDemo(active.id);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左侧目录树 */}
      <aside className="lg:col-span-3">
        <div className="sticky top-[88px] rounded-[18px] border border-line bg-surface/85 p-3 backdrop-blur-md">
          <SearchInput
            value={query}
            onChange={setQuery}
            size="sm"
            placeholder="过滤组件或符号…"
            containerClassName="mb-3"
          />
          <div className="code-scroll max-h-[calc(100vh-190px)] overflow-y-auto pr-1">
            <SidebarNav
              groups={navGroups}
              value={active.id}
              onChange={(key) => onNavigate("components", key)}
            />
          </div>
        </div>
      </aside>

      {/* 右侧文档主视图 */}
      <article className="space-y-6 lg:col-span-9">
        {/* 头部与 Copy for AI */}
        <div className="rounded-[20px] border border-line bg-surface p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Tag>{categoryMeta?.label ?? active.category}</Tag>
                {active.featured ? <Pill tone="accent" dot>核心推荐</Pill> : null}
              </div>
              <h1 className="mt-2.5 text-[28px] font-bold tracking-tight text-ink">
                {active.name}
              </h1>
              <p className="mt-1 text-[14.5px] font-medium text-ink2">{active.title}</p>
              <p className="mt-2.5 max-w-[680px] text-[13.5px] leading-relaxed text-ink2">
                {active.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                variant="primary"
                size="sm"
                icon="sparkles"
                onClick={() => {
                  void copyText(buildComponentAiMarkdown(active));
                  toast.success("已复制 AI 上下文", `${active.name} · 完整 Props / 选型 / 示例`);
                }}
              >
                Copy for AI
              </Button>
              {active.id === "composer" || active.id === "menubar-tray" || active.id === "charts" || active.id === "app-shell" ? (
                <Button
                  variant="soft"
                  size="sm"
                  icon="external"
                  onClick={() => onNavigate("studio")}
                >
                  在模拟 App 中体验
                </Button>
              ) : null}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 rounded-[12px] border border-line bg-well/65 px-3.5 py-2.5 font-mono text-[12px] text-ink2">
            <span className="truncate">{importLine}</span>
            <CopyButton text={importLine} size="iconXs" label="复制导入语句" />
          </div>
        </div>

        {/* 实时交互预览 */}
        {demoNode ? (
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
                <Icon name="play" size={14} className="text-accent" />
                实时交互预览
              </h2>
              <span className="font-mono text-[11px] text-ink3">Live Component</span>
            </div>
            <div className="rounded-[14px] border border-line/70 bg-canvas p-4 sm:p-5">
              {demoNode}
            </div>
          </Card>
        ) : null}

        {/* 代码示例 */}
        <CodeBlock code={active.example} title={`${active.id}.tsx`} />

        {/* Props API 表格 */}
        <Card className="overflow-hidden !p-0">
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <h2 className="flex items-center gap-2 text-[14px] font-semibold text-ink">
              <Icon name="code" size={14} className="text-accent" />
              核心 Props API
            </h2>
            <span className="font-mono text-[11px] text-ink3">{active.props.length} 项</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-line bg-well/55 text-[11px] font-semibold text-ink3 uppercase">
                  <th className="px-5 py-2.5">Prop</th>
                  <th className="px-5 py-2.5">类型</th>
                  <th className="px-5 py-2.5">默认值</th>
                  <th className="px-5 py-2.5">说明</th>
                </tr>
              </thead>
              <tbody>
                {active.props.map((p) => (
                  <tr key={p.name} className="border-b border-line/60 last:border-b-0">
                    <td className="px-5 py-3 font-mono text-[12px] font-semibold text-ink whitespace-nowrap">
                      {p.name}
                      {p.required ? <span className="ml-1 text-bad">*</span> : null}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11.5px] text-accent">
                      {p.type}
                    </td>
                    <td className="px-5 py-3 font-mono text-[11.5px] text-ink3 whitespace-nowrap">
                      {p.defaultValue ?? "—"}
                    </td>
                    <td className="px-5 py-3 text-ink2">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* AI 选型指南 Do / Don't */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Card className="space-y-3 border-good/25">
            <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-good">
              <Icon name="checkCircle" size={16} />
              推荐用法（When to Use）
            </h3>
            <ul className="space-y-2 text-[13px] leading-relaxed text-ink2">
              {active.whenToUse.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-good" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="space-y-3 border-bad/25">
            <h3 className="flex items-center gap-2 text-[13.5px] font-semibold text-bad">
              <Icon name="alertCircle" size={16} />
              避免误用（When NOT to Use）
            </h3>
            <ul className="space-y-2 text-[13px] leading-relaxed text-ink2">
              {active.whenNotToUse.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-bad" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* AI Prompt 速记条 */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[15px] border border-accent-line/60 bg-accent-soft px-4 py-3.5">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-accent uppercase">AI Compact Rule</div>
            <p className="mt-0.5 text-[12.5px] text-ink">{active.aiSnippet}</p>
          </div>
          <CopyButton text={active.aiSnippet} size="iconSm" label="复制 AI 规则" />
        </div>
      </article>
    </div>
  );
}
