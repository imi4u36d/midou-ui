// SPDX-License-Identifier: MIT
// Copyright (c) 2026 wangzhuo

import { useMemo, useState } from "react";

import {
  Button,
  CopyButton,
  Icon,
  SearchInput,
  Tag,
  copyText,
  cx,
  toast,
  type AccentTheme,
} from "../../src";
import { ACCENT_PRESET_DOCS, CATEGORIES, COMPONENTS, type ComponentDoc } from "../../metadata";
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
  const [stageAccent, setStageAccent] = useState<AccentTheme | "global">("global");

  const activeIndex = useMemo(() => {
    if (!selectedId) return -1;
    return COMPONENTS.findIndex((c) => c.id === selectedId);
  }, [selectedId]);

  const active = activeIndex >= 0 ? COMPONENTS[activeIndex] : null;
  const prevComp = activeIndex > 0 ? COMPONENTS[activeIndex - 1] : null;
  const nextComp = activeIndex >= 0 && activeIndex < COMPONENTS.length - 1 ? COMPONENTS[activeIndex + 1] : null;

  const groupedNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATEGORIES.map((cat) => {
      const items = COMPONENTS.filter((c) => c.category === cat.id).filter((c) => {
        if (!q) return true;
        return (
          c.name.toLowerCase().includes(q) ||
          c.title.toLowerCase().includes(q) ||
          c.exports.some((e) => e.toLowerCase().includes(q)) ||
          (c.tags?.some((t) => t.toLowerCase().includes(q)) ?? false)
        );
      });
      return { cat, items };
    }).filter((g) => g.items.length > 0);
  }, [query]);

  const categoryMeta = active ? CATEGORIES.find((cat) => cat.id === active.category) : null;
  const importLine = active ? `import { ${active.exports.join(", ")} } from "midou-ui";` : "";
  const demoNode = active ? renderComponentDemo(active.id) : null;

  return (
    <div className="flex flex-col gap-6 md:flex-row md:items-start">
      {/* 左侧精简目录 */}
      <aside className="w-full shrink-0 md:sticky md:top-[76px] md:w-[236px]">
        <div className="flex flex-col gap-3">
          <SearchInput
            value={query}
            onChange={setQuery}
            size="sm"
            placeholder="过滤组件或中文场景…"
          />

          <button
            type="button"
            onClick={() => onNavigate("components")}
            className={cx(
              "flex h-[30px] cursor-pointer items-center justify-between rounded-[7px] px-2.5 text-[12.5px] font-medium transition-colors",
              !active
                ? "bg-accent-soft text-accent"
                : "text-ink2 hover:bg-well/70 hover:text-ink",
            )}
          >
            <span className="inline-flex items-center gap-2">
              <Icon name="overview" size={13.5} weight="regular" />
              全部组件总览
            </span>
            <span className="num font-mono text-[10.5px] opacity-75">{COMPONENTS.length}</span>
          </button>

          <nav
            aria-label="组件分类目录"
            className="code-scroll max-h-[260px] space-y-4 overflow-y-auto pr-1 md:max-h-[calc(100vh-190px)]"
          >
            {groupedNav.map(({ cat, items }) => (
              <div key={cat.id} className="space-y-0.5">
                <div className="px-2.5 pb-1 text-[11px] font-semibold text-ink3">
                  {cat.label}
                </div>
                {items.map((item) => {
                  const isActive = active?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate("components", item.id)}
                      className={cx(
                        "flex w-full cursor-pointer items-baseline justify-between gap-2 rounded-[7px] px-2.5 py-1.5 text-left transition-colors",
                        isActive
                          ? "bg-well font-medium text-ink"
                          : "text-ink2 hover:bg-well/55 hover:text-ink",
                      )}
                    >
                      <span className="shrink-0 text-[12.5px]">{item.name}</span>
                      <span className="min-w-0 truncate text-[10.5px] text-ink3">
                        {item.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>
      </aside>

      {/* 右侧主区 */}
      <div className="min-w-0 flex-1">
        {!active ? (
          /* 分类总览索引视图 */
          <div className="space-y-8">
            <div className="border-b border-line pb-4">
              <h1 className="text-[24px] font-bold tracking-[-0.02em] text-ink">
                组件总览
              </h1>
              <p className="mt-1 text-[13.5px] text-ink2">
                共 {CATEGORIES.length} 大通用分类、{COMPONENTS.length} 组独立组件文档。点击任意卡片进入多场景演示与参数表。
              </p>
            </div>

            {groupedNav.map(({ cat, items }) => (
              <section key={cat.id} className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h2 className="text-[15px] font-semibold text-ink">{cat.label}</h2>
                    <span className="font-mono text-[11px] text-ink3">{cat.enLabel}</span>
                  </div>
                  <span className="text-[12px] text-ink3">{cat.description}</span>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onNavigate("components", item.id)}
                      className="group flex flex-col rounded-[10px] border border-line bg-surface p-3.5 text-left transition-colors hover:border-accent-line cursor-pointer"
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-ink group-hover:text-accent">
                          {item.name}
                        </span>
                        <span className="shrink-0 text-[11px] text-ink3">{item.title}</span>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-[12px] leading-[1.5] text-ink2">
                        {item.summary}
                      </p>
                      {item.tags && item.tags.length > 0 ? (
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {item.tags.slice(0, 3).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-[4px] bg-well px-1.5 py-px text-[10px] text-ink3"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </button>
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          /* 单组件详情工作台 */
          <article className="max-w-[960px] space-y-6">
            {/* 头部信息 */}
            <header className="space-y-4 border-b border-line pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink3">
                  <button
                    type="button"
                    onClick={() => onNavigate("components")}
                    className="cursor-pointer transition-colors hover:text-ink"
                  >
                    组件
                  </button>
                  <span>/</span>
                  <span>{categoryMeta?.label ?? active.category}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* 局部主题色预览 */}
                  <div className="flex items-center gap-1 rounded-full border border-line bg-surface px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setStageAccent("global")}
                      className={cx(
                        "cursor-pointer rounded-full px-1.5 text-[10px] font-medium",
                        stageAccent === "global" ? "text-accent" : "text-ink3 hover:text-ink",
                      )}
                    >
                      全局
                    </button>
                    {ACCENT_PRESET_DOCS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        data-accent={p.id}
                        onClick={() => setStageAccent(p.id)}
                        aria-label={`局部预览：${p.label}`}
                        title={`局部预览：${p.label}`}
                        className={cx(
                          "h-3 w-3 cursor-pointer rounded-full bg-accent-fill transition-transform",
                          stageAccent === p.id
                            ? "scale-110 ring-2 ring-ink ring-offset-1 ring-offset-surface"
                            : "opacity-75 hover:opacity-100",
                        )}
                      />
                    ))}
                  </div>

                  <Button
                    size="xs"
                    variant="outline"
                    icon="copy"
                    iconWeight="regular"
                    onClick={() => {
                      void copyText(buildComponentAiMarkdown(active));
                      toast.success("已复制 AI 上下文", active.name);
                    }}
                  >
                    复制给 AI
                  </Button>
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <h1 className="text-[26px] font-bold tracking-[-0.025em] text-ink sm:text-[28px]">
                    {active.name}
                  </h1>
                  <span className="text-[15px] text-ink3">{active.title}</span>
                </div>
                <p className="mt-2 max-w-[700px] text-[13.5px] leading-[1.6] text-ink2">
                  {active.summary}
                </p>
              </div>

              {/* 导出符号与 import 行 */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  {active.exports.map((sym) => (
                    <button
                      key={sym}
                      type="button"
                      onClick={() => {
                        const s = `import { ${sym} } from "midou-ui";`;
                        void copyText(s);
                        toast.success("已复制导入", s);
                      }}
                      className="cursor-pointer rounded-[5px] border border-line bg-well/60 px-2 py-0.5 font-mono text-[11px] text-ink2 transition-colors hover:border-accent-line hover:text-accent"
                    >
                      {sym}
                    </button>
                  ))}
                  {active.tags?.map((t) => (
                    <Tag key={t} tone="neutral">
                      {t}
                    </Tag>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-2 rounded-[8px] border border-line bg-well/50 px-3 py-2 font-mono text-[12px] text-ink2">
                  <span className="truncate">{importLine}</span>
                  <CopyButton text={importLine} size="iconXs" label="复制导入语句" />
                </div>
              </div>
            </header>

            {/* 分场景实时示例区 */}
            {demoNode ? (
              <div data-accent={stageAccent === "global" ? undefined : stageAccent}>
                {demoNode}
              </div>
            ) : null}

            {/* Props API 表 */}
            <section className="overflow-hidden rounded-[12px] border border-line bg-surface">
              <div className="flex items-center justify-between border-b border-line bg-well/40 px-4 py-2.5">
                <h2 className="text-[13px] font-semibold text-ink">Props API</h2>
                <span className="font-mono text-[11px] text-ink3">{active.props.length} 项</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-line bg-well/25 text-[11px] font-medium text-ink3">
                      <th className="px-4 py-2">Prop</th>
                      <th className="px-4 py-2">类型</th>
                      <th className="px-4 py-2">默认值</th>
                      <th className="px-4 py-2">说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    {active.props.map((p) => (
                      <tr key={p.name} className="border-b border-line/60 last:border-b-0">
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[12px] font-semibold text-ink">
                          {p.name}
                          {p.required ? <span className="ml-0.5 text-bad">*</span> : null}
                        </td>
                        <td className="px-4 py-2.5">
                          <code className="rounded-[4px] bg-accent-soft px-1.5 py-0.5 font-mono text-[11px] text-accent">
                            {p.type}
                          </code>
                        </td>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11.5px] text-ink3">
                          {p.defaultValue ?? "—"}
                        </td>
                        <td className="px-4 py-2.5 text-ink2">{p.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 适用 / 避免 */}
            <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-[12px] border border-line bg-surface p-4">
                <h3 className="text-[12.5px] font-semibold text-good">适用场景</h3>
                <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-ink2">
                  {active.whenToUse.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-good" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-[12px] border border-line bg-surface p-4">
                <h3 className="text-[12.5px] font-semibold text-bad">避免误用</h3>
                <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-ink2">
                  {active.whenNotToUse.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-bad" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* 上一个 / 下一个 */}
            <nav className="grid grid-cols-2 gap-3 border-t border-line pt-4">
              {prevComp ? (
                <button
                  type="button"
                  onClick={() => onNavigate("components", prevComp.id)}
                  className="group flex cursor-pointer items-center gap-2.5 rounded-[10px] border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-accent-line"
                >
                  <Icon name="chevronLeft" size={14} className="text-ink3 group-hover:text-accent" />
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-ink3">上一项</div>
                    <div className="truncate text-[13px] font-medium text-ink group-hover:text-accent">
                      {prevComp.name}
                    </div>
                  </div>
                </button>
              ) : (
                <div />
              )}
              {nextComp ? (
                <button
                  type="button"
                  onClick={() => onNavigate("components", nextComp.id)}
                  className="group flex cursor-pointer items-center justify-end gap-2.5 rounded-[10px] border border-line bg-surface px-4 py-3 text-right transition-colors hover:border-accent-line"
                >
                  <div className="min-w-0">
                    <div className="text-[10.5px] text-ink3">下一项</div>
                    <div className="truncate text-[13px] font-medium text-ink group-hover:text-accent">
                      {nextComp.name}
                    </div>
                  </div>
                  <Icon name="chevronRight" size={14} className="text-ink3 group-hover:text-accent" />
                </button>
              ) : null}
            </nav>
          </article>
        )}
      </div>
    </div>
  );
}
